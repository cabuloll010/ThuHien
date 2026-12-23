import { Heart, KeyRound } from 'lucide-react';
import { AuthSession, Book } from '../models/types';
import { BookCard } from './BookCard';

interface FavoritesViewProps {
  currentUser: AuthSession | null;
  books: Book[];
  onSelectBook: (bookId: string) => void;
  onReadSample: (bookId: string) => void;
  onAddToCart: (bookId: string) => void;
  onToggleFavorite: (bookId: string) => void;
  onGoToStore: () => void;
  onOpenAuth: () => void;
}

export function FavoritesView({
  currentUser,
  books,
  onSelectBook,
  onReadSample,
  onAddToCart,
  onToggleFavorite,
  onGoToStore,
  onOpenAuth,
}: FavoritesViewProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8 border-b border-[#E6DFD3] pb-6">
        <h1 className="font-editorial text-3xl font-bold text-[#1E293B]">
          Sách yêu thích
        </h1>
        <p className="mt-1.5 text-sm text-[#475569]">
          {currentUser ? (
            <>
              Bạn đã lưu{' '}
              <span className="tabular-nums font-semibold text-[#1E293B]">{books.length}</span> đầu
              sách để đọc sau hoặc đặt mua.
            </>
          ) : (
            'Đăng nhập để lưu và đồng bộ danh sách sách yêu thích riêng của bạn.'
          )}
        </p>
      </div>

      {!currentUser ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-[#E6DFD3] bg-[#F3EFE8]/60 px-6 py-16 text-center">
          <Heart className="mb-3 h-10 w-10 text-[#B45309]/70" aria-hidden="true" />
          <p className="font-editorial mb-2 text-xl font-semibold text-[#1E293B]">
            Vui lòng đăng nhập để xem sách yêu thích
          </p>
          <p className="mb-6 max-w-md text-sm text-[#475569]">
            Mỗi tài khoản có danh sách sách yêu thích riêng biệt, không dùng chung với khách hoặc
            tài khoản khác.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#B45309] px-5 py-2 text-sm font-semibold text-[#FAF8F5] hover:bg-[#92400E]"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>Đăng nhập ngay</span>
          </button>
        </div>
      ) : books.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
          {books.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              isFavorite
              onSelectBook={onSelectBook}
              onReadSample={onReadSample}
              onAddToCart={onAddToCart}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-[#E6DFD3] bg-[#F3EFE8]/60 px-6 py-16 text-center">
          <Heart className="mb-3 h-10 w-10 text-[#CBD5E1]" aria-hidden="true" />
          <p className="font-editorial mb-2 text-xl font-semibold text-[#1E293B]">
            Chưa có sách nào trong danh sách yêu thích
          </p>
          <p className="mb-6 max-w-md text-sm text-[#475569]">
            Nhấn biểu tượng trái tim trên mỗi cuốn sách để lưu lại những tựa sách bạn quan tâm.
          </p>
          <button
            type="button"
            onClick={onGoToStore}
            className="inline-flex h-10 cursor-pointer items-center rounded-lg bg-[#B45309] px-5 py-2 text-sm font-semibold text-[#FAF8F5] hover:bg-[#92400E]"
          >
            Khám phá cửa hàng
          </button>
        </div>
      )}
    </section>
  );
}
