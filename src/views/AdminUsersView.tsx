import {
  AlertCircle,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  Shield,
  Unlock,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../controllers/authContext';
import {
  fetchAllUsers,
  updateUserRoleInFirestore,
  updateUserStatusInFirestore,
} from '../models/firestoreService';
import { User, UserRole, UserStatus } from '../models/types';

interface AdminUsersViewProps {
  onNotify?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  customer: 'Khách hàng',
  user: 'Nhân viên',
  admin: 'Quản trị viên',
};

const ROLE_OPTIONS: UserRole[] = ['customer', 'user', 'admin'];

export function AdminUsersView({ onNotify }: AdminUsersViewProps) {
  const { user: currentUser, refreshUserProfile } = useAuth();
  const [usersList, setUsersList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchAllUsers();
      setUsersList(rows);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Không thể tải danh sách người dùng từ Firestore.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return usersList.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone ?? '').toLowerCase().includes(q)
      );
    });
  }, [usersList, searchQuery, roleFilter]);

  const handleRoleChange = async (target: User, nextRole: UserRole) => {
    if (target.role === nextRole) return;
    if (currentUser?.uid === target.uid) {
      onNotify?.('Bạn không thể tự thay đổi vai trò của chính tài khoản đang đăng nhập.', 'error');
      return;
    }

    setUpdatingUid(target.uid);
    try {
      await updateUserRoleInFirestore(target.uid, nextRole);
      setUsersList((prev) =>
        prev.map((item) => (item.uid === target.uid ? { ...item, role: nextRole } : item))
      );
      onNotify?.(
        `Đã đổi vai trò của ${target.email} sang "${ROLE_LABELS[nextRole]}".`,
        'success'
      );
    } catch {
      onNotify?.(
        `Không thể cập nhật vai trò cho ${target.email}. Vui lòng kiểm tra quyền Firestore.`,
        'error'
      );
    } finally {
      setUpdatingUid(null);
    }
  };

  const handleToggleStatus = async (target: User) => {
    const nextStatus: UserStatus = target.status === 'locked' ? 'active' : 'locked';
    if (currentUser?.uid === target.uid && nextStatus === 'locked') {
      onNotify?.('Bạn không thể tự khóa chính tài khoản Quản trị viên đang đăng nhập.', 'error');
      return;
    }

    setUpdatingUid(target.uid);
    try {
      await updateUserStatusInFirestore(target.uid, nextStatus);
      setUsersList((prev) =>
        prev.map((item) => (item.uid === target.uid ? { ...item, status: nextStatus } : item))
      );
      if (currentUser?.uid === target.uid) {
        await refreshUserProfile();
      }
      onNotify?.(
        nextStatus === 'locked'
          ? `Đã khóa tài khoản ${target.email}.`
          : `Đã mở khóa tài khoản ${target.email}.`,
        'info'
      );
    } catch {
      onNotify?.(
        `Không thể cập nhật trạng thái cho ${target.email}. Vui lòng kiểm tra quyền Firestore.`,
        'error'
      );
    } finally {
      setUpdatingUid(null);
    }
  };

  const counts = useMemo(
    () => ({
      total: usersList.length,
      admin: usersList.filter((u) => u.role === 'admin').length,
      user: usersList.filter((u) => u.role === 'user').length,
      customer: usersList.filter((u) => u.role === 'customer').length,
      locked: usersList.filter((u) => u.status === 'locked').length,
    }),
    [usersList]
  );

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-col gap-4 border-b border-[#E6DFD3] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-[#B45309] uppercase">
            Quản trị hệ thống
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#1E293B]">
            Quản lý người dùng
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Phân quyền vai trò (Khách hàng, Nhân viên, Quản trị viên) và khóa/mở khóa tài khoản trực
            tiếp trên Cloud Firestore.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void fetchUsers()}
          disabled={loading}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-4 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#F3EFE8] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Làm mới dữ liệu</span>
        </button>
      </div>

      {/* KPI Summary */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-4">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <Users className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
            <span>Tổng tài khoản</span>
          </div>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
            {counts.total}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-4">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <Shield className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
            <span>Quản trị viên</span>
          </div>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
            {counts.admin}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-4">
          <p className="mb-1.5 text-xs font-medium text-[#64748B]">Nhân viên</p>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
            {counts.user}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-4">
          <p className="mb-1.5 text-xs font-medium text-[#64748B]">Đang bị khóa</p>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#B91C1C]">
            {counts.locked}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên, email hoặc số điện thoại..."
            className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] pr-3 pl-9 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'customer', 'user', 'admin'] as const).map((rf) => {
            const active = roleFilter === rf;
            return (
              <button
                key={rf}
                type="button"
                onClick={() => setRoleFilter(rf)}
                className={`h-9 cursor-pointer rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#1E293B] bg-[#1E293B] text-[#FAF8F5]'
                    : 'border-[#E6DFD3] bg-[#FAF8F5] text-[#475569] hover:bg-[#F3EFE8]'
                }`}
              >
                {rf === 'all' ? 'Tất cả' : ROLE_LABELS[rf]}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#B91C1C]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Không thể truy xuất danh sách người dùng</p>
            <p className="mt-0.5 break-words text-xs opacity-90">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/40 py-16 text-center">
          <Loader2 className="mb-3 h-6 w-6 animate-spin text-[#B45309]" aria-hidden="true" />
          <p className="text-sm text-[#475569]">Đang tải danh sách tài khoản...</p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/40 px-6 py-12 text-center text-sm text-[#475569]">
          Không tìm thấy tài khoản nào phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E6DFD3] bg-[#FAF8F5]">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6DFD3] bg-[#F3EFE8] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3">Họ tên</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Vai trò</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DFD3]">
              {filteredUsers.map((target) => {
                const isSelf = currentUser?.uid === target.uid;
                const isBusy = updatingUid === target.uid;
                const isLocked = target.status === 'locked';
                return (
                  <tr key={target.uid} className="hover:bg-[#F3EFE8]/50">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        {target.avatarUrl ? (
                          <img
                            src={target.avatarUrl}
                            alt={target.fullName}
                            referrerPolicy="no-referrer"
                            className="h-8 w-8 rounded-full border border-[#E6DFD3] object-cover"
                          />
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E6DFD3] bg-[#F3EFE8] text-xs font-semibold text-[#B45309]">
                            {target.fullName.charAt(0).toUpperCase() || '?'}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#1E293B]">
                            {target.fullName}
                            {isSelf && (
                              <span className="ml-1.5 text-[11px] font-medium text-[#B45309]">
                                (Bạn)
                              </span>
                            )}
                          </p>
                          {target.phone && (
                            <p className="tabular-nums text-xs text-[#64748B]">{target.phone}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[#475569]">{target.email}</td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Vai trò của ${target.email}`}
                        disabled={isSelf || isBusy}
                        value={target.role}
                        onChange={(e) => void handleRoleChange(target, e.target.value as UserRole)}
                        className="h-9 cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1E293B] focus-visible:outline-2 focus-visible:outline-[#B45309] disabled:cursor-not-allowed disabled:bg-[#F3EFE8] disabled:text-[#64748B]"
                      >
                        {ROLE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {ROLE_LABELS[opt]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-semibold ${
                          isLocked
                            ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                            : 'border-[#86EFAC] bg-[#DCFCE7]/60 text-[#15803D]'
                        }`}
                      >
                        {isLocked ? 'Đã khóa' : 'Hoạt động'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={isSelf || isBusy}
                        onClick={() => void handleToggleStatus(target)}
                        className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                          isLocked
                            ? 'border-[#86EFAC] bg-[#DCFCE7]/60 text-[#15803D] hover:bg-[#DCFCE7]'
                            : 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2]'
                        }`}
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : isLocked ? (
                          <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{isLocked ? 'Mở khóa' : 'Khóa tài khoản'}</span>
                      </button>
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
