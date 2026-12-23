import {
  GoogleAuthProvider,
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { OperationType, auth, db, handleFirestoreError } from '../models/firebase';
import { AuthSession, User, UserRole, UserStatus } from '../models/types';

export type AuthActionResult =
  | { ok: true; user: User }
  | { ok: false; error: string };

export interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  user: User | null;
  role: UserRole | null;
  status: UserStatus | null;
  authReady: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthActionResult>;
  register: (input: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => Promise<AuthActionResult>;
  loginWithGoogle: () => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  refreshUserProfile: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const VALID_ROLES = new Set<UserRole>(['admin', 'user', 'customer']);
const VALID_STATUSES = new Set<UserStatus>(['active', 'locked']);

function normalizeRole(value: unknown): UserRole {
  if (typeof value === 'string' && VALID_ROLES.has(value as UserRole)) {
    return value as UserRole;
  }
  return 'customer';
}

function normalizeStatus(value: unknown): UserStatus {
  if (typeof value === 'string' && VALID_STATUSES.has(value as UserStatus)) {
    return value as UserStatus;
  }
  return 'active';
}

export function getDashboardPathForRole(role: UserRole): string {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'user') return '/staff/dashboard';
  return '/';
}

export function toAuthSessionFromUser(profile: User): AuthSession {
  return {
    id: profile.uid,
    fullName: profile.fullName,
    email: profile.email,
    role: profile.role,
    status: profile.status,
    phone: profile.phone,
    avatarUrl: profile.avatarUrl,
    provider: profile.provider,
  };
}

function formatFirebaseAuthError(err: unknown, fallback: string): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  const message =
    typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message?: unknown }).message)
      : '';

  if (code) {
    console.error('[Firebase Auth Error]', { code, message, error: err });
  }

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email hoặc mật khẩu không chính xác.';
    case 'auth/invalid-email':
      return 'Địa chỉ email không hợp lệ.';
    case 'auth/email-already-in-use':
      return 'Email này đã được đăng ký tài khoản.';
    case 'auth/weak-password':
      return 'Mật khẩu quá yếu. Vui lòng chọn mật khẩu mạnh hơn (tối thiểu 8 ký tự).';
    case 'auth/too-many-requests':
      return 'Bạn đã thử quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.';
    case 'auth/user-disabled':
      return 'Tài khoản này đã bị vô hiệu hóa trên hệ thống xác thực.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Bạn đã đóng cửa sổ đăng nhập Google.';
    case 'auth/popup-blocked':
      return 'Trình duyệt đang chặn cửa sổ bật lên. Vui lòng cho phép popup để tiếp tục.';
    case 'auth/unauthorized-domain': {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'hiện tại';
      return `Tên miền "${host}" chưa được cấp phép trên Firebase Authentication (auth/unauthorized-domain).`;
    }
    case 'auth/operation-not-allowed':
      return 'Phương thức đăng nhập Email/Mật khẩu hoặc Google chưa được bật trong Firebase Authentication (auth/operation-not-allowed).';
    case 'auth/network-request-failed':
      return 'Lỗi kết nối mạng khi liên hệ Firebase. Vui lòng kiểm tra kết nối internet.';
    case 'auth/account-exists-with-different-credential':
      return 'Email này đã được đăng ký bằng phương thức khác.';
    default:
      return fallback + (code ? ` (${code})` : '');
  }
}

function mapDocToUser(uid: string, data: Record<string, unknown>, fallbackEmail: string): User {
  return {
    uid: typeof data.uid === 'string' && data.uid ? data.uid : uid,
    email: typeof data.email === 'string' && data.email ? data.email.toLowerCase() : fallbackEmail,
    fullName:
      typeof data.fullName === 'string' && data.fullName.trim()
        ? data.fullName.trim()
        : fallbackEmail.split('@')[0] || 'Bạn đọc',
    role: normalizeRole(data.role),
    status: normalizeStatus(data.status),
    phone: typeof data.phone === 'string' && data.phone ? data.phone : undefined,
    avatarUrl:
      typeof data.avatarUrl === 'string' && data.avatarUrl.startsWith('https://')
        ? data.avatarUrl
        : undefined,
    provider: data.provider === 'google' ? 'google' : 'local',
    createdAt: data.createdAt,
  };
}

async function fetchUserProfileFromFirestore(fbUser: FirebaseUser): Promise<User | null> {
  const path = `users/${fbUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', fbUser.uid));
    if (!snap.exists()) {
      return null;
    }
    return mapDocToUser(fbUser.uid, snap.data() as Record<string, unknown>, (fbUser.email || '').toLowerCase());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

async function ensureCustomerProfileInFirestore(
  fbUser: FirebaseUser,
  overrides?: { fullName?: string; provider?: 'local' | 'google' }
): Promise<User> {
  const existing = await fetchUserProfileFromFirestore(fbUser);
  if (existing) {
    return existing;
  }

  const email = (fbUser.email || '').trim().toLowerCase();
  const fullName =
    (overrides?.fullName || fbUser.displayName || email.split('@')[0] || 'Bạn đọc')
      .trim()
      .slice(0, 120);
  const safeAvatarUrl =
    fbUser.photoURL && fbUser.photoURL.startsWith('https://')
      ? fbUser.photoURL.slice(0, 500)
      : undefined;

  const payload: Record<string, unknown> = {
    uid: fbUser.uid,
    email,
    fullName,
    role: 'customer',
    status: 'active',
    createdAt: serverTimestamp(),
    provider: overrides?.provider ?? 'local',
  };

  if (safeAvatarUrl) {
    payload.avatarUrl = safeAvatarUrl;
  }

  const path = `users/${fbUser.uid}`;
  try {
    await setDoc(doc(db, 'users', fbUser.uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    uid: fbUser.uid,
    email,
    fullName,
    role: 'customer',
    status: 'active',
    avatarUrl: safeAvatarUrl,
    provider: overrides?.provider ?? 'local',
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadAndSyncProfile = useCallback(async (fbUser: FirebaseUser): Promise<User | null> => {
    try {
      const profile = await fetchUserProfileFromFirestore(fbUser);
      if (profile) {
        return profile;
      }
      // Fallback for users created directly in Firebase Auth Console without a profile doc
      return await ensureCustomerProfileInFirestore(fbUser, {
        provider: fbUser.providerData.some((p) => p.providerId === 'google.com')
          ? 'google'
          : 'local',
      });
    } catch (error) {
      console.error('[AuthContext] Không thể đọc hồ sơ người dùng từ Firestore:', error);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (nextFbUser) => {
      if (!active) return;

      if (!nextFbUser) {
        setFirebaseUser(null);
        setUser(null);
        setAuthReady(true);
        return;
      }

      setFirebaseUser(nextFbUser);
      const profile = await loadAndSyncProfile(nextFbUser);
      if (!active) return;

      setUser(profile);
      setAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadAndSyncProfile]);

  const login = useCallback(async (rawEmail: string, password: string): Promise<AuthActionResult> => {
    const email = rawEmail.trim().toLowerCase();
    if (!email || !password) {
      return { ok: false, error: 'Vui lòng nhập đầy đủ email và mật khẩu.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Địa chỉ email không đúng định dạng.' };
    }

    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const profile = await loadAndSyncProfile(credential.user);

      if (!profile) {
        await signOut(auth).catch(() => undefined);
        return {
          ok: false,
          error:
            'Không thể tải thông tin phân quyền tài khoản từ Firestore. Vui lòng kiểm tra kết nối hoặc quy tắc bảo mật.',
        };
      }

      if (profile.status === 'locked') {
        await signOut(auth).catch(() => undefined);
        setFirebaseUser(null);
        setUser(null);
        return {
          ok: false,
          error:
            'Tài khoản của bạn đang bị khóa. Vui lòng liên hệ Quản trị viên Thư Hiên để được hỗ trợ.',
        };
      }

      setFirebaseUser(credential.user);
      setUser(profile);
      return { ok: true, user: profile };
    } catch (err) {
      return {
        ok: false,
        error: formatFirebaseAuthError(err, 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.'),
      };
    } finally {
      setLoading(false);
    }
  }, [loadAndSyncProfile]);

  const register = useCallback(
    async (input: {
      fullName: string;
      email: string;
      password: string;
      confirmPassword: string;
    }): Promise<AuthActionResult> => {
      const fullName = input.fullName.trim();
      const email = input.email.trim().toLowerCase();

      if (fullName.length < 2) {
        return { ok: false, error: 'Họ và tên cần có ít nhất 2 ký tự.' };
      }
      if (fullName.length > 120) {
        return { ok: false, error: 'Họ và tên không được vượt quá 120 ký tự.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: 'Vui lòng nhập địa chỉ email hợp lệ.' };
      }
      if (input.password.length < 8) {
        return { ok: false, error: 'Mật khẩu phải có tối thiểu 8 ký tự.' };
      }
      if (!/[A-Z]/.test(input.password) || !/[a-z]/.test(input.password) || !/\d/.test(input.password)) {
        return {
          ok: false,
          error: 'Mật khẩu cần gồm ít nhất 1 chữ hoa, 1 chữ thường và 1 chữ số.',
        };
      }
      if (input.password !== input.confirmPassword) {
        return { ok: false, error: 'Mật khẩu xác nhận không khớp.' };
      }

      setLoading(true);
      try {
        const credential = await createUserWithEmailAndPassword(auth, email, input.password);
        await updateProfile(credential.user, { displayName: fullName }).catch(() => undefined);

        const docPath = `users/${credential.user.uid}`;
        const userDocPayload = {
          uid: credential.user.uid,
          email,
          fullName,
          role: 'customer' as const,
          status: 'active' as const,
          provider: 'local' as const,
          createdAt: serverTimestamp(),
        };

        try {
          await setDoc(doc(db, 'users', credential.user.uid), userDocPayload);
        } catch (fsError) {
          handleFirestoreError(fsError, OperationType.CREATE, docPath);
        }

        const createdUser: User = {
          uid: credential.user.uid,
          email,
          fullName,
          role: 'customer',
          status: 'active',
          provider: 'local',
        };

        setFirebaseUser(credential.user);
        setUser(createdUser);
        return { ok: true, user: createdUser };
      } catch (err) {
        if (err instanceof Error && err.message.startsWith('{"error":')) {
          return {
            ok: false,
            error: 'Tài khoản Auth đã tạo nhưng chưa lưu được hồ sơ trên Firestore.',
          };
        }
        return {
          ok: false,
          error: formatFirebaseAuthError(err, 'Không thể tạo tài khoản. Vui lòng thử lại.'),
        };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const loginWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const credential = await signInWithPopup(auth, provider);
      const fbUser = credential.user;

      if (!fbUser.email) {
        await signOut(auth).catch(() => undefined);
        return {
          ok: false,
          error: 'Tài khoản Google chưa cung cấp địa chỉ email hợp lệ.',
        };
      }

      const profile = await ensureCustomerProfileInFirestore(fbUser, {
        provider: 'google',
      });

      if (profile.status === 'locked') {
        await signOut(auth).catch(() => undefined);
        setFirebaseUser(null);
        setUser(null);
        return {
          ok: false,
          error:
            'Tài khoản của bạn đang bị khóa. Vui lòng liên hệ Quản trị viên Thư Hiên để được hỗ trợ.',
        };
      }

      setFirebaseUser(fbUser);
      setUser(profile);
      return { ok: true, user: profile };
    } catch (err) {
      return {
        ok: false,
        error: formatFirebaseAuthError(err, 'Không thể đăng nhập bằng Google.'),
      };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      await signOut(auth);
      setFirebaseUser(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshUserProfile = useCallback(async (): Promise<User | null> => {
    if (!auth.currentUser) {
      setUser(null);
      return null;
    }
    const profile = await loadAndSyncProfile(auth.currentUser);
    if (profile && profile.status === 'locked') {
      await signOut(auth).catch(() => undefined);
      setFirebaseUser(null);
      setUser(null);
      return null;
    }
    setUser(profile);
    return profile;
  }, [loadAndSyncProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      firebaseUser,
      user,
      role: user?.role ?? null,
      status: user?.status ?? null,
      authReady,
      loading,
      login,
      register,
      loginWithGoogle,
      logout,
      refreshUserProfile,
    }),
    [firebaseUser, user, authReady, loading, login, register, loginWithGoogle, logout, refreshUserProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth phải được sử dụng bên trong AuthProvider.');
  }
  return ctx;
}
