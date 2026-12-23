import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Coins,
  Loader2,
  RefreshCw,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatOrderDate, formatVnd } from '../controllers/formatters';
import { fetchAllUsers } from '../models/firestoreService';
import { Book, ORDER_STATUS_LABELS, Order } from '../models/types';

interface AdminDashboardViewProps {
  books: Book[];
  orders: Order[];
  itemsLoading: boolean;
  ordersLoading: boolean;
  onRefresh: () => void | Promise<void>;
}

export function AdminDashboardView({
  books,
  orders,
  itemsLoading,
  ordersLoading,
  onRefresh,
}: AdminDashboardViewProps) {
  const [totalUsers, setTotalUsers] = useState<number | null>(null);
  const [activeUsers, setActiveUsers] = useState<number>(0);
  const [lockedUsers, setLockedUsers] = useState<number>(0);
  const [usersLoading, setUsersLoading] = useState(true);

  const loadUserStats = useCallback(async () => {
    setUsersLoading(true);
    try {
      const users = await fetchAllUsers();
      setTotalUsers(users.length);
      setActiveUsers(users.filter((u) => u.status !== 'locked').length);
      setLockedUsers(users.filter((u) => u.status === 'locked').length);
    } catch {
      setTotalUsers(null);
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUserStats();
  }, [loadUserStats]);

  const handleRefreshAll = async () => {
    await Promise.all([loadUserStats(), Promise.resolve(onRefresh())]);
  };

  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const completedOrders = orders.filter((o) => o.status === 'completed').length;
  const pendingOrders = orders.filter((o) => o.status === 'pending').length;
  const lowStockCount = books.filter((b) => b.stock <= 5).length;
  const publishedBooks = books.filter((b) => b.isPublished !== false).length;

  const isLoading = itemsLoading || ordersLoading || usersLoading;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-col gap-4 border-b border-[#E6DFD3] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-[#B45309] uppercase">
            Quản trị hệ thống
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#1E293B]">
            Tổng quan Thư Hiên
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Thống kê trực tiếp từ Cloud Firestore về tài khoản, đơn hàng, doanh thu và kho sách.
          </p>
        </div>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => void handleRefreshAll()}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-4 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#F3EFE8] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Làm mới số liệu</span>
        </button>
      </div>

      {/* Real Firestore KPI Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/65 p-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#64748B]">
            <Users className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
            <span>Tổng tài khoản</span>
          </div>
          {usersLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#B45309]" aria-hidden="true" />
          ) : (
            <>
              <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
                {totalUsers ?? '—'}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                {activeUsers} hoạt động · {lockedUsers} bị khóa
              </p>
            </>
          )}
        </div>

        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/65 p-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#64748B]">
            <ShoppingBag className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
            <span>Tổng đơn hàng</span>
          </div>
          {ordersLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#B45309]" aria-hidden="true" />
          ) : (
            <>
              <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
                {orders.length}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                {pendingOrders} chờ xử lý · {completedOrders} hoàn thành
              </p>
            </>
          )}
        </div>

        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/65 p-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#64748B]">
            <Coins className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
            <span>Tổng doanh thu</span>
          </div>
          {ordersLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#B45309]" aria-hidden="true" />
          ) : (
            <>
              <p className="tabular-nums font-editorial text-2xl font-bold text-[#B45309]">
                {formatVnd(totalRevenue)}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">Không tính đơn đã hủy</p>
            </>
          )}
        </div>

        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/65 p-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#64748B]">
            <BookOpen className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
            <span>Kho sách</span>
          </div>
          {itemsLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#B45309]" aria-hidden="true" />
          ) : (
            <>
              <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
                {books.length}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B]">
                <span>{publishedBooks} hiển thị</span>
                {lowStockCount > 0 && (
                  <span className="inline-flex items-center gap-1 font-medium text-[#B45309]">
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    {lowStockCount} sắp hết
                  </span>
                )}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          to="/admin/users"
          className="group rounded-xl border border-[#E6DFD3] bg-[#FAF8F5] p-5 transition-colors hover:border-[#B45309]"
        >
          <div className="mb-2 flex items-center justify-between">
            <Users className="h-5 w-5 text-[#B45309]" aria-hidden="true" />
            <ArrowRight className="h-4 w-4 text-[#64748B] transition-transform group-hover:translate-x-1 group-hover:text-[#B45309]" />
          </div>
          <h2 className="font-editorial text-lg font-bold text-[#1E293B]">Quản lý người dùng</h2>
          <p className="mt-1 text-xs text-[#475569]">
            Phân quyền admin / nhân viên / khách hàng và khóa hoặc mở khóa tài khoản.
          </p>
        </Link>

        <Link
          to="/admin/items"
          className="group rounded-xl border border-[#E6DFD3] bg-[#FAF8F5] p-5 transition-colors hover:border-[#B45309]"
        >
          <div className="mb-2 flex items-center justify-between">
            <BookOpen className="h-5 w-5 text-[#B45309]" aria-hidden="true" />
            <ArrowRight className="h-4 w-4 text-[#64748B] transition-transform group-hover:translate-x-1 group-hover:text-[#B45309]" />
          </div>
          <h2 className="font-editorial text-lg font-bold text-[#1E293B]">Quản lý kho sách</h2>
          <p className="mt-1 text-xs text-[#475569]">
            Thêm, sửa, xóa sách, ẩn/hiện công khai hoặc khởi tạo dữ liệu mẫu.
          </p>
        </Link>

        <Link
          to="/admin/orders"
          className="group rounded-xl border border-[#E6DFD3] bg-[#FAF8F5] p-5 transition-colors hover:border-[#B45309]"
        >
          <div className="mb-2 flex items-center justify-between">
            <ShoppingBag className="h-5 w-5 text-[#B45309]" aria-hidden="true" />
            <ArrowRight className="h-4 w-4 text-[#64748B] transition-transform group-hover:translate-x-1 group-hover:text-[#B45309]" />
          </div>
          <h2 className="font-editorial text-lg font-bold text-[#1E293B]">Quản lý đơn hàng</h2>
          <p className="mt-1 text-xs text-[#475569]">
            Xử lý trạng thái đơn hàng, hủy hoặc xóa đơn hàng bị lỗi.
          </p>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="rounded-xl border border-[#E6DFD3] bg-[#FAF8F5]">
        <div className="flex items-center justify-between border-b border-[#E6DFD3] px-5 py-4">
          <h2 className="font-editorial text-lg font-bold text-[#1E293B]">Đơn hàng gần đây</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-[#B45309] hover:underline">
            Xem tất cả ({orders.length})
          </Link>
        </div>
        {ordersLoading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#475569]">
            <Loader2 className="h-5 w-5 animate-spin text-[#B45309]" aria-hidden="true" />
            <span>Đang tải đơn hàng...</span>
          </div>
        ) : orders.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-[#64748B]">
            Chưa có đơn hàng nào trên Cloud Firestore.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6DFD3] bg-[#F3EFE8] text-xs font-semibold text-[#475569]">
                  <th className="px-5 py-3">Mã đơn</th>
                  <th className="px-5 py-3">Khách hàng</th>
                  <th className="px-5 py-3">Ngày đặt</th>
                  <th className="px-5 py-3 text-right">Tổng tiền</th>
                  <th className="px-5 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD3]">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-[#F3EFE8]/40">
                    <td className="px-5 py-3 font-semibold text-[#1E293B]">{order.id}</td>
                    <td className="px-5 py-3 text-[#475569]">{order.customer.fullName}</td>
                    <td className="tabular-nums px-5 py-3 text-xs text-[#64748B]">
                      {formatOrderDate(order.createdAt)}
                    </td>
                    <td className="tabular-nums px-5 py-3 text-right font-semibold text-[#1E293B]">
                      {formatVnd(order.total)}
                    </td>
                    <td className="px-5 py-3 text-xs font-semibold text-[#475569]">
                      {ORDER_STATUS_LABELS[order.status]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
