import { Book, CartItem, CartLineItem, CartTotals, CouponEvaluation } from '../models/types';

export const FREE_SHIPPING_THRESHOLD = 300000;
export const STANDARD_SHIPPING_FEE = 25000;
export const ACTIVE_COUPON_CODE = 'SACH10';
export const ACTIVE_COUPON_DISCOUNT_RATE = 0.1;

export interface CartMutationResult {
  cart: CartItem[];
  capped: boolean;
  outOfStock: boolean;
  appliedQuantity: number;
}

export function addItemToCart(
  cart: CartItem[],
  bookId: string,
  quantity: number,
  availableStock: number
): CartMutationResult {
  const maxStock = Math.max(0, Math.floor(availableStock));
  if (maxStock <= 0) {
    return { cart, capped: false, outOfStock: true, appliedQuantity: 0 };
  }

  const safeQty = Math.max(1, Math.floor(quantity));
  const existing = cart.find((item) => item.bookId === bookId);
  const currentQty = existing ? existing.quantity : 0;

  if (currentQty >= maxStock) {
    return { cart, capped: true, outOfStock: false, appliedQuantity: maxStock };
  }

  const targetQty = Math.min(maxStock, currentQty + safeQty);
  const capped = currentQty + safeQty > maxStock;

  const nextCart = existing
    ? cart.map((item) => (item.bookId === bookId ? { ...item, quantity: targetQty } : item))
    : [...cart, { bookId, quantity: targetQty }];

  return { cart: nextCart, capped, outOfStock: false, appliedQuantity: targetQty };
}

export function updateCartItemQuantity(
  cart: CartItem[],
  bookId: string,
  nextQuantity: number,
  availableStock: number
): CartMutationResult {
  const maxStock = Math.max(0, Math.floor(availableStock));
  if (nextQuantity <= 0 || maxStock <= 0) {
    return {
      cart: cart.filter((item) => item.bookId !== bookId),
      capped: false,
      outOfStock: maxStock <= 0,
      appliedQuantity: 0,
    };
  }

  const requested = Math.floor(nextQuantity);
  const clamped = Math.min(maxStock, requested);
  const capped = requested > maxStock;

  return {
    cart: cart.map((item) =>
      item.bookId === bookId ? { ...item, quantity: clamped } : item
    ),
    capped,
    outOfStock: false,
    appliedQuantity: clamped,
  };
}

export function syncCartWithBookStock(cart: CartItem[], bookId: string, stock: number): CartItem[] {
  const maxStock = Math.max(0, Math.floor(stock));
  if (maxStock <= 0) {
    return cart.filter((item) => item.bookId !== bookId);
  }
  return cart.map((item) =>
    item.bookId === bookId ? { ...item, quantity: Math.min(item.quantity, maxStock) } : item
  );
}

export function removeCartItem(cart: CartItem[], bookId: string): CartItem[] {
  return cart.filter((item) => item.bookId !== bookId);
}

export function removeDeletedBookFromCart(cart: CartItem[], deletedBookId: string): CartItem[] {
  return cart.filter((item) => item.bookId !== deletedBookId);
}

export function evaluateCouponCode(rawCode: string): CouponEvaluation {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return {
      code: '',
      isValid: false,
      discountRate: 0,
      message: 'Vui lòng nhập mã giảm giá.',
    };
  }
  if (normalized === ACTIVE_COUPON_CODE) {
    return {
      code: ACTIVE_COUPON_CODE,
      isValid: true,
      discountRate: ACTIVE_COUPON_DISCOUNT_RATE,
      message: 'Đã áp dụng mã SACH10 — Giảm 10% giá trị đơn sách.',
    };
  }
  return {
    code: normalized,
    isValid: false,
    discountRate: 0,
    message: 'Mã giảm giá không hợp lệ. Thử mã SACH10 để được giảm 10%.',
  };
}

export function resolveCartLineItems(cart: CartItem[], books: Book[]): CartLineItem[] {
  const bookMap = new Map(books.map((book) => [book.id, book]));
  const lines: CartLineItem[] = [];

  for (const item of cart) {
    const book = bookMap.get(item.bookId);
    if (book && book.stock > 0 && item.quantity > 0) {
      const clampedQty = Math.min(item.quantity, book.stock);
      lines.push({
        book,
        quantity: clampedQty,
        lineTotal: book.price * clampedQty,
      });
    }
  }

  return lines;
}

export function calculateCartTotals(
  lineItems: CartLineItem[],
  appliedCoupon: CouponEvaluation | null
): CartTotals {
  const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const itemCount = lineItems.reduce((sum, item) => sum + item.quantity, 0);
  const discountRate = appliedCoupon?.isValid ? appliedCoupon.discountRate : 0;
  const discountAmount = Math.round(subtotal * discountRate);
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingFee =
    lineItems.length === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = afterDiscount + shippingFee;

  return {
    subtotal,
    discountRate,
    discountAmount,
    shippingFee,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    total,
    itemCount,
  };
}
