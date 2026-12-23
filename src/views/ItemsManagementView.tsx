import {
  Database,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { formatVnd } from '../controllers/formatters';
import { Book, BookCategory, BookFormData } from '../models/types';
import { BookCover } from './BookCover';

interface ItemsManagementViewProps {
  mode: 'staff' | 'admin';
  books: Book[];
  categories: string[];
  loading?: boolean;
  seeding?: boolean;
  canDelete: boolean;
  canTogglePublish: boolean;
  onAddBook: (form: BookFormData) => void | Promise<void>;
  onUpdateBook: (bookId: string, form: BookFormData) => void | Promise<void>;
  onDeleteBook: (bookId: string) => void | Promise<void>;
  onTogglePublished: (bookId: string) => void | Promise<void>;
  onSeedBooks?: () => void | Promise<void>;
}

const PRESET_COVERS = [
  { label: 'Bìa Xanh Than', value: 'editorial:forest-brass' },
  { label: 'Bìa Than Chì', value: 'editorial:charcoal-ochre' },
  { label: 'Bìa Vải Kem', value: 'editorial:linen-olive' },
  { label: 'Bìa Đất Nung', value: 'editorial:amber-clay' },
  { label: 'Bìa Xám Đá', value: 'editorial:slate-gold' },
];

export function ItemsManagementView({
  mode,
  books,
  categories,
  loading = false,
  seeding = false,
  canDelete,
  canTogglePublish,
  onAddBook,
  onUpdateBook,
  onDeleteBook,
  onTogglePublished,
  onSeedBooks,
}: ItemsManagementViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Tất cả' | string>('Tất cả');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState<BookFormData>({
    title: '',
    author: '',
    category: categories[0] ?? 'Văn học',
    price: 150000,
    rating: 4.8,
    publisher: 'NXB Trẻ',
    publishYear: 2026,
    pages: 260,
    coverImage: 'editorial:forest-brass',
    description: '',
    stock: 10,
    isPublished: true,
  });

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((b) => {
      if (categoryFilter !== 'Tất cả' && b.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.publisher.toLowerCase().includes(q)
      );
    });
  }, [books, searchQuery, categoryFilter]);

  const openCreateForm = () => {
    setEditingBookId(null);
    setFormError(null);
    setFormData({
      title: '',
      author: '',
      category: categories[0] ?? 'Văn học',
      price: 150000,
      rating: 4.8,
      publisher: 'NXB Trẻ',
      publishYear: 2026,
      pages: 260,
      coverImage: 'editorial:forest-brass',
      description: '',
      stock: 10,
      isPublished: true,
    });
    setIsFormOpen(true);
  };

  const openEditForm = (book: Book) => {
    setEditingBookId(book.id);
    setFormError(null);
    setFormData({
      title: book.title,
      author: book.author,
      category: book.category,
      price: book.price,
      rating: book.rating,
      publisher: book.publisher,
      publishYear: book.publishYear,
      pages: book.pages,
      coverImage: book.coverImage,
      description: book.description,
      stock: book.stock,
      isPublished: book.isPublished ?? true,
    });
    setIsFormOpen(true);
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setFormError('Ảnh bìa vượt quá 1.5MB. Vui lòng chọn ảnh nhẹ hơn.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData((prev) => ({ ...prev, coverImage: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.title.trim()) {
      setFormError('Vui lòng nhập tựa sách.');
      return;
    }
    if (!formData.author.trim()) {
      setFormError('Vui lòng nhập tên tác giả.');
      return;
    }
    if (formData.price <= 0) {
      setFormError('Giá bán phải lớn hơn 0.');
      return;
    }
    if (formData.stock < 0) {
      setFormError('Số lượng tồn kho không thể âm.');
      return;
    }

    if (editingBookId) {
      onUpdateBook(editingBookId, formData);
    } else {
      onAddBook(formData);
    }
    setIsFormOpen(false);
    setEditingBookId(null);
  };

  const publishedCount = books.filter((b) => b.isPublished !== false).length;
  const hiddenCount = books.length - publishedCount;
  const lowStockCount = books.filter((b) => b.stock <= 5).length;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-col gap-4 border-b border-[#E6DFD3] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-[#B45309] uppercase">
            {mode === 'admin' ? 'Quản trị kho sách' : 'Cổng nội bộ Nhân viên'}
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#1E293B]">
            {mode === 'admin' ? 'Kho sách' : 'Quản lý sách'}
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            {mode === 'admin'
              ? 'Thêm, chỉnh sửa, ẩn/hiện công khai hoặc xóa đầu sách trong danh mục Thư Hiên.'
              : 'Thêm mới và cập nhật thông tin sách, số lượng tồn kho. Thao tác xóa chỉ dành cho Quản trị viên.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {mode === 'admin' && books.length === 0 && onSeedBooks && (
            <button
              type="button"
              disabled={seeding}
              onClick={() => void onSeedBooks()}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#1E293B] bg-[#FAF8F5] px-4 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#1E293B] hover:text-[#FAF8F5] disabled:opacity-60"
            >
              {seeding ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Database className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{seeding ? 'Đang khởi tạo...' : 'Khởi tạo sách mẫu'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] px-4 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Thêm sách mới</span>
          </button>
        </div>
      </div>

      {/* Summary strip */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-4">
          <p className="mb-1 text-xs font-medium text-[#64748B]">Tổng đầu sách</p>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
            {books.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-4">
          <p className="mb-1 text-xs font-medium text-[#64748B]">Đang hiển thị</p>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#15803D]">
            {publishedCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-4">
          <p className="mb-1 text-xs font-medium text-[#64748B]">Đang ẩn</p>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#475569]">
            {hiddenCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/60 p-4">
          <p className="mb-1 text-xs font-medium text-[#64748B]">Sắp hết (≤ 5)</p>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#B45309]">
            {lowStockCount}
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tựa sách, tác giả hoặc NXB..."
            className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] pr-3 pl-9 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
          />
        </div>
        <select
          aria-label="Lọc theo thể loại"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10 cursor-pointer rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B] focus-visible:outline-2 focus-visible:outline-[#B45309]"
        >
          <option value="Tất cả">Tất cả thể loại</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Inline Add / Edit Form */}
      {isFormOpen && (
        <div className="mb-6 rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/75 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-editorial text-xl font-bold text-[#1E293B]">
              {editingBookId ? 'Chỉnh sửa thông tin sách' : 'Thêm sách mới'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsFormOpen(false);
                setEditingBookId(null);
              }}
              aria-label="Đóng biểu mẫu"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#475569] hover:bg-[#E6DFD3]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {formError && (
            <p className="mb-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#B91C1C]">
              {formError}
            </p>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="space-y-3 md:col-span-9">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1E293B]">Tựa sách *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                    className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1E293B]">Tác giả *</label>
                  <input
                    type="text"
                    required
                    value={formData.author}
                    onChange={(e) => setFormData((prev) => ({ ...prev, author: e.target.value }))}
                    className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1E293B]">Thể loại</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        category: e.target.value as BookCategory,
                      }))
                    }
                    className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-2.5 text-sm text-[#1E293B]"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1E293B]">Giá bán (đ)</label>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={formData.price}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, price: Number(e.target.value) || 0 }))
                    }
                    className="tabular-nums h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1E293B]">Tồn kho</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, stock: Number(e.target.value) || 0 }))
                    }
                    className="tabular-nums h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1E293B]">Số trang</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.pages}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, pages: Number(e.target.value) || 1 }))
                    }
                    className="tabular-nums h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1E293B]">
                    Nhà xuất bản
                  </label>
                  <input
                    type="text"
                    value={formData.publisher}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, publisher: e.target.value }))
                    }
                    className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1E293B]">
                    Năm xuất bản
                  </label>
                  <input
                    type="number"
                    min={1900}
                    max={2100}
                    value={formData.publishYear}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        publishYear: Number(e.target.value) || 2026,
                      }))
                    }
                    className="tabular-nums h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1E293B]">
                    Mẫu bìa sách
                  </label>
                  <select
                    value={
                      PRESET_COVERS.some((p) => p.value === formData.coverImage)
                        ? formData.coverImage
                        : 'custom'
                    }
                    onChange={(e) => {
                      if (e.target.value !== 'custom') {
                        setFormData((prev) => ({ ...prev, coverImage: e.target.value }));
                      }
                    }}
                    className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-2.5 text-sm text-[#1E293B]"
                  >
                    {PRESET_COVERS.map((preset) => (
                      <option key={preset.value} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                    {!PRESET_COVERS.some((p) => p.value === formData.coverImage) && (
                      <option value="custom">Ảnh đã tải lên</option>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1E293B]">
                  Mô tả ngắn
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] p-3 text-sm text-[#1E293B]"
                />
              </div>

              {canTogglePublish && (
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1E293B]">
                  <input
                    type="checkbox"
                    checked={formData.isPublished ?? true}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, isPublished: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#B45309]"
                  />
                  <span>Hiển thị công khai trên cửa hàng</span>
                </label>
              )}
            </div>

            <div className="flex flex-col items-center gap-3 md:col-span-3">
              <div className="w-32">
                <BookCover
                  title={formData.title || 'Tựa sách mới'}
                  author={formData.author || 'Tác giả'}
                  coverImage={formData.coverImage}
                  compact
                  className="book-shadow aspect-[2/3] w-full rounded-md"
                />
              </div>
              <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#1E293B] hover:bg-[#E6DFD3]">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tải ảnh bìa</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
              <div className="mt-auto flex w-full gap-2 pt-2">
                <button
                  type="submit"
                  className="h-10 flex-1 cursor-pointer rounded-lg bg-[#B45309] text-xs font-semibold text-[#FAF8F5] hover:bg-[#92400E]"
                >
                  {editingBookId ? 'Lưu cập nhật' : 'Thêm sách'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsFormOpen(false);
                    setEditingBookId(null);
                  }}
                  className="h-10 cursor-pointer rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-xs font-medium text-[#475569]"
                >
                  Hủy
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Books Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E6DFD3] bg-[#FAF8F5]">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E6DFD3] bg-[#F3EFE8] text-xs font-semibold text-[#475569]">
              <th className="px-4 py-3">Sách</th>
              <th className="px-4 py-3">Thể loại</th>
              <th className="px-4 py-3 text-right">Giá bán</th>
              <th className="px-4 py-3 text-right">Tồn kho</th>
              {canTogglePublish && <th className="px-4 py-3">Trạng thái</th>}
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6DFD3]">
            {loading ? (
              <tr>
                <td
                  colSpan={canTogglePublish ? 6 : 5}
                  className="px-4 py-14 text-center text-sm text-[#475569]"
                >
                  <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-[#B45309]" aria-hidden="true" />
                  <span>Đang tải danh sách sách từ Cloud Firestore...</span>
                </td>
              </tr>
            ) : filteredBooks.length === 0 ? (
              <tr>
                <td
                  colSpan={canTogglePublish ? 6 : 5}
                  className="px-4 py-12 text-center text-sm text-[#64748B]"
                >
                  <p className="mb-3">
                    {books.length === 0
                      ? 'Collection items trên Cloud Firestore hiện đang trống.'
                      : 'Không tìm thấy đầu sách nào phù hợp.'}
                  </p>
                  {mode === 'admin' && books.length === 0 && onSeedBooks && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void onSeedBooks()}
                      className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1E293B] px-5 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#B45309] disabled:opacity-60"
                    >
                      {seeding ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Database className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {seeding
                          ? 'Đang khởi tạo dữ liệu mẫu...'
                          : 'Khởi tạo dữ liệu sách mẫu lên Firestore'}
                      </span>
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              filteredBooks.map((book) => {
                const isPublished = book.isPublished !== false;
                return (
                  <tr key={book.id} className="hover:bg-[#F3EFE8]/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="aspect-[2/3] w-10 shrink-0 overflow-hidden rounded bg-[#F3EFE8]">
                          <BookCover
                            title={book.title}
                            author={book.author}
                            coverImage={book.coverImage}
                            compact
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#1E293B]">{book.title}</p>
                          <p className="truncate text-xs text-[#64748B]">
                            {book.author} · {book.publisher}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#475569]">{book.category}</td>
                    <td className="tabular-nums px-4 py-3 text-right font-medium text-[#1E293B]">
                      {formatVnd(book.price)}
                    </td>
                    <td
                      className={`tabular-nums px-4 py-3 text-right font-semibold ${
                        book.stock === 0
                          ? 'text-[#B91C1C]'
                          : book.stock <= 5
                            ? 'text-[#B45309]'
                            : 'text-[#15803D]'
                      }`}
                    >
                      {book.stock}
                    </td>
                    {canTogglePublish && (
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onTogglePublished(book.id)}
                          className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded border px-2 text-xs font-semibold transition-colors ${
                            isPublished
                              ? 'border-[#86EFAC] bg-[#DCFCE7]/60 text-[#15803D] hover:bg-[#DCFCE7]'
                              : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                          }`}
                        >
                          {isPublished ? (
                            <Eye className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <EyeOff className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>{isPublished ? 'Đang hiển thị' : 'Đang ẩn'}</span>
                        </button>
                      </td>
                    )}
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditForm(book)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-2.5 text-xs font-semibold text-[#1E293B] hover:bg-[#F3EFE8]"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>Sửa</span>
                        </button>
                        {canDelete &&
                          (confirmDeleteId === book.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteBook(book.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-[#B91C1C] px-2.5 text-xs font-semibold text-white hover:bg-[#991B1B]"
                              >
                                Xác nhận xóa
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-2 text-xs text-[#475569]"
                              >
                                Hủy
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(book.id)}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              <span>Xóa</span>
                            </button>
                          ))}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
