import { ArrowDownUp, ArrowRight, Search, X } from 'lucide-react';
import { Book, CategoryFilter, SortOption } from '../models/types';
import { BookCard } from './BookCard';
import { BookCover } from './BookCover';

interface StorefrontViewProps {
  books: Book[];
  categories: string[];
  featuredBooks: Book[];
  totalCatalogCount: number;
  loading?: boolean;
  favoriteIds: string[];
  searchQuery: string;
  selectedCategory: CategoryFilter;
  sortOption: SortOption;
  onSearchChange: (value: string) => void;
  onCategoryChange: (category: CategoryFilter) => void;
  onSortChange: (sort: SortOption) => void;
  onResetFilters: () => void;
  onSelectBook: (bookId: string) => void;
  onReadSample: (bookId: string) => void;
  onAddToCart: (bookId: string) => void;
  onToggleFavorite: (bookId: string) => void;
}

export function StorefrontView({
  books,
  categories,
  featuredBooks,
  totalCatalogCount,
  loading = false,
  favoriteIds,
  searchQuery,
  selectedCategory,
  sortOption,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onResetFilters,
  onSelectBook,
  onReadSample,
  onAddToCart,
  onToggleFavorite,
}: StorefrontViewProps) {
  const favoriteSet = new Set(favoriteIds);
  const primaryHeroBook = featuredBooks[0];
  const secondaryHeroBook = featuredBooks[1];

  const scrollToCatalog = () => {
    const el = document.getElementById('book-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div>
      {/* Editorial 2-Column Hero Banner with 3D Featured Books */}
      <section className="overflow-hidden border-b border-[#E6DFD3] bg-[#F3EFE8]/65">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-16">
          {/* Left Column: Editorial Slogan & CTA */}
          <div className="lg:col-span-6">
            <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-[#B45309] uppercase">
              Thư viện tuyển chọn · Mùa Đông 2026
            </p>
            <h1 className="font-editorial text-balance mb-5 text-3xl leading-[1.15] font-bold text-[#1E293B] sm:text-5xl">
              Đọc để sống sâu hơn giữa thế giới vội vã
            </h1>
            <p className="mb-8 max-w-lg text-base leading-relaxed text-[#475569]">
              Mỗi cuốn sách tại Thư Hiên được tuyển lựa kỹ lưỡng từ văn chương tinh tế, tư duy kinh
              tế đến kiến trúc phần mềm — mang đến những giờ phút tĩnh tại bên trang giấy.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="inline-flex h-12 shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-[#B45309] px-6 py-3 text-sm font-semibold whitespace-nowrap text-[#FAF8F5] shadow-sm transition-all duration-150 hover:bg-[#92400E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
              >
                <span>Khám phá ngay</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="text-sm text-[#475569]">
                Mã ưu đãi <strong className="font-semibold text-[#1E293B]">SACH10</strong> giảm 10%
              </span>
            </div>
          </div>

          {/* Right Column: 1–2 Featured Books with 3D Depth & Book Shadow */}
          <div className="flex items-center justify-center lg:col-span-6 lg:justify-end">
            <div className="relative flex items-center justify-center py-4 sm:py-6">
              {/* Warm architectural backdrop frame */}
              <div
                aria-hidden="true"
                className="absolute inset-x-4 inset-y-2 rounded-2xl border border-[#E6DFD3] bg-[#FAF8F5]/70"
              />

              <div className="relative flex items-end justify-center gap-4 px-4 sm:gap-6 sm:px-8">
                {secondaryHeroBook && (
                  <button
                    type="button"
                    onClick={() => onSelectBook(secondaryHeroBook.id)}
                    aria-label={`Xem sách nổi bật ${secondaryHeroBook.title}`}
                    className="group relative hidden w-40 shrink-0 -rotate-3 cursor-pointer overflow-hidden rounded-lg transition-transform duration-300 ease-out hover:-translate-y-2 hover:rotate-0 sm:block sm:w-44"
                  >
                    <div className="aspect-[2/3] w-full overflow-hidden rounded-lg book-shadow-hero">
                      <BookCover
                        title={secondaryHeroBook.title}
                        author={secondaryHeroBook.author}
                        publisher={secondaryHeroBook.publisher}
                        coverImage={secondaryHeroBook.coverImage}
                        className="h-full w-full"
                      />
                    </div>
                  </button>
                )}

                {primaryHeroBook && (
                  <button
                    type="button"
                    onClick={() => onSelectBook(primaryHeroBook.id)}
                    aria-label={`Xem sách nổi bật ${primaryHeroBook.title}`}
                    className="group relative z-10 w-52 shrink-0 rotate-2 cursor-pointer overflow-hidden rounded-lg transition-transform duration-300 ease-out hover:-translate-y-2 hover:rotate-0 sm:w-60"
                  >
                    <div className="aspect-[2/3] w-full overflow-hidden rounded-lg book-shadow-hero">
                      <BookCover
                        title={primaryHeroBook.title}
                        author={primaryHeroBook.author}
                        publisher={primaryHeroBook.publisher}
                        coverImage={primaryHeroBook.coverImage}
                        className="h-full w-full"
                      />
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Section: Search, Category Filters, Sort & Product Grid */}
      <section id="book-catalog" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[#1E293B] sm:text-3xl">
              Tủ sách chọn lọc
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Hiển thị <span className="tabular-nums font-semibold text-[#1E293B]">{books.length}</span>{' '}
              trên tổng số <span className="tabular-nums">{totalCatalogCount}</span> đầu sách
            </p>
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-2">
            <ArrowDownUp className="h-4 w-4 shrink-0 text-[#475569]" aria-hidden="true" />
            <label htmlFor="sort-books" className="sr-only">
              Sắp xếp sách theo giá
            </label>
            <select
              id="sort-books"
              value={sortOption}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="h-10 cursor-pointer rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B] focus-visible:outline-2 focus-visible:outline-[#B45309]"
            >
              <option value="default">Sắp xếp: Nổi bật</option>
              <option value="price-asc">Giá: Thấp đến cao</option>
              <option value="price-desc">Giá: Cao đến thấp</option>
            </select>
          </div>
        </div>

        {/* Search & Category Controls */}
        <div className="mb-10 flex flex-col gap-4 border-y border-[#E6DFD3] py-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Category Segmented Buttons */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
            role="tablist"
            aria-label="Lọc theo thể loại sách"
          >
            {['Tất cả', ...categories].map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onCategoryChange(category)}
                  className={`h-10 shrink-0 cursor-pointer rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#B45309] ${
                    isSelected
                      ? 'bg-[#1E293B] text-[#FAF8F5]'
                      : 'bg-[#F3EFE8] text-[#475569] hover:bg-[#E6DFD3] hover:text-[#1E293B]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <label htmlFor="book-search-input" className="sr-only">
              Tìm theo tên sách hoặc tác giả
            </label>
            <input
              id="book-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm tên sách hoặc tác giả..."
              className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-white/70 pr-9 pl-10 text-sm text-[#1E293B] placeholder:text-[#64748B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute top-1/2 right-2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[#64748B] hover:bg-[#F3EFE8] hover:text-[#1E293B]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Product Grid, Loading Skeleton, or Empty State */}
        {loading ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-4"
              >
                <div className="mb-4 aspect-[2/3] w-full rounded-md bg-[#E6DFD3]" />
                <div className="mb-2 h-4 w-3/4 rounded bg-[#E6DFD3]" />
                <div className="mb-4 h-3 w-1/2 rounded bg-[#E6DFD3]" />
                <div className="h-9 w-full rounded-lg bg-[#E6DFD3]" />
              </div>
            ))}
          </div>
        ) : books.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                isFavorite={favoriteSet.has(book.id)}
                onSelectBook={onSelectBook}
                onReadSample={onReadSample}
                onAddToCart={onAddToCart}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border border-[#E6DFD3] bg-[#F3EFE8]/60 px-6 py-16 text-center">
            <p className="font-editorial mb-2 text-xl font-semibold text-[#1E293B]">
              Không tìm thấy đầu sách phù hợp
            </p>
            <p className="mb-6 max-w-md text-sm text-[#475569]">
              Thử thay đổi từ khóa tìm kiếm hoặc chọn lại thể loại sách để xem toàn bộ danh mục.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-[#1E293B] px-5 py-2 text-sm font-medium text-[#1E293B] transition-colors hover:bg-[#1E293B] hover:text-[#FAF8F5]"
            >
              Xem tất cả sách
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
