import { ArrowLeft, BookOpen, Heart, Loader2, ShoppingBag, Star } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatOrderDate, formatVnd } from '../controllers/formatters';
import { fetchItemById } from '../models/firestoreService';
import { AuthSession, Book, Review } from '../models/types';
import { BookCover } from './BookCover';

interface ItemDetailPageProps {
  books: Book[];
  reviews: Review[];
  favoriteIds: string[];
  currentUser: AuthSession | null;
  onAddToCart: (bookId: string, quantity: number) => void;
  onReadSample: (bookId: string) => void;
  onToggleFavorite: (bookId: string) => void;
  onSubmitReview: (input: {
    bookId: string;
    authorName: string;
    rating: number;
    comment: string;
  }) => { ok: boolean; error: string | null };
}

export function ItemDetailPage({
  books,
  reviews,
  favoriteIds,
  currentUser,
  onAddToCart,
  onReadSample,
  onToggleFavorite,
  onSubmitReview,
}: ItemDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const bookFromList = books.find((b) => b.id === id) ?? null;
  const [fetchedBook, setFetchedBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(!bookFromList && Boolean(id));

  useEffect(() => {
    if (bookFromList || !id) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    void fetchItemById(id)
      .then((item) => {
        if (!active) return;
        setFetchedBook(item);
      })
      .catch(() => {
        if (!active) return;
        setFetchedBook(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, bookFromList]);

  const book = bookFromList ?? fetchedBook;

  const [quantity, setQuantity] = useState(1);
  const [authorName, setAuthorName] = useState(currentUser?.fullName ?? '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  if (loading) {
    return (
      <section className="mx-auto flex min-h-[50vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
        <Loader2 className="mb-3 h-7 w-7 animate-spin text-[#B45309]" aria-hidden="true" />
        <p className="text-sm text-[#475569]">Đang tải thông tin sách...</p>
      </section>
    );
  }

  if (!book) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/70 p-8">
          <h1 className="font-editorial mb-2 text-2xl font-bold text-[#1E293B]">
            Không tìm thấy sách
          </h1>
          <p className="mb-6 text-sm text-[#475569]">
            Cuốn sách bạn tìm có thể đã bị xóa hoặc tạm ẩn khỏi cửa hàng.
          </p>
          <Link
            to="/products"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#1E293B] px-5 text-sm font-semibold text-[#FAF8F5] hover:bg-[#B45309]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại danh mục sách</span>
          </Link>
        </div>
      </section>
    );
  }

  const bookReviews = reviews.filter((r) => r.bookId === book.id);
  const isFavorite = favoriteIds.includes(book.id);
  const outOfStock = book.stock <= 0;

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    const res = onSubmitReview({
      bookId: book.id,
      authorName,
      rating,
      comment,
    });
    if (!res.ok) {
      setReviewError(res.error);
      return;
    }
    setComment('');
    setRating(5);
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
      <Link
        to="/products"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] transition-colors hover:text-[#B45309]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Quay lại khám phá sách</span>
      </Link>

      <div className="grid grid-cols-1 gap-8 rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/50 p-6 sm:p-8 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="mx-auto max-w-[260px]">
            <BookCover
              title={book.title}
              author={book.author}
              publisher={book.publisher}
              coverImage={book.coverImage}
              className="book-shadow aspect-[2/3] w-full rounded-md"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between md:col-span-8">
          <div>
            <p className="mb-1 text-xs font-semibold tracking-wider text-[#B45309] uppercase">
              {book.category}
            </p>
            <h1 className="font-editorial text-3xl font-bold text-[#1E293B]">{book.title}</h1>
            <p className="mt-1 text-sm text-[#475569]">Tác giả: {book.author}</p>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#475569]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#1E293B]">
                <Star className="h-3.5 w-3.5 fill-[#D97706] text-[#D97706]" aria-hidden="true" />
                <span className="tabular-nums">{book.rating.toFixed(1)}</span>
                <span className="font-normal text-[#64748B]">({bookReviews.length} đánh giá)</span>
              </span>
              <span>NXB: {book.publisher}</span>
              <span className="tabular-nums">Năm XB: {book.publishYear}</span>
              <span className="tabular-nums">{book.pages} trang</span>
            </div>

            <p className="tabular-nums mt-5 text-2xl font-bold text-[#1E293B]">
              {formatVnd(book.price)}
            </p>
            <p
              className={`mt-1 text-xs font-semibold ${
                outOfStock ? 'text-[#B91C1C]' : book.stock <= 5 ? 'text-[#B45309]' : 'text-[#15803D]'
              }`}
            >
              {outOfStock ? 'Tạm hết hàng' : `Còn ${book.stock} cuốn trong kho`}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[#475569]">{book.description}</p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E6DFD3] pt-5">
            {!outOfStock && (
              <div className="inline-flex h-11 items-center rounded-lg border border-[#E6DFD3] bg-[#FAF8F5]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-full w-9 cursor-pointer text-sm font-semibold text-[#1E293B] hover:bg-[#F3EFE8]"
                  aria-label="Giảm số lượng"
                >
                  −
                </button>
                <span className="tabular-nums w-9 text-center text-sm font-semibold text-[#1E293B]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(book.stock, q + 1))}
                  className="h-full w-9 cursor-pointer text-sm font-semibold text-[#1E293B] hover:bg-[#F3EFE8]"
                  aria-label="Tăng số lượng"
                >
                  +
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onAddToCart(book.id, quantity)}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] px-5 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>{outOfStock ? 'Đã hết hàng' : 'Thêm vào giỏ hàng'}</span>
            </button>

            <button
              type="button"
              onClick={() => onReadSample(book.id)}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-4 text-sm font-medium text-[#1E293B] transition-colors hover:bg-[#F3EFE8]"
            >
              <BookOpen className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
              <span>Đọc thử</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(book.id)}
              aria-label={isFavorite ? 'Bỏ yêu thích' : 'Lưu yêu thích'}
              className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                isFavorite
                  ? 'border-[#B45309] bg-[#FEF3C7]/60 text-[#B45309]'
                  : 'border-[#E6DFD3] bg-[#FAF8F5] text-[#475569] hover:text-[#B45309]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#B45309]' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-5">
            <h2 className="font-editorial mb-3 text-xl font-bold text-[#1E293B]">
              Viết đánh giá của bạn
            </h2>
            {reviewError && (
              <p className="mb-3 rounded border border-[#B91C1C]/30 bg-white px-3 py-2 text-xs text-[#B91C1C]">
                {reviewError}
              </p>
            )}
            <form onSubmit={handleReviewSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1E293B]">Tên hiển thị</label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Tên của bạn"
                  className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1E293B]">Đánh giá sao</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                >
                  <option value={5}>5 sao — Tuyệt vời</option>
                  <option value={4}>4 sao — Rất hay</option>
                  <option value={3}>3 sao — Tạm ổn</option>
                  <option value={2}>2 sao — Chưa ưng ý</option>
                  <option value={1}>1 sao — Không hài lòng</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1E293B]">Nhận xét</label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Chia sẻ cảm nhận về nội dung cuốn sách..."
                  className="w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] p-3 text-sm text-[#1E293B]"
                />
              </div>
              <button
                type="submit"
                className="h-10 w-full cursor-pointer rounded-lg bg-[#1E293B] text-sm font-semibold text-[#FAF8F5] hover:bg-[#B45309]"
              >
                Gửi đánh giá
              </button>
            </form>
          </div>
        </div>

        <div className="md:col-span-7">
          <h2 className="font-editorial mb-4 text-xl font-bold text-[#1E293B]">
            Nhận xét từ bạn đọc ({bookReviews.length})
          </h2>
          {bookReviews.length === 0 ? (
            <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/40 p-6 text-sm text-[#64748B]">
              Chưa có đánh giá nào cho cuốn sách này. Hãy là người đầu tiên chia sẻ cảm nhận!
            </div>
          ) : (
            <div className="space-y-3">
              {bookReviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border border-[#E6DFD3] bg-[#FAF8F5] p-4"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#1E293B]">{review.authorName}</p>
                    <span className="tabular-nums text-xs text-[#64748B]">
                      {formatOrderDate(review.createdAt)}
                    </span>
                  </div>
                  <div className="mb-2 flex items-center gap-0.5 text-[#D97706]">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-3.5 w-3.5 ${
                          idx < review.rating ? 'fill-[#D97706] text-[#D97706]' : 'text-[#CBD5E1]'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-[#475569]">{review.comment}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
