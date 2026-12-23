import { DEFAULT_BOOK_CATEGORIES, SEED_REVIEWS } from './seedBooks';
import { AuthSession, CartItem, Review } from './types';

// LocalStorage chỉ lưu giỏ hàng tạm, danh sách yêu thích, thể loại và đánh giá giao diện.
// Toàn bộ dữ liệu Sách (items), Tài khoản (users) và Đơn hàng (orders) được lưu trực tiếp trên Cloud Firestore.

const STORAGE_KEYS = {
  CATEGORIES: 'thuhien_categories_v1',
  CART_PREFIX: 'thuhien_cart_v2_',
  FAVORITES_PREFIX: 'thuhien_favorites_v2_',
  REVIEWS: 'thuhien_reviews_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors cleanly so UI stays responsive
  }
}

export function getUserScopeKey(session: AuthSession | null): string {
  if (!session?.email) return 'guest';
  return session.email.trim().toLowerCase();
}

export function loadCategories(): string[] {
  const existing = readStorage<string[] | null>(STORAGE_KEYS.CATEGORIES, null);
  if (existing && Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  writeStorage(STORAGE_KEYS.CATEGORIES, DEFAULT_BOOK_CATEGORIES);
  return DEFAULT_BOOK_CATEGORIES;
}

export function saveCategories(categories: string[]): void {
  writeStorage(STORAGE_KEYS.CATEGORIES, categories);
}

export function loadUserCart(scopeKey: string): CartItem[] {
  const items = readStorage<CartItem[]>(STORAGE_KEYS.CART_PREFIX + scopeKey, []);
  return Array.isArray(items) ? items : [];
}

export function saveUserCart(scopeKey: string, items: CartItem[]): void {
  writeStorage(STORAGE_KEYS.CART_PREFIX + scopeKey, items);
}

export function loadUserFavorites(scopeKey: string): string[] {
  if (scopeKey === 'guest') return [];
  const favs = readStorage<string[]>(STORAGE_KEYS.FAVORITES_PREFIX + scopeKey, []);
  return Array.isArray(favs) ? favs : [];
}

export function saveUserFavorites(scopeKey: string, favoriteIds: string[]): void {
  if (scopeKey === 'guest') return;
  writeStorage(STORAGE_KEYS.FAVORITES_PREFIX + scopeKey, favoriteIds);
}

export function loadReviews(): Review[] {
  const existing = readStorage<Review[] | null>(STORAGE_KEYS.REVIEWS, null);
  if (existing && Array.isArray(existing)) {
    return existing;
  }
  writeStorage(STORAGE_KEYS.REVIEWS, SEED_REVIEWS);
  return SEED_REVIEWS;
}

export function saveReviews(reviews: Review[]): void {
  writeStorage(STORAGE_KEYS.REVIEWS, reviews);
}
