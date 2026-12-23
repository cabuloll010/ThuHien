import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { auth } from './firebase';

function getFirebaseAuth() {
  return auth;
}

export interface GoogleLoginPayload {
  uid: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
}

export async function signInWithGooglePopup(): Promise<
  { ok: true; profile: GoogleLoginPayload } | { ok: false; error: string }
> {
  try {
    const auth = getFirebaseAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const credential = await signInWithPopup(auth, provider);
    const user = credential.user;

    if (!user.email) {
      return {
        ok: false,
        error: 'Tài khoản Google chưa cung cấp địa chỉ email hợp lệ.',
      };
    }

    const safeAvatarUrl =
      user.photoURL && user.photoURL.startsWith('https://') ? user.photoURL : undefined;

    return {
      ok: true,
      profile: {
        uid: user.uid,
        fullName: user.displayName?.trim() || user.email.split('@')[0],
        email: user.email.trim().toLowerCase(),
        avatarUrl: safeAvatarUrl,
      },
    };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    const message =
      typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message?: unknown }).message)
        : '';

    console.error('[Google Sign-In Error]', { code, message, error: err });

    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return { ok: false, error: 'Bạn đã đóng cửa sổ đăng nhập Google.' };
    }
    if (code === 'auth/popup-blocked') {
      return {
        ok: false,
        error:
          'Trình duyệt đang chặn cửa sổ bật lên. Vui lòng cho phép popup để tiếp tục (auth/popup-blocked).',
      };
    }
    if (code === 'auth/unauthorized-domain') {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'hiện tại';
      return {
        ok: false,
        error: `Tên miền "${host}" chưa được cấp phép trên Firebase Authentication (auth/unauthorized-domain). Vui lòng thêm tên miền này vào Authorized domains trong Firebase Console.`,
      };
    }
    if (code === 'auth/operation-not-allowed') {
      return {
        ok: false,
        error:
          'Đăng nhập bằng Google chưa được kích hoạt trong Firebase Authentication (auth/operation-not-allowed).',
      };
    }
    if (code === 'auth/network-request-failed') {
      return {
        ok: false,
        error: 'Lỗi kết nối mạng khi đăng nhập Google (auth/network-request-failed).',
      };
    }
    if (code === 'auth/account-exists-with-different-credential') {
      return {
        ok: false,
        error:
          'Email này đã được đăng ký bằng phương thức khác (auth/account-exists-with-different-credential).',
      };
    }
    return {
      ok: false,
      error: `Không thể đăng nhập bằng Google (${code || message || 'lỗi không xác định'}).`,
    };
  }
}

export async function signOutFirebase(): Promise<void> {
  try {
    await signOut(auth);
  } catch {
    // Ignore Firebase sign-out error cleanly when clearing local session
  }
}
