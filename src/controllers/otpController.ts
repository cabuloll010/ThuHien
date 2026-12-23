import emailjs from '@emailjs/browser';
import { EMAILJS_CONFIG, isEmailJsConfigured } from '../models/emailConfig';

export const OTP_EXPIRY_SECONDS = 120;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;

export type OtpPurpose = 'register' | 'reset-password';

export type OtpSendResult =
  | {
      ok: true;
      otpCode: string;
      expiresAt: number;
      noticeMessage: string;
    }
  | {
      ok: false;
      error: string;
    };

export function generateOtpCode(): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    const randomDigits = 100000 + (arr[0] % 900000);
    return String(randomDigits);
  }
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return String(randomDigits);
}

function extractEmailJsError(err: unknown): string {
  if (typeof err === 'object' && err !== null) {
    const record = err as { text?: unknown; message?: unknown; status?: unknown };
    const detail =
      (typeof record.text === 'string' && record.text.trim()) ||
      (typeof record.message === 'string' && record.message.trim()) ||
      '';
    if (detail) {
      return typeof record.status === 'number' ? `${detail} (HTTP ${record.status})` : detail;
    }
    if (typeof record.status === 'number') {
      return `HTTP ${record.status}`;
    }
  }
  if (typeof err === 'string' && err.trim()) {
    return err.trim();
  }
  return 'Lỗi không xác định từ EmailJS.';
}

export async function sendOtpEmail(params: {
  toEmail: string;
  toName: string;
  purpose: OtpPurpose;
}): Promise<OtpSendResult> {
  if (!isEmailJsConfigured()) {
    return {
      ok: false,
      error:
        'Chưa cấu hình EmailJS (VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY). Không thể gửi mã OTP qua email.',
    };
  }

  const otpCode = generateOtpCode();
  const expiresAt = Date.now() + OTP_EXPIRY_SECONDS * 1000;
  const purposeLabel =
    params.purpose === 'register'
      ? 'Xác thực đăng ký tài khoản Thư Hiên'
      : 'Khôi phục mật khẩu Thư Hiên';

  try {
    await emailjs.send(
      EMAILJS_CONFIG.SERVICE_ID,
      EMAILJS_CONFIG.TEMPLATE_ID,
      {
        to_email: params.toEmail,
        email: params.toEmail,
        to_name: params.toName,
        otp_code: otpCode,
        purpose: purposeLabel,
        app_name: 'Nhà Sách Thư Hiên',
      },
      {
        publicKey: EMAILJS_CONFIG.PUBLIC_KEY,
      }
    );

    return {
      ok: true,
      otpCode,
      expiresAt,
      noticeMessage: `Mã OTP 6 chữ số đã được gửi tới email ${params.toEmail}.`,
    };
  } catch (err: unknown) {
    const detail = extractEmailJsError(err);
    return {
      ok: false,
      error: `Không thể gửi email OTP (${detail}). Vui lòng kiểm tra cấu hình EmailJS hoặc thử lại.`,
    };
  }
}
