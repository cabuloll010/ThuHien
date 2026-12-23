import { Book, Category, Order, Review, UserAccount } from './types';

export const DEFAULT_BOOK_CATEGORIES: string[] = [
  'Văn học',
  'Kinh tế',
  'Lập trình',
  'Kỹ năng sống',
];

export const CATEGORIES: Category[] = [
  { id: 'Tất cả', label: 'Tất cả' },
  ...DEFAULT_BOOK_CATEGORIES.map((name) => ({ id: name, label: name })),
];

// SHA-256 hex digest của mật khẩu Admin mặc định mới ("Admin@2026")
export const ADMIN_DEFAULT_PASSWORD_SHA256 =
  'a36aef5a11c4073fbe60314fc9df530a9d5f986533594d1f5190742ff9e0e408';

// SHA-256 hex digest cũ dùng để nâng cấp tự động tài khoản admin nếu cache trình duyệt còn lưu bản cũ
export const LEGACY_DEMO_SHA256 =
  '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92';

export const SEED_USERS: UserAccount[] = [
  {
    id: 'user-admin-01',
    fullName: 'Quản trị viên Thư Hiên',
    email: 'admin@bookstore.vn',
    passwordHash: ADMIN_DEFAULT_PASSWORD_SHA256,
    role: 'admin',
    phone: '0901234567',
    provider: 'local',
  },
  {
    id: 'user-reader-01',
    fullName: 'Nguyễn Minh Anh',
    email: 'docgia@bookstore.vn',
    passwordHash: LEGACY_DEMO_SHA256,
    role: 'user',
    phone: '0912345678',
    provider: 'local',
  },
];

export const SEED_REVIEWS: Review[] = [
  {
    id: 'rev-01',
    bookId: 'book-01',
    authorName: 'Lê Thu Hà',
    rating: 5,
    comment: 'Giọng văn nhẹ nhàng, sâu lắng và rất giàu hình ảnh. Đọc một mạch hết trong cuối tuần.',
    createdAt: '2026-12-03T14:20:00.000Z',
  },
  {
    id: 'rev-02',
    bookId: 'book-01',
    authorName: 'Trần Quốc Bảo',
    rating: 5,
    comment: 'Giấy in mịn đẹp, bản dịch mượt mà giữ được trọn vẹn không khí trầm lắng của truyện.',
    createdAt: '2026-12-05T09:15:00.000Z',
  },
  {
    id: 'rev-03',
    bookId: 'book-02',
    authorName: 'Phạm Đức Mạnh',
    rating: 5,
    comment: 'Phân tích chu kỳ thị trường sắc bén, nhiều ví dụ thực tế dễ áp dụng vào chiến lược.',
    createdAt: '2026-12-04T16:40:00.000Z',
  },
  {
    id: 'rev-04',
    bookId: 'book-03',
    authorName: 'Vũ Hoàng Long',
    rating: 5,
    comment: 'Tài liệu tham khảo rất giá trị cho kiến trúc hệ thống và tách lớp mô-đun sạch sẽ.',
    createdAt: '2026-12-06T11:05:00.000Z',
  },
];

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_bookstore_reading_1796780041798.jpg';

export const SEED_BOOKS: Book[] = [
  {
    id: 'book-01',
    title: 'Sương Mù & Ký Ức',
    author: 'Elara Vance',
    category: 'Văn học',
    price: 168000,
    rating: 4.9,
    reviewCount: 214,
    publisher: 'NXB Văn Học',
    publishYear: 2025,
    pages: 312,
    coverImage: '/src/assets/images/cover_literature_autumn_1796780041345.jpg',
    description:
      'Một tiểu thuyết trữ tình theo chân người lái đò già trên dòng sông mùa thu phủ sương, nơi những bức thư thất lạc từ ba thập kỷ trước dần mở ra ký ức về một ngôi làng ven núi và tình người lặng lẽ vượt thời gian.',
    stock: 12,
    featured: true,
    samplePages: [
      'Buổi sáng hôm ấy, sương xuống dày đến mức bờ bên kia dòng Lam chỉ còn là một vệt mực loang nhạt sau rặng lau. Ông Tư đẩy nhẹ sào tre, chiếc thuyền gỗ khẽ rẽ mặt nước tĩnh như tờ giấy cũ chưa kịp ráo mực.\n\nTrong ngăn kéo nhỏ dưới khoang lái, một chiếc hộp thiếc hoen gỉ nằm im suốt gần ba mươi mùa nước nổi. Không ai trong bến đò biết bên trong là gì, kể cả những người khách quen vẫn sang sông mỗi phiên chợ sớm.',
      'Mãi đến chiều cuối thu, khi cô gái trẻ từ thành phố ghé lại tìm căn nhà ngói cũ bên triền đồi, ông Tư mới lấy chiếc hộp ấy ra. Nắp hộp bật mở với tiếng cọt kẹt khẽ như tiếng thở dài của thời gian.\n\nBên trong là xấp phong bì đã ố vàng màu nắng cũ, nét chữ nghiêng nghiêng viết bằng mực tím vẫn còn rõ từng dấu chấm phẩy, ghi lại địa chỉ một tiệm sách nhỏ từng sáng đèn bên bến nước.',
      '“Có những lời hẹn không cần phải nói thành tiếng, chỉ cần người giữ thư vẫn còn nhớ đường quay về.”\n\nCô gái đọc dòng chữ đầu tiên dưới ánh đèn dầu vàng ấm, ngoài hiên tiếng gió thu lùa qua mái lá nghe xào xạc như vừa lật thêm một trang ký ức bị lãng quên suốt nửa đời người.',
    ],
  },
  {
    id: 'book-02',
    title: 'Động Lực Thị Trường & Chiến Lược',
    author: 'Alexander Wright',
    category: 'Kinh tế',
    price: 295000,
    rating: 4.8,
    reviewCount: 162,
    publisher: 'NXB Kinh Tế Quốc Dân',
    publishYear: 2025,
    pages: 428,
    coverImage: '/src/assets/images/cover_economics_strategy_1796780041262.jpg',
    description:
      'Phân tích cấu trúc thị trường hiện đại dưới lăng kính kiến trúc hệ thống: vì sao các chu kỳ vốn hình thành, cách doanh nghiệp xây dựng lợi thế cạnh tranh bền vững và tư duy phân bổ nguồn lực trong bối cảnh biến động.',
    stock: 8,
    featured: true,
    samplePages: [
      'Phần lớn các quyết định chiến lược thất bại không phải vì thiếu dữ liệu, mà vì người ra quyết định đọc sai cấu trúc phản hồi của thị trường. Khi một ngành tăng trưởng nhanh, dòng vốn thường đổ vào theo quán tính trước khi giá trị thực kịp chứng minh.\n\nChương đầu tiên này đặt nền móng cho cách nhìn thị trường như một hệ thống động lực học gồm ba lớp: năng lực cốt lõi, cấu trúc chi phí chuyển đổi và chu kỳ niềm tin.',
      'Một doanh nghiệp có thể thắng trong ngắn hạn nhờ giảm giá hoặc đốt vốn tiếp thị, nhưng lợi thế bền vững chỉ xuất hiện khi mỗi đơn vị tăng trưởng tự động củng cố vị thế của đơn vị tiếp theo.\n\nHãy quan sát hai mô hình phân bổ vốn điển hình trong giai đoạn 2015–2025: một bên mở rộng dàn trải theo phong trào, bên còn lại kiên nhẫn đầu tư vào hạ tầng lõi và dịch vụ giữ chân khách hàng.',
      'Khi lãi suất đảo chiều, lớp sương mù thanh khoản tan đi, để lộ rõ doanh nghiệp nào thực sự tạo ra dòng tiền tự do. Độc giả sẽ đi qua bảng ma trận đánh giá sức khỏe chiến lược gồm 5 chỉ số thực chiến ở cuối chương này.',
    ],
  },
  {
    id: 'book-03',
    title: 'Kiến Trúc Hệ Thống Mô-Đun',
    author: 'Ellen Vance & Arthur Chen',
    category: 'Lập trình',
    price: 340000,
    rating: 4.9,
    reviewCount: 189,
    publisher: 'NXB Khoa Học & Kỹ Thuật',
    publishYear: 2026,
    pages: 496,
    coverImage: '/src/assets/images/cover_coding_architecture_1796780042236.jpg',
    description:
      'Cẩm nang thực hành dành cho kỹ sư phần mềm về thiết kế ranh giới mô-đun rõ ràng, tách biệt dữ liệu và nghiệp vụ, kiểm soát độ phức tạp khi mở rộng ứng dụng quy mô lớn và duy trì mã nguồn sạch qua nhiều năm.',
    stock: 15,
    featured: true,
    samplePages: [
      'Mọi hệ thống phần mềm phức tạp đều bắt đầu từ một dự án nhỏ gọn, dễ hiểu. Rắc rối chỉ thực sự xuất hiện vào tháng thứ sáu, khi một thay đổi nhỏ ở giao diện thanh toán vô tình làm hỏng luồng tính tồn kho.\n\nNguyên nhân gốc rễ hiếm khi nằm ở ngôn ngữ lập trình, mà nằm ở ranh giới mô-đun bị xóa nhòa ngay từ những quyết định vội vàng đầu tiên.',
      'Trong kiến trúc phân lớp rõ ràng (Model – Controller – View), mỗi tầng chỉ nên biết vừa đủ về hợp đồng dữ liệu mình cần. Lớp hiển thị không nên tự tính toán chiết khấu hay truy cập trực tiếp bộ nhớ lưu trữ; lớp nghiệp vụ cũng không nên bị buộc chặt vào chi tiết DOM.\n\nKhi ranh giới được giữ sạch, việc kiểm thử từng hàm thuần túy trở nên nhẹ nhàng chỉ trong vài mili-giây.',
      'Ở cuối Chương 1, chúng ta sẽ cùng tái cấu trúc một mô-đun giỏ hàng dài 600 dòng bị rối chéo thành ba lớp tách biệt hoàn toàn, giúp giảm 70% lỗi hồi quy khi bổ sung tính năng mới.',
    ],
  },
  {
    id: 'book-04',
    title: 'Con Đường Tĩnh Lặng',
    author: 'Amelie Moreau',
    category: 'Kỹ năng sống',
    price: 145000,
    rating: 4.7,
    reviewCount: 308,
    publisher: 'NXB Thế Giới',
    publishYear: 2025,
    pages: 224,
    coverImage: '/src/assets/images/cover_mindfulness_living_1796780042460.jpg',
    description:
      'Những trang viết nhẹ nhàng về nghệ thuật sống chậm, giữ tâm trí an nhiên giữa nhịp sống đô thị vội vã và tìm thấy vẻ đẹp tinh tế trong những điều giản dị, chưa hoàn hảo của mỗi buổi sớm mai.',
    stock: 20,
    featured: true,
  },
  {
    id: 'book-05',
    title: 'Tản Văn Về Thiên Nhiên & Suy Tư',
    author: 'Eliza Finch',
    category: 'Văn học',
    price: 185000,
    rating: 4.8,
    reviewCount: 97,
    publisher: 'NXB Hội Nhà Văn',
    publishYear: 2024,
    pages: 268,
    coverImage: '/src/assets/images/cover_classic_essays_1796780042214.jpg',
    description:
      'Tuyển tập 24 bài tiểu luận chọn lọc viết bên hiên nhà gỗ, ghi lại nhịp chuyển mình của bốn mùa, tiếng gió qua tán thông và những chiêm nghiệm sâu sắc về sự gắn kết giữa con người với tự nhiên.',
    stock: 6,
  },
  {
    id: 'book-06',
    title: 'Kinh Tế Học Hành Vi Trong Đời Thực',
    author: 'Nguyễn Minh Triết',
    category: 'Kinh tế',
    price: 215000,
    rating: 4.6,
    reviewCount: 143,
    publisher: 'NXB Trẻ',
    publishYear: 2025,
    pages: 336,
    coverImage: 'editorial:forest-brass',
    description:
      'Giải mã những thiên kiến nhận thức chi phối quyết định tài chính hằng ngày của người tiêu dùng và nhà đầu tư, kèm các nghiên cứu tình huống thực tế tại thị trường Việt Nam và châu Á.',
    stock: 14,
  },
  {
    id: 'book-07',
    title: 'TypeScript & Tư Duy Thiết Kế Ứng Dụng',
    author: 'Trần Quang Huy',
    category: 'Lập trình',
    price: 275000,
    rating: 4.9,
    reviewCount: 128,
    publisher: 'NXB Thông Tin & Truyền Thông',
    publishYear: 2026,
    pages: 384,
    coverImage: 'editorial:charcoal-ochre',
    description:
      'Từ hệ thống kiểu tĩnh nâng cao đến mô hình tách lớp MVC trong phát triển web hiện đại, cuốn sách giúp lập trình viên viết mã nguồn an toàn kiểu, dễ kiểm thử và giàu tính bảo trì.',
    stock: 9,
  },
  {
    id: 'book-08',
    title: 'Nghệ Thuật Tập Trung Sâu',
    author: 'Lê Thảo Nguyên',
    category: 'Kỹ năng sống',
    price: 132000,
    rating: 4.7,
    reviewCount: 256,
    publisher: 'NXB Tổng Hợp TP.HCM',
    publishYear: 2024,
    pages: 240,
    coverImage: 'editorial:linen-olive',
    description:
      'Phương pháp thiết lập không gian làm việc không xao nhãng, quản lý năng lượng tinh thần theo chu kỳ tự nhiên và rèn luyện khả năng tập trung bền bỉ cho công việc sáng tạo.',
    stock: 18,
  },
  {
    id: 'book-09',
    title: 'Mùa Hè Ở Cảng Cũ',
    author: 'Phạm Nhật An',
    category: 'Văn học',
    price: 152000,
    rating: 4.6,
    reviewCount: 84,
    publisher: 'NXB Kim Đồng',
    publishYear: 2025,
    pages: 290,
    coverImage: 'editorial:amber-clay',
    description:
      'Câu chuyện tuổi trưởng thành bên bến cảng miền Trung đầy nắng gió, nơi ba người bạn cũ hội ngộ để khôi phục hiệu sách ven biển của người thầy năm xưa.',
    stock: 5,
  },
  {
    id: 'book-10',
    title: 'Cấu Trúc Dữ Liệu & Giải Thuật Thực Chiến',
    author: 'Đặng Hoàng Nam',
    category: 'Lập trình',
    price: 310000,
    rating: 4.8,
    reviewCount: 175,
    publisher: 'NXB Bách Khoa Hà Nội',
    publishYear: 2025,
    pages: 452,
    coverImage: 'editorial:slate-gold',
    description:
      'Trình bày trực quan từ danh sách liên kết, cây cân bằng đến đồ thị và quy hoạch động, đi kèm phân tích độ phức tạp thời gian và bài tập tối ưu hóa sát thực tế phỏng vấn kỹ thuật.',
    stock: 11,
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: 'TH-261201',
    userId: 'user-reader-01',
    userEmail: 'docgia@bookstore.vn',
    createdAt: '2026-12-06T09:30:00.000Z',
    customer: {
      fullName: 'Nguyễn Minh Anh',
      phone: '0912345678',
      address: '42 Phan Chu Trinh, Phường Phan Chu Trinh, Quận Hoàn Kiếm, Thành phố Hà Nội',
      note: 'Giao giờ hành chính',
    },
    paymentMethod: 'COD',
    items: [
      {
        bookId: 'book-01',
        title: 'Sương Mù & Ký Ức',
        author: 'Elara Vance',
        coverImage: '/src/assets/images/cover_literature_autumn_1796780041345.jpg',
        unitPrice: 168000,
        quantity: 1,
      },
      {
        bookId: 'book-04',
        title: 'Con Đường Tĩnh Lặng',
        author: 'Amelie Moreau',
        coverImage: '/src/assets/images/cover_mindfulness_living_1796780042460.jpg',
        unitPrice: 145000,
        quantity: 1,
      },
    ],
    subtotal: 313000,
    couponCode: 'SACH10',
    discountAmount: 31300,
    shippingFee: 0,
    total: 281700,
    status: 'processing',
  },
];
