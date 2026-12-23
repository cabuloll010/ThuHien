export const VIETNAM_PHONE_REGEX = /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/;

export function isValidVietnamesePhone(phone: string): boolean {
  const normalized = phone.trim().replace(/\s+/g, '');
  return VIETNAM_PHONE_REGEX.test(normalized);
}

export function normalizeVietnamesePhone(phone: string): string {
  return phone.trim().replace(/\s+/g, '');
}

export interface PasswordValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateStrongPassword(
  password: string,
  options?: { requireSpecial?: boolean }
): PasswordValidationResult {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Mật khẩu phải có tối thiểu 8 ký tự.');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Phải có ít nhất 1 chữ cái viết hoa (A–Z).');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Phải có ít nhất 1 chữ cái viết thường (a–z).');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Phải có ít nhất 1 chữ số (0–9).');
  }
  if (
    options?.requireSpecial &&
    !/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password)
  ) {
    errors.push('Phải có ít nhất 1 ký tự đặc biệt (ví dụ: @, #, $, !, %).');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export async function hashPasswordSha256(plainPassword: string): Promise<string> {
  const bytes = new TextEncoder().encode(plainPassword);
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', bytes);
    const hashArray = Array.from(new Uint8Array(digest));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  throw new Error('Trình duyệt không hỗ trợ Web Crypto API SHA-256.');
}
