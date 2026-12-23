import { BookOpen, Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { formatVnd } from '../controllers/formatters';
import { Book } from '../models/types';
import { BookCover } from './BookCover';

interface BookCardProps {
  book: Book;
  isFavorite: boolean;
  onSelectBook: (bookId: string) => void;
  onReadSample: (bookId: string) => void;
  onAddToCart: (bookId: string) => void;
  onToggleFavorite: (bookId: string) => void;
}

export function BookCard({
  book,
  isFavorite,
  onSelectBook,
  onReadSample,
  onAddToCart,
  onToggleFavorite,
}: BookCardProps) {
  const isOutOfStock = book.stock <= 0;

  return (
    <article className="group flex flex-col transition-transform duration-200 ease-out hover:-translate-y-1.5">
      {/* Realistic 2:3 Book Cover Stage */}
      <div className="relative mb-4 aspect-[2/3] w-full overflow-hidden rounded-lg bg-[#F3EFE8] book-shadow transition-shadow duration-200 group-hover:shadow-[0_22px_40px_-12px_rgba(30,41,59,0.34)]">
        <button
          type="button"
          onClick={() => onSelectBook(book.id)}
          aria-label={`Xem chi tiết ${book.title}`}
          className="block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
        >
          <BookCover
            title={book.title}
            author={book.author}
            publisher={book.publisher}
            coverImage={book.coverImage}
            className={`h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
              isOutOfStock ? 'opacity-65 grayscale-[25%]' : ''
            }`}
          />
        </button>

        {/* Out of stock clean overlay ribbon */}
        {isOutOfStock && (
          <div className="pointer-events-none absolute inset-x-0 top-3 left-3 z-10 w-fit rounded bg-[#1E293B]/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#FAF8F5]">
            Hết hàng
          </div>
        )}

        {/* Favorite button tucked cleanly at top-right */}
        <button
          type="button"
          onClick={() => onToggleFavorite(book.id)}
          aria-label={isFavorite ? `Bỏ yêu thích ${book.title}` : `Yêu thích ${book.title}`}
          aria-pressed={isFavorite}
          className={`absolute top-3 right-3 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full backdrop-blur-sm transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#B45309] ${
            isFavorite
              ? 'bg-[#FAF8F5]/95 text-[#B45309] shadow-sm'
              : 'bg-[#1E293B]/45 text-[#FAF8F5] opacity-90 hover:bg-[#FAF8F5] hover:text-[#B45309] md:opacity-0 md:group-hover:opacity-100'
          }`}
        >
          <Heart
            className={`h-4 w-4 ${isFavorite ? 'fill-[#B45309]' : ''}`}
            aria-hidden="true"
          />
        </button>

        {/* Desktop Hover Quick Actions Scrim */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden bg-gradient-to-t from-[#1E293B]/92 via-[#1E293B]/55 to-transparent p-3 pt-12 opacity-0 transition-all duration-200 group-hover:pointer-events-auto group-hover:opacity-100 md:flex md:flex-col md:gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectBook(book.id)}
              className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1 rounded-md bg-[#FAF8F5]/95 px-2 text-xs font-medium whitespace-nowrap text-[#1E293B] transition-colors hover:bg-white"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Xem nhanh</span>
            </button>
            <button
              type="button"
              onClick={() => onReadSample(book.id)}
              className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1 rounded-md bg-[#FAF8F5]/95 px-2 text-xs font-medium whitespace-nowrap text-[#1E293B] transition-colors hover:bg-white"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
              <span>Đọc thử</span>
            </button>
          </div>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => onAddToCart(book.id)}
            className={`inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
              isOutOfStock
                ? 'cursor-not-allowed bg-[#475569]/80 text-[#E2E8F0]'
                : 'cursor-pointer bg-[#B45309] text-[#FAF8F5] hover:bg-[#92400E]'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}</span>
          </button>
        </div>
      </div>

      {/* Minimalist Airy Book Info */}
      <div className="mb-1 flex items-center justify-between gap-2 text-xs text-[#64748B]">
        <span className="font-medium text-[#B45309]">{book.category}</span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Star className="h-3 w-3 fill-[#B45309] text-[#B45309]" aria-hidden="true" />
          <span className="font-medium text-[#1E293B]">{book.rating.toFixed(1)}</span>
        </span>
      </div>

      <h3 className="mb-0.5">
        <button
          type="button"
          onClick={() => onSelectBook(book.id)}
          className="font-editorial line-clamp-1 cursor-pointer text-left text-lg leading-snug font-semibold text-[#1E293B] transition-colors hover:text-[#B45309] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
        >
          {book.title}
        </button>
      </h3>

      <p className="mb-2.5 truncate text-xs text-[#475569]">{book.author}</p>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#E6DFD3] pt-2.5">
        <div className="flex flex-col">
          <span className="tabular-nums text-base font-semibold text-[#1E293B]">
            {formatVnd(book.price)}
          </span>
          <span
            className={`tabular-nums text-[11px] font-medium ${
              isOutOfStock ? 'text-[#B91C1C]' : 'text-[#475569]'
            }`}
          >
            {isOutOfStock ? 'Hết hàng' : `Còn ${book.stock} cuốn`}
          </span>
        </div>

        {/* Read sample link (compact) + Mobile quick add */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onReadSample(book.id)}
            aria-label={`Đọc thử ${book.title}`}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[#E6DFD3] px-2.5 text-xs font-medium whitespace-nowrap text-[#475569] transition-colors hover:border-[#B45309]/50 hover:text-[#B45309]"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Đọc thử</span>
          </button>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => onAddToCart(book.id)}
            aria-label={isOutOfStock ? `${book.title} đã hết hàng` : `Thêm ${book.title} vào giỏ`}
            className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors md:hidden ${
              isOutOfStock
                ? 'cursor-not-allowed bg-[#E6DFD3] text-[#64748B]'
                : 'cursor-pointer bg-[#B45309] text-[#FAF8F5] hover:bg-[#92400E]'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isOutOfStock ? 'Hết' : 'Giỏ'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
