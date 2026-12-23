# Thư Hiên — Nhà Sách Trực Tuyến

Ứng dụng web nhà sách trực tuyến xây dựng theo kiến trúc **MVC**, tích hợp **Firebase Authentication**, **Cloud Firestore** và phân quyền **RBAC** 3 vai trò (`admin`, `staff`, `customer`).

- **Live Demo:** https://thuviensach-omega.vercel.app
- **Repository:** https://github.com/cabuloll010/ThuHien

## Công nghệ sử dụng

- **Frontend:** React 19, TypeScript, Tailwind CSS, Vite
- **Backend / Database:** Firebase Authentication, Cloud Firestore
- **Email / OTP:** EmailJS
- **Triển khai:** GitHub CI/CD → Vercel

## Tài khoản Demo

| Vai trò | Email | Mật khẩu | Quyền hạn chính |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@demo.com` | `Admin@123456` | Toàn quyền quản trị hệ thống, người dùng, kho sách, đơn hàng |
| **Nhân viên (Staff)** | `staff@demo.com` | `Staff@123456` | Quản lý kho sách và xử lý đơn hàng |
| **Khách hàng (Customer)** | `customer@demo.com` | `Customer@123456` | Xem sách, yêu thích, giỏ hàng, đặt hàng và theo dõi đơn |

> Lưu ý: Nếu trình duyệt bật tiện ích chặn quảng cáo (AdBlock / uBlock Origin / Brave Shields) và gặp lỗi `ERR_BLOCKED_BY_CLIENT`, hãy tạm tắt cho tên miền `thuviensach-omega.vercel.app` để kết nối Firestore realtime hoạt động bình thường.

## Tính năng chính

- Xác thực người dùng với Firebase Auth (Đăng nhập, Đăng ký, Quên mật khẩu bằng mã OTP)
- Phân quyền truy cập theo vai trò (Protected Routes & Firestore Security Rules)
- Cửa hàng sách, tìm kiếm/lọc theo thể loại, đọc thử, yêu thích, giỏ hàng & thanh toán
- Trang quản trị tổng quan, quản lý người dùng, kho sách (có nút khởi tạo dữ liệu mẫu lên Firestore) và đơn hàng

## Chạy ở máy local

```bash
npm install
npm run dev
