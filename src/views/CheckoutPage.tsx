import { ArrowLeft, CheckCircle2, Loader2, ShoppingBag, Tag } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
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
import { BookCover } from './BookCover';
import { VietQrPaymentCard } from './VietQrPaymentCard';

interface CheckoutPageProps {
  currentUser: AuthSession | null;
  lineItems: CartLineItem[];
  totals: CartTotals;
  appliedCoupon: CouponEvaluation | null;
  pendingOrderCode: string;
  getVietQrPaymentInfo: (orderCode: string, amount: number) => VietQrPaymentInfo;
  onCopyField: (label: string, value: string) => void;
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
}

export function CheckoutPage({
  currentUser,
  lineItems,
  totals,
  appliedCoupon,
  pendingOrderCode,
  getVietQrPaymentInfo,
  onCopyField,
  onApplyCoupon,
  onClearCoupon,
  onPlaceOrder,
}: CheckoutPageProps) {
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [couponInput, setCouponInput] = useState(appliedCoupon?.code ?? '');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerInfo, string>>>({});
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (completedOrder) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/70 p-8 text-center">
          <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-[#15803D]" aria-hidden="true" />
          <h1 className="font-editorial mb-2 text-2xl font-bold text-[#1E293B]">
            Đặt hàng thành công
          </h1>
          <p className="mb-1 text-sm text-[#475569]">
            Mã đơn hàng: <strong className="text-[#1E293B]">{completedOrder.id}</strong>
          </p>
          <p className="tabular-nums mb-6 text-sm text-[#475569]">
            Tổng thanh toán:{' '}
            <strong className="text-[#B45309]">{formatVnd(completedOrder.total)}</strong>
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/my-orders"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#B45309] px-5 text-sm font-semibold text-[#FAF8F5] hover:bg-[#92400E]"
            >
              Xem đơn hàng của tôi
            </Link>
            <Link
              to="/products"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-5 text-sm font-medium text-[#1E293B] hover:bg-[#F3EFE8]"
            >
              Tiếp tục mua sách
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (lineItems.length === 0) {
    return (
      <section className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/70 p-8">
          <ShoppingBag className="mx-auto mb-3 h-8 w-8 text-[#B45309]" aria-hidden="true" />
          <h1 className="font-editorial mb-2 text-2xl font-bold text-[#1E293B]">
            Giỏ hàng đang trống
          </h1>
          <p className="mb-6 text-sm text-[#475569]">
            Vui lòng chọn ít nhất một cuốn sách trước khi tiến hành thanh toán.
          </p>
          <Link
            to="/products"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#1E293B] px-5 text-sm font-semibold text-[#FAF8F5] hover:bg-[#B45309]"
          >
            Khám phá kho sách
          </Link>
        </div>
      </section>
    );
  }

  const handleApplyCoupon = () => {
    const res = onApplyCoupon(couponInput);
    setCouponMsg(res.message);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitting(true);
    try {
      const res = await onPlaceOrder({ fullName, phone, address, note }, paymentMethod);
      if (!res.success) {
        setErrors(res.errors);
        return;
      }
      if (res.order) {
        setCompletedOrder(res.order);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const qrInfo = getVietQrPaymentInfo(pendingOrderCode, totals.total);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
      <Link
        to="/products"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#B45309]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Tiếp tục chọn sách</span>
      </Link>

      <h1 className="font-editorial mb-6 text-3xl font-bold text-[#1E293B]">
        Thanh toán đơn hàng
      </h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-6 lg:col-span-7">
          <h2 className="font-editorial text-xl font-bold text-[#1E293B]">Thông tin giao hàng</h2>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#1E293B]">Họ và tên *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
            />
            {errors.fullName && <p className="mt-1 text-xs text-[#B91C1C]">{errors.fullName}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#1E293B]">Số điện thoại *</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0912345678"
              className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
            />
            {errors.phone && <p className="mt-1 text-xs text-[#B91C1C]">{errors.phone}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#1E293B]">Địa chỉ nhận hàng *</label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
              className="w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] p-3 text-sm text-[#1E293B]"
            />
            {errors.address && <p className="mt-1 text-xs text-[#B91C1C]">{errors.address}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#1E293B]">Ghi chú (tùy chọn)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Thời gian nhận hàng hoặc lời nhắn cho người giao"
              className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
            />
          </div>

          <div className="pt-2">
            <p className="mb-2 text-xs font-medium text-[#1E293B]">Phương thức thanh toán</p>
            <div className="grid grid-cols-2 gap-2.5">
              {(['COD', 'Chuyển khoản'] as PaymentMethod[]).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`h-10 cursor-pointer rounded-lg border text-xs font-semibold transition-colors ${
                    paymentMethod === method
                      ? 'border-[#B45309] bg-[#FEF3C7]/60 text-[#B45309]'
                      : 'border-[#E6DFD3] bg-[#FAF8F5] text-[#475569] hover:text-[#1E293B]'
                  }`}
                >
                  {method === 'COD' ? 'Thanh toán khi nhận (COD)' : 'Chuyển khoản VietQR'}
                </button>
              ))}
            </div>
          </div>

          {paymentMethod === 'Chuyển khoản' && (
            <VietQrPaymentCard paymentInfo={qrInfo} onCopyField={onCopyField} />
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>
              {submitting ? 'Đang tạo đơn hàng...' : `Xác nhận đặt hàng (${formatVnd(totals.total)})`}
            </span>
          </button>
        </form>

        <div className="rounded-xl border border-[#E6DFD3] bg-[#FAF8F5] p-6 lg:col-span-5">
          <h2 className="font-editorial mb-4 text-xl font-bold text-[#1E293B]">
            Tóm tắt đơn hàng ({totals.itemCount})
          </h2>

          <ul className="divide-y divide-[#E6DFD3]">
            {lineItems.map((line) => (
              <li key={line.book.id} className="flex gap-3 py-3">
                <BookCover
                  title={line.book.title}
                  author={line.book.author}
                  coverImage={line.book.coverImage}
                  compact
                  className="aspect-[2/3] w-12 shrink-0 rounded"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#1E293B]">{line.book.title}</p>
                  <p className="tabular-nums text-xs text-[#64748B]">
                    {line.quantity} × {formatVnd(line.book.price)}
                  </p>
                </div>
                <p className="tabular-nums text-sm font-semibold text-[#1E293B]">
                  {formatVnd(line.lineTotal)}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex gap-2 border-t border-[#E6DFD3] pt-4">
            <div className="relative flex-1">
              <Tag className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Mã giảm giá (vd: SACH10)"
                className="h-9 w-full rounded-lg border border-[#E6DFD3] bg-[#F3EFE8]/50 pr-3 pl-8 text-xs text-[#1E293B]"
              />
            </div>
            {appliedCoupon ? (
              <button
                type="button"
                onClick={() => {
                  onClearCoupon();
                  setCouponInput('');
                  setCouponMsg(null);
                }}
                className="h-9 cursor-pointer rounded-lg border border-[#E6DFD3] px-3 text-xs font-medium text-[#475569]"
              >
                Gỡ
              </button>
            ) : (
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="h-9 cursor-pointer rounded-lg bg-[#1E293B] px-3 text-xs font-semibold text-[#FAF8F5]"
              >
                Áp dụng
              </button>
            )}
          </div>
          {couponMsg && <p className="mt-1.5 text-xs text-[#475569]">{couponMsg}</p>}

          <dl className="mt-4 space-y-2 border-t border-[#E6DFD3] pt-4 text-sm">
            <div className="flex justify-between text-[#475569]">
              <dt>Tạm tính</dt>
              <dd className="tabular-nums">{formatVnd(totals.subtotal)}</dd>
            </div>
            {totals.discountAmount > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <dt>Giảm giá ({appliedCoupon?.code})</dt>
                <dd className="tabular-nums">−{formatVnd(totals.discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-[#475569]">
              <dt>Vận chuyển</dt>
              <dd className="tabular-nums">
                {totals.shippingFee === 0 ? 'Miễn phí' : formatVnd(totals.shippingFee)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[#E6DFD3] pt-2 text-base font-bold text-[#1E293B]">
              <dt>Tổng cộng</dt>
              <dd className="tabular-nums text-[#B45309]">{formatVnd(totals.total)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
