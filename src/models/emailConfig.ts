/**
 * Cấu hình EmailJS để gửi mã OTP xác thực email khi Đăng ký & Quên mật khẩu.
 * Bạn có thể điền trực tiếp 3 giá trị dưới đây hoặc cấu hình qua biến môi trường Vite:
 * VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY
 */
export const EMAILJS_CONFIG = {
  SERVICE_ID: (import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined)?.trim() ?? '',
  TEMPLATE_ID: (import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined)?.trim() ?? '',
  PUBLIC_KEY: (import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined)?.trim() ?? '',
};

export function isEmailJsConfigured(): boolean {
  return Boolean(
    EMAILJS_CONFIG.SERVICE_ID && EMAILJS_CONFIG.TEMPLATE_ID && EMAILJS_CONFIG.PUBLIC_KEY
  );
}
