export type BookCategory = string;

export type CategoryFilter = 'Tất cả' | string;

export type SortOption = 'default' | 'price-asc' | 'price-desc';

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Chờ xác nhận',
  processing: 'Đang xử lý',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

export type PaymentMethod = 'COD' | 'Chuyển khoản';

export type AppTab = 'store' | 'favorites' | 'orders' | 'admin';

export type UserRole = 'admin' | 'user' | 'customer';

export type UserStatus = 'active' | 'locked';

export type AuthProviderType = 'local' | 'google';

export interface User {
  uid: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  phone?: string;
  avatarUrl?: string;
  provider?: AuthProviderType;
  createdAt?: unknown;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status?: UserStatus;
  phone?: string;
  avatarUrl?: string;
  provider?: AuthProviderType;
}

export interface AuthSession {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status?: UserStatus;
  phone?: string;
  avatarUrl?: string;
  provider?: AuthProviderType;
}

export interface Category {
  id: CategoryFilter;
  label: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  price: number;
  rating: number;
  reviewCount: number;
  publisher: string;
  publishYear: number;
  pages: number;
  coverImage: string;
  description: string;
  stock: number;
  featured?: boolean;
  isPublished?: boolean;
  samplePages?: string[];
}

export interface Review {
  id: string;
  bookId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface BookFormData {
  title: string;
  author: string;
  category: BookCategory;
  price: number;
  rating: number;
  publisher: string;
  publishYear: number;
  pages: number;
  coverImage: string;
  description: string;
  stock: number;
  isPublished?: boolean;
}

export interface CartItem {
  bookId: string;
  quantity: number;
}

export interface CartLineItem {
  book: Book;
  quantity: number;
  lineTotal: number;
}

export interface CouponEvaluation {
  code: string;
  isValid: boolean;
  discountRate: number;
  message: string;
}

export interface CartTotals {
  subtotal: number;
  discountRate: number;
  discountAmount: number;
  shippingFee: number;
  freeShippingThreshold: number;
  total: number;
  itemCount: number;
}

export interface CustomerInfo {
  fullName: string;
  phone: string;
  address: string;
  note?: string;
}

export interface OrderItem {
  bookId: string;
  title: string;
  author: string;
  coverImage: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  createdAt: string;
  customer: CustomerInfo;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  couponCode: string | null;
  discountAmount: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
}

export interface VietQrPaymentInfo {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  amount: number;
  transferContent: string;
  qrImageUrl: string;
}

export interface AdminDashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalBooks: number;
  lowStockCount: number;
}
