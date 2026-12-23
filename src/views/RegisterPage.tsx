import { ArrowLeft, Eye, EyeOff, UserPlus } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getDashboardPathForRole, useAuth } from '../controllers/authContext';
import { BrandLogo } from './BrandLogo';

interface RegisterPageProps {
  onSuccessNotify?: (message: string) => void;
}

export function RegisterPage({ onSuccessNotify }: RegisterPageProps) {
  const { user, authReady, register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Redirect if already logged in with active account
  useEffect(() => {
    if (authReady && user && user.status !== 'locked') {
      navigate(getDashboardPathForRole(user.role), { replace: true });
    }
  }, [authReady, user, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const result = await register({
      fullName,
      email,
      password,
      confirmPassword,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setFullName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    onSuccessNotify?.(`Đăng ký thành công! Chào mừng ${result.user.fullName}.`);
    navigate('/', { replace: true });
  };

  return (
    <section className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <Link
        to="/"
        className="mb-6 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[#475569] transition-colors hover:text-[#B45309]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Quay lại cửa hàng</span>
      </Link>

      <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/65 p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 inline-flex items-center gap-2.5">
            <BrandLogo className="h-7 w-7 shrink-0" />
            <span className="font-editorial text-2xl font-bold text-[#1E293B]">Thư Hiên</span>
          </div>
          <h1 className="font-editorial text-2xl font-bold text-[#1E293B]">Đăng ký tài khoản</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
            Tạo tài khoản bạn đọc để lưu sách yêu thích, đặt hàng và theo dõi giao nhận.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-[#B91C1C]/30 bg-white px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          <div>
            <label
              htmlFor="page-register-fullname"
              className="mb-1 block text-xs font-medium text-[#1E293B]"
            >
              Họ và tên <span className="text-[#B45309]">*</span>
            </label>
            <input
              id="page-register-fullname"
              name="thuhien-page-register-fullname"
              type="text"
              autoComplete="off"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Văn An"
              className="h-11 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
            />
          </div>

          <div>
            <label
              htmlFor="page-register-email"
              className="mb-1 block text-xs font-medium text-[#1E293B]"
            >
              Email <span className="text-[#B45309]">*</span>
            </label>
            <input
              id="page-register-email"
              name="thuhien-page-register-email"
              type="email"
              autoComplete="off"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="h-11 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
            />
          </div>

          <div>
            <label
              htmlFor="page-register-password"
              className="mb-1 block text-xs font-medium text-[#1E293B]"
            >
              Mật khẩu <span className="text-[#B45309]">*</span>
            </label>
            <div className="relative">
              <input
                id="page-register-password"
                name="thuhien-page-register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 8 ký tự (Hoa, thường, số)"
                className="h-11 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] pr-10 pl-3.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[#64748B] hover:text-[#1E293B]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-[#64748B]">
              Gồm tối thiểu 8 ký tự, ít nhất 1 chữ hoa, 1 chữ thường và 1 chữ số.
            </p>
          </div>

          <div>
            <label
              htmlFor="page-register-confirm-password"
              className="mb-1 block text-xs font-medium text-[#1E293B]"
            >
              Xác nhận mật khẩu <span className="text-[#B45309]">*</span>
            </label>
            <input
              id="page-register-confirm-password"
              name="thuhien-page-register-confirm-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu phía trên"
              className="h-11 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] px-4 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#475569]">
          Đã có tài khoản?{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="cursor-pointer font-semibold text-[#B45309] hover:underline"
          >
            Đăng nhập tại đây
          </button>
        </p>
      </div>
    </section>
  );
}
