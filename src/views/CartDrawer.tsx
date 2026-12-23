import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  KeyRound,
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  buildFormattedVietnamAddress,
  loadVietnamAddressTree,
} from '../controllers/addressController';
import { isValidVietnamesePhone } from '../controllers/crypto';
import { formatVnd } from '../controllers/formatters';
import {
  AuthSession,
  CartLineItem,
  CartTotals,
  CouponEvaluation,
  CustomerInfo,
  Order,
  PaymentMethod,
  VietQrPaymentInfo,
} from '../models/types';
import {
  FALLBACK_VIETNAM_PROVINCES,
  ProvinceOption,
  StructuredAddressSelection,
} from '../models/vietnamAddress';
import { BookCover } from './BookCover';
import { VietQrPaymentCard } from './VietQrPaymentCard';

interface CartDrawerProps {
  isOpen: boolean;
  currentUser: AuthSession | null;
  lineItems: CartLineItem[];
  totals: CartTotals;
  appliedCoupon: CouponEvaluation | null;
  pendingOrderCode: string;
  getVietQrPaymentInfo: (orderId: string, amount: number) => VietQrPaymentInfo;
  onCopyField: (label: string, value: string) => void;
  onClose: () => void;
  onOpenAuth: () => void;
  onUpdateQty: (bookId: string, nextQty: number) => void;
  onRemoveItem: (bookId: string) => void;
  onApplyCoupon: (code: string) => CouponEvaluation;
  onClearCoupon: () => void;
  onPlaceOrder: (
    customer: CustomerInfo,
    paymentMethod: PaymentMethod
  ) => Promise<{
    success: boolean;
    errors: Partial<Record<keyof CustomerInfo, string>>;
    order: Order | null;
  }>;
  onGoToOrders: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

export function CartDrawer({
  isOpen,
  currentUser,
  lineItems,
  totals,
  appliedCoupon,
  pendingOrderCode,
  getVietQrPaymentInfo,
  onCopyField,
  onClose,
  onOpenAuth,
  onUpdateQty,
  onRemoveItem,
  onApplyCoupon,
  onClearCoupon,
  onPlaceOrder,
  onGoToOrders,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [couponError, setCouponError] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');

  // 3-level Vietnam administrative address state
  const [provinces, setProvinces] = useState<ProvinceOption[]>(FALLBACK_VIETNAM_PROVINCES);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [addressSelection, setAddressSelection] = useState<StructuredAddressSelection>({
    provinceCode: '',
    districtCode: '',
    wardCode: '',
    streetAddress: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof CustomerInfo, string>>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Fetch full Vietnam administrative tree when checkout step opens
  useEffect(() => {
    if (!isOpen || step !== 'checkout') return;
    let active = true;
    setIsLoadingAddress(true);
    void loadVietnamAddressTree().then((res) => {
      if (!active) return;
      setProvinces(res.provinces);
      setIsLoadingAddress(false);
    });
    return () => {
      active = false;
    };
  }, [isOpen, step]);

  // Auto-fill name and phone from logged-in account & handle Escape
  useEffect(() => {
    if (!isOpen) {
      if (step === 'confirmed') {
        setStep('cart');
        setConfirmedOrder(null);
      }
      return;
    }

    if (currentUser) {
      setFullName((prev) => (prev.trim() ? prev : currentUser.fullName));
      if (currentUser.phone) {
        setPhone((prev) => (prev.trim() ? prev : currentUser.phone ?? ''));
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, step, currentUser, onClose]);

  const selectedProvince = useMemo(
    () => provinces.find((p) => String(p.code) === addressSelection.provinceCode) ?? null,
    [provinces, addressSelection.provinceCode]
  );

  const availableDistricts = selectedProvince?.districts ?? [];

  const selectedDistrict = useMemo(
    () =>
      availableDistricts.find((d) => String(d.code) === addressSelection.districtCode) ?? null,
    [availableDistricts, addressSelection.districtCode]
  );

  const availableWards = selectedDistrict?.wards ?? [];

  const formattedAddress = useMemo(
    () => buildFormattedVietnamAddress(provinces, addressSelection),
    [provinces, addressSelection]
  );

  const handleCouponSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onApplyCoupon(couponInput);
    setCouponFeedback(res.message);
    setCouponError(!res.isValid);
  };

  const handleProceedToCheckout = () => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    setStep('checkout');
  };

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const localErrors: Partial<Record<keyof CustomerInfo, string>> = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      localErrors.fullName = 'Vui lòng nhập họ và tên đầy đủ.';
    }
    if (!isValidVietnamesePhone(phone)) {
      localErrors.phone =
        'Số điện thoại không hợp lệ (bắt đầu bằng 03, 05, 07, 08, 09 hoặc +84, đủ 10 chữ số).';
    }
    if (!formattedAddress) {
      localErrors.address =
        'Vui lòng chọn đủ Tỉnh/Thành, Quận/Huyện, Phường/Xã và nhập số nhà, tên đường.';
    }

    if (Object.keys(localErrors).length > 0) {
      setFormErrors(localErrors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await onPlaceOrder(
        {
          fullName,
          phone,
          address: formattedAddress,
          note,
        },
        paymentMethod
      );

      if (!result.success) {
        setFormErrors(result.errors);
        return;
      }

      setFormErrors({});
      setConfirmedOrder(result.order);
      setFullName('');
      setPhone('');
      setNote('');
      setAddressSelection({
        provinceCode: '',
        districtCode: '',
        wardCode: '',
        streetAddress: '',
      });
      setCouponInput('');
      setCouponFeedback(null);
      setStep('confirmed');
    } finally {
      setSubmitting(false);
    }
  };

  const remainingForFreeShip = Math.max(
    0,
    totals.freeShippingThreshold - (totals.subtotal - totals.discountAmount)
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cart-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#1E293B]/45 backdrop-blur-[3px]"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Giỏ hàng và thanh toán"
        >
          <motion.aside
            key="cart-drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-xl flex-col border-l border-[#E6DFD3] bg-[#FAF8F5] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#E6DFD3] px-6 py-4">
              <div className="flex items-center gap-2.5">
                {step === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    aria-label="Quay lại giỏ hàng"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#475569] hover:bg-[#F3EFE8] hover:text-[#1E293B]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <h2 className="font-editorial text-xl font-bold text-[#1E293B]">
                  {step === 'cart' && `Giỏ hàng (${totals.itemCount})`}
                  {step === 'checkout' && 'Thông tin đặt hàng'}
                  {step === 'confirmed' && 'Đặt hàng thành công'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng giỏ hàng"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#475569] hover:bg-[#F3EFE8] hover:text-[#1E293B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Step 1: Cart View */}
            {step === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5">
                  {lineItems.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                      <ShoppingBag className="mb-3 h-10 w-10 text-[#CBD5E1]" aria-hidden="true" />
                      <p className="font-editorial mb-1 text-lg font-semibold text-[#1E293B]">
                        Giỏ hàng của bạn đang trống
                      </p>
                      <p className="mb-6 max-w-xs text-sm text-[#475569]">
                        Hãy chọn những đầu sách yêu thích từ tủ sách Thư Hiên để thêm vào giỏ.
                      </p>
                      <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-10 cursor-pointer items-center rounded-lg bg-[#B45309] px-5 py-2 text-sm font-medium text-[#FAF8F5] hover:bg-[#92400E]"
                      >
                        Tiếp tục chọn sách
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Free shipping notice */}
                      <div className="rounded-lg border border-[#E6DFD3] bg-[#F3EFE8] px-4 py-3 text-xs text-[#475569]">
                        {remainingForFreeShip === 0 ? (
                          <span>Đơn hàng của bạn được miễn phí vận chuyển toàn quốc.</span>
                        ) : (
                          <span>
                            Mua thêm{' '}
                            <strong className="tabular-nums font-semibold text-[#1E293B]">
                              {formatVnd(remainingForFreeShip)}
                            </strong>{' '}
                            để được miễn phí vận chuyển (mức chuẩn 25.000 đ).
                          </span>
                        )}
                      </div>

                      {/* Line items */}
                      <ul className="divide-y divide-[#E6DFD3]">
                        {lineItems.map(({ book, quantity, lineTotal }) => (
                          <li key={book.id} className="flex gap-4 py-4">
                            <div className="aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-md bg-[#F3EFE8] shadow-sm">
                              <BookCover
                                title={book.title}
                                author={book.author}
                                coverImage={book.coverImage}
                                compact
                                className="h-full w-full"
                              />
                            </div>

                            <div className="flex min-w-0 flex-1 flex-col">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <h3 className="font-editorial truncate text-sm font-semibold text-[#1E293B]">
                                    {book.title}
                                  </h3>
                                  <p className="truncate text-xs text-[#64748B]">
                                    {book.author} · Còn{' '}
                                    <span className="tabular-nums font-medium">{book.stock}</span> cuốn
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => onRemoveItem(book.id)}
                                  aria-label={`Xóa ${book.title} khỏi giỏ hàng`}
                                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#64748B] hover:bg-[#F3EFE8] hover:text-[#B45309]"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>

                              <div className="mt-auto flex items-center justify-between pt-3">
                                <div className="inline-flex h-9 items-center rounded-md border border-[#E6DFD3] bg-[#F3EFE8]">
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(book.id, quantity - 1)}
                                    aria-label={`Giảm số lượng ${book.title}`}
                                    className="inline-flex h-9 w-8 cursor-pointer items-center justify-center text-[#1E293B] hover:bg-[#E6DFD3]"
                                  >
                                    <Minus className="h-3.5 w-3.5" />
                                  </button>
                                  <span className="tabular-nums min-w-[2rem] text-center text-xs font-semibold text-[#1E293B]">
                                    {quantity}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={quantity >= book.stock}
                                    onClick={() => onUpdateQty(book.id, quantity + 1)}
                                    aria-label={`Tăng số lượng ${book.title}`}
                                    className="inline-flex h-9 w-8 cursor-pointer items-center justify-center text-[#1E293B] hover:bg-[#E6DFD3] disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                  </button>
                                </div>

                                <span className="tabular-nums text-sm font-semibold text-[#1E293B]">
                                  {formatVnd(lineTotal)}
                                </span>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {lineItems.length > 0 && (
                  <div className="border-t border-[#E6DFD3] bg-[#F3EFE8]/80 px-6 py-5">
                    {/* Coupon Form */}
                    <form onSubmit={handleCouponSubmit} className="mb-4">
                      <label
                        htmlFor="coupon-code"
                        className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#475569]"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Tag className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                          Mã giảm giá
                        </span>
                        <button
                          type="button"
                          onClick={() => setCouponInput('SACH10')}
                          className="cursor-pointer text-xs font-medium text-[#B45309] underline underline-offset-2 hover:text-[#92400E]"
                        >
                          Dùng mã SACH10 (-10%)
                        </button>
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="coupon-code"
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Nhập mã (VD: SACH10)"
                          className="h-10 flex-1 rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B] uppercase placeholder:normal-case focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                        />
                        {appliedCoupon?.isValid ? (
                          <button
                            type="button"
                            onClick={() => {
                              onClearCoupon();
                              setCouponInput('');
                              setCouponFeedback(null);
                            }}
                            className="h-10 shrink-0 cursor-pointer rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-4 text-xs font-medium text-[#1E293B] hover:bg-[#E6DFD3]"
                          >
                            Gỡ mã
                          </button>
                        ) : (
                          <button
                            type="submit"
                            className="h-10 shrink-0 cursor-pointer rounded-lg border border-[#1E293B] bg-[#FAF8F5] px-4 text-xs font-medium text-[#1E293B] transition-colors hover:bg-[#1E293B] hover:text-[#FAF8F5]"
                          >
                            Áp dụng
                          </button>
                        )}
                      </div>
                      {couponFeedback && (
                        <p
                          className={`mt-1.5 text-xs ${
                            couponError ? 'text-[#B91C1C]' : 'text-[#15803D]'
                          }`}
                        >
                          {couponFeedback}
                        </p>
                      )}
                    </form>

                    {/* Price Breakdown */}
                    <div className="mb-4 space-y-1.5 border-t border-[#E6DFD3] pt-3 text-sm">
                      <div className="flex justify-between text-[#475569]">
                        <span>Tạm tính</span>
                        <span className="tabular-nums text-[#1E293B]">
                          {formatVnd(totals.subtotal)}
                        </span>
                      </div>
                      {totals.discountAmount > 0 && (
                        <div className="flex justify-between text-[#B45309]">
                          <span>Giảm giá ({appliedCoupon?.code})</span>
                          <span className="tabular-nums font-medium">
                            -{formatVnd(totals.discountAmount)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#475569]">
                        <span>Phí vận chuyển</span>
                        <span className="tabular-nums text-[#1E293B]">
                          {totals.shippingFee === 0 ? 'Miễn phí' : formatVnd(totals.shippingFee)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-[#E6DFD3] pt-2 text-base font-bold text-[#1E293B]">
                        <span>Tổng cộng</span>
                        <span className="tabular-nums text-[#B45309]">
                          {formatVnd(totals.total)}
                        </span>
                      </div>
                    </div>

                    {!currentUser && (
                      <p className="mb-2.5 text-center text-xs text-[#64748B]">
                        Đăng nhập tài khoản để lưu đơn hàng vào lịch sử riêng của bạn.
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handleProceedToCheckout}
                      className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E]"
                    >
                      {!currentUser && <KeyRound className="h-4 w-4" aria-hidden="true" />}
                      <span>
                        {currentUser ? 'Tiến hành đặt hàng' : 'Đăng nhập để đặt hàng'}
                      </span>
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Step 2: Checkout Form with VN Phone Validation & 3-Level Address Selector */}
            {step === 'checkout' && (
              <form onSubmit={handleCheckoutSubmit} className="flex flex-1 flex-col overflow-y-auto">
                <div className="flex-1 space-y-4 px-6 py-5">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                    >
                      Họ và tên người nhận <span className="text-[#B45309]">*</span>
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (formErrors.fullName) {
                          setFormErrors((err) => ({ ...err, fullName: undefined }));
                        }
                      }}
                      placeholder="Nguyễn Văn An"
                      className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                    />
                    {formErrors.fullName && (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                        {formErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                    >
                      Số điện thoại (chuẩn Việt Nam) <span className="text-[#B45309]">*</span>
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (formErrors.phone) {
                          setFormErrors((err) => ({ ...err, phone: undefined }));
                        }
                      }}
                      placeholder="0912345678 hoặc +84912345678"
                      className={`h-10 w-full rounded-lg border bg-white/80 px-3 text-sm text-[#1E293B] focus-visible:outline-2 focus-visible:outline-[#B45309] ${
                        formErrors.phone
                          ? 'border-[#B91C1C] focus-visible:border-[#B91C1C]'
                          : 'border-[#E6DFD3] focus-visible:border-[#B45309]'
                      }`}
                    />
                    {formErrors.phone ? (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]">{formErrors.phone}</p>
                    ) : (
                      <p className="mt-1 text-[11px] text-[#64748B]">
                        Đầu số 03, 05, 07, 08, 09 hoặc +84 (đủ 10 chữ số).
                      </p>
                    )}
                  </div>

                  {/* 3-Level Administrative Address Selector */}
                  <div className="space-y-3 rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/55 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E293B]">
                        <MapPin className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                        <span>
                          Địa chỉ giao hàng <span className="text-[#B45309]">*</span>
                        </span>
                      </span>
                      {isLoadingAddress && (
                        <span className="text-[11px] text-[#64748B]">Đang tải tỉnh thành...</span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="addr-province"
                          className="mb-1 block text-xs font-medium text-[#475569]"
                        >
                          Tỉnh / Thành phố
                        </label>
                        <select
                          id="addr-province"
                          value={addressSelection.provinceCode}
                          onChange={(e) => {
                            setAddressSelection((prev) => ({
                              ...prev,
                              provinceCode: e.target.value,
                              districtCode: '',
                              wardCode: '',
                            }));
                            if (formErrors.address) {
                              setFormErrors((err) => ({ ...err, address: undefined }));
                            }
                          }}
                          className="h-10 w-full cursor-pointer rounded-lg border border-[#E6DFD3] bg-white px-2.5 text-xs text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                        >
                          <option value="">Chọn Tỉnh / Thành</option>
                          {provinces.map((p) => (
                            <option key={p.code} value={String(p.code)}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="addr-district"
                          className="mb-1 block text-xs font-medium text-[#475569]"
                        >
                          Quận / Huyện
                        </label>
                        <select
                          id="addr-district"
                          disabled={!selectedProvince}
                          value={addressSelection.districtCode}
                          onChange={(e) => {
                            setAddressSelection((prev) => ({
                              ...prev,
                              districtCode: e.target.value,
                              wardCode: '',
                            }));
                            if (formErrors.address) {
                              setFormErrors((err) => ({ ...err, address: undefined }));
                            }
                          }}
                          className="h-10 w-full cursor-pointer rounded-lg border border-[#E6DFD3] bg-white px-2.5 text-xs text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309] disabled:cursor-not-allowed disabled:bg-[#F3EFE8] disabled:text-[#94A3B8]"
                        >
                          <option value="">Chọn Quận / Huyện</option>
                          {availableDistricts.map((d) => (
                            <option key={d.code} value={String(d.code)}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="addr-ward"
                          className="mb-1 block text-xs font-medium text-[#475569]"
                        >
                          Phường / Xã
                        </label>
                        <select
                          id="addr-ward"
                          disabled={!selectedDistrict}
                          value={addressSelection.wardCode}
                          onChange={(e) => {
                            setAddressSelection((prev) => ({
                              ...prev,
                              wardCode: e.target.value,
                            }));
                            if (formErrors.address) {
                              setFormErrors((err) => ({ ...err, address: undefined }));
                            }
                          }}
                          className="h-10 w-full cursor-pointer rounded-lg border border-[#E6DFD3] bg-white px-2.5 text-xs text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309] disabled:cursor-not-allowed disabled:bg-[#F3EFE8] disabled:text-[#94A3B8]"
                        >
                          <option value="">Chọn Phường / Xã</option>
                          {availableWards.map((w) => (
                            <option key={w.code} value={String(w.code)}>
                              {w.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="addr-street"
                        className="mb-1 block text-xs font-medium text-[#475569]"
                      >
                        Số nhà, tên đường cụ thể
                      </label>
                      <input
                        id="addr-street"
                        type="text"
                        value={addressSelection.streetAddress}
                        onChange={(e) => {
                          setAddressSelection((prev) => ({
                            ...prev,
                            streetAddress: e.target.value,
                          }));
                          if (formErrors.address) {
                            setFormErrors((err) => ({ ...err, address: undefined }));
                          }
                        }}
                        placeholder="Ví dụ: 24 Tràng Tiền"
                        className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                      />
                    </div>

                    {formattedAddress && (
                      <p className="rounded-md border border-[#E6DFD3] bg-[#FAF8F5] px-3 py-2 text-xs text-[#475569]">
                        Địa chỉ hoàn chỉnh:{' '}
                        <strong className="font-medium text-[#1E293B]">{formattedAddress}</strong>
                      </p>
                    )}

                    {formErrors.address && (
                      <p className="text-xs font-medium text-[#B91C1C]">{formErrors.address}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-note"
                      className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                    >
                      Ghi chú giao hàng (tùy chọn)
                    </label>
                    <input
                      id="checkout-note"
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Ví dụ: Giao trong giờ hành chính"
                      className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                    />
                  </div>

                  {/* Payment Method */}
                  <div>
                    <span className="mb-2 block text-sm font-medium text-[#1E293B]">
                      Phương thức thanh toán
                    </span>
                    <div className="grid grid-cols-1 gap-2.5">
                      <label
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                          paymentMethod === 'COD'
                            ? 'border-[#B45309] bg-[#F3EFE8]'
                            : 'border-[#E6DFD3] bg-[#FAF8F5] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="COD"
                          checked={paymentMethod === 'COD'}
                          onChange={() => setPaymentMethod('COD')}
                          className="mt-1 accent-[#B45309]"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#1E293B]">
                            <Truck className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                            <span>Thanh toán khi nhận hàng (COD)</span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#475569]">
                            Kiểm tra sách trước khi thanh toán tiền mặt cho nhân viên giao hàng.
                          </p>
                        </div>
                      </label>

                      <label
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                          paymentMethod === 'Chuyển khoản'
                            ? 'border-[#B45309] bg-[#F3EFE8]'
                            : 'border-[#E6DFD3] bg-[#FAF8F5] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="Chuyển khoản"
                          checked={paymentMethod === 'Chuyển khoản'}
                          onChange={() => setPaymentMethod('Chuyển khoản')}
                          className="mt-1 accent-[#B45309]"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#1E293B]">
                            <CreditCard className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                            <span>Chuyển khoản ngân hàng (VietQR)</span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#475569]">
                            MB Bank · STK: 0987654321 · Chủ TK: BOOKSTORE
                          </p>
                        </div>
                      </label>
                    </div>

                    {paymentMethod === 'Chuyển khoản' && (
                      <div className="mt-3">
                        <VietQrPaymentCard
                          paymentInfo={getVietQrPaymentInfo(pendingOrderCode, totals.total)}
                          onCopyField={onCopyField}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-[#E6DFD3] bg-[#F3EFE8]/80 px-6 py-5">
                  <div className="mb-4 flex items-center justify-between text-sm">
                    <span className="text-[#475569]">
                      Thanh toán ({totals.itemCount} cuốn)
                    </span>
                    <span className="tabular-nums text-lg font-bold text-[#B45309]">
                      {formatVnd(totals.total)}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E] disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    <span>{submitting ? 'Đang gửi đơn hàng...' : 'Xác nhận đặt hàng'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Order Confirmed */}
            {step === 'confirmed' && confirmedOrder && (
              <div className="flex flex-1 flex-col overflow-y-auto px-6 py-8">
                <div className="flex flex-col items-center text-center">
                  <CheckCircle2 className="mb-3 h-12 w-12 text-[#B45309]" aria-hidden="true" />
                  <h3 className="font-editorial mb-2 text-2xl font-bold text-[#1E293B]">
                    Cảm ơn bạn đã đặt sách
                  </h3>
                  <p className="mb-5 max-w-sm text-sm text-[#475569]">
                    Đơn hàng <strong className="text-[#1E293B]">{confirmedOrder.id}</strong> đã được
                    ghi nhận với trạng thái{' '}
                    <strong className="text-[#B45309]">{confirmedOrder.status}</strong>.
                  </p>
                </div>

                <div className="mb-5 w-full rounded-lg border border-[#E6DFD3] bg-[#F3EFE8] p-4 text-left text-sm">
                  <div className="mb-2 flex justify-between gap-4">
                    <span className="shrink-0 text-[#475569]">Người nhận</span>
                    <span className="text-right font-medium text-[#1E293B]">
                      {confirmedOrder.customer.fullName}
                    </span>
                  </div>
                  <div className="mb-2 flex justify-between gap-4">
                    <span className="shrink-0 text-[#475569]">Địa chỉ</span>
                    <span className="text-right text-xs font-medium text-[#1E293B]">
                      {confirmedOrder.customer.address}
                    </span>
                  </div>
                  <div className="mb-2 flex justify-between gap-4">
                    <span className="shrink-0 text-[#475569]">Phương thức</span>
                    <span className="font-medium text-[#1E293B]">
                      {confirmedOrder.paymentMethod}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E6DFD3] pt-2 font-semibold">
                    <span className="text-[#1E293B]">Tổng thanh toán</span>
                    <span className="tabular-nums text-[#B45309]">
                      {formatVnd(confirmedOrder.total)}
                    </span>
                  </div>
                </div>

                {confirmedOrder.paymentMethod === 'Chuyển khoản' && (
                  <div className="mb-6 w-full">
                    <VietQrPaymentCard
                      paymentInfo={getVietQrPaymentInfo(confirmedOrder.id, confirmedOrder.total)}
                      onCopyField={onCopyField}
                    />
                  </div>
                )}

                <div className="mt-auto flex w-full flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToOrders();
                    }}
                    className="h-11 flex-1 cursor-pointer rounded-lg bg-[#B45309] px-4 py-2.5 text-sm font-semibold text-[#FAF8F5] hover:bg-[#92400E]"
                  >
                    Xem Đơn hàng của tôi
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-11 flex-1 cursor-pointer rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-4 py-2.5 text-sm font-medium text-[#1E293B] hover:bg-[#F3EFE8]"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
