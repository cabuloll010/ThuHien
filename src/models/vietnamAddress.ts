export interface WardOption {
  code: number;
  name: string;
}

export interface DistrictOption {
  code: number;
  name: string;
  wards: WardOption[];
}

export interface ProvinceOption {
  code: number;
  name: string;
  districts: DistrictOption[];
}

export interface StructuredAddressSelection {
  provinceCode: string;
  districtCode: string;
  wardCode: string;
  streetAddress: string;
}

/**
 * Dữ liệu hành chính dự phòng cho các tỉnh/thành phố lớn tại Việt Nam
 * khi kết nối API bên ngoài bị gián đoạn hoặc bị chặn mạng.
 */
export const FALLBACK_VIETNAM_PROVINCES: ProvinceOption[] = [
  {
    code: 1,
    name: 'Thành phố Hà Nội',
    districts: [
      {
        code: 1,
        name: 'Quận Ba Đình',
        wards: [
          { code: 1, name: 'Phường Phúc Xá' },
          { code: 4, name: 'Phường Trúc Bạch' },
          { code: 6, name: 'Phường Vĩnh Phúc' },
          { code: 19, name: 'Phường Điện Biên' },
          { code: 22, name: 'Phường Đội Cấn' },
          { code: 25, name: 'Phường Ngọc Khánh' },
          { code: 28, name: 'Phường Kim Mã' },
          { code: 31, name: 'Phường Giảng Võ' },
        ],
      },
      {
        code: 2,
        name: 'Quận Hoàn Kiếm',
        wards: [
          { code: 37, name: 'Phường Phúc Tân' },
          { code: 40, name: 'Phường Đồng Xuân' },
          { code: 43, name: 'Phường Hàng Mã' },
          { code: 52, name: 'Phường Hàng Gai' },
          { code: 64, name: 'Phường Lý Thái Tổ' },
          { code: 70, name: 'Phường Phan Chu Trinh' },
          { code: 73, name: 'Phường Hàng Bài' },
          { code: 82, name: 'Phường Tràng Tiền' },
        ],
      },
      {
        code: 5,
        name: 'Quận Cầu Giấy',
        wards: [
          { code: 157, name: 'Phường Nghĩa Đô' },
          { code: 160, name: 'Phường Nghĩa Tân' },
          { code: 163, name: 'Phường Mai Dịch' },
          { code: 166, name: 'Phường Dịch Vọng' },
          { code: 167, name: 'Phường Dịch Vọng Hậu' },
          { code: 169, name: 'Phường Quan Hoa' },
          { code: 172, name: 'Phường Yên Hòa' },
          { code: 175, name: 'Phường Trung Hòa' },
        ],
      },
      {
        code: 6,
        name: 'Quận Đống Đa',
        wards: [
          { code: 178, name: 'Phường Cát Linh' },
          { code: 181, name: 'Phường Văn Miếu' },
          { code: 184, name: 'Phường Quốc Tử Giám' },
          { code: 187, name: 'Phường Láng Thượng' },
          { code: 190, name: 'Phường Ô Chợ Dừa' },
          { code: 205, name: 'Phường Láng Hạ' },
          { code: 223, name: 'Phường Trung Liệt' },
        ],
      },
      {
        code: 7,
        name: 'Quận Hai Bà Trưng',
        wards: [
          { code: 241, name: 'Phường Nguyễn Du' },
          { code: 244, name: 'Phường Bạch Đằng' },
          { code: 256, name: 'Phường Lê Đại Hành' },
          { code: 268, name: 'Phường Bách Khoa' },
          { code: 280, name: 'Phường Vĩnh Tuy' },
        ],
      },
      {
        code: 9,
        name: 'Quận Thanh Xuân',
        wards: [
          { code: 343, name: 'Phường Nhân Chính' },
          { code: 346, name: 'Phường Thượng Đình' },
          { code: 349, name: 'Phường Khương Trung' },
          { code: 355, name: 'Phường Thanh Xuân Trung' },
        ],
      },
    ],
  },
  {
    code: 79,
    name: 'Thành phố Hồ Chí Minh',
    districts: [
      {
        code: 760,
        name: 'Quận 1',
        wards: [
          { code: 26734, name: 'Phường Tân Định' },
          { code: 26737, name: 'Phường Đa Kao' },
          { code: 26740, name: 'Phường Bến Nghé' },
          { code: 26743, name: 'Phường Bến Thành' },
          { code: 26746, name: 'Phường Nguyễn Thái Bình' },
          { code: 26752, name: 'Phường Cầu Ông Lãnh' },
        ],
      },
      {
        code: 770,
        name: 'Quận 3',
        wards: [
          { code: 27127, name: 'Phường Võ Thị Sáu' },
          { code: 27130, name: 'Phường 04' },
          { code: 27133, name: 'Phường 05' },
          { code: 27139, name: 'Phường 09' },
          { code: 27145, name: 'Phường 11' },
        ],
      },
      {
        code: 774,
        name: 'Quận 5',
        wards: [
          { code: 27259, name: 'Phường 01' },
          { code: 27265, name: 'Phường 04' },
          { code: 27271, name: 'Phường 07' },
          { code: 27280, name: 'Phường 11' },
        ],
      },
      {
        code: 765,
        name: 'Quận Bình Thạnh',
        wards: [
          { code: 26911, name: 'Phường 01' },
          { code: 26917, name: 'Phường 05' },
          { code: 26935, name: 'Phường 19' },
          { code: 26941, name: 'Phường 22' },
          { code: 26944, name: 'Phường 25' },
        ],
      },
      {
        code: 769,
        name: 'Thành phố Thủ Đức',
        wards: [
          { code: 27088, name: 'Phường Thảo Điền' },
          { code: 27091, name: 'Phường An Phú' },
          { code: 27106, name: 'Phường An Khánh' },
          { code: 27049, name: 'Phường Linh Trung' },
          { code: 27058, name: 'Phường Hiệp Bình Chánh' },
        ],
      },
    ],
  },
  {
    code: 48,
    name: 'Thành phố Đà Nẵng',
    districts: [
      {
        code: 492,
        name: 'Quận Hải Châu',
        wards: [
          { code: 20230, name: 'Phường Thạch Thang' },
          { code: 20233, name: 'Phường Hải Châu I' },
          { code: 20239, name: 'Phường Phước Ninh' },
          { code: 20245, name: 'Phường Nam Dương' },
          { code: 20251, name: 'Phường Hòa Thuận Đông' },
        ],
      },
      {
        code: 493,
        name: 'Quận Sơn Trà',
        wards: [
          { code: 20263, name: 'Phường Thọ Quang' },
          { code: 20269, name: 'Phường Mân Thái' },
          { code: 20272, name: 'Phường An Hải Bắc' },
          { code: 20275, name: 'Phường Phước Mỹ' },
        ],
      },
      {
        code: 491,
        name: 'Quận Thanh Khê',
        wards: [
          { code: 20197, name: 'Phường Tam Thuận' },
          { code: 20200, name: 'Phường Thanh Khê Tây' },
          { code: 20206, name: 'Phường Xuân Hà' },
          { code: 20215, name: 'Phường Vĩnh Trung' },
        ],
      },
    ],
  },
  {
    code: 31,
    name: 'Thành phố Hải Phòng',
    districts: [
      {
        code: 303,
        name: 'Quận Hồng Bàng',
        wards: [
          { code: 11296, name: 'Phường Quán Toan' },
          { code: 11305, name: 'Phường Hoàng Văn Thụ' },
          { code: 11314, name: 'Phường Minh Khai' },
        ],
      },
      {
        code: 304,
        name: 'Quận Ngô Quyền',
        wards: [
          { code: 11329, name: 'Phường Máy Chai' },
          { code: 11335, name: 'Phường Lạc Viên' },
          { code: 11347, name: 'Phường Gia Viên' },
        ],
      },
    ],
  },
  {
    code: 92,
    name: 'Thành phố Cần Thơ',
    districts: [
      {
        code: 916,
        name: 'Quận Ninh Kiều',
        wards: [
          { code: 31117, name: 'Phường Cái Khế' },
          { code: 31120, name: 'Phường An Hòa' },
          { code: 31135, name: 'Phường Tân An' },
          { code: 31144, name: 'Phường Xuân Khánh' },
        ],
      },
    ],
  },
  {
    code: 46,
    name: 'Tỉnh Thừa Thiên Huế',
    districts: [
      {
        code: 474,
        name: 'Thành phố Huế',
        wards: [
          { code: 19753, name: 'Phường Phú Hội' },
          { code: 19756, name: 'Phường Phú Nhuận' },
          { code: 19759, name: 'Phường Vĩnh Ninh' },
          { code: 19765, name: 'Phường Trường An' },
        ],
      },
    ],
  },
];
