import { Loader2, Lock, LogOut } from 'lucide-react';
import { ReactNode } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../controllers/authContext';
import { UserRole } from '../models/types';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: ReactNode;
  onLogout?: () => void;
}

export function ProtectedRoute({ allowedRoles, children, onLogout }: ProtectedRouteProps) {
  const { user, authReady, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!authReady) {
    return (
      <section className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
        <Loader2 className="mb-3 h-7 w-7 animate-spin text-[#B45309]" aria-hidden="true" />
        <p className="text-sm font-medium text-[#475569]">Đang kiểm tra phiên đăng nhập...</p>
      </section>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (user.status === 'locked') {
    const handleSignOut = async () => {
      if (onLogout) {
        onLogout();
      } else {
        await logout();
      }
      navigate('/login', { replace: true });
    };

    return (
      <section className="mx-auto max-w-lg px-4 py-16 sm:px-6 lg:py-24">
        <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2]/70 p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#FECACA] bg-white text-[#B91C1C]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-editorial mb-2 text-2xl font-bold text-[#1E293B]">
            Tài khoản đã bị khóa
          </h1>
          <p className="mx-auto mb-6 max-w-sm text-sm leading-relaxed text-[#475569]">
            Tài khoản <strong className="text-[#1E293B]">{user.email}</strong> hiện đang ở trạng
            thái bị khóa. Vui lòng liên hệ Quản trị viên Thư Hiên để được mở khóa lại.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1E293B] px-6 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#B45309]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </section>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
}
