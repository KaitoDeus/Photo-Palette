import type {
  BranchTier,
  RoomConceptSummary,
  ServiceType,
  SpecialHours,
} from "../types/season2";

export interface Branch {
  id: number;
  name: string;
  area: string;
  city: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  tier?: BranchTier;
  serviceTypes?: ServiceType[];
  specialHours?: SpecialHours | null;
  concepts?: RoomConceptSummary[];
  isActive?: boolean;
}

const HOLIDAY_LATE_0200: SpecialHours = {
  label: "Mở cửa khuya đón Giáng Sinh",
  dateRange: "24/12 – 25/12",
  closeTime: "02:00 AM",
};

export const BRANCHES: Branch[] = [
  // --- HÀ NỘI ---
  { id: 1, name: "Photo Palette - Hoàn Kiếm", area: "Hoàn Kiếm", city: "Hà Nội", address: "8 P. Nhà Chung, Hàng Trống", lat: 21.0285228, lng: 105.8495635, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"], specialHours: HOLIDAY_LATE_0200 },
  { id: 2, name: "Photo Palette - Chợ Gạo", area: "Hoàn Kiếm", city: "Hà Nội", address: "4 P. Chợ Gạo, Hàng Buồm", lat: 21.036612, lng: 105.852215, tier: "PLUS", serviceTypes: ["PHOTOBOOTH"] },
  { id: 3, name: "Photo Palette - Tây Hồ", area: "Tây Hồ", city: "Hà Nội", address: "47 P. Nhật Chiêu, Nhật Tân", lat: 21.070452, lng: 105.813508, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 4, name: "Photo Palette - Lotte Mall Tây Hồ", area: "Tây Hồ", city: "Hà Nội", address: "TTTM Lotte Mall West Lake, 272 Võ Chí Công, Phú Thượng", lat: 21.074812, lng: 105.811543, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 5, name: "Photo Palette - Chùa Bộc", area: "Đống Đa", city: "Hà Nội", address: "27 P. Chùa Bộc, Trung Liệt", lat: 21.0066235, lng: 105.8300058, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 6, name: "Photo Palette - Láng Hạ", area: "Đống Đa", city: "Hà Nội", address: "93 Đ. Nguyễn Chí Thanh, Láng Hạ", lat: 21.019439, lng: 105.8083103, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 7, name: "Photo Palette - Chùa Láng", area: "Đống Đa", city: "Hà Nội", address: "82 P. Chùa Láng, Láng Thượng", lat: 21.023245, lng: 105.802812, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 8, name: "Photo Palette - Dương Khuê", area: "Cầu Giấy", city: "Hà Nội", address: "6 P. Dương Khuê, Mai Dịch", lat: 21.0359641, lng: 105.7730868, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 9, name: "Photo Palette - Phan Văn Trường", area: "Cầu Giấy", city: "Hà Nội", address: "131 P. Phan Văn Trường, Dịch Vọng Hậu", lat: 21.0411422, lng: 105.7861036, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH", "SELFBOOTH"] },
  { id: 10, name: "Photo Palette - The Loop Cầu Giấy", area: "Cầu Giấy", city: "Hà Nội", address: "TTTM The Loop (IPH), 241 Xuân Thủy, Dịch Vọng Hậu", lat: 21.036821, lng: 105.783612, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 11, name: "Photo Palette - Vũ Trọng Phụng", area: "Thanh Xuân", city: "Hà Nội", address: "27 Đ. Vũ Trọng Phụng, Thanh Xuân Trung", lat: 20.9971797, lng: 105.8098542, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 12, name: "Photo Palette - Royal City", area: "Thanh Xuân", city: "Hà Nội", address: "TTTM Vincom Mega Mall Royal City, 72A Nguyễn Trãi, Thượng Đình", lat: 21.002845, lng: 105.816612, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 13, name: "Photo Palette - Văn Quán", area: "Hà Đông", city: "Hà Nội", address: "106 Nguyễn Khuyến, KĐT Văn Quán", lat: 20.9758777, lng: 105.7888554, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"], specialHours: HOLIDAY_LATE_0200 },
  { id: 14, name: "Photo Palette - Long Biên", area: "Long Biên", city: "Hà Nội", address: "388 Đ. Nguyễn Văn Cừ, Bồ Đề", lat: 21.0458284, lng: 105.8765967, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 15, name: "Photo Palette - Linh Đàm", area: "Hoàng Mai", city: "Hà Nội", address: "KĐT Tây Nam Linh Đàm, Hoàng Liệt", lat: 20.965214, lng: 105.823541, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 16, name: "Photo Palette - Vincom Metropolis", area: "Ba Đình", city: "Hà Nội", address: "TTTM Vincom Center Metropolis, 29 Liễu Giai, Ngọc Khánh", lat: 21.032215, lng: 105.814523, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },

  // --- TP. HỒ CHÍ MINH ---
  { id: 17, name: "Photo Palette - Quận 1", area: "Quận 1", city: "TP. Hồ Chí Minh", address: "10 Huỳnh Thúc Kháng, Bến Nghé", lat: 10.7732838, lng: 106.7028019, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH", "SELFBOOTH"], specialHours: HOLIDAY_LATE_0200 },
  { id: 18, name: "Photo Palette - Bình Thạnh", area: "Bình Thạnh", city: "TP. Hồ Chí Minh", address: "16-18 Nguyễn Gia Trí, Phường 25", lat: 10.801863, lng: 106.7156007, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 19, name: "Photo Palette - Quận 10", area: "Quận 10", city: "TP. Hồ Chí Minh", address: "501 Sư Vạn Hạnh, Phường 12", lat: 10.7740353, lng: 106.6681862, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH", "SELFBOOTH"] },
  { id: 20, name: "Photo Palette - Thủ Đức", area: "TP. Thủ Đức", city: "TP. Hồ Chí Minh", address: "73A Hoàng Diệu 2, Phường Linh Trung", lat: 10.857059, lng: 106.7645328, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 21, name: "Photo Palette - Gigamall Thủ Đức", area: "TP. Thủ Đức", city: "TP. Hồ Chí Minh", address: "Tầng 4 TTTM Gigamall, 240-242 Phạm Văn Đồng, Hiệp Bình Chánh", lat: 10.828145, lng: 106.722214, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 22, name: "Photo Palette - Thiso Mall Sala", area: "TP. Thủ Đức", city: "TP. Hồ Chí Minh", address: "Tầng 3 Thiso Mall Sala, 10 Mai Chí Thọ, Thủ Thiêm", lat: 10.770921, lng: 106.721415, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 23, name: "Photo Palette - Gò Vấp", area: "Gò Vấp", city: "TP. Hồ Chí Minh", address: "513 Đ. Phan Văn Trị, Phường 5", lat: 10.824274, lng: 106.6912639, tier: "PLUS", serviceTypes: ["PHOTOBOOTH"] },
  { id: 24, name: "Photo Palette - Tân Phú", area: "Tân Phú", city: "TP. Hồ Chí Minh", address: "155 Lê Trọng Tấn, Tây Thạnh", lat: 10.8063162, lng: 106.6278659, tier: "PLUS", serviceTypes: ["PHOTOBOOTH"] },
  { id: 25, name: "Photo Palette - Quận 7", area: "Quận 7", city: "TP. Hồ Chí Minh", address: "547 Đ. Nguyễn Thị Thập, Tân Phong", lat: 10.739411, lng: 106.7058806, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH", "SELFBOOTH"] },
  { id: 26, name: "Photo Palette - SC VivoCity", area: "Quận 7", city: "TP. Hồ Chí Minh", address: "Tầng 3 SC VivoCity, 1058 Nguyễn Văn Linh, Tân Phong", lat: 10.730312, lng: 106.702715, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 27, name: "Photo Palette - Nowzone", area: "Quận 5", city: "TP. Hồ Chí Minh", address: "Tầng 4 TTTM Nowzone, 235 Nguyễn Văn Cừ, Phường 4", lat: 10.763421, lng: 106.682614, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 28, name: "Photo Palette - AEON Mall Bình Tân", area: "Bình Tân", city: "TP. Hồ Chí Minh", address: "Tầng 1 AEON Mall Bình Tân, 1 Đường số 17A, Bình Trị Đông B", lat: 10.742814, lng: 106.609412, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 29, name: "Photo Palette - Quận 12", area: "Quận 12", city: "TP. Hồ Chí Minh", address: "2C/A Nguyễn Ảnh Thủ, Phường Hiệp Thành", lat: 10.865912, lng: 106.634125, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },

  // --- CÁC TỈNH THÀNH KHÁC ---
  { id: 30, name: "Photo Palette - K-Town", area: "Văn Giang", city: "Hưng Yên", address: "Ocean Park 2, P2.3.KT27, Phố Đông 3, K-Town", lat: 20.9521112, lng: 105.9771198, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 31, name: "Photo Palette - Vinh", area: "TP. Vinh", city: "Nghệ An", address: "27 Nguyễn Văn Cừ, Hưng Bình", lat: 18.6732624, lng: 105.6884462, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 32, name: "Photo Palette - Thủ Dầu Một", area: "TP. Thủ Dầu Một", city: "Bình Dương", address: "267 Đ. Phú Lợi, Phường Phú Lợi", lat: 10.9828093, lng: 106.6753625, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 33, name: "Photo Palette - Làng Đại Học", area: "TP. Dĩ An", city: "Bình Dương", address: "189 Đ. Lương Định Của, Đông Hòa", lat: 10.875312, lng: 106.797214, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 34, name: "Photo Palette - Hải Phòng", area: "Lê Chân", city: "Hải Phòng", address: "8 P. Cầu Đất, Cầu Đất", lat: 20.854912, lng: 106.683614, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"], specialHours: HOLIDAY_LATE_0200 },
  { id: 35, name: "Photo Palette - Biên Hòa", area: "TP. Biên Hòa", city: "Đồng Nai", address: "208 Đ. Phan Trung, KP2, Tân Mai", lat: 10.957214, lng: 106.843612, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },

  // --- SEASON 2 EXPANSION ---
  { id: 36, name: "Photo Palette - Quận 6", area: "Quận 6", city: "TP. Hồ Chí Minh", address: "Đang cập nhật địa chỉ", lat: 10.7478, lng: 106.6352, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
  { id: 37, name: "Photo Palette - Cần Thơ", area: "Ninh Kiều", city: "Cần Thơ", address: "Đang cập nhật địa chỉ", lat: 10.0452, lng: 105.7469, tier: "STANDARD", serviceTypes: ["PHOTOBOOTH"] },
];
