import { GoogleLoginPayload } from '../models/firebaseAuth';
import { AuthSession, UserAccount } from '../models/types';
import {
  hashPasswordSha256,
  isValidVietnamesePhone,
  normalizeVietnamesePhone,
  validateStrongPassword,
} from './crypto';

export type AuthActionResult =
  | {
      ok: true;
      session: AuthSession;
      users?: UserAccount[];
    }
  | {
      ok: false;
      error: string;
    };

export interface RegisterFieldErrors {
  fullName?: string;
  email?: string;
  otp?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
}

function toSession(user: UserAccount): AuthSession {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    provider: user.provider,
  };
}

export async function loginAccount(
  users: UserAccount[],
  rawEmail: string,
  rawPassword: string
): Promise<AuthActionResult> {
  const email = rawEmail.trim().toLowerCase();
  const password = rawPassword;

  if (!email || !password.trim()) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ email và mật khẩu.' };
  }

  const matchedUser = users.find((u) => u.email.toLowerCase() === email);
  if (!matchedUser) {
    return { ok: false, error: 'Email hoặc mật khẩu không chính xác.' };
  }

  if (matchedUser.provider === 'google' && !matchedUser.passwordHash) {
    return {
      ok: false,
      error: 'Tài khoản này được tạo qua Google. Vui lòng chọn "Tiếp tục với Google".',
    };
  }

  const inputHash = await hashPasswordSha256(password);
  if (matchedUser.passwordHash !== inputHash) {
    return { ok: false, error: 'Email hoặc mật khẩu không chính xác.' };
  }

  return { ok: true, session: toSession(matchedUser) };
}

export function validateRegistrationEmail(users: UserAccount[], rawEmail: string): string | null {
  const email = rawEmail.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Vui lòng nhập địa chỉ email hợp lệ.';
  }
  if (users.some((u) => u.email.toLowerCase() === email)) {
    return 'Email này đã được đăng ký tài khoản.';
  }
  return null;
}

export function validateRegistrationFields(
  users: UserAccount[],
  input: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
  }
): { valid: boolean; errors: RegisterFieldErrors } {
  const errors: RegisterFieldErrors = {};
  const fullName = input.fullName.trim();
  const phone = normalizeVietnamesePhone(input.phone);

  if (fullName.length < 2) {
    errors.fullName = 'Họ và tên cần có ít nhất 2 ký tự.';
  }

  const emailError = validateRegistrationEmail(users, input.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (phone && !isValidVietnamesePhone(phone)) {
    errors.phone =
      'Số điện thoại không đúng chuẩn Việt Nam (bắt đầu bằng 03, 05, 07, 08, 09 hoặc +84, đủ 10 số).';
  }

  const pwCheck = validateStrongPassword(input.password);
  if (!pwCheck.valid) {
    errors.password = pwCheck.errors.join(' ');
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Vui lòng nhập lại mật khẩu để xác nhận.';
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'Mật khẩu xác nhận không khớp.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export async function finalizeRegisteredAccount(
  users: UserAccount[],
  input: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
  }
): Promise<AuthActionResult> {
  const email = input.email.trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, error: 'Email này đã được đăng ký tài khoản.' };
  }

  const passwordHash = await hashPasswordSha256(input.password);
  const cleanPhone = input.phone ? normalizeVietnamesePhone(input.phone) : undefined;

  const newUser: UserAccount = {
    id: `user-${Date.now()}`,
    fullName: input.fullName.trim(),
    email,
    passwordHash,
    role: 'user',
    phone: cleanPhone || undefined,
    provider: 'local',
  };

  return {
    ok: true,
    users: [...users, newUser],
    session: toSession(newUser),
  };
}

export async function resetPasswordForEmail(
  users: UserAccount[],
  rawEmail: string,
  newPassword: string
): Promise<AuthActionResult> {
  const email = rawEmail.trim().toLowerCase();
  const target = users.find((u) => u.email.toLowerCase() === email);
  if (!target) {
    return { ok: false, error: 'Không tìm thấy tài khoản tương ứng với email này.' };
  }

  const passwordHash = await hashPasswordSha256(newPassword);
  const updatedUsers = users.map((u) =>
    u.email.toLowerCase() === email
      ? { ...u, passwordHash, provider: u.provider ?? 'local' }
      : u
  );
  const updatedUser = updatedUsers.find((u) => u.email.toLowerCase() === email)!;

  return {
    ok: true,
    users: updatedUsers,
    session: toSession(updatedUser),
  };
}

export function loginOrCreateGoogleAccount(
  users: UserAccount[],
  profile: GoogleLoginPayload
): { users: UserAccount[]; session: AuthSession } {
  const email = profile.email.trim().toLowerCase();
  const existing = users.find((u) => u.email.toLowerCase() === email);

  if (existing) {
    const updatedUser: UserAccount = {
      ...existing,
      fullName: profile.fullName || existing.fullName,
      avatarUrl: profile.avatarUrl ?? existing.avatarUrl,
      provider: existing.provider ?? 'google',
    };
    const nextUsers = users.map((u) =>
      u.email.toLowerCase() === email ? updatedUser : u
    );
    return { users: nextUsers, session: toSession(updatedUser) };
  }

  const newUser: UserAccount = {
    id: `google-${profile.uid}`,
    fullName: profile.fullName,
    email,
    passwordHash: '',
    role: 'user',
    avatarUrl: profile.avatarUrl,
    provider: 'google',
  };

  return {
    users: [...users, newUser],
    session: toSession(newUser),
  };
}

export function updateAccountProfile(
  users: UserAccount[],
  session: AuthSession,
  input: { fullName: string; phone: string }
): { ok: true; users: UserAccount[]; session: AuthSession } | { ok: false; error: string } {
  const fullName = input.fullName.trim();
  const phone = normalizeVietnamesePhone(input.phone);

  if (fullName.length < 2) {
    return { ok: false, error: 'Họ và tên cần có ít nhất 2 ký tự.' };
  }
  if (phone && !isValidVietnamesePhone(phone)) {
    return {
      ok: false,
      error:
        'Số điện thoại không đúng chuẩn Việt Nam (bắt đầu bằng 03, 05, 07, 08, 09 hoặc +84, đủ 10 số).',
    };
  }

  const nextUsers = users.map((u) =>
    u.email.toLowerCase() === session.email.toLowerCase()
      ? { ...u, fullName, phone: phone || undefined }
      : u
  );
  const nextSession: AuthSession = {
    ...session,
    fullName,
    phone: phone || undefined,
  };

  return { ok: true, users: nextUsers, session: nextSession };
}

export async function changeAccountPassword(
  users: UserAccount[],
  session: AuthSession,
  input: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }
): Promise<{ ok: true; users: UserAccount[] } | { ok: false; error: string }> {
  if (session.role !== 'admin') {
    return { ok: false, error: 'Chỉ tài khoản Quản trị viên mới có quyền thao tác mục này.' };
  }

  const target = users.find((u) => u.email.toLowerCase() === session.email.toLowerCase());
  if (!target) {
    return { ok: false, error: 'Không tìm thấy tài khoản quản trị trong hệ thống.' };
  }

  if (!input.currentPassword) {
    return { ok: false, error: 'Vui lòng nhập mật khẩu hiện tại.' };
  }

  const currentHash = await hashPasswordSha256(input.currentPassword);
  if (target.passwordHash && currentHash !== target.passwordHash) {
    return { ok: false, error: 'Mật khẩu hiện tại không chính xác.' };
  }

  const pwCheck = validateStrongPassword(input.newPassword, { requireSpecial: true });
  if (!pwCheck.valid) {
    return { ok: false, error: pwCheck.errors.join(' ') };
  }

  if (input.newPassword === input.currentPassword) {
    return { ok: false, error: 'Mật khẩu mới phải khác mật khẩu hiện tại.' };
  }

  if (input.newPassword !== input.confirmPassword) {
    return { ok: false, error: 'Xác nhận mật khẩu mới không khớp.' };
  }

  const newHash = await hashPasswordSha256(input.newPassword);
  const nextUsers = users.map((u) =>
    u.email.toLowerCase() === session.email.toLowerCase()
      ? { ...u, passwordHash: newHash, provider: u.provider ?? 'local' }
      : u
  );

  return { ok: true, users: nextUsers };
}
