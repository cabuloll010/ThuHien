import { CheckCircle2, Loader2, Trash2, Truck, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatOrderDate, formatVnd } from '../controllers/formatters';
import { ORDER_STATUS_LABELS, Order, OrderStatus } from '../models/types';

interface OrdersManagementViewProps {
  title: string;
  subtitle: string;
  orders: Order[];
  loading?: boolean;
  canDelete?: boolean;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void | Promise<void>;
  onDeleteOrder?: (orderId: string) => void | Promise<void>;
}

const ORDER_STATUSES: OrderStatus[] = ['pending', 'processing', 'completed', 'cancelled'];

const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  pending: 'border-[#F59E0B]/40 bg-[#FEF3C7]/70 text-[#B45309]',
  processing: 'border-[#93C5FD] bg-[#EFF6FF] text-[#1D4ED8]',
  completed: 'border-[#86EFAC] bg-[#DCFCE7] text-[#166534]',
  cancelled: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
};

export function OrdersManagementView({
  title,
  subtitle,
  orders,
  loading = false,
  canDelete = false,
  onUpdateOrderStatus,
  onDeleteOrder,
}: OrdersManagementViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredOrders = useMemo(
    () => (statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter)),
    [orders, statusFilter]
  );

  const countByStatus = useMemo(() => {
    const map: Record<string, number> = { all: orders.length };
    for (const st of ORDER_STATUSES) {
      map[st] = orders.filter((o) => o.status === st).length;
    }
    return map;
  }, [orders]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setBusyId(orderId);
    try {
      await onUpdateOrderStatus(orderId, nextStatus);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (orderId: string) => {
    if (!onDeleteOrder) return;
    setBusyId(orderId);
    try {
      await onDeleteOrder(orderId);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 border-b border-[#E6DFD3] pb-6">
        <p className="mb-1 text-xs font-semibold tracking-wider text-[#B45309] uppercase">
          Vận hành đơn hàng
        </p>
        <h1 className="font-editorial text-3xl font-bold text-[#1E293B]">{title}</h1>
        <p className="mt-1 text-sm text-[#475569]">{subtitle}</p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {(['all', ...ORDER_STATUSES] as const).map((status) => {
          const active = statusFilter === status;
          const label = status === 'all' ? 'Tất cả' : ORDER_STATUS_LABELS[status];
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`h-9 cursor-pointer rounded-lg border px-3 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#1E293B] bg-[#1E293B] text-[#FAF8F5]'
                  : 'border-[#E6DFD3] bg-[#FAF8F5] text-[#475569] hover:bg-[#F3EFE8]'
              }`}
            >
              <span>{label}</span>
              <span className="tabular-nums ml-1.5 opacity-75">({countByStatus[status] ?? 0})</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 px-6 py-16 text-center">
          <Loader2 className="mb-3 h-7 w-7 animate-spin text-[#B45309]" aria-hidden="true" />
          <p className="text-sm text-[#475569]">Đang tải danh sách đơn hàng từ Firestore...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 px-6 py-12 text-center text-sm text-[#475569]">
          Không có đơn hàng nào ở trạng thái này.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E6DFD3] bg-[#FAF8F5]">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6DFD3] bg-[#F3EFE8] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3">Mã đơn</th>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3">Sản phẩm</th>
                <th className="px-4 py-3 text-right">Tổng tiền</th>
                <th className="px-4 py-3">Trạng thái &amp; Xử lý</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DFD3]">
              {filteredOrders.map((order) => {
                const isBusy = busyId === order.id;
                return (
                  <tr key={order.id} className="hover:bg-[#F3EFE8]/50">
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-semibold text-[#1E293B]">{order.id}</p>
                      <p className="tabular-nums text-xs text-[#64748B]">
                        {formatOrderDate(order.createdAt)}
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-[#475569]">
                        {order.paymentMethod}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-medium text-[#1E293B]">{order.customer.fullName}</p>
                      <p className="tabular-nums text-xs text-[#64748B]">{order.customer.phone}</p>
                      <p className="max-w-[220px] text-xs text-[#64748B]">
                        {order.customer.address}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top text-xs text-[#475569]">
                      <ul className="space-y-1">
                        {order.items.map((item, i) => (
                          <li key={`${order.id}-${item.bookId}-${i}`}>
                            {item.title}{' '}
                            <span className="tabular-nums font-semibold">×{item.quantity}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="tabular-nums px-4 py-3.5 text-right align-top font-semibold text-[#1E293B]">
                      {formatVnd(order.total)}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-col gap-2">
                        <span
                          className={`inline-flex w-fit items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_CLASSES[order.status]}`}
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                        <select
                          aria-label={`Trạng thái đơn ${order.id}`}
                          disabled={isBusy}
                          value={order.status}
                          onChange={(e) =>
                            void handleStatusChange(order.id, e.target.value as OrderStatus)
                          }
                          className="h-9 cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B] focus-visible:outline-2 focus-visible:outline-[#B45309] disabled:opacity-50"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {ORDER_STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>

                        <div className="flex flex-wrap gap-1.5">
                          {order.status === 'pending' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStatusChange(order.id, 'processing')}
                              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#93C5FD] bg-[#EFF6FF] px-2 text-[11px] font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] disabled:opacity-50"
                            >
                              <Truck className="h-3 w-3" aria-hidden="true" />
                              <span>Xử lý</span>
                            </button>
                          )}
                          {(order.status === 'pending' || order.status === 'processing') && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStatusChange(order.id, 'completed')}
                              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#86EFAC] bg-[#DCFCE7]/60 px-2 text-[11px] font-semibold text-[#15803D] hover:bg-[#DCFCE7] disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              <span>Hoàn thành</span>
                            </button>
                          )}
                          {order.status !== 'cancelled' && order.status !== 'completed' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStatusChange(order.id, 'cancelled')}
                              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#FECACA] bg-[#FEE2E2]/60 px-2 text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] disabled:opacity-50"
                            >
                              <XCircle className="h-3 w-3" aria-hidden="true" />
                              <span>Hủy đơn</span>
                            </button>
                          )}
                          {canDelete &&
                            onDeleteOrder &&
                            (confirmDeleteId === order.id ? (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleDelete(order.id)}
                                  className="inline-flex h-7 cursor-pointer items-center rounded bg-[#B91C1C] px-2 text-[11px] font-semibold text-white hover:bg-[#991B1B]"
                                >
                                  Xác nhận xóa
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="inline-flex h-7 cursor-pointer items-center rounded border border-[#E6DFD3] px-2 text-[11px] text-[#475569]"
                                >
                                  Hủy
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(order.id)}
                                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#FECACA] bg-[#FEF2F2] px-2 text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] disabled:opacity-50"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                <span>Xóa</span>
                              </button>
                            ))}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
