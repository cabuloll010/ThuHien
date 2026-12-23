import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { useBookStoreController } from './controllers/useBookStoreController';
import { BookCategory } from './models/types';
import { AdminDashboardView } from './views/AdminDashboardView';
import { AdminUsersView } from './views/AdminUsersView';
import { AuthModal } from './views/AuthModal';
import { BrandLogo } from './views/BrandLogo';
import { CartDrawer } from './views/CartDrawer';
import { CheckoutPage } from './views/CheckoutPage';
import { ForbiddenPage } from './views/ForbiddenPage';
import { Header } from './views/Header';
import { ItemDetailPage } from './views/ItemDetailPage';
import { ItemsManagementView } from './views/ItemsManagementView';
import { LoginPage } from './views/LoginPage';
import { OrdersManagementView } from './views/OrdersManagementView';
import { OrdersView } from './views/OrdersView';
import { ProfilePage } from './views/ProfilePage';
import { ProtectedRoute } from './views/ProtectedRoute';
import { ReadSampleModal } from './views/ReadSampleModal';
import { RegisterPage } from './views/RegisterPage';
import { StaffDashboardView } from './views/StaffDashboardView';
import { StorefrontView } from './views/StorefrontView';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function AppContent() {
  const controller = useBookStoreController();
  const navigate = useNavigate();
  const [authModalMode] = useState<'auth' | 'profile'>('auth');

  const openAuthPage = () => {
    navigate('/login');
  };

  const closeAuthDialog = useCallback(() => {
    controller.setIsAuthModalOpen(false);
    controller.handleClearPendingOtp();
  }, [controller.setIsAuthModalOpen, controller.handleClearPendingOtp]);

  const handleFooterCategory = (category: BookCategory) => {
    controller.setSelectedCategory(category);
    navigate('/products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAppLogout = () => {
    controller.handleLogout();
    navigate('/', { replace: true });
  };

  const handleSelectBook = (bookId: string) => {
    navigate(`/items/${bookId}`);
  };

  const featuredHeroBooks = controller.publishedBooks.filter((b) => b.featured);
  const heroShowcaseBooks =
    featuredHeroBooks.length >= 2 ? featuredHeroBooks : controller.publishedBooks.slice(0, 2);

  const storefrontElement = (
    <StorefrontView
      books={controller.filteredBooks}
      categories={controller.categories}
      featuredBooks={heroShowcaseBooks}
      totalCatalogCount={controller.publishedBooks.length}
      loading={controller.itemsLoading}
      favoriteIds={controller.favoriteIds}
      searchQuery={controller.searchQuery}
      selectedCategory={controller.selectedCategory}
      sortOption={controller.sortOption}
      onSearchChange={controller.setSearchQuery}
      onCategoryChange={controller.setSelectedCategory}
      onSortChange={controller.setSortOption}
      onResetFilters={controller.resetFilters}
      onSelectBook={handleSelectBook}
      onReadSample={controller.setSampleBookId}
      onAddToCart={(bookId) => controller.handleAddToCart(bookId, 1)}
      onToggleFavorite={controller.handleToggleFavorite}
    />
  );

  return (
    <MotionConfig reducedMotion="user">
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1E293B]">
        <Header
          cartCount={controller.cartTotals.itemCount}
          ordersCount={controller.userOrders.length}
          currentUser={controller.currentUser}
          onOpenCart={() => controller.setIsCartOpen(true)}
          onLogout={handleAppLogout}
        />

        <main className="flex-1">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={storefrontElement} />
            <Route path="/products" element={storefrontElement} />
            <Route
              path="/items/:id"
              element={
                <ItemDetailPage
                  books={controller.publishedBooks}
                  reviews={controller.reviews}
                  favoriteIds={controller.favoriteIds}
                  currentUser={controller.currentUser}
                  onAddToCart={controller.handleAddToCart}
                  onReadSample={controller.setSampleBookId}
                  onToggleFavorite={controller.handleToggleFavorite}
                  onSubmitReview={controller.handleSubmitReview}
                />
              }
            />
            <Route
              path="/login"
              element={
                <LoginPage onSuccessNotify={(msg) => controller.notify(msg, 'success')} />
              }
            />
            <Route
              path="/register"
              element={
                <RegisterPage onSuccessNotify={(msg) => controller.notify(msg, 'success')} />
              }
            />
            <Route path="/403" element={<ForbiddenPage />} />

            {/* Customer Routes (customer, user, admin) */}
            <Route
              path="/checkout"
              element={
                <ProtectedRoute
                  allowedRoles={['customer', 'user', 'admin']}
                  onLogout={handleAppLogout}
                >
                  <CheckoutPage
                    currentUser={controller.currentUser}
                    lineItems={controller.cartLineItems}
                    totals={controller.cartTotals}
                    appliedCoupon={controller.appliedCoupon}
                    pendingOrderCode={controller.pendingOrderCode}
                    getVietQrPaymentInfo={controller.getVietQrPaymentInfo}
                    onCopyField={controller.handleCopyText}
                    onApplyCoupon={controller.handleApplyCoupon}
                    onClearCoupon={controller.handleClearCoupon}
                    onPlaceOrder={controller.handlePlaceOrder}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-orders"
              element={
                <ProtectedRoute
                  allowedRoles={['customer', 'user', 'admin']}
                  onLogout={handleAppLogout}
                >
                  <OrdersView
                    currentUser={controller.currentUser}
                    orders={controller.userOrders}
                    loading={controller.ordersLoading}
                    getVietQrPaymentInfo={controller.getVietQrPaymentInfo}
                    onCopyField={controller.handleCopyText}
                    onCancelOrder={controller.handleCancelOrder}
                    onGoToStore={() => navigate('/products')}
                    onOpenAuth={openAuthPage}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute
                  allowedRoles={['customer', 'user', 'admin']}
                  onLogout={handleAppLogout}
                >
                  <ProfilePage
                    currentUser={controller.currentUser}
                    onUpdateProfile={controller.handleUpdateProfile}
                    onNotify={controller.notify}
                  />
                </ProtectedRoute>
              }
            />

            {/* Staff Routes (user, admin) */}
            <Route
              path="/staff/dashboard"
              element={
                <ProtectedRoute allowedRoles={['user', 'admin']} onLogout={handleAppLogout}>
                  <StaffDashboardView
                    currentUser={controller.currentUser}
                    books={controller.books}
                    orders={controller.allOrders}
                    onUpdateOrderStatus={controller.handleUpdateOrderStatus}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff/items"
              element={
                <ProtectedRoute allowedRoles={['user', 'admin']} onLogout={handleAppLogout}>
                  <ItemsManagementView
                    mode="staff"
                    books={controller.books}
                    categories={controller.categories}
                    loading={controller.itemsLoading}
                    canDelete={false}
                    canTogglePublish={false}
                    onAddBook={controller.handleAddBook}
                    onUpdateBook={controller.handleUpdateBook}
                    onDeleteBook={controller.handleDeleteBook}
                    onTogglePublished={controller.handleToggleBookPublished}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff/orders"
              element={
                <ProtectedRoute allowedRoles={['user', 'admin']} onLogout={handleAppLogout}>
                  <OrdersManagementView
                    title="Xử lý đơn hàng"
                    subtitle="Xác nhận, xử lý và cập nhật tiến độ đơn hàng trên Cloud Firestore."
                    orders={controller.allOrders}
                    loading={controller.ordersLoading}
                    canDelete={false}
                    onUpdateOrderStatus={controller.handleUpdateOrderStatus}
                  />
                </ProtectedRoute>
              }
            />

            {/* Admin Only Routes (admin) */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']} onLogout={handleAppLogout}>
                  <AdminDashboardView
                    books={controller.books}
                    orders={controller.allOrders}
                    itemsLoading={controller.itemsLoading}
                    ordersLoading={controller.ordersLoading}
                    onRefresh={async () => {
                      await Promise.all([controller.refreshItems(), controller.refreshOrders()]);
                    }}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin']} onLogout={handleAppLogout}>
                  <AdminUsersView onNotify={controller.notify} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/items"
              element={
                <ProtectedRoute allowedRoles={['admin']} onLogout={handleAppLogout}>
                  <ItemsManagementView
                    mode="admin"
                    books={controller.books}
                    categories={controller.categories}
                    loading={controller.itemsLoading}
                    seeding={controller.seedingItems}
                    canDelete={true}
                    canTogglePublish={true}
                    onAddBook={controller.handleAddBook}
                    onUpdateBook={controller.handleUpdateBook}
                    onDeleteBook={controller.handleDeleteBook}
                    onTogglePublished={controller.handleToggleBookPublished}
                    onSeedBooks={controller.handleSeedSampleBooks}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute allowedRoles={['admin']} onLogout={handleAppLogout}>
                  <OrdersManagementView
                    title="Quản lý đơn hàng"
                    subtitle="Theo dõi, xử lý, hủy hoặc xóa đơn hàng lỗi trên Cloud Firestore."
                    orders={controller.allOrders}
                    loading={controller.ordersLoading}
                    canDelete={true}
                    onUpdateOrderStatus={controller.handleUpdateOrderStatus}
                    onDeleteOrder={controller.handleDeleteOrder}
                  />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Refined 4-Column Editorial Footer */}
        <footer className="border-t border-[#E6DFD3] bg-[#F3EFE8]/85 text-[#475569]">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <div className="mb-3 inline-flex items-center gap-2.5">
                  <BrandLogo className="h-6 w-6 shrink-0" />
                  <p className="font-editorial text-xl font-bold text-[#1E293B]">Thư Hiên</p>
                </div>
                <p className="text-sm leading-relaxed text-[#475569]">
                  Không gian sách chọn lọc trực tuyến, đồng hành cùng những người yêu văn chương,
                  tri thức và sự tĩnh tại.
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-xs font-semibold tracking-wider text-[#1E293B] uppercase">
                  Danh mục sách
                </h3>
                <ul className="space-y-2 text-sm">
                  {controller.categories.map((category) => (
                    <li key={category}>
                      <button
                        type="button"
                        onClick={() => handleFooterCategory(category)}
                        className="cursor-pointer transition-colors hover:text-[#B45309]"
                      >
                        {category}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-3 text-xs font-semibold tracking-wider text-[#1E293B] uppercase">
                  Dịch vụ bạn đọc
                </h3>
                <ul className="space-y-2 text-sm">
                  <li>
                    <button
                      type="button"
                      onClick={() => controller.setIsCartOpen(true)}
                      className="cursor-pointer transition-colors hover:text-[#B45309]"
                    >
                      Giỏ hàng &amp; Thanh toán
                    </button>
                  </li>
                  <li>
                    <Link to="/products" className="transition-colors hover:text-[#B45309]">
                      Khám phá kho sách
                    </Link>
                  </li>
                  <li>
                    <Link to="/my-orders" className="transition-colors hover:text-[#B45309]">
                      Theo dõi đơn hàng
                    </Link>
                  </li>
                  <li>
                    <span className="text-[#64748B]">Ưu đãi mã SACH10 (-10%)</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="mb-3 text-xs font-semibold tracking-wider text-[#1E293B] uppercase">
                  Liên hệ Thư Hiên
                </h3>
                <ul className="space-y-2 text-sm">
                  <li>24 Tràng Tiền, Hoàn Kiếm, Hà Nội</li>
                  <li className="tabular-nums">Hotline: 1900 6868</li>
                  <li>Email: chamsoc@thuhien.vn</li>
                  <li>Mở cửa: 08:30 – 21:30 hằng ngày</li>
                </ul>
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-2 border-t border-[#E6DFD3] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between">
              <p>© 2026 Nhà Sách Thư Hiên. Bảo lưu mọi quyền.</p>
              <p>Miễn phí vận chuyển cho đơn từ 300.000 đ</p>
            </div>
          </div>
        </footer>

        <ReadSampleModal
          book={controller.sampleBook}
          pages={controller.samplePages}
          onClose={() => controller.setSampleBookId(null)}
          onAddToCart={controller.handleAddToCart}
        />

        <AuthModal
          isOpen={controller.isAuthModalOpen}
          initialView={authModalMode}
          resetVersion={controller.authResetVersion}
          currentUser={controller.currentUser}
          onClose={closeAuthDialog}
          onAuthSuccess={(_user, message) => {
            controller.setIsAuthModalOpen(false);
            controller.notify(message, 'success');
          }}
          onSendRegisterOtp={controller.handleSendRegisterOtp}
          onCompleteRegister={controller.handleCompleteRegister}
          onStartForgotPasswordOtp={controller.handleStartForgotPasswordOtp}
          onVerifyForgotPasswordOtp={controller.handleVerifyForgotPasswordOtp}
          onResendOtp={controller.handleResendOtp}
          onClearPendingOtp={controller.handleClearPendingOtp}
          onUpdateProfile={controller.handleUpdateProfile}
        />

        <CartDrawer
          isOpen={controller.isCartOpen}
          currentUser={controller.currentUser}
          lineItems={controller.cartLineItems}
          totals={controller.cartTotals}
          appliedCoupon={controller.appliedCoupon}
          pendingOrderCode={controller.pendingOrderCode}
          getVietQrPaymentInfo={controller.getVietQrPaymentInfo}
          onCopyField={controller.handleCopyText}
          onClose={() => controller.setIsCartOpen(false)}
          onOpenAuth={() => {
            controller.setIsCartOpen(false);
            openAuthPage();
          }}
          onUpdateQty={controller.handleUpdateCartQty}
          onRemoveItem={controller.handleRemoveFromCart}
          onApplyCoupon={controller.handleApplyCoupon}
          onClearCoupon={controller.handleClearCoupon}
          onPlaceOrder={controller.handlePlaceOrder}
          onGoToOrders={() => {
            controller.setIsCartOpen(false);
            navigate('/my-orders');
          }}
        />

        <AnimatePresence>
          {controller.toast && (
            <motion.div
              key={controller.toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="status"
              aria-live="polite"
              className="fixed right-4 bottom-4 z-50 flex max-w-sm items-center gap-3 rounded-lg border border-[#334155] bg-[#1E293B] px-4 py-3 text-sm text-[#FAF8F5] shadow-xl sm:right-6 sm:bottom-6"
            >
              {controller.toast.tone === 'success' && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              )}
              {controller.toast.tone === 'info' && (
                <Info className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              )}
              {controller.toast.tone === 'error' && (
                <AlertCircle className="h-4 w-4 shrink-0 text-[#FCA5A5]" aria-hidden="true" />
              )}
              <span className="flex-1">{controller.toast.message}</span>
              <button
                type="button"
                onClick={controller.dismissToast}
                aria-label="Đóng thông báo"
                className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[#94A3B8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
