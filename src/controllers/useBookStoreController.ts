import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createItemInFirestore,
  createOrderInFirestore,
  deleteItemInFirestore,
  deleteOrderInFirestore,
  fetchAllItems,
  fetchAllOrders,
  fetchCustomerOrders,
  fetchPublishedItems,
  seedItemsToFirestore,
  toggleItemPublishedInFirestore,
  updateItemInFirestore,
  updateOrderStatusInFirestore,
} from '../models/firestoreService';
import { signOutFirebase } from '../models/firebaseAuth';
import {
  getUserScopeKey,
  loadCategories,
  loadReviews,
  loadUserCart,
  loadUserFavorites,
  saveCategories,
  saveReviews,
  saveUserCart,
  saveUserFavorites,
} from '../models/storage';
import {
  AppTab,
  AuthSession,
  Book,
  BookFormData,
  CartItem,
  CategoryFilter,
  CouponEvaluation,
  CustomerInfo,
  ORDER_STATUS_LABELS,
  Order,
  OrderStatus,
  PaymentMethod,
  Review,
  SortOption,
} from '../models/types';
import { toAuthSessionFromUser, useAuth } from './authContext';
import {
  addCategoryName,
  addReviewAndRecalculateBook,
  deleteCategoryName,
  filterAndSortBooks,
  getBookSamplePages,
  getFavoriteBooks,
  toggleFavoriteId,
} from './bookController';
import {
  addItemToCart,
  calculateCartTotals,
  evaluateCouponCode,
  removeCartItem,
  removeDeletedBookFromCart,
  resolveCartLineItems,
  syncCartWithBookStock,
  updateCartItemQuantity,
} from './cartController';
import {
  buildVietQrPaymentInfo,
  computeAdminDashboardStats,
  copyTextToClipboard,
  generateOrderCode,
  validateCustomerCheckout,
} from './orderController';
import { OtpPurpose, sendOtpEmail } from './otpController';

export interface ToastNotification {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
  durationMs?: number;
}

interface PendingOtpChallenge {
  purpose: OtpPurpose;
  code: string;
  expiresAt: number;
  email: string;
  fullName: string;
}

function extractReadableError(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    try {
      const parsed = JSON.parse(err.message) as { error?: string };
      if (parsed?.error) return parsed.error;
    } catch {
      return err.message || fallback;
    }
  }
  return fallback;
}

export function useBookStoreController() {
  const { user: firebaseProfile, authReady, logout: firebaseLogout, login, loginWithGoogle, register } = useAuth();

  const currentUser: AuthSession | null = useMemo(
    () => (firebaseProfile ? toAuthSessionFromUser(firebaseProfile) : null),
    [firebaseProfile]
  );

  // Firestore-backed Model states
  const [books, setBooks] = useState<Book[]>([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [itemsError, setItemsError] = useState<string | null>(null);
  const [seedingItems, setSeedingItems] = useState(false);

  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  // Lightweight local UI state
  const [categories, setCategories] = useState<string[]>(() => loadCategories());
  const [reviews, setReviews] = useState<Review[]>(() => loadReviews());

  // Account-scoped persisted cart & favorites
  const currentScopeKey = useMemo(() => getUserScopeKey(currentUser), [currentUser]);
  const [cart, setCart] = useState<CartItem[]>(() => loadUserCart('guest'));
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadUserFavorites('guest'));
  const loadedScopeRef = useRef<string>('guest');

  // Navigation & UI view states
  const [activeTab, setActiveTabState] = useState<AppTab>('store');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Tất cả');
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [sampleBookId, setSampleBookId] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authResetVersion, setAuthResetVersion] = useState(0);
  const [pendingOrderCode, setPendingOrderCode] = useState<string>(() => generateOrderCode());

  // OTP challenge state
  const [pendingOtp, setPendingOtp] = useState<PendingOtpChallenge | null>(null);

  // Coupon & Toast feedback
  const [appliedCoupon, setAppliedCoupon] = useState<CouponEvaluation | null>(null);
  const [toast, setToast] = useState<ToastNotification | null>(null);

  // Persist local UI helpers only
  useEffect(() => {
    saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    saveReviews(reviews);
  }, [reviews]);

  // Sync account-scoped cart & favorites
  useEffect(() => {
    if (loadedScopeRef.current !== currentScopeKey) {
      loadedScopeRef.current = currentScopeKey;
      setCart(loadUserCart(currentScopeKey));
      setFavoriteIds(loadUserFavorites(currentScopeKey));
      setAppliedCoupon(null);
    }
  }, [currentScopeKey]);

  useEffect(() => {
    if (loadedScopeRef.current === currentScopeKey) {
      saveUserCart(currentScopeKey, cart);
    }
  }, [currentScopeKey, cart]);

  useEffect(() => {
    if (loadedScopeRef.current === currentScopeKey) {
      saveUserFavorites(currentScopeKey, favoriteIds);
    }
  }, [currentScopeKey, favoriteIds]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const duration = toast.durationMs ?? 3200;
    const timer = window.setTimeout(() => setToast(null), duration);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback(
    (message: string, tone: ToastNotification['tone'] = 'success', durationMs = 3200) => {
      setToast({ id: Date.now(), message, tone, durationMs });
    },
    []
  );

  // Load items from Cloud Firestore
  const isStaffOrAdmin =
    currentUser?.role === 'admin' || currentUser?.role === 'user';

  const refreshItems = useCallback(async () => {
    if (!authReady) return;
    setItemsLoading(true);
    setItemsError(null);
    try {
      const fetched = isStaffOrAdmin ? await fetchAllItems() : await fetchPublishedItems();
      setBooks(fetched);
      // Merge any custom categories present on Firestore books into category filter list
      const existingCats = new Set(loadCategories());
      let added = false;
      for (const b of fetched) {
        if (b.category && !existingCats.has(b.category)) {
          existingCats.add(b.category);
          added = true;
        }
      }
      if (added) {
        setCategories(Array.from(existingCats));
      }
    } catch (err) {
      const msg = extractReadableError(err, 'Không thể tải danh mục sách từ Cloud Firestore.');
      setItemsError(msg);
      notify(`Lỗi tải sách: ${msg}`, 'error', 4500);
    } finally {
      setItemsLoading(false);
    }
  }, [authReady, isStaffOrAdmin, notify]);

  useEffect(() => {
    void refreshItems();
  }, [refreshItems]);

  // Load orders from Cloud Firestore
  const refreshOrders = useCallback(async () => {
    if (!authReady) return;
    if (!currentUser) {
      setAllOrders([]);
      setOrdersError(null);
      return;
    }
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const fetched = isStaffOrAdmin
        ? await fetchAllOrders()
        : await fetchCustomerOrders(currentUser.id);
      setAllOrders(fetched);
    } catch (err) {
      const msg = extractReadableError(err, 'Không thể tải đơn hàng từ Cloud Firestore.');
      setOrdersError(msg);
      notify(`Lỗi tải đơn hàng: ${msg}`, 'error', 4500);
    } finally {
      setOrdersLoading(false);
    }
  }, [authReady, currentUser, isStaffOrAdmin, notify]);

  useEffect(() => {
    void refreshOrders();
  }, [refreshOrders]);

  // Orders scoped to current logged-in customer
  const userOrders = useMemo(() => {
    if (!currentUser) return [];
    return allOrders.filter((order) => order.userId === currentUser.id);
  }, [allOrders, currentUser]);

  const publishedBooks = useMemo(
    () => books.filter((b) => b.isPublished !== false),
    [books]
  );

  // Derived Storefront, Cart, Reviews, Sample & Admin Dashboard computations
  const filteredBooks = useMemo(
    () =>
      filterAndSortBooks(publishedBooks, {
        query: searchQuery,
        category: selectedCategory,
        sort: sortOption,
      }),
    [publishedBooks, searchQuery, selectedCategory, sortOption]
  );

  const favoriteBooks = useMemo(
    () => (currentUser ? getFavoriteBooks(publishedBooks, favoriteIds) : []),
    [currentUser, publishedBooks, favoriteIds]
  );

  const selectedBook = useMemo(
    () => books.find((b) => b.id === selectedBookId) ?? null,
    [books, selectedBookId]
  );

  const sampleBook = useMemo(
    () => books.find((b) => b.id === sampleBookId) ?? null,
    [books, sampleBookId]
  );

  const samplePages = useMemo(
    () => (sampleBook ? getBookSamplePages(sampleBook) : []),
    [sampleBook]
  );

  const selectedBookReviews = useMemo(
    () => (selectedBookId ? reviews.filter((r) => r.bookId === selectedBookId) : []),
    [reviews, selectedBookId]
  );

  const cartLineItems = useMemo(() => resolveCartLineItems(cart, books), [cart, books]);

  const cartTotals = useMemo(
    () => calculateCartTotals(cartLineItems, appliedCoupon),
    [cartLineItems, appliedCoupon]
  );

  const adminStats = useMemo(
    () => computeAdminDashboardStats(allOrders, books),
    [allOrders, books]
  );

  const setActiveTab = useCallback(
    (tab: AppTab) => {
      setActiveTabState(tab);
      if (!currentUser && (tab === 'favorites' || tab === 'orders')) {
        notify('Vui lòng đăng nhập để xem thông tin cá nhân.', 'info');
        setIsAuthModalOpen(true);
      }
    },
    [currentUser, notify]
  );

  // Auth handlers delegated to AuthContext (Firebase Auth + Firestore users/{uid})
  const handleLogin = useCallback(
    async (email: string, password: string) => {
      const res = await login(email, password);
      if (!res.ok) {
        return { ok: false as const, error: res.error };
      }
      setIsAuthModalOpen(false);
      setAuthResetVersion((v) => v + 1);
      notify(`Xin chào ${res.user.fullName}!`);
      return { ok: true as const, error: null };
    },
    [login, notify]
  );

  const handleGoogleLogin = useCallback(async () => {
    const res = await loginWithGoogle();
    if (!res.ok) {
      return { ok: false as const, error: res.error };
    }
    setIsAuthModalOpen(false);
    setAuthResetVersion((v) => v + 1);
    notify(`Đăng nhập Google thành công! Chào mừng ${res.user.fullName}.`);
    return { ok: true as const, error: null };
  }, [loginWithGoogle, notify]);

  const handleSendRegisterOtp = useCallback(
    async (input: {
      email: string;
      fullName?: string;
    }): Promise<
      | { ok: true; expiresAt: number; normalizedEmail: string }
      | { ok: false; emailError?: string; error?: string }
    > => {
      const email = input.email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, emailError: 'Vui lòng nhập địa chỉ email hợp lệ.' };
      }
      const fullName = (input.fullName ?? '').trim() || email.split('@')[0] || 'Bạn đọc';
      const otpResult = await sendOtpEmail({
        toEmail: email,
        toName: fullName,
        purpose: 'register',
      });
      if (!otpResult.ok) {
        return { ok: false, error: otpResult.error };
      }
      setPendingOtp({
        purpose: 'register',
        code: otpResult.otpCode,
        expiresAt: otpResult.expiresAt,
        email,
        fullName,
      });
      notify(otpResult.noticeMessage, 'success', 4500);
      return { ok: true, expiresAt: otpResult.expiresAt, normalizedEmail: email };
    },
    [notify]
  );

  const handleResendOtp = useCallback(async (): Promise<{
    ok: boolean;
    expiresAt?: number;
    error?: string;
  }> => {
    if (!pendingOtp) {
      return { ok: false, error: 'Phiên xác thực OTP đã kết thúc. Vui lòng thử lại.' };
    }
    const otpResult = await sendOtpEmail({
      toEmail: pendingOtp.email,
      toName: pendingOtp.fullName,
      purpose: pendingOtp.purpose,
    });
    if (!otpResult.ok) {
      return { ok: false, error: otpResult.error };
    }
    setPendingOtp((prev) =>
      prev
        ? {
            ...prev,
            code: otpResult.otpCode,
            expiresAt: otpResult.expiresAt,
          }
        : null
    );
    notify(otpResult.noticeMessage, 'success', 4500);
    return { ok: true, expiresAt: otpResult.expiresAt };
  }, [pendingOtp, notify]);

  const handleCompleteRegister = useCallback(
    async (input: {
      fullName: string;
      email: string;
      otp: string;
      phone: string;
      password: string;
      confirmPassword: string;
    }) => {
      const normalizedEmail = input.email.trim().toLowerCase();
      const trimmedOtp = input.otp.trim();
      if (!pendingOtp || pendingOtp.purpose !== 'register') {
        return {
          ok: false as const,
          fieldErrors: { otp: 'Vui lòng bấm "Gửi mã OTP" và nhập mã 6 số.' },
        };
      }
      if (pendingOtp.email !== normalizedEmail) {
        return {
          ok: false as const,
          fieldErrors: { otp: 'Email đã thay đổi. Vui lòng gửi lại mã OTP.' },
        };
      }
      if (Date.now() > pendingOtp.expiresAt || trimmedOtp !== pendingOtp.code) {
        return {
          ok: false as const,
          fieldErrors: { otp: 'Mã OTP không chính xác hoặc đã hết hạn.' },
        };
      }

      const res = await register({
        fullName: input.fullName,
        email: normalizedEmail,
        password: input.password,
        confirmPassword: input.confirmPassword,
      });
      if (!res.ok) {
        return { ok: false as const, error: res.error };
      }
      setPendingOtp(null);
      setIsAuthModalOpen(false);
      setAuthResetVersion((v) => v + 1);
      notify(`Đăng ký thành công! Chào mừng ${res.user.fullName}.`);
      return { ok: true as const };
    },
    [pendingOtp, register, notify]
  );

  const handleStartForgotPasswordOtp = useCallback(async () => {
    return {
      ok: false as const,
      error: 'Vui lòng liên hệ Quản trị viên Thư Hiên để được hỗ trợ đặt lại mật khẩu Firebase.',
    };
  }, []);

  const handleVerifyForgotPasswordOtp = useCallback(async () => {
    return { ok: false, error: 'Chức năng đặt lại mật khẩu qua OTP tạm ngừng.' };
  }, []);

  const handleClearPendingOtp = useCallback(() => {
    setPendingOtp(null);
  }, []);

  const handleUpdateProfile = useCallback(
    (_fullName: string, _phone: string) => {
      return { ok: true as const, error: null };
    },
    []
  );

  const handleChangeAdminPassword = useCallback(async () => {
    return {
      ok: false as const,
      error: 'Mật khẩu tài khoản Firebase được quản lý trực tiếp trên Firebase Authentication.',
    };
  }, []);

  const handleLogout = useCallback(() => {
    void firebaseLogout();
    void signOutFirebase();
    setPendingOtp(null);
    setAllOrders([]);
    setIsAuthModalOpen(false);
    setAuthResetVersion((v) => v + 1);
    if (activeTab === 'admin') {
      setActiveTabState('store');
    }
    notify('Bạn đã đăng xuất tài khoản.', 'info');
  }, [firebaseLogout, activeTab, notify]);

  // Storefront & Book actions
  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('Tất cả');
    setSortOption('default');
  }, []);

  const handleToggleFavorite = useCallback(
    (bookId: string) => {
      if (!currentUser) {
        notify('Vui lòng đăng nhập để lưu sách yêu thích.', 'info');
        setIsAuthModalOpen(true);
        return;
      }
      setFavoriteIds((prev) => {
        const exists = prev.includes(bookId);
        notify(
          exists ? 'Đã bỏ khỏi danh sách yêu thích.' : 'Đã lưu vào danh sách yêu thích.',
          'info'
        );
        return toggleFavoriteId(prev, bookId);
      });
    },
    [currentUser, notify]
  );

  const handleSubmitReview = useCallback(
    (input: { bookId: string; authorName: string; rating: number; comment: string }) => {
      const authorName = input.authorName.trim() || currentUser?.fullName || '';
      if (authorName.length < 2) {
        return { ok: false as const, error: 'Vui lòng nhập tên người đánh giá.' };
      }
      if (input.comment.trim().length < 4) {
        return { ok: false as const, error: 'Nội dung nhận xét cần có ít nhất 4 ký tự.' };
      }
      const next = addReviewAndRecalculateBook(reviews, books, {
        bookId: input.bookId,
        authorName,
        rating: input.rating,
        comment: input.comment,
      });
      setReviews(next.reviews);
      setBooks(next.books);
      notify('Cảm ơn bạn đã gửi đánh giá cho cuốn sách này.');
      return { ok: true as const, error: null };
    },
    [reviews, books, currentUser, notify]
  );

  // Cart actions
  const handleAddToCart = useCallback(
    (bookId: string, quantity = 1) => {
      const target = books.find((b) => b.id === bookId);
      if (!target) return;
      if (target.stock <= 0) {
        notify(`"${target.title}" hiện đã hết hàng.`, 'error');
        return;
      }
      const result = addItemToCart(cart, bookId, quantity, target.stock);
      if (result.outOfStock) {
        notify(`"${target.title}" hiện đã hết hàng.`, 'error');
        return;
      }
      setCart(result.cart);
      if (result.capped) {
        notify(
          `Chỉ còn ${target.stock} cuốn "${target.title}" trong kho (đã giữ tối đa).`,
          'info'
        );
      } else {
        notify(`Đã thêm "${target.title}" vào giỏ hàng.`);
      }
    },
    [books, cart, notify]
  );

  const handleUpdateCartQty = useCallback(
    (bookId: string, nextQty: number) => {
      const target = books.find((b) => b.id === bookId);
      const maxStock = target ? target.stock : 0;
      const result = updateCartItemQuantity(cart, bookId, nextQty, maxStock);
      setCart(result.cart);
      if (result.capped && target) {
        notify(`Số lượng tối đa còn lại cho "${target.title}" là ${target.stock} cuốn.`, 'info');
      }
    },
    [books, cart, notify]
  );

  const handleRemoveFromCart = useCallback((bookId: string) => {
    setCart((prev) => removeCartItem(prev, bookId));
  }, []);

  const handleApplyCoupon = useCallback((rawCode: string): CouponEvaluation => {
    const result = evaluateCouponCode(rawCode);
    setAppliedCoupon(result.isValid ? result : null);
    return result;
  }, []);

  const handleClearCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  // ---------- FIRESTORE ORDER ACTIONS ----------
  const handlePlaceOrder = useCallback(
    async (customer: CustomerInfo, paymentMethod: PaymentMethod) => {
      if (!currentUser) {
        notify('Vui lòng đăng nhập tài khoản trước khi đặt hàng.', 'info');
        setIsAuthModalOpen(true);
        return { success: false as const, errors: {}, order: null };
      }

      if (cartLineItems.length === 0) {
        return { success: false as const, errors: {}, order: null };
      }

      const validation = validateCustomerCheckout(customer);
      if (!validation.valid) {
        return { success: false as const, errors: validation.errors, order: null };
      }

      const insufficientItem = cartLineItems.find((line) => line.quantity > line.book.stock);
      if (insufficientItem) {
        notify(
          `"${insufficientItem.book.title}" chỉ còn ${insufficientItem.book.stock} cuốn trong kho.`,
          'error'
        );
        return { success: false as const, errors: {}, order: null };
      }

      try {
        const createdOrder = await createOrderInFirestore({
          customerId: currentUser.id,
          customerName: customer.fullName.trim(),
          customerEmail: currentUser.email,
          customerPhone: customer.phone.trim(),
          customerAddress: customer.address.trim(),
          customerNote: customer.note?.trim() || '',
          paymentMethod,
          items: cartLineItems.map((line) => ({
            id: line.book.id,
            title: line.book.title,
            quantity: line.quantity,
            price: line.book.price,
            author: line.book.author,
            coverImage: line.book.coverImage,
          })),
          subtotal: cartTotals.subtotal,
          discountAmount: cartTotals.discountAmount,
          shippingFee: cartTotals.shippingFee,
          couponCode: appliedCoupon?.isValid ? appliedCoupon.code : null,
          totalAmount: cartTotals.total,
        });

        setAllOrders((prev) => [createdOrder, ...prev]);
        setCart([]);
        setAppliedCoupon(null);
        setPendingOrderCode(generateOrderCode());
        notify(`Đặt hàng thành công trên hệ thống (${createdOrder.id}).`, 'success');
        return { success: true as const, errors: {}, order: createdOrder };
      } catch (err) {
        const msg = extractReadableError(err, 'Không thể tạo đơn hàng trên Firestore.');
        notify(`Đặt hàng thất bại: ${msg}`, 'error', 4500);
        return { success: false as const, errors: {}, order: null };
      }
    },
    [currentUser, cartLineItems, cartTotals, appliedCoupon, notify]
  );

  const handleCancelOrder = useCallback(
    async (orderId: string) => {
      if (!currentUser) {
        notify('Vui lòng đăng nhập để hủy đơn hàng.', 'error');
        return;
      }
      const targetOrder = allOrders.find((o) => o.id === orderId);
      if (!targetOrder) return;
      if (targetOrder.userId !== currentUser.id && currentUser.role !== 'admin') {
        notify('Bạn không có quyền hủy đơn hàng này.', 'error');
        return;
      }
      if (targetOrder.status !== 'pending' && currentUser.role !== 'admin') {
        notify('Chỉ có thể hủy đơn hàng đang ở trạng thái "Chờ xác nhận".', 'error');
        return;
      }

      try {
        await updateOrderStatusInFirestore(orderId, 'cancelled', currentUser.id);
        setAllOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
        );
        notify(`Đã hủy đơn ${orderId}.`, 'info');
      } catch (err) {
        const msg = extractReadableError(err, 'Không thể hủy đơn hàng.');
        notify(`Hủy đơn thất bại: ${msg}`, 'error', 4500);
      }
    },
    [allOrders, currentUser, notify]
  );

  const handleUpdateOrderStatus = useCallback(
    async (orderId: string, nextStatus: OrderStatus) => {
      if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'user')) {
        notify('Chỉ Quản trị viên hoặc Nhân viên mới có quyền cập nhật trạng thái đơn hàng.', 'error');
        return;
      }
      const existing = allOrders.find((o) => o.id === orderId);
      if (!existing || existing.status === nextStatus) return;

      try {
        await updateOrderStatusInFirestore(orderId, nextStatus, currentUser.id);
        setAllOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
        );
        notify(`Đã cập nhật đơn ${orderId} sang "${ORDER_STATUS_LABELS[nextStatus]}".`, 'success');
      } catch (err) {
        const msg = extractReadableError(err, 'Không thể cập nhật trạng thái đơn hàng.');
        notify(`Cập nhật thất bại: ${msg}`, 'error', 4500);
      }
    },
    [allOrders, currentUser, notify]
  );

  const handleDeleteOrder = useCallback(
    async (orderId: string) => {
      if (!currentUser || currentUser.role !== 'admin') {
        notify('Chỉ Quản trị viên mới có quyền xóa đơn hàng.', 'error');
        return;
      }
      try {
        await deleteOrderInFirestore(orderId);
        setAllOrders((prev) => prev.filter((o) => o.id !== orderId));
        notify(`Đã xóa đơn hàng ${orderId}.`, 'info');
      } catch (err) {
        const msg = extractReadableError(err, 'Không thể xóa đơn hàng.');
        notify(`Xóa đơn thất bại: ${msg}`, 'error', 4500);
      }
    },
    [currentUser, notify]
  );

  const handleCopyText = useCallback(
    async (label: string, value: string) => {
      const copied = await copyTextToClipboard(value);
      if (copied) {
        notify(`Đã sao chép ${label}.`);
      } else {
        notify(`Không thể tự động sao chép ${label}, vui lòng sao chép thủ công.`, 'error');
      }
    },
    [notify]
  );

  // ---------- FIRESTORE ITEM ACTIONS ----------
  const handleAddBook = useCallback(
    async (form: BookFormData) => {
      if (!currentUser || !isStaffOrAdmin) {
        notify('Bạn không có quyền thêm sách.', 'error');
        return;
      }
      try {
        const created = await createItemInFirestore(form, currentUser.id);
        setBooks((prev) => [created, ...prev]);
        notify(`Đã thêm sách "${created.title}" lên Firestore.`, 'success');
      } catch (err) {
        const msg = extractReadableError(err, 'Không thể thêm sách mới.');
        notify(`Thêm sách thất bại: ${msg}`, 'error', 4500);
      }
    },
    [currentUser, isStaffOrAdmin, notify]
  );

  const handleUpdateBook = useCallback(
    async (bookId: string, form: BookFormData) => {
      if (!currentUser || !isStaffOrAdmin) {
        notify('Bạn không có quyền chỉnh sửa sách.', 'error');
        return;
      }
      try {
        await updateItemInFirestore(bookId, form, currentUser.id, {
          preserveIsPublished: currentUser.role !== 'admin',
        });
        setBooks((prev) =>
          prev.map((b) =>
            b.id === bookId
              ? {
                  ...b,
                  title: form.title.trim(),
                  author: form.author.trim(),
                  category: form.category,
                  price: Math.max(0, Math.round(Number(form.price) || 0)),
                  rating: form.rating,
                  publisher: form.publisher,
                  publishYear: form.publishYear,
                  pages: form.pages,
                  coverImage: form.coverImage,
                  description: form.description,
                  stock: Math.max(0, Math.floor(Number(form.stock) || 0)),
                  isPublished:
                    currentUser.role === 'admin' ? form.isPublished ?? b.isPublished : b.isPublished,
                }
              : b
          )
        );
        setCart((prev) => syncCartWithBookStock(prev, bookId, form.stock));
        notify(`Đã cập nhật thông tin sách "${form.title.trim()}".`, 'success');
      } catch (err) {
        const msg = extractReadableError(err, 'Không thể cập nhật thông tin sách.');
        notify(`Cập nhật sách thất bại: ${msg}`, 'error', 4500);
      }
    },
    [currentUser, isStaffOrAdmin, notify]
  );

  const handleToggleBookPublished = useCallback(
    async (bookId: string) => {
      if (!currentUser || currentUser.role !== 'admin') {
        notify('Chỉ Quản trị viên mới có quyền ẩn/hiện sách.', 'error');
        return;
      }
      const target = books.find((b) => b.id === bookId);
      if (!target) return;
      const nextPublished = !(target.isPublished ?? true);
      try {
        await toggleItemPublishedInFirestore(bookId, nextPublished, currentUser.id);
        setBooks((prev) =>
          prev.map((b) => (b.id === bookId ? { ...b, isPublished: nextPublished } : b))
        );
        notify(
          nextPublished
            ? `Đã hiển thị công khai "${target.title}".`
            : `Đã tạm ẩn "${target.title}" khỏi cửa hàng.`,
          'info'
        );
      } catch (err) {
        const msg = extractReadableError(err, 'Không thể thay đổi trạng thái hiển thị.');
        notify(`Thao tác thất bại: ${msg}`, 'error', 4500);
      }
    },
    [books, currentUser, notify]
  );

  const handleDeleteBook = useCallback(
    async (bookId: string) => {
      if (!currentUser || currentUser.role !== 'admin') {
        notify('Chỉ Quản trị viên mới có quyền xóa sách.', 'error');
        return;
      }
      const target = books.find((b) => b.id === bookId);
      try {
        await deleteItemInFirestore(bookId);
        setBooks((prev) => prev.filter((b) => b.id !== bookId));
        setCart((prev) => removeDeletedBookFromCart(prev, bookId));
        setFavoriteIds((prev) => prev.filter((id) => id !== bookId));
        if (selectedBookId === bookId) setSelectedBookId(null);
        if (sampleBookId === bookId) setSampleBookId(null);
        if (target) {
          notify(`Đã xóa sách "${target.title}" khỏi Firestore.`, 'info');
        }
      } catch (err) {
        const msg = extractReadableError(err, 'Không thể xóa sách.');
        notify(`Xóa sách thất bại: ${msg}`, 'error', 4500);
      }
    },
    [books, currentUser, selectedBookId, sampleBookId, notify]
  );

  const handleSeedSampleBooks = useCallback(async () => {
    if (!currentUser || currentUser.role !== 'admin') {
      notify('Chỉ Quản trị viên mới có quyền khởi tạo dữ liệu mẫu.', 'error');
      return;
    }
    setSeedingItems(true);
    try {
      const seeded = await seedItemsToFirestore(currentUser.id);
      setBooks(seeded);
      notify(`Đã khởi tạo ${seeded.length} đầu sách mẫu lên Cloud Firestore!`, 'success', 4500);
    } catch (err) {
      const msg = extractReadableError(err, 'Không thể khởi tạo dữ liệu mẫu.');
      notify(`Khởi tạo thất bại: ${msg}`, 'error', 4500);
    } finally {
      setSeedingItems(false);
    }
  }, [currentUser, notify]);

  const handleAddCategory = useCallback(
    (rawName: string) => {
      const result = addCategoryName(categories, rawName);
      if (!result.ok) {
        return { ok: false as const, error: result.error };
      }
      setCategories(result.categories);
      notify(`Đã thêm thể loại "${result.added}".`);
      return { ok: true as const, error: null };
    },
    [categories, notify]
  );

  const handleDeleteCategory = useCallback(
    (categoryName: string) => {
      const result = deleteCategoryName(categories, categoryName);
      if (!result.ok) {
        notify(result.error, 'error');
        return;
      }
      setCategories(result.categories);
      if (selectedCategory === categoryName) {
        setSelectedCategory('Tất cả');
      }
      notify(`Đã xóa thể loại "${categoryName}".`, 'info');
    },
    [categories, selectedCategory, notify]
  );

  const handleResetDemoData = useCallback(() => {
    void handleSeedSampleBooks();
  }, [handleSeedSampleBooks]);

  return {
    // Data state
    books,
    itemsLoading,
    itemsError,
    seedingItems,
    publishedBooks,
    categories,
    filteredBooks,
    favoriteIds,
    favoriteBooks,
    selectedBook,
    sampleBook,
    samplePages,
    reviews,
    selectedBookReviews,
    cartLineItems,
    cartTotals,
    userOrders,
    allOrders,
    ordersLoading,
    ordersError,
    appliedCoupon,
    toast,
    currentUser,
    adminStats,

    // UI state
    activeTab,
    searchQuery,
    selectedCategory,
    sortOption,
    isCartOpen,
    isAuthModalOpen,
    authResetVersion,
    pendingOrderCode,

    // Setters & Handlers
    setActiveTab,
    setSearchQuery,
    setSelectedCategory,
    setSortOption,
    setSelectedBookId,
    setSampleBookId,
    setIsCartOpen,
    setIsAuthModalOpen,
    notify,
    dismissToast: () => setToast(null),
    refreshItems,
    refreshOrders,

    handleLogin,
    handleGoogleLogin,
    handleSendRegisterOtp,
    handleResendOtp,
    handleCompleteRegister,
    handleStartForgotPasswordOtp,
    handleVerifyForgotPasswordOtp,
    handleClearPendingOtp,
    handleUpdateProfile,
    handleChangeAdminPassword,
    handleLogout,
    resetFilters,
    handleToggleFavorite,
    handleSubmitReview,
    handleAddToCart,
    handleUpdateCartQty,
    handleRemoveFromCart,
    handleApplyCoupon,
    handleClearCoupon,
    handlePlaceOrder,
    handleCancelOrder,
    handleCopyText,
    getVietQrPaymentInfo: buildVietQrPaymentInfo,
    handleAddBook,
    handleUpdateBook,
    handleToggleBookPublished,
    handleDeleteBook,
    handleSeedSampleBooks,
    handleAddCategory,
    handleDeleteCategory,
    handleUpdateOrderStatus,
    handleDeleteOrder,
    handleResetDemoData,
  };
}
