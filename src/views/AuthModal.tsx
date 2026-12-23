import { ArrowLeft, CheckCircle2, KeyRound, RefreshCw, UserPlus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, MouseEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../controllers/authContext';
import { OTP_RESEND_COOLDOWN_SECONDS } from '../controllers/otpController';
import { AuthSession, User } from '../models/types';

export interface RegisterFieldErrors {
  fullName?: string;
  email?: string;
  otp?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
}

interface AuthModalProps {
  isOpen: boolean;
  initialView?: 'auth' | 'profile';
  resetVersion?: number;
  currentUser: AuthSession | null;
  onClose: () => void;
  onAuthSuccess?: (user: User, message: string) => void;
  onSendRegisterOtp: (input: {
    email: string;
    fullName?: string;
  }) => Promise<
    | { ok: true; expiresAt: number; normalizedEmail: string }
    | { ok: false; emailError?: string; error?: string }
  >;
  onCompleteRegister: (input: {
    fullName: string;
    email: string;
    otp: string;
    phone: string;
    password: string;
    confirmPassword: string;
  }) => Promise<
    { ok: true } | { ok: false; fieldErrors?: RegisterFieldErrors; error?: string }
  >;
  onStartForgotPasswordOtp: (
    email: string
  ) => Promise<{ ok: true; expiresAt: number } | { ok: false; error: string }>;
  onVerifyForgotPasswordOtp: (input: {
    otp: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<{
    ok: boolean;
    error?: string;
    fieldErrors?: { otp?: string; newPassword?: string; confirmPassword?: string };
  }>;
  onResendOtp: () => Promise<{ ok: boolean; expiresAt?: number; error?: string }>;
  onClearPendingOtp: () => void;
  onUpdateProfile: (
    fullName: string,
    phone: string
  ) => { ok: boolean; error: string | null };
}

type AuthStep =
  | 'login'
  | 'register'
  | 'forgot-email'
  | 'forgot-otp'
  | 'profile';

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

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function AuthModal({
  isOpen,
  initialView = 'auth',
  resetVersion = 0,
  currentUser,
  onClose,
  onAuthSuccess,
  onSendRegisterOtp,
  onCompleteRegister,
  onStartForgotPasswordOtp,
  onVerifyForgotPasswordOtp,
  onResendOtp,
  onClearPendingOtp,
  onUpdateProfile,
}: AuthModalProps) {
  const { login, loginWithGoogle } = useAuth();
  const [step, setStep] = useState<AuthStep>('login');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regOtp, setRegOtp] = useState('');
  const [regOtpSentEmail, setRegOtpSentEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regErrors, setRegErrors] = useState<RegisterFieldErrors>({});

  // OTP & Forgot password fields
  const [otpInput, setOtpInput] = useState('');
  const [otpExpiresAt, setOtpExpiresAt] = useState<number>(0);
  const [expirySecondsLeft, setExpirySecondsLeft] = useState<number>(0);
  const [resendCooldown, setResendCooldown] = useState<number>(0);

  const [forgotEmail, setForgotEmail] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [resetErrors, setResetErrors] = useState<{
    otp?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  // Profile fields (when editing logged-in account)
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');

  const resetAllAuthFields = useCallback(() => {
    setIsSubmitting(false);
    setIsSendingOtp(false);
    setLoginEmail('');
    setLoginPassword('');
    setGeneralError(null);
    setRegName('');
    setRegEmail('');
    setRegOtp('');
    setRegOtpSentEmail('');
    setRegPhone('');
    setRegPassword('');
    setRegConfirmPassword('');
    setRegErrors({});
    setOtpInput('');
    setOtpExpiresAt(0);
    setExpirySecondsLeft(0);
    setResendCooldown(0);
    setForgotEmail('');
    setResetNewPassword('');
    setResetConfirmPassword('');
    setResetErrors({});
  }, []);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const currentUserRef = useRef(currentUser);
  currentUserRef.current = currentUser;

  // Reset toàn bộ state form chỉ khi đóng/mở modal, đổi chế độ hoặc có tín hiệu resetVersion (đăng xuất/đăng nhập xong)
  useEffect(() => {
    resetAllAuthFields();

    if (!isOpen) {
      setProfileName('');
      setProfilePhone('');
      setStep('login');
      return;
    }

    const activeUser = currentUserRef.current;
    if (initialView === 'profile' && activeUser) {
      setStep('profile');
      setProfileName(activeUser.fullName);
      setProfilePhone(activeUser.phone ?? '');
    } else {
      setProfileName('');
      setProfilePhone('');
      setStep('login');
    }
  }, [isOpen, initialView, resetVersion, resetAllAuthFields]);

  // Đóng modal bằng phím Escape (tách riêng để re-render của component cha không reset form)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Countdown ticker for OTP expiration (2 mins) & Resend cooldown (60s)
  useEffect(() => {
    const shouldTick =
      isOpen && ((step === 'register' && otpExpiresAt > 0) || step === 'forgot-otp');
    if (!shouldTick) return;

    const updateTimers = () => {
      const remainingExpiry = Math.max(0, Math.ceil((otpExpiresAt - Date.now()) / 1000));
      setExpirySecondsLeft(remainingExpiry);
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    };

    const firstExpiry = Math.max(0, Math.ceil((otpExpiresAt - Date.now()) / 1000));
    setExpirySecondsLeft(firstExpiry);

    const interval = window.setInterval(updateTimers, 1000);
    return () => window.clearInterval(interval);
  }, [isOpen, step, otpExpiresAt]);

  const switchMainTab = (next: 'login' | 'register') => {
    resetAllAuthFields();
    onClearPendingOtp();
    setStep(next);
  };

  const handleGoogleClick = async () => {
    setIsSubmitting(true);
    setGeneralError(null);
    const res = await loginWithGoogle();
    setIsSubmitting(false);
    if (!res.ok) {
      setGeneralError(res.error);
      return;
    }
    resetAllAuthFields();
    onAuthSuccess?.(res.user, `Đăng nhập Google thành công! Chào mừng ${res.user.fullName}.`);
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setGeneralError(null);
    const res = await login(loginEmail, loginPassword);
    setIsSubmitting(false);
    if (!res.ok) {
      setGeneralError(res.error);
      return;
    }
    resetAllAuthFields();
    onAuthSuccess?.(res.user, `Xin chào ${res.user.fullName}!`);
  };

  const handleSendRegisterOtpClick = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSendingOtp || resendCooldown > 0) return;
    setIsSendingOtp(true);
    setGeneralError(null);
    setRegErrors((prev) => ({ ...prev, email: undefined, otp: undefined }));

    const res = await onSendRegisterOtp({
      email: regEmail,
      fullName: regName,
    });
    setIsSendingOtp(false);

    if (!res.ok) {
      if (res.emailError) {
        setRegErrors((prev) => ({ ...prev, email: res.emailError }));
      }
      if (res.error) {
        setGeneralError(res.error);
      }
      return;
    }

    setRegOtpSentEmail(res.normalizedEmail);
    setOtpExpiresAt(res.expiresAt);
    setResendCooldown(OTP_RESEND_COOLDOWN_SECONDS);
  };

  const handleCompleteRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setGeneralError(null);
    setRegErrors({});

    const res = await onCompleteRegister({
      fullName: regName,
      email: regEmail,
      otp: regOtp,
      phone: regPhone,
      password: regPassword,
      confirmPassword: regConfirmPassword,
    });
    setIsSubmitting(false);

    if (!res.ok) {
      if (res.fieldErrors) setRegErrors(res.fieldErrors);
      if (res.error) setGeneralError(res.error);
      return;
    }

    resetAllAuthFields();
  };

  const handleForgotEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setGeneralError(null);
    const res = await onStartForgotPasswordOtp(forgotEmail);
    setIsSubmitting(false);
    if (!res.ok) {
      setGeneralError(res.error);
      return;
    }
    setOtpInput('');
    setResetNewPassword('');
    setResetConfirmPassword('');
    setResetErrors({});
    setOtpExpiresAt(res.expiresAt);
    setResendCooldown(OTP_RESEND_COOLDOWN_SECONDS);
    setStep('forgot-otp');
  };

  const handleForgotResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setGeneralError(null);
    setResetErrors({});
    const res = await onVerifyForgotPasswordOtp({
      otp: otpInput,
      newPassword: resetNewPassword,
      confirmPassword: resetConfirmPassword,
    });
    setIsSubmitting(false);
    if (!res.ok) {
      if (res.fieldErrors) setResetErrors(res.fieldErrors);
      if (res.error) setGeneralError(res.error);
      return;
    }
    setForgotEmail('');
    setOtpInput('');
    setResetNewPassword('');
    setResetConfirmPassword('');
  };

  const handleResendClick = async () => {
    if (resendCooldown > 0 || isSubmitting) return;
    setIsSubmitting(true);
    setGeneralError(null);
    const res = await onResendOtp();
    setIsSubmitting(false);
    if (res.ok && res.expiresAt) {
      setOtpExpiresAt(res.expiresAt);
      setResendCooldown(OTP_RESEND_COOLDOWN_SECONDS);
      setResetErrors((prev) => ({ ...prev, otp: undefined }));
    } else if (res.error) {
      setGeneralError(res.error);
    }
  };

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    setGeneralError(null);
    const res = onUpdateProfile(profileName, profilePhone);
    if (!res.ok) {
      setGeneralError(res.error);
      return;
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="auth-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E293B]/50 p-4 backdrop-blur-[3px]"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <motion.div
            key="auth-modal-panel"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-[#E6DFD3] bg-[#FAF8F5] p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp thoại tài khoản"
              className="absolute top-4 right-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#475569] hover:bg-[#F3EFE8] hover:text-[#1E293B]"
            >
              <X className="h-5 w-5" />
            </button>

            <h2
              id="auth-modal-title"
              className="font-editorial mb-1 pr-8 text-2xl font-bold text-[#1E293B]"
            >
              {step === 'login' && 'Đăng nhập tài khoản'}
              {step === 'register' && 'Tạo tài khoản mới'}
              {step === 'forgot-email' && 'Khôi phục mật khẩu'}
              {step === 'forgot-otp' && 'Đặt lại mật khẩu mới'}
              {step === 'profile' && 'Thông tin tài khoản'}
            </h2>
            <p className="mb-5 text-xs text-[#64748B]">
              {step === 'login' &&
                'Đăng nhập để lưu sách yêu thích, đặt hàng nhanh hoặc vào trang Quản trị.'}
              {step === 'register' &&
                'Tạo tài khoản bạn đọc Thư Hiên với mật khẩu mạnh và xác thực OTP qua email.'}
              {step === 'forgot-email' &&
                'Nhập email đã đăng ký để nhận mã OTP 6 chữ số đặt lại mật khẩu.'}
              {step === 'forgot-otp' &&
                `Nhập mã OTP gửi tới ${forgotEmail.trim().toLowerCase()} cùng mật khẩu mới.`}
              {step === 'profile' &&
                'Cập nhật họ tên và số điện thoại chuẩn Việt Nam để tự động điền khi đặt sách.'}
            </p>

            {/* Login / Register Mode Switcher */}
            {(step === 'login' || step === 'register') && (
              <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-[#F3EFE8] p-1">
                <button
                  type="button"
                  onClick={() => switchMainTab('login')}
                  className={`h-9 cursor-pointer rounded-md text-xs font-semibold transition-colors ${
                    step === 'login'
                      ? 'bg-[#1E293B] text-[#FAF8F5]'
                      : 'text-[#475569] hover:text-[#1E293B]'
                  }`}
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => switchMainTab('register')}
                  className={`h-9 cursor-pointer rounded-md text-xs font-semibold transition-colors ${
                    step === 'register'
                      ? 'bg-[#1E293B] text-[#FAF8F5]'
                      : 'text-[#475569] hover:text-[#1E293B]'
                  }`}
                >
                  Đăng ký
                </button>
              </div>
            )}

            {generalError && (
              <p className="mb-4 rounded-lg border border-[#B91C1C]/30 bg-white px-3 py-2 text-xs font-medium text-[#B91C1C]">
                {generalError}
              </p>
            )}

            {/* STEP: LOGIN */}
            {step === 'login' && (
              <>
                <form
                  key={`login-form-${resetVersion}`}
                  onSubmit={handleLoginSubmit}
                  autoComplete="off"
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="login-email"
                      className="mb-1 block text-xs font-medium text-[#1E293B]"
                    >
                      Email
                    </label>
                    <input
                      id="login-email"
                      name="thuhien-login-email"
                      type="email"
                      autoComplete="off"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label
                        htmlFor="login-password"
                        className="block text-xs font-medium text-[#1E293B]"
                      >
                        Mật khẩu
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setGeneralError(null);
                          setForgotEmail(loginEmail);
                          setStep('forgot-email');
                        }}
                        className="cursor-pointer text-xs font-medium text-[#B45309] hover:underline"
                      >
                        Quên mật khẩu?
                      </button>
                    </div>
                    <input
                      id="login-password"
                      name="thuhien-login-password"
                      type="password"
                      autoComplete="new-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Nhập mật khẩu của bạn"
                      className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] px-4 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E] disabled:opacity-60"
                  >
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    <span>{isSubmitting ? 'Đang kiểm tra...' : 'Đăng nhập'}</span>
                  </button>
                </form>

                {/* Google Login Divider & Button */}
                <div className="my-4 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#E6DFD3]" />
                  <span className="text-[11px] font-medium text-[#64748B] uppercase">Hoặc</span>
                  <div className="h-px flex-1 bg-[#E6DFD3]" />
                </div>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleGoogleClick}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#1E293B] transition-colors hover:bg-[#F3EFE8] disabled:opacity-60"
                >
                  <GoogleIcon />
                  <span>Tiếp tục với Google</span>
                </button>
              </>
            )}

            {/* STEP: REGISTER FORM (Single-screen with inline OTP) */}
            {step === 'register' && (
              <>
                <form
                  key={`register-form-${resetVersion}`}
                  onSubmit={handleCompleteRegisterSubmit}
                  autoComplete="off"
                  className="space-y-3.5"
                >
                  <div>
                    <label
                      htmlFor="reg-fullname"
                      className="mb-1 block text-xs font-medium text-[#1E293B]"
                    >
                      Họ và tên <span className="text-[#B45309]">*</span>
                    </label>
                    <input
                      id="reg-fullname"
                      name="thuhien-reg-fullname"
                      type="text"
                      autoComplete="off"
                      value={regName}
                      onChange={(e) => {
                        setRegName(e.target.value);
                        if (regErrors.fullName) setRegErrors((p) => ({ ...p, fullName: undefined }));
                      }}
                      placeholder="Nguyễn Văn An"
                      className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                    />
                    {regErrors.fullName && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{regErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-email"
                      className="mb-1 block text-xs font-medium text-[#1E293B]"
                    >
                      Email <span className="text-[#B45309]">*</span>
                    </label>
                    <input
                      id="reg-email"
                      name="thuhien-reg-email"
                      type="email"
                      autoComplete="off"
                      value={regEmail}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setRegEmail(nextVal);
                        if (regErrors.email || regErrors.otp) {
                          setRegErrors((p) => ({ ...p, email: undefined, otp: undefined }));
                        }
                        if (
                          regOtpSentEmail &&
                          nextVal.trim().toLowerCase() !== regOtpSentEmail
                        ) {
                          setRegOtpSentEmail('');
                          setOtpExpiresAt(0);
                          setExpirySecondsLeft(0);
                          setResendCooldown(0);
                          onClearPendingOtp();
                        }
                      }}
                      placeholder="name@example.com"
                      className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                    />
                    {regErrors.email && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{regErrors.email}</p>
                    )}
                  </div>

                  {/* Inline OTP Input + Send OTP Button */}
                  <div>
                    <label
                      htmlFor="reg-otp-code"
                      className="mb-1 block text-xs font-medium text-[#1E293B]"
                    >
                      Mã xác thực OTP (6 số) <span className="text-[#B45309]">*</span>
                    </label>
                    <div className="flex items-stretch gap-2">
                      <input
                        id="reg-otp-code"
                        name="thuhien-reg-otp-code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={regOtp}
                        onChange={(e) => {
                          setRegOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                          if (regErrors.otp) setRegErrors((p) => ({ ...p, otp: undefined }));
                        }}
                        placeholder="Nhập 6 số OTP"
                        className="tabular-nums h-10 min-w-0 flex-1 rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm font-semibold tracking-[0.22em] text-[#1E293B] placeholder:font-normal placeholder:tracking-normal focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                      />
                      <button
                        type="button"
                        onClick={handleSendRegisterOtpClick}
                        disabled={isSendingOtp || resendCooldown > 0}
                        className="tabular-nums inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#B45309] bg-[#FAF8F5] px-3.5 text-xs font-semibold text-[#B45309] transition-colors hover:bg-[#B45309] hover:text-[#FAF8F5] disabled:cursor-not-allowed disabled:border-[#CBD5E1] disabled:bg-[#F3EFE8] disabled:text-[#64748B]"
                      >
                        {isSendingOtp
                          ? 'Đang gửi...'
                          : resendCooldown > 0
                            ? `Gửi lại (${resendCooldown}s)`
                            : 'Gửi mã OTP'}
                      </button>
                    </div>
                    {regOtpSentEmail && otpExpiresAt > 0 && !regErrors.otp && (
                      <p className="mt-1 text-[11px] text-[#475569]">
                        {expirySecondsLeft > 0
                          ? `Mã OTP đã gửi tới ${regOtpSentEmail} (còn hiệu lực ${formatCountdown(expirySecondsLeft)}).`
                          : 'Mã OTP đã hết hạn. Vui lòng bấm "Gửi mã OTP" để nhận mã mới.'}
                      </p>
                    )}
                    {regErrors.otp && (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]">{regErrors.otp}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-phone"
                      className="mb-1 block text-xs font-medium text-[#1E293B]"
                    >
                      Số điện thoại Việt Nam (tùy chọn)
                    </label>
                    <input
                      id="reg-phone"
                      name="thuhien-reg-phone"
                      type="tel"
                      autoComplete="off"
                      value={regPhone}
                      onChange={(e) => {
                        setRegPhone(e.target.value);
                        if (regErrors.phone) setRegErrors((p) => ({ ...p, phone: undefined }));
                      }}
                      placeholder="0912345678 hoặc +84912345678"
                      className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                    />
                    {regErrors.phone && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{regErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-password"
                      className="mb-1 block text-xs font-medium text-[#1E293B]"
                    >
                      Mật khẩu <span className="text-[#B45309]">*</span>
                    </label>
                    <input
                      id="reg-password"
                      name="thuhien-reg-password"
                      type="password"
                      autoComplete="new-password"
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        if (regErrors.password) setRegErrors((p) => ({ ...p, password: undefined }));
                      }}
                      placeholder="Tối thiểu 8 ký tự (Hoa, thường, số)"
                      className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                    />
                    <p className="mt-1 text-[11px] text-[#64748B]">
                      Yêu cầu: tối thiểu 8 ký tự, gồm chữ hoa, chữ thường và chữ số.
                    </p>
                    {regErrors.password && (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]">{regErrors.password}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-confirm-password"
                      className="mb-1 block text-xs font-medium text-[#1E293B]"
                    >
                      Xác nhận mật khẩu <span className="text-[#B45309]">*</span>
                    </label>
                    <input
                      id="reg-confirm-password"
                      name="thuhien-reg-confirm-password"
                      type="password"
                      autoComplete="new-password"
                      value={regConfirmPassword}
                      onChange={(e) => {
                        setRegConfirmPassword(e.target.value);
                        if (regErrors.confirmPassword) {
                          setRegErrors((p) => ({ ...p, confirmPassword: undefined }));
                        }
                      }}
                      placeholder="Nhập lại mật khẩu phía trên"
                      className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                    />
                    {regErrors.confirmPassword && (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                        {regErrors.confirmPassword}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] px-4 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E] disabled:opacity-60"
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>{isSubmitting ? 'Đang hoàn tất đăng ký...' : 'Hoàn tất đăng ký'}</span>
                  </button>
                </form>

                <div className="my-4 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#E6DFD3]" />
                  <span className="text-[11px] font-medium text-[#64748B] uppercase">Hoặc</span>
                  <div className="h-px flex-1 bg-[#E6DFD3]" />
                </div>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleGoogleClick}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#1E293B] transition-colors hover:bg-[#F3EFE8] disabled:opacity-60"
                >
                  <GoogleIcon />
                  <span>Tiếp tục với Google</span>
                </button>
              </>
            )}

            {/* STEP: FORGOT PASSWORD EMAIL */}
            {step === 'forgot-email' && (
              <form onSubmit={handleForgotEmailSubmit} autoComplete="off" className="space-y-4">
                <div>
                  <label
                    htmlFor="forgot-email"
                    className="mb-1 block text-xs font-medium text-[#1E293B]"
                  >
                    Email đã đăng ký
                  </label>
                  <input
                    id="forgot-email"
                    name="thuhien-forgot-email"
                    type="email"
                    autoComplete="off"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => switchMainTab('login')}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E6DFD3] px-3.5 text-xs font-medium text-[#475569] hover:text-[#1E293B]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Quay lại</span>
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] px-4 text-sm font-semibold text-[#FAF8F5] hover:bg-[#92400E] disabled:opacity-60"
                  >
                    <span>{isSubmitting ? 'Đang gửi OTP...' : 'Gửi mã OTP'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* STEP: FORGOT PASSWORD OTP + NEW PASSWORD */}
            {step === 'forgot-otp' && (
              <form onSubmit={handleForgotResetSubmit} autoComplete="off" className="space-y-3.5">
                <div className="flex items-center justify-between rounded-lg border border-[#E6DFD3] bg-[#F3EFE8] px-3.5 py-2 text-xs">
                  <span className="text-[#475569]">Hiệu lực OTP</span>
                  <span
                    className={`tabular-nums font-semibold ${
                      expirySecondsLeft === 0 ? 'text-[#B91C1C]' : 'text-[#1E293B]'
                    }`}
                  >
                    {expirySecondsLeft > 0 ? formatCountdown(expirySecondsLeft) : 'Đã hết hạn'}
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="forgot-otp-input"
                    className="mb-1 block text-xs font-medium text-[#1E293B]"
                  >
                    Mã OTP 6 chữ số
                  </label>
                  <input
                    id="forgot-otp-input"
                    name="thuhien-forgot-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => {
                      setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                      if (resetErrors.otp) setResetErrors((p) => ({ ...p, otp: undefined }));
                    }}
                    placeholder="Nhập 6 chữ số..."
                    className="tabular-nums h-10 w-full rounded-lg border border-[#E6DFD3] bg-white px-3 text-center text-base font-bold tracking-[0.3em] text-[#1E293B]"
                  />
                  {resetErrors.otp && (
                    <p className="mt-1 text-xs font-medium text-[#B91C1C]">{resetErrors.otp}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="forgot-new-password"
                    className="mb-1 block text-xs font-medium text-[#1E293B]"
                  >
                    Mật khẩu mới
                  </label>
                  <input
                    id="forgot-new-password"
                    name="thuhien-forgot-new-password"
                    type="password"
                    autoComplete="new-password"
                    value={resetNewPassword}
                    onChange={(e) => {
                      setResetNewPassword(e.target.value);
                      if (resetErrors.newPassword) {
                        setResetErrors((p) => ({ ...p, newPassword: undefined }));
                      }
                    }}
                    placeholder="Tối thiểu 8 ký tự (Hoa, thường, số)"
                    className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B]"
                  />
                  {resetErrors.newPassword && (
                    <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                      {resetErrors.newPassword}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="forgot-confirm-password"
                    className="mb-1 block text-xs font-medium text-[#1E293B]"
                  >
                    Xác nhận mật khẩu mới
                  </label>
                  <input
                    id="forgot-confirm-password"
                    name="thuhien-forgot-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    value={resetConfirmPassword}
                    onChange={(e) => {
                      setResetConfirmPassword(e.target.value);
                      if (resetErrors.confirmPassword) {
                        setResetErrors((p) => ({ ...p, confirmPassword: undefined }));
                      }
                    }}
                    placeholder="Nhập lại mật khẩu mới"
                    className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B]"
                  />
                  {resetErrors.confirmPassword && (
                    <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                      {resetErrors.confirmPassword}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onClearPendingOtp();
                      setStep('forgot-email');
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 text-[#475569] hover:text-[#1E293B]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Đổi email</span>
                  </button>

                  <button
                    type="button"
                    disabled={resendCooldown > 0 || isSubmitting}
                    onClick={handleResendClick}
                    className="tabular-nums inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#B45309] disabled:cursor-not-allowed disabled:text-[#94A3B8]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {resendCooldown > 0 ? `Gửi lại mã (${resendCooldown}s)` : 'Gửi lại mã'}
                    </span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] px-4 text-sm font-semibold text-[#FAF8F5] hover:bg-[#92400E] disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isSubmitting ? 'Đang cập nhật...' : 'Xác nhận đổi mật khẩu'}</span>
                </button>
              </form>
            )}

            {/* STEP: PROFILE EDIT (Logged-in Account Phone & Name) */}
            {step === 'profile' && currentUser && (
              <form onSubmit={handleProfileSubmit} autoComplete="off" className="space-y-4">
                <div className="rounded-lg border border-[#E6DFD3] bg-[#F3EFE8]/70 px-3.5 py-2.5 text-xs text-[#475569]">
                  Email tài khoản: <strong className="text-[#1E293B]">{currentUser.email}</strong>
                </div>

                <div>
                  <label
                    htmlFor="profile-fullname"
                    className="mb-1 block text-xs font-medium text-[#1E293B]"
                  >
                    Họ và tên <span className="text-[#B45309]">*</span>
                  </label>
                  <input
                    id="profile-fullname"
                    name="thuhien-profile-fullname"
                    type="text"
                    autoComplete="off"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-phone"
                    className="mb-1 block text-xs font-medium text-[#1E293B]"
                  >
                    Số điện thoại Việt Nam
                  </label>
                  <input
                    id="profile-phone"
                    name="thuhien-profile-phone"
                    type="tel"
                    autoComplete="off"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="0912345678 hoặc +84912345678"
                    className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/80 px-3 text-sm text-[#1E293B]"
                  />
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Bắt đầu bằng 03, 05, 07, 08, 09 hoặc +84 và đủ 10 chữ số.
                  </p>
                </div>

                <button
                  type="submit"
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] px-4 text-sm font-semibold text-[#FAF8F5] hover:bg-[#92400E]"
                >
                  <span>Lưu thông tin</span>
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
