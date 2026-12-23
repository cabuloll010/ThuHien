import {
  AdminDashboardStats,
  Book,
  CartLineItem,
  CartTotals,
  CouponEvaluation,
  CustomerInfo,
  Order,
  OrderStatus,
  PaymentMethod,
  VietQrPaymentInfo,
} from '../models/types';
import { isValidVietnamesePhone, normalizeVietnamesePhone } from './crypto';

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CustomerInfo, string>>;
}

export const BANK_PAYMENT_CONFIG = {
  bankCode: 'MB',
  bankName: 'MB Bank',
  accountNumber: '0987654321',
  accountName: 'BOOKSTORE',
} as const;

export function validateCustomerCheckout(customer: CustomerInfo): CheckoutValidationResult {
  const errors: Partial<Record<keyof CustomerInfo, string>> = {};

  if (!customer.fullName.trim() || customer.fullName.trim().length < 2) {
    errors.fullName = 'Vui lòng nhập họ và tên đầy đủ.';
  }

  const normalizedPhone = normalizeVietnamesePhone(customer.phone);
  if (!isValidVietnamesePhone(normalizedPhone)) {
    errors.phone =
      'Số điện thoại không hợp lệ (bắt đầu bằng 03, 05, 07, 08, 09 hoặc +84, đủ 10 chữ số).';
  }

  if (!customer.address.trim() || customer.address.trim().length < 8) {
    errors.address = 'Vui lòng chọn đầy đủ Tỉnh/Thành, Quận/Huyện, Phường/Xã và số nhà.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateOrderCode(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(100 + Math.random() * 900));
  return `TH-${y}${m}${d}-${rand}`;
}

export function buildVietQrPaymentInfo(orderId: string, amount: number): VietQrPaymentInfo {
  const roundedAmount = Math.max(0, Math.round(amount));
  const encodedInfo = encodeURIComponent(orderId);
  const encodedName = encodeURIComponent(BANK_PAYMENT_CONFIG.accountName);

  return {
    bankCode: BANK_PAYMENT_CONFIG.bankCode,
    bankName: BANK_PAYMENT_CONFIG.bankName,
    accountNumber: BANK_PAYMENT_CONFIG.accountNumber,
    accountName: BANK_PAYMENT_CONFIG.accountName,
    amount: roundedAmount,
    transferContent: orderId,
    qrImageUrl: `https://img.vietqr.io/image/${BANK_PAYMENT_CONFIG.bankCode}-${BANK_PAYMENT_CONFIG.accountNumber}-compact2.png?amount=${roundedAmount}&addInfo=${encodedInfo}&accountName=${encodedName}`,
  };
}

export async function copyTextToClipboard(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fallback below if clipboard API is restricted
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function createOrderRecord(params: {
  orderId?: string;
  userId: string;
  userEmail: string;
  lineItems: CartLineItem[];
  totals: CartTotals;
  customer: CustomerInfo;
  paymentMethod: PaymentMethod;
  appliedCoupon: CouponEvaluation | null;
}): Order {
  const {
    orderId,
    userId,
    userEmail,
    lineItems,
    totals,
    customer,
    paymentMethod,
    appliedCoupon,
  } = params;

  return {
    id: orderId || generateOrderCode(),
    userId,
    userEmail: userEmail.trim().toLowerCase(),
    createdAt: new Date().toISOString(),
    customer: {
      fullName: customer.fullName.trim(),
      phone: normalizeVietnamesePhone(customer.phone),
      address: customer.address.trim(),
      note: customer.note?.trim() || undefined,
    },
    paymentMethod,
    items: lineItems.map((line) => ({
      bookId: line.book.id,
      title: line.book.title,
      author: line.book.author,
      coverImage: line.book.coverImage,
      unitPrice: line.book.price,
      quantity: line.quantity,
    })),
    subtotal: totals.subtotal,
    couponCode: appliedCoupon?.isValid ? appliedCoupon.code : null,
    discountAmount: totals.discountAmount,
    shippingFee: totals.shippingFee,
    total: totals.total,
    status: 'pending',
  };
}

export function updateOrderStatusRecord(
  orders: Order[],
  orderId: string,
  status: OrderStatus
): Order[] {
  return orders.map((order) => (order.id === orderId ? { ...order, status } : order));
}

export function computeAdminDashboardStats(orders: Order[], books: Book[]): AdminDashboardStats {
  const totalRevenue = orders
    .filter((order) => order.status !== 'cancelled')
    .reduce((sum, order) => sum + order.total, 0);

  const lowStockCount = books.filter((book) => book.stock <= 5).length;

  return {
    totalRevenue,
    totalOrders: orders.length,
    totalBooks: books.length,
    lowStockCount,
  };
}
