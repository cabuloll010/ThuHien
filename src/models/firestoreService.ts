import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from './firebase';
import { SEED_BOOKS } from './seedBooks';
import {
  Book,
  BookFormData,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  User,
  UserRole,
  UserStatus,
} from './types';

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    const secs = Number((val as { seconds: unknown }).seconds);
    if (Number.isFinite(secs)) {
      return new Date(secs * 1000).toISOString();
    }
  }
  if (typeof val === 'string' && val.trim()) {
    return val;
  }
  return new Date().toISOString();
}

function normalizeOrderStatus(raw: unknown): OrderStatus {
  if (raw === 'pending' || raw === 'processing' || raw === 'completed' || raw === 'cancelled') {
    return raw;
  }
  if (raw === 'Chờ xác nhận') return 'pending';
  if (raw === 'Đã xác nhận' || raw === 'Đang giao') return 'processing';
  if (raw === 'Đã giao' || raw === 'Hoàn thành') return 'completed';
  if (raw === 'Đã hủy') return 'cancelled';
  return 'pending';
}

function mapDocToBook(id: string, data: Record<string, unknown>): Book {
  const samplePages = Array.isArray(data.samplePages)
    ? data.samplePages.filter((p): p is string => typeof p === 'string').slice(0, 10)
    : undefined;

  return {
    id,
    title: typeof data.title === 'string' ? data.title : 'Không rõ tựa sách',
    author: typeof data.author === 'string' ? data.author : 'Không rõ tác giả',
    category: typeof data.category === 'string' ? data.category : 'Văn học',
    price: typeof data.price === 'number' && Number.isFinite(data.price) ? Math.max(0, data.price) : 0,
    rating:
      typeof data.rating === 'number' && Number.isFinite(data.rating)
        ? Math.min(5, Math.max(0, data.rating))
        : 4.8,
    reviewCount:
      typeof data.reviewCount === 'number' && Number.isFinite(data.reviewCount)
        ? Math.max(0, Math.floor(data.reviewCount))
        : 0,
    publisher: typeof data.publisher === 'string' ? data.publisher : '',
    publishYear:
      typeof data.publishYear === 'number' && Number.isFinite(data.publishYear)
        ? Math.floor(data.publishYear)
        : 2026,
    pages:
      typeof data.pages === 'number' && Number.isFinite(data.pages)
        ? Math.max(0, Math.floor(data.pages))
        : 0,
    coverImage:
      typeof data.coverImage === 'string' && data.coverImage
        ? data.coverImage
        : 'editorial:forest-brass',
    description: typeof data.description === 'string' ? data.description : '',
    stock:
      typeof data.stock === 'number' && Number.isFinite(data.stock)
        ? Math.max(0, Math.floor(data.stock))
        : 0,
    featured: Boolean(data.featured),
    isPublished: data.isPublished !== false,
    samplePages,
  };
}

function mapDocToOrder(id: string, data: Record<string, unknown>): Order {
  const rawItems = Array.isArray(data.items) ? data.items : [];
  const items: OrderItem[] = rawItems.map((entry) => {
    const obj = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
    const bookId =
      typeof obj.id === 'string'
        ? obj.id
        : typeof obj.bookId === 'string'
          ? obj.bookId
          : 'unknown';
    const unitPrice =
      typeof obj.price === 'number'
        ? obj.price
        : typeof obj.unitPrice === 'number'
          ? obj.unitPrice
          : 0;
    const quantity =
      typeof obj.quantity === 'number' && Number.isFinite(obj.quantity)
        ? Math.max(1, Math.floor(obj.quantity))
        : 1;
    return {
      bookId,
      title: typeof obj.title === 'string' ? obj.title : 'Sản phẩm sách',
      author: typeof obj.author === 'string' ? obj.author : '',
      coverImage:
        typeof obj.coverImage === 'string' && obj.coverImage
          ? obj.coverImage
          : 'editorial:forest-brass',
      unitPrice,
      quantity,
    };
  });

  const totalAmount =
    typeof data.totalAmount === 'number'
      ? data.totalAmount
      : typeof data.total === 'number'
        ? data.total
        : items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const subtotal =
    typeof data.subtotal === 'number'
      ? data.subtotal
      : items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const paymentMethod: PaymentMethod =
    data.paymentMethod === 'Chuyển khoản' ? 'Chuyển khoản' : 'COD';

  return {
    id,
    userId: typeof data.customerId === 'string' ? data.customerId : '',
    userEmail: typeof data.customerEmail === 'string' ? data.customerEmail : '',
    createdAt: toIsoString(data.createdAt),
    customer: {
      fullName: typeof data.customerName === 'string' ? data.customerName : 'Khách hàng',
      phone: typeof data.customerPhone === 'string' ? data.customerPhone : '',
      address: typeof data.customerAddress === 'string' ? data.customerAddress : '',
      note: typeof data.customerNote === 'string' ? data.customerNote : undefined,
    },
    paymentMethod,
    items,
    subtotal,
    couponCode: typeof data.couponCode === 'string' ? data.couponCode : null,
    discountAmount: typeof data.discountAmount === 'number' ? data.discountAmount : 0,
    shippingFee: typeof data.shippingFee === 'number' ? data.shippingFee : 0,
    total: totalAmount,
    status: normalizeOrderStatus(data.status),
  };
}

// ---------- ITEMS (Books) ----------

export async function fetchPublishedItems(): Promise<Book[]> {
  try {
    const q = query(collection(db, 'items'), where('isPublished', '==', true), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToBook(d.id, d.data() as Record<string, unknown>));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'items');
  }
}

export async function fetchAllItems(): Promise<Book[]> {
  try {
    const q = query(collection(db, 'items'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToBook(d.id, d.data() as Record<string, unknown>));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'items');
  }
}

export async function fetchItemById(itemId: string): Promise<Book | null> {
  if (!itemId || !/^[a-zA-Z0-9_-]+$/.test(itemId)) {
    return null;
  }
  const path = `items/${itemId}`;
  try {
    const snap = await getDoc(doc(db, 'items', itemId));
    if (!snap.exists()) return null;
    return mapDocToBook(snap.id, snap.data() as Record<string, unknown>);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

function buildItemPayload(form: BookFormData, uid: string, isCreate: boolean): Record<string, unknown> {
  const safeCover =
    form.coverImage && form.coverImage.length <= 2000
      ? form.coverImage
      : 'editorial:forest-brass';

  const payload: Record<string, unknown> = {
    title: form.title.trim().slice(0, 200),
    author: form.author.trim().slice(0, 150),
    category: form.category.trim().slice(0, 80) || 'Văn học',
    price: Math.max(0, Math.min(100000000, Math.round(Number(form.price) || 0))),
    rating: Math.min(5, Math.max(0, Number(form.rating) || 4.8)),
    publisher: (form.publisher || '').trim().slice(0, 150),
    publishYear: Math.min(2100, Math.max(1900, Math.floor(Number(form.publishYear) || 2026))),
    pages: Math.min(10000, Math.max(0, Math.floor(Number(form.pages) || 0))),
    coverImage: safeCover,
    description: (form.description || '').trim().slice(0, 4000),
    stock: Math.min(100000, Math.max(0, Math.floor(Number(form.stock) || 0))),
    isPublished: form.isPublished ?? true,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    payload.reviewCount = 0;
    payload.featured = false;
    payload.createdAt = serverTimestamp();
  }

  return payload;
}

export async function createItemInFirestore(form: BookFormData, uid: string): Promise<Book> {
  try {
    const payload = buildItemPayload(form, uid, true);
    const ref = await addDoc(collection(db, 'items'), payload);
    return mapDocToBook(ref.id, {
      ...payload,
      reviewCount: 0,
      featured: false,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'items');
  }
}

export async function updateItemInFirestore(
  itemId: string,
  form: BookFormData,
  uid: string,
  options?: { preserveIsPublished?: boolean; currentIsPublished?: boolean }
): Promise<void> {
  const path = `items/${itemId}`;
  try {
    const payload = buildItemPayload(form, uid, false);
    if (options?.preserveIsPublished) {
      delete payload.isPublished;
    }
    await updateDoc(doc(db, 'items', itemId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function toggleItemPublishedInFirestore(
  itemId: string,
  nextPublished: boolean,
  uid: string
): Promise<void> {
  const path = `items/${itemId}`;
  try {
    await updateDoc(doc(db, 'items', itemId), {
      isPublished: nextPublished,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteItemInFirestore(itemId: string): Promise<void> {
  const path = `items/${itemId}`;
  try {
    await deleteDoc(doc(db, 'items', itemId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function seedItemsToFirestore(uid: string): Promise<Book[]> {
  try {
    const created: Book[] = [];
    for (const book of SEED_BOOKS.slice(0, 10)) {
      const payload: Record<string, unknown> = {
        title: book.title.slice(0, 200),
        author: book.author.slice(0, 150),
        category: book.category.slice(0, 80),
        price: book.price,
        rating: book.rating,
        reviewCount: book.reviewCount,
        publisher: book.publisher.slice(0, 150),
        publishYear: book.publishYear,
        pages: book.pages,
        coverImage: book.coverImage.slice(0, 2000),
        description: book.description.slice(0, 4000),
        stock: book.stock,
        isPublished: true,
        featured: Boolean(book.featured),
        updatedBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (book.samplePages && book.samplePages.length > 0) {
        payload.samplePages = book.samplePages.slice(0, 10);
      }
      await setDoc(doc(db, 'items', book.id), payload);
      created.push({
        ...book,
        isPublished: true,
      });
    }
    return created;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'items');
  }
}

// ---------- ORDERS ----------

export interface CreateOrderInput {
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerNote?: string;
  paymentMethod: PaymentMethod;
  items: {
    id: string;
    title: string;
    quantity: number;
    price: number;
    author?: string;
    coverImage?: string;
  }[];
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  couponCode: string | null;
  totalAmount: number;
}

export async function createOrderInFirestore(input: CreateOrderInput): Promise<Order> {
  try {
    const cleanItems = input.items.slice(0, 50).map((it) => ({
      id: it.id,
      title: it.title.slice(0, 200),
      quantity: Math.max(1, Math.floor(it.quantity)),
      price: Math.max(0, Math.round(it.price)),
      author: (it.author ?? '').slice(0, 150),
      coverImage: (it.coverImage ?? 'editorial:forest-brass').slice(0, 2000),
    }));

    const payload: Record<string, unknown> = {
      customerId: input.customerId,
      customerName: input.customerName.trim().slice(0, 120),
      customerEmail: (input.customerEmail ?? '').trim().slice(0, 254),
      customerPhone: (input.customerPhone ?? '').trim().slice(0, 25),
      customerAddress: (input.customerAddress ?? '').trim().slice(0, 500),
      customerNote: (input.customerNote ?? '').trim().slice(0, 500),
      paymentMethod: input.paymentMethod,
      items: cleanItems,
      subtotal: Math.max(0, Math.round(input.subtotal)),
      discountAmount: Math.max(0, Math.round(input.discountAmount)),
      shippingFee: Math.max(0, Math.round(input.shippingFee)),
      couponCode: input.couponCode ? input.couponCode.slice(0, 40) : null,
      totalAmount: Math.max(0, Math.round(input.totalAmount)),
      status: 'pending' as OrderStatus,
      updatedBy: input.customerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const ref = await addDoc(collection(db, 'orders'), payload);
    return mapDocToOrder(ref.id, {
      ...payload,
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'orders');
  }
}

export async function fetchCustomerOrders(customerId: string): Promise<Order[]> {
  if (!customerId) return [];
  try {
    const q = query(collection(db, 'orders'), where('customerId', '==', customerId), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>));
    // Sort newest first client-side to avoid requiring a composite index
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'orders');
  }
}

export async function fetchAllOrders(): Promise<Order[]> {
  try {
    const q = query(collection(db, 'orders'), limit(200));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>));
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'orders');
  }
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  nextStatus: OrderStatus,
  updatedByUid: string
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: nextStatus,
      updatedBy: updatedByUid,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteOrderInFirestore(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- USERS ----------

export async function fetchAllUsers(): Promise<User[]> {
  try {
    const q = query(collection(db, 'users'), limit(200));
    const snap = await getDocs(q);
    const rows: User[] = [];
    snap.forEach((d) => {
      const data = d.data();
      const role: UserRole =
        data.role === 'admin' || data.role === 'user' || data.role === 'customer'
          ? data.role
          : 'customer';
      const status: UserStatus = data.status === 'locked' ? 'locked' : 'active';
      rows.push({
        uid: d.id,
        email: typeof data.email === 'string' ? data.email : '',
        fullName: typeof data.fullName === 'string' ? data.fullName : 'Chưa đặt tên',
        role,
        status,
        phone: typeof data.phone === 'string' ? data.phone : undefined,
        avatarUrl: typeof data.avatarUrl === 'string' ? data.avatarUrl : undefined,
        createdAt: data.createdAt,
      });
    });
    rows.sort((a, b) => a.email.localeCompare(b.email));
    return rows;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

export async function updateUserRoleInFirestore(uid: string, role: UserRole): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), { role });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateUserStatusInFirestore(uid: string, status: UserStatus): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
