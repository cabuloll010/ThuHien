import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

export function ForbiddenPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-16 sm:px-6 lg:py-24">
      <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/70 p-8 text-center sm:p-10">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#E6DFD3] bg-[#FAF8F5] text-[#B45309]">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="tabular-nums mb-1 text-xs font-semibold tracking-widest text-[#B45309] uppercase">
          Lỗi 403
        </p>
        <h1 className="font-editorial mb-3 text-3xl font-bold text-[#1E293B]">
          Không có quyền truy cập
        </h1>
        <p className="mx-auto mb-7 max-w-md text-sm leading-relaxed text-[#475569]">
          Tài khoản hiện tại của bạn không có đủ quyền hạn để xem trang này. Vui lòng quay lại
          Trang chủ hoặc đăng nhập bằng tài khoản phù hợp.
        </p>
        <Link
          to="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#1E293B] px-6 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#B45309]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay về Trang chủ</span>
        </Link>
      </div>
    </section>
  );
}
