import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Lock,
  Truck,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatOrderDate, formatVnd } from '../controllers/formatters';
import { AuthSession, Book, ORDER_STATUS_LABELS, Order, OrderStatus } from '../models/types';

interface StaffDashboardViewProps {
  currentUser: AuthSession | null;
  books: Book[];
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void | Promise<void>;
}

const ORDER_STATUSES: OrderStatus[] = ['pending', 'processing', 'completed', 'cancelled'];

export function StaffDashboardView({
  currentUser,
  books,
  orders,
  onUpdateOrderStatus,
}: StaffDashboardViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'inventory'>('orders');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');

  // Guard: strictly staff ('user') or 'admin'
  if (!currentUser || (currentUser.role !== 'user' && currentUser.role !== 'admin')) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/70 p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#E6DFD3] bg-[#FAF8F5] text-[#B45309]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-editorial mb-2 text-2xl font-bold text-[#1E293B]">
            Khu vực dành cho Nhân viên Thư Hiên
          </h1>
          <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-[#475569]">
            {currentUser
              ? `Tài khoản "${currentUser.email}" chưa được cấp quyền nhân viên để truy cập bảng điều khiển này.`
              : 'Vui lòng đăng nhập bằng tài khoản nhân viên hoặc quản trị viên để xử lý đơn hàng.'}
          </p>
          <Link
            to="/login"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-[#B45309] px-6 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E]"
          >
            Đi tới trang Đăng nhập
          </Link>
        </div>
      </section>
    );
  }

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const shippingCount = orders.filter((o) => o.status === 'processing').length;
  const lowStockCount = books.filter((b) => b.stock <= 5).length;

  const filteredOrders =
    statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-col gap-4 border-b border-[#E6DFD3] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-[#B45309] uppercase">
            Cổng nội bộ Nhân viên
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#1E293B]">
            Bảng điều khiển Nhân viên
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Xin chào <strong className="text-[#1E293B]">{currentUser.fullName}</strong> — theo dõi
            đơn hàng và kiểm tra nhanh tồn kho sách tại Thư Hiên.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/staff/items"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-4 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#F3EFE8]"
          >
            Quản lý sách
          </Link>
          <Link
            to="/staff/orders"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-[#B45309] px-4 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E]"
          >
            Xử lý đơn hàng
          </Link>
          {currentUser.role === 'admin' && (
            <Link
              to="/admin/dashboard"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-[#E6DFD3] bg-[#F3EFE8] px-4 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#E6DFD3]"
            >
              Mở trang Admin
            </Link>
          )}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#64748B]">
            <ClipboardList className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
            <span>Đơn chờ xác nhận</span>
          </div>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#64748B]">
            <Truck className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
            <span>Đơn đang giao</span>
          </div>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
            {shippingCount}
          </p>
        </div>

        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#64748B]">
            <AlertTriangle className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
            <span>Đầu sách sắp hết (≤ 5)</span>
          </div>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
            {lowStockCount}
          </p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="mb-6 flex gap-2 border-b border-[#E6DFD3]">
        <button
          type="button"
          onClick={() => setActiveSubTab('orders')}
          className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
            activeSubTab === 'orders'
              ? 'border-[#B45309] text-[#B45309]'
              : 'border-transparent text-[#475569] hover:text-[#1E293B]'
          }`}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          <span>Xử lý đơn hàng ({orders.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('inventory')}
          className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
            activeSubTab === 'inventory'
              ? 'border-[#B45309] text-[#B45309]'
              : 'border-transparent text-[#475569] hover:text-[#1E293B]'
          }`}
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Kiểm kê kho sách ({books.length})</span>
        </button>
      </div>

      {activeSubTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['all', ...ORDER_STATUSES] as const).map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`h-8 cursor-pointer rounded-lg border px-3 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#1E293B] bg-[#1E293B] text-[#FAF8F5]'
                      : 'border-[#E6DFD3] bg-[#FAF8F5] text-[#475569] hover:bg-[#F3EFE8]'
                  }`}
                >
                  {status === 'all' ? 'Tất cả' : ORDER_STATUS_LABELS[status]}
                </button>
              );
            })}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 px-6 py-12 text-center text-sm text-[#475569]">
              Không có đơn hàng nào ở trạng thái này.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#E6DFD3] bg-[#FAF8F5]">
              <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E6DFD3] bg-[#F3EFE8] text-xs font-semibold text-[#475569]">
                    <th className="px-4 py-3">Mã đơn</th>
                    <th className="px-4 py-3">Khách hàng</th>
                    <th className="px-4 py-3">Sản phẩm</th>
                    <th className="px-4 py-3 text-right">Tổng tiền</th>
                    <th className="px-4 py-3">Cập nhật trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DFD3]">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#F3EFE8]/60">
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-semibold text-[#1E293B]">{order.id}</p>
                        <p className="tabular-nums text-xs text-[#64748B]">
                          {formatOrderDate(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-medium text-[#1E293B]">{order.customer.fullName}</p>
                        <p className="tabular-nums text-xs text-[#64748B]">
                          {order.customer.phone}
                        </p>
                        <p className="text-xs text-[#64748B]">{order.customer.address}</p>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-[#475569]">
                        <ul className="space-y-1">
                          {order.items.map((item) => (
                            <li key={`${order.id}-${item.bookId}`}>
                              {item.title}{' '}
                              <span className="tabular-nums font-medium">×{item.quantity}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-right align-top font-semibold text-[#1E293B]">
                        {formatVnd(order.total)}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-col gap-2">
                          <select
                            aria-label={`Trạng thái đơn ${order.id}`}
                            value={order.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            className="h-9 cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {ORDER_STATUS_LABELS[st]}
                              </option>
                            ))}
                          </select>
                          {order.status !== 'cancelled' && order.status !== 'completed' && (
                            <div className="flex flex-wrap gap-1.5">
                              {order.status === 'pending' && (
                                <button
                                  type="button"
                                  onClick={() => void onUpdateOrderStatus(order.id, 'processing')}
                                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#93C5FD] bg-[#EFF6FF] px-2 text-[11px] font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                                >
                                  <Truck className="h-3 w-3" aria-hidden="true" />
                                  <span>Xử lý</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => void onUpdateOrderStatus(order.id, 'completed')}
                                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#86EFAC] bg-[#DCFCE7]/60 px-2 text-[11px] font-semibold text-[#15803D] hover:bg-[#DCFCE7]"
                              >
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                <span>Hoàn thành</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void onUpdateOrderStatus(order.id, 'cancelled')}
                                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#FECACA] bg-[#FEE2E2]/60 px-2 text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                              >
                                <XCircle className="h-3 w-3" aria-hidden="true" />
                                <span>Hủy đơn</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'inventory' && (
        <div className="overflow-x-auto rounded-xl border border-[#E6DFD3] bg-[#FAF8F5]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6DFD3] bg-[#F3EFE8] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3">Tựa sách</th>
                <th className="px-4 py-3">Tác giả</th>
                <th className="px-4 py-3">Thể loại</th>
                <th className="px-4 py-3 text-right">Giá bán</th>
                <th className="px-4 py-3 text-right">Tồn kho</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DFD3]">
              {books.map((book) => (
                <tr key={book.id} className="hover:bg-[#F3EFE8]/60">
                  <td className="px-4 py-3 font-medium text-[#1E293B]">{book.title}</td>
                  <td className="px-4 py-3 text-[#475569]">{book.author}</td>
                  <td className="px-4 py-3 text-[#475569]">{book.category}</td>
                  <td className="tabular-nums px-4 py-3 text-right text-[#1E293B]">
                    {formatVnd(book.price)}
                  </td>
                  <td
                    className={`tabular-nums px-4 py-3 text-right font-semibold ${
                      book.stock === 0
                        ? 'text-[#B91C1C]'
                        : book.stock <= 5
                          ? 'text-[#B45309]'
                          : 'text-[#15803D]'
                    }`}
                  >
                    {book.stock}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
