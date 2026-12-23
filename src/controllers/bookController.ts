import {
  Book,
  BookFormData,
  CartLineItem,
  CategoryFilter,
  OrderItem,
  Review,
  SortOption,
} from '../models/types';
import { normalizeVietnameseText } from './formatters';

export interface BookFilterParams {
  query: string;
  category: CategoryFilter;
  sort: SortOption;
}

export function filterAndSortBooks(books: Book[], params: BookFilterParams): Book[] {
  const normalizedQuery = normalizeVietnameseText(params.query);

  const filtered = books.filter((book) => {
    const matchesCategory = params.category === 'Tất cả' || book.category === params.category;
    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const titleMatch = normalizeVietnameseText(book.title).includes(normalizedQuery);
    const authorMatch = normalizeVietnameseText(book.author).includes(normalizedQuery);
    return titleMatch || authorMatch;
  });

  if (params.sort === 'price-asc') {
    return [...filtered].sort((a, b) => a.price - b.price);
  }
  if (params.sort === 'price-desc') {
    return [...filtered].sort((a, b) => b.price - a.price);
  }
  return filtered;
}

export function getFavoriteBooks(books: Book[], favoriteIds: string[]): Book[] {
  const favSet = new Set(favoriteIds);
  return books.filter((book) => favSet.has(book.id));
}

export function toggleFavoriteId(favoriteIds: string[], bookId: string): string[] {
  if (favoriteIds.includes(bookId)) {
    return favoriteIds.filter((id) => id !== bookId);
  }
  return [...favoriteIds, bookId];
}

export function createBookRecord(books: Book[], form: BookFormData): Book[] {
  const newBook: Book = {
    id: `book-${Date.now()}`,
    title: form.title.trim(),
    author: form.author.trim(),
    category: form.category,
    price: Math.max(1000, Number(form.price) || 0),
    rating: Math.min(5, Math.max(1, Number(form.rating) || 4.8)),
    reviewCount: 0,
    publisher: form.publisher.trim() || 'NXB Tổng Hợp',
    publishYear: Number(form.publishYear) || new Date().getFullYear(),
    pages: Math.max(16, Number(form.pages) || 240),
    coverImage: form.coverImage.trim() || 'editorial:forest-brass',
    description: form.description.trim(),
    stock: Math.max(0, Math.floor(Number(form.stock) || 0)),
    featured: false,
    isPublished: form.isPublished ?? true,
  };
  return [newBook, ...books];
}

export function updateBookRecord(books: Book[], bookId: string, form: BookFormData): Book[] {
  return books.map((book) => {
    if (book.id !== bookId) {
      return book;
    }
    return {
      ...book,
      title: form.title.trim(),
      author: form.author.trim(),
      category: form.category,
      price: Math.max(1000, Number(form.price) || book.price),
      rating: Math.min(5, Math.max(1, Number(form.rating) || book.rating)),
      publisher: form.publisher.trim() || book.publisher,
      publishYear: Number(form.publishYear) || book.publishYear,
      pages: Math.max(16, Number(form.pages) || book.pages),
      coverImage: form.coverImage.trim() || book.coverImage,
      description: form.description.trim(),
      stock: Math.max(0, Math.floor(Number(form.stock) ?? book.stock)),
      isPublished: form.isPublished ?? book.isPublished ?? true,
    };
  });
}

export function toggleBookPublishedRecord(books: Book[], bookId: string): Book[] {
  return books.map((book) =>
    book.id === bookId
      ? { ...book, isPublished: !(book.isPublished ?? true) }
      : book
  );
}

export function deleteBookRecord(books: Book[], bookId: string): Book[] {
  return books.filter((book) => book.id !== bookId);
}

export function deductStockAfterOrder(books: Book[], purchasedItems: CartLineItem[]): Book[] {
  const purchasedQtyByBookId = new Map(
    purchasedItems.map((item) => [item.book.id, item.quantity])
  );

  return books.map((book) => {
    const qty = purchasedQtyByBookId.get(book.id);
    if (!qty) {
      return book;
    }
    return {
      ...book,
      stock: Math.max(0, book.stock - qty),
    };
  });
}

export function restoreStockFromOrderItems(books: Book[], orderItems: OrderItem[]): Book[] {
  const restoreQtyByBookId = new Map<string, number>();
  for (const item of orderItems) {
    restoreQtyByBookId.set(
      item.bookId,
      (restoreQtyByBookId.get(item.bookId) ?? 0) + item.quantity
    );
  }

  return books.map((book) => {
    const qty = restoreQtyByBookId.get(book.id);
    if (!qty) {
      return book;
    }
    return {
      ...book,
      stock: book.stock + qty,
    };
  });
}

export function deductStockFromOrderItems(books: Book[], orderItems: OrderItem[]): Book[] {
  const deductQtyByBookId = new Map<string, number>();
  for (const item of orderItems) {
    deductQtyByBookId.set(
      item.bookId,
      (deductQtyByBookId.get(item.bookId) ?? 0) + item.quantity
    );
  }

  return books.map((book) => {
    const qty = deductQtyByBookId.get(book.id);
    if (!qty) {
      return book;
    }
    return {
      ...book,
      stock: Math.max(0, book.stock - qty),
    };
  });
}

export function addReviewAndRecalculateBook(
  reviews: Review[],
  books: Book[],
  input: {
    bookId: string;
    authorName: string;
    rating: number;
    comment: string;
  }
): { reviews: Review[]; books: Book[] } {
  const newReview: Review = {
    id: `rev-${Date.now()}`,
    bookId: input.bookId,
    authorName: input.authorName.trim(),
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    comment: input.comment.trim(),
    createdAt: new Date().toISOString(),
  };

  const nextReviews = [newReview, ...reviews];
  const bookReviews = nextReviews.filter((r) => r.bookId === input.bookId);
  const averageRating =
    bookReviews.length > 0
      ? Math.round(
          (bookReviews.reduce((sum, r) => sum + r.rating, 0) / bookReviews.length) * 10
        ) / 10
      : 5;

  const nextBooks = books.map((book) =>
    book.id === input.bookId
      ? {
          ...book,
          rating: averageRating,
          reviewCount: bookReviews.length,
        }
      : book
  );

  return { reviews: nextReviews, books: nextBooks };
}

export function addCategoryName(
  categories: string[],
  rawName: string
): { ok: true; categories: string[]; added: string } | { ok: false; error: string } {
  const trimmed = rawName.trim();
  if (trimmed.length < 2) {
    return { ok: false, error: 'Tên thể loại cần có ít nhất 2 ký tự.' };
  }
  const normalized = normalizeVietnameseText(trimmed);
  if (normalized === 'tat ca') {
    return { ok: false, error: 'Không thể tạo thể loại trùng với "Tất cả".' };
  }
  const duplicate = categories.some((cat) => normalizeVietnameseText(cat) === normalized);
  if (duplicate) {
    return { ok: false, error: `Thể loại "${trimmed}" đã tồn tại.` };
  }
  return { ok: true, categories: [...categories, trimmed], added: trimmed };
}

export function deleteCategoryName(
  categories: string[],
  categoryName: string
): { ok: true; categories: string[] } | { ok: false; error: string } {
  if (categories.length <= 1) {
    return { ok: false, error: 'Cần giữ lại ít nhất một thể loại sách.' };
  }
  return {
    ok: true,
    categories: categories.filter((cat) => cat !== categoryName),
  };
}

export function getBookSamplePages(book: Book): string[] {
  if (book.samplePages && book.samplePages.length > 0) {
    return book.samplePages;
  }

  return [
    `Chương 1 — Khởi đầu của "${book.title}"\n\n${book.description}\n\nNgay từ những trang mở đầu, ${book.author} dẫn dắt người đọc bước vào không gian riêng của tác phẩm bằng nhịp điệu điềm tĩnh và có chủ đích. Mỗi chi tiết đều được sắp đặt cẩn trọng để đặt nền cho câu hỏi trung tâm xuyên suốt ${book.pages} trang sách.`,
    `Trong ấn bản phát hành bởi ${book.publisher}, phần mở đầu không vội vàng đưa ra kết luận. Thay vào đó, tác giả gợi mở từng lớp bối cảnh để bạn đọc tự quan sát, đối chiếu với trải nghiệm của chính mình và nhận ra những chuyển biến tinh tế ẩn sau bề mặt sự việc.\n\n“Điều quan trọng nhất của một cuốn sách hay không nằm ở việc trả lời thay bạn, mà ở cách nó khiến bạn dừng lại một nhịp để suy ngẫm sâu hơn.”`,
    `Khép lại trích đoạn Chương 1, mạch nội dung của "${book.title}" mở ra những chương tiếp theo với chiều sâu thực tiễn và cảm xúc rõ nét hơn. Bạn có thể đặt mua bản in đầy đủ từ tủ sách Thư Hiên để tiếp tục hành trình khám phá trọn vẹn tác phẩm này.`,
  ];
}

