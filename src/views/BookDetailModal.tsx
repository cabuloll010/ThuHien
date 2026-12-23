import { BookOpen, Heart, MessageSquare, Minus, Plus, Send, ShoppingBag, Star, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import { formatOrderDate, formatVnd } from '../controllers/formatters';
import { AuthSession, Book, Review } from '../models/types';
import { BookCover } from './BookCover';

interface BookDetailModalProps {
  book: Book | null;
  reviews: Review[];
  currentUser: AuthSession | null;
  isFavorite: boolean;
  onClose: () => void;
  onReadSample: (bookId: string) => void;
  onAddToCart: (bookId: string, quantity: number) => void;
  onToggleFavorite: (bookId: string) => void;
  onSubmitReview: (input: {
    bookId: string;
    authorName: string;
    rating: number;
    comment: string;
  }) => { ok: boolean; error: string | null };
}

export function BookDetailModal({
  book,
  reviews,
  currentUser,
  isFavorite,
  onClose,
  onReadSample,
  onAddToCart,
  onToggleFavorite,
  onSubmitReview,
}: BookDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    setQuantity(1);
    setReviewRating(5);
    setReviewComment('');
    setReviewError(null);
    setReviewAuthor(currentUser?.fullName ?? '');
  }, [book?.id, currentUser?.fullName]);

  useEffect(() => {
    if (!book) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [book, onClose]);

  const isOutOfStock = book ? book.stock <= 0 : false;
  const maxSelectable = book ? Math.max(1, book.stock) : 1;

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!book) return;
    const res = onSubmitReview({
      bookId: book.id,
      authorName: reviewAuthor,
      rating: reviewRating,
      comment: reviewComment,
    });
    if (!res.ok) {
      setReviewError(res.error);
      return;
    }
    setReviewError(null);
    setReviewComment('');
    setReviewRating(5);
  };

  return (
    <AnimatePresence>
      {book && (
        <motion.div
          key="book-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E293B]/50 p-4 backdrop-blur-[3px]"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-modal-title"
        >
          <motion.div
            key={book.id}
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#E6DFD3] bg-[#FAF8F5] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng chi tiết sách"
              className="absolute top-4 right-4 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#475569] transition-colors hover:bg-[#F3EFE8] hover:text-[#1E293B]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
              {/* Cover Preview with 2:3 ratio and realistic book shadow */}
              <div className="flex items-start justify-center md:col-span-5">
                <div className="aspect-[2/3] w-full max-w-[260px] overflow-hidden rounded-lg bg-[#F3EFE8] book-shadow">
                  <BookCover
                    title={book.title}
                    author={book.author}
                    publisher={book.publisher}
                    coverImage={book.coverImage}
                    className={`h-full w-full ${
                      isOutOfStock ? 'opacity-70 grayscale-[25%]' : ''
                    }`}
                  />
                </div>
              </div>

              {/* Contiguous Book Info & Purchase Module */}
              <div className="flex flex-col md:col-span-7">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                  <span className="font-semibold text-[#B45309]">{book.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{book.publisher}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{book.publishYear}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{book.pages} trang</span>
                </div>

                <h2
                  id="book-modal-title"
                  className="font-editorial text-balance mb-2 pr-8 text-2xl font-bold text-[#1E293B] sm:text-3xl"
                >
                  {book.title}
                </h2>

                <p className="mb-4 text-sm text-[#475569]">
                  Tác giả: <span className="font-medium text-[#1E293B]">{book.author}</span>
                </p>

                <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-[#475569]">
                  <Star
                    className="h-4 w-4 fill-[#B45309] text-[#B45309]"
                    aria-hidden="true"
                  />
                  <span className="tabular-nums font-semibold text-[#1E293B]">
                    {book.rating.toFixed(1)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{book.reviewCount} lượt đánh giá</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`tabular-nums font-semibold ${
                      isOutOfStock ? 'text-[#B91C1C]' : 'text-[#15803D]'
                    }`}
                  >
                    {isOutOfStock ? 'Hết hàng' : `Còn ${book.stock} cuốn`}
                  </span>
                </div>

                <div className="mb-5 border-y border-[#E6DFD3] py-4">
                  <p className="tabular-nums text-2xl font-bold text-[#B45309]">
                    {formatVnd(book.price)}
                  </p>
                </div>

                <div className="mb-6">
                  <h3 className="mb-2 text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                    Tóm tắt nội dung
                  </h3>
                  <p className="text-sm leading-relaxed text-[#475569]">{book.description}</p>
                </div>

                {/* Quantity, Read Sample & Add to Cart Controls */}
                <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-2">
                  <div className="inline-flex h-11 items-center rounded-lg border border-[#E6DFD3] bg-[#F3EFE8]">
                    <button
                      type="button"
                      disabled={isOutOfStock || quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Giảm số lượng"
                      className="inline-flex h-11 w-10 cursor-pointer items-center justify-center text-[#1E293B] hover:bg-[#E6DFD3] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="tabular-nums min-w-[2.25rem] text-center text-sm font-semibold text-[#1E293B]">
                      {isOutOfStock ? 0 : Math.min(quantity, maxSelectable)}
                    </span>
                    <button
                      type="button"
                      disabled={isOutOfStock || quantity >= maxSelectable}
                      onClick={() => setQuantity((q) => Math.min(maxSelectable, q + 1))}
                      aria-label="Tăng số lượng"
                      className="inline-flex h-11 w-10 cursor-pointer items-center justify-center text-[#1E293B] hover:bg-[#E6DFD3] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onReadSample(book.id);
                    }}
                    className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#FAF8F5] px-4 text-sm font-semibold whitespace-nowrap text-[#1E293B] transition-colors hover:bg-[#F3EFE8]"
                  >
                    <BookOpen className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                    <span>Đọc thử</span>
                  </button>

                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => {
                      onAddToCart(book.id, Math.min(quantity, maxSelectable));
                      onClose();
                    }}
                    className={`inline-flex h-11 min-w-[160px] flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                      isOutOfStock
                        ? 'cursor-not-allowed bg-[#E6DFD3] text-[#64748B]'
                        : 'cursor-pointer bg-[#B45309] text-[#FAF8F5] hover:bg-[#92400E]'
                    }`}
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>{isOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ hàng'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(book.id)}
                    aria-label={isFavorite ? 'Bỏ yêu thích' : 'Lưu vào yêu thích'}
                    className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                      isFavorite
                        ? 'border-[#B45309]/40 bg-[#F3EFE8] text-[#B45309]'
                        : 'border-[#E6DFD3] text-[#475569] hover:border-[#CBD5E1] hover:text-[#1E293B]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#B45309]' : ''}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Book Reviews & Comment Submission Section */}
            <div className="mt-8 border-t border-[#E6DFD3] pt-6">
              <div className="mb-4 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                <h3 className="font-editorial text-lg font-bold text-[#1E293B]">
                  Đánh giá &amp; Nhận xét ({reviews.length})
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                {/* New Review Form */}
                <form
                  onSubmit={handleReviewSubmit}
                  className="space-y-3 rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/70 p-4 md:col-span-5"
                >
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[#1E293B]">
                      Đánh giá của bạn
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((starValue) => (
                        <button
                          key={starValue}
                          type="button"
                          onClick={() => setReviewRating(starValue)}
                          aria-label={`Chọn ${starValue} sao`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded hover:bg-[#E6DFD3]"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              starValue <= reviewRating
                                ? 'fill-[#B45309] text-[#B45309]'
                                : 'text-[#94A3B8]'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="tabular-nums ml-2 text-xs font-semibold text-[#1E293B]">
                        {reviewRating}/5 sao
                      </span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-author"
                      className="mb-1 block text-xs font-medium text-[#1E293B]"
                    >
                      Tên của bạn
                    </label>
                    <input
                      id="review-author"
                      type="text"
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.target.value)}
                      placeholder="Nhập họ tên..."
                      className="h-9 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-xs text-[#1E293B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="review-comment"
                      className="mb-1 block text-xs font-medium text-[#1E293B]"
                    >
                      Nhận xét
                    </label>
                    <textarea
                      id="review-comment"
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Chia sẻ cảm nhận của bạn về cuốn sách..."
                      className="w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1E293B]"
                    />
                  </div>

                  {reviewError && (
                    <p className="text-xs font-medium text-[#B91C1C]">{reviewError}</p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1E293B] px-3 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#B45309]"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Gửi đánh giá</span>
                  </button>
                </form>

                {/* Reviews List */}
                <div className="space-y-3 md:col-span-7">
                  {reviews.length === 0 ? (
                    <div className="flex h-full items-center justify-center rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/40 p-6 text-center text-xs text-[#64748B]">
                      Chưa có nhận xét nào cho cuốn sách này. Hãy là người đầu tiên chia sẻ cảm
                      nhận!
                    </div>
                  ) : (
                    <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
                      {reviews.map((review) => (
                        <li
                          key={review.id}
                          className="rounded-xl border border-[#E6DFD3] bg-white/60 p-3.5"
                        >
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#1E293B]">
                              {review.authorName}
                            </span>
                            <span className="tabular-nums text-[11px] text-[#64748B]">
                              {formatOrderDate(review.createdAt)}
                            </span>
                          </div>
                          <div className="mb-1.5 flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((idx) => (
                              <Star
                                key={idx}
                                className={`h-3 w-3 ${
                                  idx <= review.rating
                                    ? 'fill-[#B45309] text-[#B45309]'
                                    : 'text-[#CBD5E1]'
                                }`}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <p className="text-xs leading-relaxed text-[#475569]">
                            {review.comment}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
