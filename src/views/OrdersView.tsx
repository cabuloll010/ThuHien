import { CheckCircle2, Clock, KeyRound, Loader2, Package, QrCode, Truck, XCircle } from 'lucide-react';
import { useState } from 'react';
import { formatOrderDate, formatVnd } from '../controllers/formatters';
import { AuthSession, ORDER_STATUS_LABELS, Order, OrderStatus, VietQrPaymentInfo } from '../models/types';
import { BookCover } from './BookCover';
import { VietQrPaymentCard } from './VietQrPaymentCard';

interface OrdersViewProps {
  currentUser: AuthSession | null;
  orders: Order[];
  loading?: boolean;
  getVietQrPaymentInfo: (orderId: string, amount: number) => VietQrPaymentInfo;
  onCopyField: (label: string, value: string) => void;
  onCancelOrder: (orderId: string) => void;
  onGoToStore: () => void;
  onOpenAuth: () => void;
}

function StatusIndicator({ status }: { status: OrderStatus }) {
  if (status === 'cancelled') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#FECACA] bg-[#FEE2E2]/80 px-2.5 py-1 text-xs font-semibold text-[#B91C1C]">
        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{ORDER_STATUS_LABELS[status]}</span>
      </span>
    );
  }
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#86EFAC] bg-[#DCFCE7]/80 px-2.5 py-1 text-xs font-semibold text-[#15803D]">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{ORDER_STATUS_LABELS[status]}</span>
      </span>
    );
  }
  if (status === 'processing') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#F59E0B]/40 bg-[#FEF3C7]/80 px-2.5 py-1 text-xs font-semibold text-[#B45309]">
        <Truck className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{ORDER_STATUS_LABELS[status]}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#F1F5F9] px-2.5 py-1 text-xs font-semibold text-[#475569]">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{ORDER_STATUS_LABELS[status]}</span>
    </span>
  );
}

export function OrdersView({
  currentUser,
  orders,
  loading,
  getVietQrPaymentInfo,
  onCopyField,
  onCancelOrder,
  onGoToStore,
  onOpenAuth,
}: OrdersViewProps) {
  const [expandedQrOrderId, setExpandedQrOrderId] = useState<string | null>(null);
  const [confirmCancelOrderId, setConfirmCancelOrderId] = useState<string | null>(null);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8 border-b border-[#E6DFD3] pb-6">
        <h1 className="font-editorial text-3xl font-bold text-[#1E293B]">
          Đơn hàng của tôi
        </h1>
        <p className="mt-1.5 text-sm text-[#475569]">
          {currentUser
            ? 'Theo dõi lịch sử mua sách và trạng thái giao hàng của riêng tài khoản bạn.'
            : 'Đăng nhập để theo dõi lịch sử đặt sách và trạng thái giao hàng của bạn.'}
        </p>
      </div>

      {!currentUser ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-[#E6DFD3] bg-[#F3EFE8]/60 px-6 py-16 text-center">
          <Package className="mb-3 h-10 w-10 text-[#B45309]/70" aria-hidden="true" />
          <p className="font-editorial mb-2 text-xl font-semibold text-[#1E293B]">
            Vui lòng đăng nhập để xem đơn hàng
          </p>
          <p className="mb-6 max-w-md text-sm text-[#475569]">
            Mỗi tài khoản quản lý lịch sử đơn hàng độc lập. Hãy đăng nhập hoặc tạo tài khoản mới để
            xem và theo dõi đơn sách của bạn.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#B45309] px-5 py-2 text-sm font-semibold text-[#FAF8F5] hover:bg-[#92400E]"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>Đăng nhập ngay</span>
          </button>
        </div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-[#E6DFD3] bg-[#F3EFE8]/60 px-6 py-16 text-center">
          <Loader2 className="mb-3 h-7 w-7 animate-spin text-[#B45309]" aria-hidden="true" />
          <p className="text-sm text-[#475569]">Đang tải đơn hàng từ Cloud Firestore...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-[#E6DFD3] bg-[#F3EFE8]/60 px-6 py-16 text-center">
          <Package className="mb-3 h-10 w-10 text-[#CBD5E1]" aria-hidden="true" />
          <p className="font-editorial mb-2 text-xl font-semibold text-[#1E293B]">
            Bạn chưa có đơn hàng nào
          </p>
          <p className="mb-6 max-w-md text-sm text-[#475569]">
            Hãy chọn sách vào giỏ và hoàn tất thanh toán để theo dõi đơn hàng tại đây.
          </p>
          <button
            type="button"
            onClick={onGoToStore}
            className="inline-flex h-10 cursor-pointer items-center rounded-lg bg-[#B45309] px-5 py-2 text-sm font-semibold text-[#FAF8F5] hover:bg-[#92400E]"
          >
            Đi tới cửa hàng
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const canShowQr =
              order.paymentMethod === 'Chuyển khoản' && order.status === 'pending';
            const isQrExpanded = expandedQrOrderId === order.id;

            return (
              <article
                key={order.id}
                className="rounded-xl border border-[#E6DFD3] bg-[#FAF8F5] p-5 sm:p-6"
              >
                {/* Order Meta Header */}
                <div className="mb-5 flex flex-col gap-3 border-b border-[#E6DFD3] pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-semibold text-[#1E293B]">Mã đơn: {order.id}</span>
                      <span aria-hidden="true" className="text-[#94A3B8]">
                        ·
                      </span>
                      <span className="tabular-nums text-[#475569]">
                        {formatOrderDate(order.createdAt)}
                      </span>
                      <span aria-hidden="true" className="text-[#94A3B8]">
                        ·
                      </span>
                      <span className="text-[#475569]">{order.paymentMethod}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {order.customer.fullName} · {order.customer.phone} · {order.customer.address}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {canShowQr && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedQrOrderId((prev) => (prev === order.id ? null : order.id))
                        }
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#B45309]/40 bg-[#F3EFE8] px-3 text-xs font-medium text-[#B45309] transition-colors hover:bg-[#B45309] hover:text-[#FAF8F5]"
                      >
                        <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isQrExpanded ? 'Ẩn mã QR' : 'Xem mã QR thanh toán'}</span>
                      </button>
                    )}
                    {order.status === 'pending' &&
                      (confirmCancelOrderId === order.id ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onCancelOrder(order.id);
                              setConfirmCancelOrderId(null);
                              if (expandedQrOrderId === order.id) {
                                setExpandedQrOrderId(null);
                              }
                            }}
                            className="inline-flex h-9 cursor-pointer items-center rounded-lg bg-[#B91C1C] px-3 text-xs font-semibold text-white hover:bg-[#991B1B]"
                          >
                            Xác nhận hủy
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelOrderId(null)}
                            className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#E6DFD3] px-3 text-xs font-medium text-[#475569] hover:text-[#1E293B]"
                          >
                            Không
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelOrderId(order.id)}
                          className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#B91C1C]/35 px-3 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#B91C1C] hover:text-white"
                        >
                          Hủy đơn
                        </button>
                      ))}
                    <StatusIndicator status={order.status} />
                  </div>
                </div>

                {/* Expandable VietQR Panel for Bank Transfer Orders */}
                {canShowQr && isQrExpanded && (
                  <div className="mb-5">
                    <VietQrPaymentCard
                      paymentInfo={getVietQrPaymentInfo(order.id, order.total)}
                      onCopyField={onCopyField}
                    />
                  </div>
                )}

                {/* Order Items */}
                <ul className="divide-y divide-[#E6DFD3]/70">
                  {order.items.map((item) => (
                    <li
                      key={`${order.id}-${item.bookId}`}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="aspect-[2/3] w-12 shrink-0 overflow-hidden rounded bg-[#F3EFE8] shadow-sm">
                          <BookCover
                            title={item.title}
                            author={item.author}
                            coverImage={item.coverImage}
                            compact
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-editorial truncate text-sm font-semibold text-[#1E293B]">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {item.author} · SL:{' '}
                            <span className="tabular-nums font-medium">{item.quantity}</span>
                          </p>
                        </div>
                      </div>

                      <span className="tabular-nums shrink-0 text-sm font-medium text-[#1E293B]">
                        {formatVnd(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Totals Summary */}
                <div className="mt-4 flex flex-col items-end gap-1 border-t border-[#E6DFD3] pt-4 text-sm">
                  <div className="flex w-full max-w-xs justify-between text-[#475569]">
                    <span>Tạm tính</span>
                    <span className="tabular-nums">{formatVnd(order.subtotal)}</span>
                  </div>
                  {order.discountAmount > 0 && (
                    <div className="flex w-full max-w-xs justify-between text-[#B45309]">
                      <span>Giảm giá ({order.couponCode})</span>
                      <span className="tabular-nums">-{formatVnd(order.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex w-full max-w-xs justify-between text-[#475569]">
                    <span>Phí vận chuyển</span>
                    <span className="tabular-nums">
                      {order.shippingFee === 0 ? 'Miễn phí' : formatVnd(order.shippingFee)}
                    </span>
                  </div>
                  <div className="mt-1 flex w-full max-w-xs justify-between border-t border-[#E6DFD3] pt-2 text-base font-bold text-[#1E293B]">
                    <span>Tổng thanh toán</span>
                    <span className="tabular-nums text-[#B45309]">{formatVnd(order.total)}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
