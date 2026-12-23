import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Coins,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useState } from 'react';
import { formatOrderDate, formatVnd } from '../controllers/formatters';
import {
  AdminDashboardStats,
  AuthSession,
  Book,
  BookCategory,
  BookFormData,
  ORDER_STATUS_LABELS,
  Order,
  OrderStatus,
} from '../models/types';
import { BookCover } from './BookCover';

interface AdminViewProps {
  currentUser: AuthSession | null;
  books: Book[];
  categories: string[];
  orders: Order[];
  stats: AdminDashboardStats;
  onOpenAuth: () => void;
  onAddBook: (form: BookFormData) => void;
  onUpdateBook: (bookId: string, form: BookFormData) => void;
  onDeleteBook: (bookId: string) => void;
  onAddCategory: (name: string) => { ok: boolean; error: string | null };
  onDeleteCategory: (name: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onChangeAdminPassword: (input: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<{ ok: boolean; error: string | null }>;
  onResetDemoData: () => void;
}

type AdminSubTab = 'books' | 'categories' | 'orders' | 'security';
type OrderFilterTab = 'Tất cả' | OrderStatus;

const ORDER_STATUSES: OrderStatus[] = ['pending', 'processing', 'completed', 'cancelled'];
const ORDER_FILTER_TABS: OrderFilterTab[] = [
  'Tất cả',
  'pending',
  'processing',
  'completed',
  'cancelled',
];
const PRESET_COVERS = [
  { label: 'Bìa Xanh Than', value: 'editorial:forest-brass' },
  { label: 'Bìa Than Chì', value: 'editorial:charcoal-ochre' },
  { label: 'Bìa Vải Kem', value: 'editorial:linen-olive' },
  { label: 'Bìa Đất Nung', value: 'editorial:amber-clay' },
  { label: 'Bìa Xám Đá', value: 'editorial:slate-gold' },
];

export function AdminView({
  currentUser,
  books,
  categories,
  orders,
  stats,
  onOpenAuth,
  onAddBook,
  onUpdateBook,
  onDeleteBook,
  onAddCategory,
  onDeleteCategory,
  onUpdateOrderStatus,
  onChangeAdminPassword,
  onResetDemoData,
}: AdminViewProps) {
  const [subTab, setSubTab] = useState<AdminSubTab>('books');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderFilterTab>('Tất cả');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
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
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Category manager state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [confirmDeleteCat, setConfirmDeleteCat] = useState<string | null>(null);

  // Admin Password Change state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);
  const [isChangingPw, setIsChangingPw] = useState(false);

  // Admin Access Guard (strictly hides any credential hints)
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/70 p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#E6DFD3] bg-[#FAF8F5] text-[#B45309]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-editorial mb-2 text-2xl font-bold text-[#1E293B]">
            Khu vực dành riêng cho Quản trị viên
          </h1>
          <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-[#475569]">
            {currentUser
              ? `Tài khoản "${currentUser.email}" hiện chỉ có quyền bạn đọc. Vui lòng đăng nhập bằng tài khoản Quản trị viên để truy cập bảng điều khiển.`
              : 'Vui lòng đăng nhập tài khoản Quản trị viên để quản lý kho sách, thể loại và xử lý đơn hàng.'}
          </p>

          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-[#B45309] px-6 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E]"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>Đăng nhập tài khoản Quản trị</span>
          </button>
        </div>
      </section>
    );
  }

  const openCreateForm = () => {
    setEditingBookId(null);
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
    });
    setFormError(null);
    setIsFormOpen(true);
  };

  const openEditForm = (book: Book) => {
    setEditingBookId(book.id);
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
    });
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleImageFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData((prev) => ({ ...prev, coverImage: reader.result as string }));
        setFormError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitBook = (e: FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.author.trim()) {
      setFormError('Vui lòng nhập đầy đủ Tên sách và Tác giả.');
      return;
    }
    if (!formData.description.trim()) {
      setFormError('Vui lòng nhập tóm tắt nội dung sách.');
      return;
    }

    if (editingBookId) {
      onUpdateBook(editingBookId, formData);
    } else {
      onAddBook(formData);
    }
    setIsFormOpen(false);
    setEditingBookId(null);
    setFormError(null);
  };

  const handleCreateCategory = (e: FormEvent) => {
    e.preventDefault();
    const res = onAddCategory(newCategoryName);
    if (!res.ok) {
      setCategoryError(res.error);
      return;
    }
    setNewCategoryName('');
    setCategoryError(null);
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(null);
    setIsChangingPw(true);
    const res = await onChangeAdminPassword({
      currentPassword: currentPw,
      newPassword: newPw,
      confirmPassword: confirmPw,
    });
    setIsChangingPw(false);
    if (!res.ok) {
      setPwError(res.error ?? 'Không thể đổi mật khẩu lúc này.');
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setPwSuccess('Mật khẩu quản trị đã được cập nhật và mã hóa SHA-256 an toàn.');
  };

  const filteredAdminOrders =
    orderStatusFilter === 'Tất cả'
      ? orders
      : orders.filter((order) => order.status === orderStatusFilter);

  const bookCategoryOptions = categories.includes(formData.category)
    ? categories
    : [formData.category, ...categories];

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      {/* Header & Reset Demo Action */}
      <div className="mb-8 flex flex-col gap-4 border-b border-[#E6DFD3] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-editorial text-3xl font-bold text-[#1E293B]">
            Quản trị cửa hàng
          </h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            Theo dõi doanh thu, quản lý kho sách, thể loại và tiến trình xử lý đơn hàng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {confirmResetOpen ? (
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#B45309]/40 bg-[#F3EFE8] px-3 py-1.5 text-xs">
              <span className="font-medium text-[#1E293B]">Khôi phục dữ liệu gốc?</span>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmResetOpen(false);
                }}
                className="cursor-pointer rounded bg-[#B45309] px-2.5 py-1 font-semibold text-[#FAF8F5] hover:bg-[#92400E]"
              >
                Xác nhận
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="cursor-pointer px-1.5 py-1 text-[#475569] hover:text-[#1E293B]"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3.5 text-xs font-semibold whitespace-nowrap text-[#475569] transition-colors hover:border-[#B45309]/50 hover:bg-[#F3EFE8] hover:text-[#1E293B]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
              <span>Khôi phục dữ liệu mẫu</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 KPI Dashboard Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/65 p-5">
          <div className="mb-3 flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Tổng doanh thu</span>
            <Coins className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
          </div>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
            {formatVnd(stats.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Không tính các đơn đã hủy</p>
        </div>

        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/65 p-5">
          <div className="mb-3 flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Tổng số đơn hàng</span>
            <ShoppingBag className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
          </div>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
            {stats.totalOrders}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Tất cả đơn hàng đã ghi nhận</p>
        </div>

        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/65 p-5">
          <div className="mb-3 flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Tổng số đầu sách</span>
            <BookOpen className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
          </div>
          <p className="tabular-nums font-editorial text-2xl font-bold text-[#1E293B]">
            {stats.totalBooks}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Thuộc {categories.length} thể loại đang mở bán
          </p>
        </div>

        <div className="rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/65 p-5">
          <div className="mb-3 flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Cảnh báo sắp hết hàng</span>
            <AlertTriangle
              className={`h-4 w-4 ${
                stats.lowStockCount > 0 ? 'text-[#B91C1C]' : 'text-[#15803D]'
              }`}
              aria-hidden="true"
            />
          </div>
          <p
            className={`tabular-nums font-editorial text-2xl font-bold ${
              stats.lowStockCount > 0 ? 'text-[#B91C1C]' : 'text-[#1E293B]'
            }`}
          >
            {stats.lowStockCount}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Đầu sách có tồn kho ≤ 5 cuốn</p>
        </div>
      </div>

      {/* Sub-tab Switcher */}
      <div className="mb-6 flex flex-wrap items-center gap-1.5 rounded-lg bg-[#F3EFE8] p-1 sm:inline-flex">
        <button
          type="button"
          onClick={() => setSubTab('books')}
          className={`h-9 cursor-pointer rounded-md px-4 text-sm font-medium whitespace-nowrap transition-colors ${
            subTab === 'books'
              ? 'bg-[#1E293B] text-[#FAF8F5]'
              : 'text-[#475569] hover:text-[#1E293B]'
          }`}
        >
          Quản lý Sách ({books.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('categories')}
          className={`h-9 cursor-pointer rounded-md px-4 text-sm font-medium whitespace-nowrap transition-colors ${
            subTab === 'categories'
              ? 'bg-[#1E293B] text-[#FAF8F5]'
              : 'text-[#475569] hover:text-[#1E293B]'
          }`}
        >
          Thể loại ({categories.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('orders')}
          className={`h-9 cursor-pointer rounded-md px-4 text-sm font-medium whitespace-nowrap transition-colors ${
            subTab === 'orders'
              ? 'bg-[#1E293B] text-[#FAF8F5]'
              : 'text-[#475569] hover:text-[#1E293B]'
          }`}
        >
          Quản lý Đơn hàng ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('security')}
          className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-4 text-sm font-medium whitespace-nowrap transition-colors ${
            subTab === 'security'
              ? 'bg-[#1E293B] text-[#FAF8F5]'
              : 'text-[#475569] hover:text-[#1E293B]'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Bảo mật &amp; Mật khẩu</span>
        </button>
      </div>

      {/* Sub-tab 1: Books Management */}
      {subTab === 'books' && (
        <div>
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="text-sm text-[#475569]">
              Tổng cộng <strong className="tabular-nums text-[#1E293B]">{books.length}</strong> đầu
              sách đang hiển thị trên cửa hàng.
            </p>
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-[#B45309] px-4 py-2 text-sm font-semibold whitespace-nowrap text-[#FAF8F5] transition-colors hover:bg-[#92400E]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Thêm sách mới</span>
            </button>
          </div>

          {/* Add / Edit Book Form Panel */}
          {isFormOpen && (
            <form
              onSubmit={handleSubmitBook}
              className="mb-8 rounded-xl border border-[#D6CCBD] bg-[#F3EFE8] p-6"
            >
              <div className="mb-5 flex items-center justify-between border-b border-[#E6DFD3] pb-3">
                <h2 className="font-editorial text-xl font-bold text-[#1E293B]">
                  {editingBookId ? 'Chỉnh sửa thông tin sách' : 'Thêm đầu sách mới'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  aria-label="Đóng biểu mẫu"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#475569] hover:bg-[#E6DFD3] hover:text-[#1E293B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {formError && (
                <p className="mb-4 rounded-lg border border-[#B91C1C]/30 bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#B91C1C]">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-8">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="admin-book-title"
                        className="mb-1 block text-xs font-medium text-[#1E293B]"
                      >
                        Tên sách *
                      </label>
                      <input
                        id="admin-book-title"
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                        placeholder="Ví dụ: Đọc Vị Thị Trường"
                        className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-book-author"
                        className="mb-1 block text-xs font-medium text-[#1E293B]"
                      >
                        Tác giả *
                      </label>
                      <input
                        id="admin-book-author"
                        type="text"
                        value={formData.author}
                        onChange={(e) => setFormData((p) => ({ ...p, author: e.target.value }))}
                        placeholder="Tên tác giả"
                        className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
                    <div>
                      <label
                        htmlFor="admin-book-category"
                        className="mb-1 block text-xs font-medium text-[#1E293B]"
                      >
                        Thể loại
                      </label>
                      <select
                        id="admin-book-category"
                        value={formData.category}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            category: e.target.value as BookCategory,
                          }))
                        }
                        className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                      >
                        {bookCategoryOptions.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-book-price"
                        className="mb-1 block text-xs font-medium text-[#1E293B]"
                      >
                        Giá bán (VNĐ)
                      </label>
                      <input
                        id="admin-book-price"
                        type="number"
                        min={1000}
                        step={1000}
                        value={formData.price}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, price: Number(e.target.value) }))
                        }
                        className="tabular-nums h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-book-stock"
                        className="mb-1 block text-xs font-medium text-[#1E293B]"
                      >
                        Tồn kho (cuốn)
                      </label>
                      <input
                        id="admin-book-stock"
                        type="number"
                        min={0}
                        step={1}
                        value={formData.stock}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            stock: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                          }))
                        }
                        className="tabular-nums h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-book-publisher"
                        className="mb-1 block text-xs font-medium text-[#1E293B]"
                      >
                        Nhà xuất bản
                      </label>
                      <input
                        id="admin-book-publisher"
                        type="text"
                        value={formData.publisher}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, publisher: e.target.value }))
                        }
                        className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-book-rating"
                        className="mb-1 block text-xs font-medium text-[#1E293B]"
                      >
                        Đánh giá (1–5)
                      </label>
                      <input
                        id="admin-book-rating"
                        type="number"
                        min={1}
                        max={5}
                        step={0.1}
                        value={formData.rating}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, rating: Number(e.target.value) }))
                        }
                        className="tabular-nums h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                      />
                    </div>
                  </div>

                  {/* Cover Image Link or File Upload */}
                  <div>
                    <label
                      htmlFor="admin-book-cover"
                      className="mb-1 block text-xs font-medium text-[#1E293B]"
                    >
                      Ảnh bìa (nhập link ảnh hoặc tải ảnh từ máy)
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        id="admin-book-cover"
                        type="text"
                        value={formData.coverImage}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, coverImage: e.target.value }))
                        }
                        placeholder="https://... hoặc chọn tệp ảnh"
                        className="h-10 flex-1 rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
                      />
                      <label className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#1E293B] bg-[#FAF8F5] px-4 text-xs font-medium text-[#1E293B] hover:bg-[#1E293B] hover:text-[#FAF8F5]">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tải ảnh lên</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2.5">
                      <span className="text-xs text-[#64748B]">Hoặc chọn bìa vải mẫu:</span>
                      {PRESET_COVERS.map((preset) => (
                        <button
                          key={preset.value}
                          type="button"
                          onClick={() =>
                            setFormData((p) => ({ ...p, coverImage: preset.value }))
                          }
                          className={`cursor-pointer text-xs underline-offset-2 hover:underline ${
                            formData.coverImage === preset.value
                              ? 'font-semibold text-[#B45309] underline'
                              : 'text-[#475569]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-book-desc"
                      className="mb-1 block text-xs font-medium text-[#1E293B]"
                    >
                      Tóm tắt nội dung *
                    </label>
                    <textarea
                      id="admin-book-desc"
                      rows={3}
                      value={formData.description}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, description: e.target.value }))
                      }
                      placeholder="Mô tả ngắn gọn nội dung và giá trị của cuốn sách..."
                      className="w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1E293B]"
                    />
                  </div>
                </div>

                {/* Live Cover Preview */}
                <div className="flex flex-col items-center justify-start lg:col-span-4">
                  <span className="mb-2 text-xs font-medium text-[#64748B]">
                    Xem trước bìa sách
                  </span>
                  <div className="aspect-[2/3] w-40 overflow-hidden rounded-lg bg-[#FAF8F5] book-shadow">
                    <BookCover
                      title={formData.title || 'Tên sách mới'}
                      author={formData.author || 'Tên tác giả'}
                      publisher={formData.publisher || 'Thư Hiên'}
                      coverImage={formData.coverImage}
                      className="h-full w-full"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t border-[#E6DFD3] pt-4">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="h-10 cursor-pointer rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-4 text-sm font-medium text-[#1E293B] hover:bg-[#E6DFD3]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="h-10 cursor-pointer rounded-lg bg-[#B45309] px-5 text-sm font-semibold text-[#FAF8F5] hover:bg-[#92400E]"
                >
                  {editingBookId ? 'Lưu cập nhật' : 'Thêm sách'}
                </button>
              </div>
            </form>
          )}

          {/* Books Table */}
          <div className="overflow-x-auto rounded-xl border border-[#E6DFD3] bg-[#FAF8F5]">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6DFD3] bg-[#F3EFE8] text-xs font-semibold text-[#475569]">
                  <th className="px-4 py-3.5">Sách</th>
                  <th className="px-4 py-3.5">Thể loại</th>
                  <th className="px-4 py-3.5">Nhà xuất bản</th>
                  <th className="px-4 py-3.5 text-right">Tồn kho</th>
                  <th className="px-4 py-3.5 text-right">Giá bán</th>
                  <th className="px-4 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD3]">
                {books.map((book) => (
                  <tr key={book.id} className="hover:bg-[#F3EFE8]/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="aspect-[2/3] w-10 shrink-0 overflow-hidden rounded bg-[#F3EFE8] shadow-sm">
                          <BookCover
                            title={book.title}
                            author={book.author}
                            coverImage={book.coverImage}
                            compact
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-editorial font-semibold text-[#1E293B]">{book.title}</p>
                          <p className="text-xs text-[#64748B]">{book.author}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#475569]">{book.category}</td>
                    <td className="px-4 py-3 text-[#475569]">{book.publisher}</td>
                    <td className="tabular-nums px-4 py-3 text-right font-medium">
                      {book.stock === 0 ? (
                        <span className="text-[#B91C1C]">Hết hàng</span>
                      ) : book.stock <= 5 ? (
                        <span className="text-[#B45309]">Sắp hết ({book.stock})</span>
                      ) : (
                        <span className="text-[#15803D]">Còn {book.stock}</span>
                      )}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right font-semibold text-[#1E293B]">
                      {formatVnd(book.price)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {confirmDeleteId === book.id ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteBook(book.id);
                              setConfirmDeleteId(null);
                            }}
                            className="cursor-pointer rounded-md bg-[#B91C1C] px-2.5 py-1 text-xs font-medium text-white"
                          >
                            Xác nhận xóa
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer text-xs text-[#475569] hover:text-[#1E293B]"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditForm(book)}
                            aria-label={`Sửa ${book.title}`}
                            className="inline-flex h-9 items-center gap-1 rounded-md border border-[#E6DFD3] px-2.5 text-xs font-medium text-[#1E293B] hover:bg-[#F3EFE8]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Sửa</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(book.id)}
                            aria-label={`Xóa ${book.title}`}
                            className="inline-flex h-9 items-center gap-1 rounded-md border border-[#E6DFD3] px-2.5 text-xs font-medium text-[#B91C1C] hover:bg-[#F3EFE8]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Xóa</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-tab 2: Category Management */}
      {subTab === 'categories' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateCategory}
            className="h-fit rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/70 p-6 lg:col-span-5"
          >
            <h2 className="font-editorial mb-1.5 text-xl font-bold text-[#1E293B]">
              Thêm thể loại mới
            </h2>
            <p className="mb-4 text-xs text-[#64748B]">
              Thể loại mới sẽ tự động xuất hiện trên thanh lọc trang chủ và biểu mẫu thêm sách.
            </p>

            <label
              htmlFor="new-category-name"
              className="mb-1.5 block text-xs font-medium text-[#1E293B]"
            >
              Tên thể loại
            </label>
            <div className="flex gap-2">
              <input
                id="new-category-name"
                type="text"
                value={newCategoryName}
                onChange={(e) => {
                  setNewCategoryName(e.target.value);
                  if (categoryError) setCategoryError(null);
                }}
                placeholder="Ví dụ: Lịch sử, Triết học..."
                className="h-10 flex-1 rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B]"
              />
              <button
                type="submit"
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#B45309] px-4 text-xs font-semibold text-[#FAF8F5] hover:bg-[#92400E]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Thêm</span>
              </button>
            </div>
            {categoryError && (
              <p className="mt-2 text-xs font-medium text-[#B91C1C]">{categoryError}</p>
            )}
          </form>

          <div className="overflow-hidden rounded-xl border border-[#E6DFD3] bg-[#FAF8F5] lg:col-span-7">
            <div className="border-b border-[#E6DFD3] bg-[#F3EFE8] px-5 py-3.5">
              <h3 className="text-xs font-semibold text-[#475569]">
                Danh sách thể loại hiện có ({categories.length})
              </h3>
            </div>
            <ul className="divide-y divide-[#E6DFD3]">
              {categories.map((cat) => {
                const countInCategory = books.filter((b) => b.category === cat).length;
                return (
                  <li key={cat} className="flex items-center justify-between gap-4 px-5 py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-[#1E293B]">{cat}</p>
                      <p className="tabular-nums text-xs text-[#64748B]">
                        {countInCategory} đầu sách đang sử dụng thể loại này
                      </p>
                    </div>

                    {confirmDeleteCat === cat ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCategory(cat);
                            setConfirmDeleteCat(null);
                          }}
                          className="cursor-pointer rounded-md bg-[#B91C1C] px-2.5 py-1 text-xs font-medium text-white"
                        >
                          Xác nhận xóa
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCat(null)}
                          className="cursor-pointer text-xs text-[#475569] hover:text-[#1E293B]"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={categories.length <= 1}
                        onClick={() => setConfirmDeleteCat(cat)}
                        className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-md border border-[#E6DFD3] px-3 text-xs font-medium text-[#B91C1C] hover:bg-[#F3EFE8] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Xóa</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* Sub-tab 3: Orders Management (All Customer Orders from unified all_orders) */}
      {subTab === 'orders' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {ORDER_FILTER_TABS.map((statusTab) => {
                const count =
                  statusTab === 'Tất cả'
                    ? orders.length
                    : orders.filter((o) => o.status === statusTab).length;
                const active = orderStatusFilter === statusTab;
                return (
                  <button
                    key={statusTab}
                    type="button"
                    onClick={() => setOrderStatusFilter(statusTab)}
                    className={`h-8 cursor-pointer rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'border-[#1E293B] bg-[#1E293B] text-[#FAF8F5]'
                        : 'border-[#E6DFD3] bg-[#FAF8F5] text-[#475569] hover:bg-[#F3EFE8] hover:text-[#1E293B]'
                    }`}
                  >
                    {statusTab === 'Tất cả' ? 'Tất cả' : ORDER_STATUS_LABELS[statusTab]} ({count})
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#64748B]">
              Hiển thị toàn bộ đơn hàng của tất cả khách hàng trong hệ thống.
            </p>
          </div>

          {filteredAdminOrders.length === 0 ? (
            <div className="rounded-lg border border-[#E6DFD3] bg-[#F3EFE8]/60 px-6 py-12 text-center text-sm text-[#475569]">
              Không có đơn hàng nào ở trạng thái "
              {orderStatusFilter === 'Tất cả' ? 'Tất cả' : ORDER_STATUS_LABELS[orderStatusFilter]}
              ".
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#E6DFD3] bg-[#FAF8F5]">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E6DFD3] bg-[#F3EFE8] text-xs font-semibold text-[#475569]">
                    <th className="px-4 py-3.5">Mã đơn</th>
                    <th className="px-4 py-3.5">Khách hàng</th>
                    <th className="px-4 py-3.5">Sản phẩm</th>
                    <th className="px-4 py-3.5">Thanh toán</th>
                    <th className="px-4 py-3.5 text-right">Tổng tiền</th>
                    <th className="px-4 py-3.5">Trạng thái &amp; Xử lý đơn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DFD3]">
                  {filteredAdminOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#F3EFE8]/60">
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-semibold text-[#1E293B]">{order.id}</p>
                        <p className="tabular-nums text-xs text-[#64748B]">
                          {formatOrderDate(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-medium text-[#1E293B]">{order.customer.fullName}</p>
                        <p className="text-xs text-[#B45309]">{order.userEmail}</p>
                        <p className="tabular-nums text-xs text-[#64748B]">
                          {order.customer.phone}
                        </p>
                        <p className="mt-0.5 max-w-xs text-xs text-[#64748B]">
                          {order.customer.address}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-[#475569]">
                        <ul className="space-y-1">
                          {order.items.map((item) => (
                            <li key={`${order.id}-${item.bookId}`}>
                              {item.title}{' '}
                              <span className="tabular-nums font-medium">×{item.quantity}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-[#475569]">
                        {order.paymentMethod}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-right align-top font-semibold text-[#1E293B]">
                        {formatVnd(order.total)}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-col gap-2">
                          <label htmlFor={`status-${order.id}`} className="sr-only">
                            Trạng thái đơn {order.id}
                          </label>
                          <select
                            id={`status-${order.id}`}
                            value={order.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            className={`h-9 cursor-pointer rounded-lg border px-2.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-[#B45309] ${
                              order.status === 'cancelled'
                                ? 'border-[#FECACA] bg-[#FEE2E2]/60 text-[#B91C1C]'
                                : order.status === 'completed'
                                  ? 'border-[#86EFAC] bg-[#DCFCE7]/60 text-[#15803D]'
                                  : order.status === 'processing'
                                    ? 'border-[#93C5FD] bg-[#EFF6FF] text-[#1D4ED8]'
                                    : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]'
                            }`}
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {ORDER_STATUS_LABELS[status]}
                              </option>
                            ))}
                          </select>

                          {/* Quick Action Buttons */}
                          {order.status !== 'cancelled' && order.status !== 'completed' && (
                            <div className="flex flex-wrap gap-1.5">
                              {order.status === 'pending' && (
                                <button
                                  type="button"
                                  onClick={() => onUpdateOrderStatus(order.id, 'processing')}
                                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#93C5FD] bg-[#EFF6FF] px-2 text-[11px] font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                                >
                                  <Truck className="h-3 w-3" aria-hidden="true" />
                                  <span>Xử lý</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => onUpdateOrderStatus(order.id, 'completed')}
                                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#86EFAC] bg-[#DCFCE7]/70 px-2 text-[11px] font-semibold text-[#15803D] hover:bg-[#DCFCE7]"
                              >
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                <span>Hoàn thành</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onUpdateOrderStatus(order.id, 'cancelled')}
                                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#FECACA] bg-[#FEE2E2]/60 px-2 text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                              >
                                <XCircle className="h-3 w-3" aria-hidden="true" />
                                <span>Hủy đơn</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 4: Admin Security & Password Change */}
      {subTab === 'security' && (
        <div className="max-w-lg rounded-xl border border-[#E6DFD3] bg-[#F3EFE8]/70 p-6 sm:p-7">
          <div className="mb-5 flex items-start gap-3 border-b border-[#E6DFD3] pb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] text-[#B45309]">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-editorial text-xl font-bold text-[#1E293B]">
                Đổi mật khẩu Quản trị viên
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Tài khoản: <strong className="text-[#1E293B]">{currentUser.email}</strong>. Mật khẩu
                mới được băm bằng SHA-256 trước khi lưu.
              </p>
            </div>
          </div>

          {pwError && (
            <p className="mb-4 rounded-lg border border-[#B91C1C]/30 bg-white px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
              {pwError}
            </p>
          )}
          {pwSuccess && (
            <p className="mb-4 rounded-lg border border-[#15803D]/30 bg-[#DCFCE7]/50 px-3.5 py-2.5 text-xs font-medium text-[#15803D]">
              {pwSuccess}
            </p>
          )}

          <form onSubmit={handlePasswordSubmit} autoComplete="off" className="space-y-4">
            <div>
              <label
                htmlFor="admin-current-pw"
                className="mb-1 block text-xs font-medium text-[#1E293B]"
              >
                Mật khẩu hiện tại *
              </label>
              <input
                id="admin-current-pw"
                name="admin-current-pw"
                type="password"
                autoComplete="new-password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                placeholder="Nhập mật khẩu hiện tại"
                className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-new-pw"
                className="mb-1 block text-xs font-medium text-[#1E293B]"
              >
                Mật khẩu mới *
              </label>
              <input
                id="admin-new-pw"
                name="admin-new-pw"
                type="password"
                autoComplete="new-password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="Tối thiểu 8 ký tự (Hoa, thường, số, ký tự đặc biệt)"
                className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
              />
              <p className="mt-1 text-[11px] text-[#64748B]">
                Bắt buộc tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.
              </p>
            </div>

            <div>
              <label
                htmlFor="admin-confirm-pw"
                className="mb-1 block text-xs font-medium text-[#1E293B]"
              >
                Xác nhận mật khẩu mới *
              </label>
              <input
                id="admin-confirm-pw"
                name="admin-confirm-pw"
                type="password"
                autoComplete="new-password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="h-10 w-full rounded-lg border border-[#E6DFD3] bg-[#FAF8F5] px-3 text-sm text-[#1E293B] focus-visible:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#B45309]"
              />
            </div>

            <button
              type="submit"
              disabled={isChangingPw}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B45309] px-5 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#92400E] disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{isChangingPw ? 'Đang cập nhật...' : 'Cập nhật mật khẩu Quản trị'}</span>
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
