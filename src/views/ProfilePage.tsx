import { doc, updateDoc } from 'firebase/firestore';
import { CheckCircle2, Mail, Shield, User as UserIcon } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useAuth } from '../controllers/authContext';
import { isValidVietnamesePhone, normalizeVietnamesePhone } from '../controllers/crypto';
import { OperationType, db, handleFirestoreError } from '../models/firebase';
import { AuthSession, UserRole } from '../models/types';

interface ProfilePageProps {
  currentUser: AuthSession | null;
  onUpdateProfile: (fullName: string, phone: string) => { ok: boolean; error: string | null };
  onNotify?: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Quản trị viên',
  user: 'Nhân viên',
  customer: 'Khách hàng',
};

export function ProfilePage({ currentUser, onUpdateProfile, onNotify }: ProfilePageProps) {
  const { firebaseUser, refreshUserProfile } = useAuth();
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  if (!currentUser) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);

    const cleanName = fullName.trim();
    const cleanPhone = normalizeVietnamesePhone(phone);

    if (cleanName.length < 2) {
      setError('Họ và tên cần có ít nhất 2 ký tự.');
      return;
    }
    if (cleanPhone && !isValidVietnamesePhone(cleanPhone)) {
      setError('Số điện thoại không đúng chuẩn Việt Nam (10 chữ số).');
      return;
    }

    setSaving(true);
    try {
      // Sync to Firestore if signed in with Firebase Auth
      if (firebaseUser) {
        const path = `users/${firebaseUser.uid}`;
        try {
          const payload: Record<string, string> = { fullName: cleanName };
          if (cleanPhone) {
            payload.phone = cleanPhone;
          }
          await updateDoc(doc(db, 'users', firebaseUser.uid), payload);
          await refreshUserProfile();
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }

      const res = onUpdateProfile(cleanName, cleanPhone);
      if (!res.ok) {
        setError(res.error);
        return;
      }

      setSaved(true);
      onNotify?.('Đã cập nhật hồ sơ cá nhân.', 'success');
    } catch {
      setError('Không thể cập nhật hồ sơ lúc này. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/65 p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-4 border-b border-[#E6DFD3] pb-5">
          {currentUser.avatarUrl ? (
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.fullName}
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-full border border-[#E6DFD3] object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E6DFD3] bg-[#FAF8F5] text-[#B45309]">
              <UserIcon className="h-6 w-6" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="font-editorial truncate text-2xl font-bold text-[#1E293B]">
              {currentUser.fullName}
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#64748B]">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="truncate">{currentUser.email}</span>
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 rounded border border-[#E6DFD3] bg-[#FAF8F5] px-2 py-0.5 text-[#B45309]">
                <Shield className="h-3 w-3" aria-hidden="true" />
                <span>{ROLE_LABELS[currentUser.role]}</span>
              </span>
              <span className="rounded border border-[#86EFAC] bg-[#DCFCE7]/60 px-2 py-0.5 text-[#15803D]">
                {currentUser.status === 'locked' ? 'Đã khóa' : 'Đang hoạt động'}
              </span>
            </div>
          </div>
        </div>

        {error && (
          <p className="mb-4 rounded-lg border border-[#B91C1C]/30 bg-white px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
            {error}
          </p>
        )}
        {saved && (
          <p className="mb-4 inline-flex w-full items-center gap-2 rounded-lg border border-[#86EFAC] bg-[#DCFCE7]/60 px-3.5 py-2.5 text-xs font-medium text-[#15803D]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Thông tin hồ sơ đã được lưu thành công.</span>
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="profile-page-name"
              className="mb-1 block text-xs font-medium text-[#1E293B]"
            >
              Họ và tên *
            </label>
            <input
              id="profile-page-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3.5 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-page-phone"
              className="mb-1 block text-xs font-medium text-[#1E293B]"
            >
              Số điện thoại Việt Nam
            </label>
            <input
              id="profile-page-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0912345678 hoặc +84912345678"
              className="h-11 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3.5 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="h-11 w-full cursor-pointer rounded-lg bg-[#B45309] text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E] disabled:opacity-60"
          >
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </form>
      </div>
    </section>
  );
}
