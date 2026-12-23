import { BookOpen, ChevronLeft, ChevronRight, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { formatVnd } from '../controllers/formatters';
import { Book } from '../models/types';

interface ReadSampleModalProps {
  book: Book | null;
  pages: string[];
  onClose: () => void;
  onAddToCart: (bookId: string, quantity: number) => void;
}

const FONT_SIZES = [15, 17, 19, 21] as const;

export function ReadSampleModal({
  book,
  pages,
  onClose,
  onAddToCart,
}: ReadSampleModalProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const [fontStep, setFontStep] = useState(1);

  useEffect(() => {
    setPageIndex(0);
  }, [book?.id]);

  useEffect(() => {
    if (!book) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setPageIndex((p) => Math.min(pages.length - 1, p + 1));
      } else if (e.key === 'ArrowLeft') {
        setPageIndex((p) => Math.max(0, p - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [book, pages.length, onClose]);

  const currentContent = pages[pageIndex] ?? '';
  const currentFontSize = FONT_SIZES[fontStep] ?? 17;
  const isOutOfStock = book ? book.stock <= 0 : false;

  return (
    <AnimatePresence>
      {book && (
        <motion.div
          key="read-sample-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E293B]/60 p-3 backdrop-blur-[3px] sm:p-5"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="read-sample-title"
        >
          <motion.div
            key={book.id}
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#DFD6C7] bg-[#FDFBF6] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Reader Toolbar Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DFD3] bg-[#F7F2E7] px-5 py-3.5 sm:px-7">
              <div className="flex min-w-0 items-center gap-2.5">
                <BookOpen className="h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-wider text-[#B45309] uppercase">
                    Đọc thử chương mở đầu
                  </p>
                  <h2
                    id="read-sample-title"
                    className="font-editorial truncate text-base font-bold text-[#1E293B]"
                  >
                    {book.title}
                  </h2>
                </div>
              </div>

              {/* Font size A- / A+ & Close */}
              <div className="flex items-center gap-2">
                <div
                  className="inline-flex items-center rounded-lg border border-[#E6DFD3] bg-[#FDFBF6] p-0.5"
                  role="group"
                  aria-label="Điều chỉnh cỡ chữ đọc sách"
                >
                  <button
                    type="button"
                    disabled={fontStep <= 0}
                    onClick={() => setFontStep((s) => Math.max(0, s - 1))}
                    aria-label="Giảm cỡ chữ"
                    className="inline-flex h-8 cursor-pointer items-center justify-center rounded-md px-2.5 text-xs font-semibold text-[#1E293B] hover:bg-[#F3EFE8] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    A-
                  </button>
                  <span className="h-4 w-px bg-[#E6DFD3]" aria-hidden="true" />
                  <button
                    type="button"
                    disabled={fontStep >= FONT_SIZES.length - 1}
                    onClick={() => setFontStep((s) => Math.min(FONT_SIZES.length - 1, s + 1))}
                    aria-label="Tăng cỡ chữ"
                    className="inline-flex h-8 cursor-pointer items-center justify-center rounded-md px-2.5 text-xs font-semibold text-[#1E293B] hover:bg-[#F3EFE8] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    A+
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Đóng trình đọc thử"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#475569] hover:bg-[#E6DFD3]/70 hover:text-[#1E293B]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Warm Ivory Reading Paper Body */}
            <div className="flex-1 overflow-y-auto px-6 py-8 sm:px-12 sm:py-10">
              <div className="mb-6 border-b border-[#E6DFD3] pb-4 text-center">
                <p className="text-xs font-medium text-[#64748B]">
                  {book.author} · {book.publisher}
                </p>
                <p className="font-editorial mt-1 text-lg font-semibold text-[#1E293B]">
                  {book.title}
                </p>
              </div>

              <div
                style={{ fontSize: `${currentFontSize}px` }}
                className="font-editorial space-y-5 leading-[1.85] text-[#292524]"
              >
                {currentContent.split('\n\n').map((paragraph, idx) => (
                  <p key={`${pageIndex}-${idx}`} className={idx === 0 && pageIndex === 0 ? 'first-letter:float-left first-letter:mr-2.5 first-letter:text-4xl first-letter:leading-none first-letter:font-bold first-letter:text-[#B45309]' : ''}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {/* Reader Footer: Pagination + Buy Action */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6DFD3] bg-[#F7F2E7] px-5 py-3.5 sm:px-7">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pageIndex <= 0}
                  onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                  className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#D6CCBD] bg-[#FDFBF6] px-3 text-xs font-medium text-[#1E293B] hover:bg-[#EFE8DA] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Trang trước</span>
                </button>
                <span className="tabular-nums px-1.5 text-xs font-semibold text-[#475569]">
                  Trang {pageIndex + 1} / {pages.length}
                </span>
                <button
                  type="button"
                  disabled={pageIndex >= pages.length - 1}
                  onClick={() => setPageIndex((p) => Math.min(pages.length - 1, p + 1))}
                  className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#D6CCBD] bg-[#FDFBF6] px-3 text-xs font-medium text-[#1E293B] hover:bg-[#EFE8DA] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Trang sau</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => {
                  onAddToCart(book.id, 1);
                  onClose();
                }}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold whitespace-nowrap transition-colors ${
                  isOutOfStock
                    ? 'cursor-not-allowed bg-[#E6DFD3] text-[#64748B]'
                    : 'cursor-pointer bg-[#B45309] text-[#FAF8F5] hover:bg-[#92400E]'
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isOutOfStock ? 'Hết hàng' : `Mua sách · ${formatVnd(book.price)}`}
                </span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
