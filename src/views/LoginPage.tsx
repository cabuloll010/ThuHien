import { ArrowLeft, Eye, EyeOff, KeyRound, Lock } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getDashboardPathForRole, useAuth } from '../controllers/authContext';
import { BrandLogo } from './BrandLogo';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

interface LoginPageProps {
  onSuccessNotify?: (message: string) => void;
}

export function LoginPage({ onSuccessNotify }: LoginPageProps) {
  const { user, authReady, login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // If already signed in with an active account, redirect straight to role destination
  useEffect(() => {
    if (authReady && user && user.status !== 'locked') {
      navigate(getDashboardPathForRole(user.role), { replace: true });
    }
  }, [authReady, user, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setEmail('');
    setPassword('');
    onSuccessNotify?.(`Xin chào ${result.user.fullName}!`);
    navigate(getDashboardPathForRole(result.user.role), { replace: true });
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setSubmitting(true);
    const result = await loginWithGoogle();
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onSuccessNotify?.(`Đăng nhập Google thành công! Chào mừng ${result.user.fullName}.`);
    navigate(getDashboardPathForRole(result.user.role), { replace: true });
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
          <h1 className="font-editorial text-2xl font-bold text-[#1E293B]">Đăng nhập</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
            Đăng nhập bằng tài khoản bạn đọc, nhân viên hoặc quản trị viên để tiếp tục.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-lg border border-[#B91C1C]/30 bg-white px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
          >
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          <div>
            <label
              htmlFor="page-login-email"
              className="mb-1 block text-xs font-medium text-[#1E293B]"
            >
              Email
            </label>
            <input
              id="page-login-email"
              name="thuhien-page-login-email"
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
              htmlFor="page-login-password"
              className="mb-1 block text-xs font-medium text-[#1E293B]"
            >
              Mật khẩu
            </label>
            <div className="relative">
              <input
                id="page-login-password"
                name="thuhien-page-login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu của bạn"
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
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] px-4 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E] disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}</span>
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E6DFD3]" />
          <span className="text-[11px] font-medium text-[#64748B] uppercase">Hoặc</span>
          <div className="h-px flex-1 bg-[#E6DFD3]" />
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogleLogin}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#1E293B] transition-colors hover:bg-[#FAF8F5] disabled:opacity-60"
        >
          <GoogleIcon />
          <span>Tiếp tục với Google</span>
        </button>

        <p className="mt-6 text-center text-xs text-[#475569]">
          Chưa có tài khoản bạn đọc?{' '}
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="cursor-pointer font-semibold text-[#B45309] hover:underline"
          >
            Đăng ký ngay
          </button>
        </p>
      </div>
    </section>
  );
}
