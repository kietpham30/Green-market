export const ROLES = ["SUPPLIER", "BUYER", "BOTH", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const REGISTRABLE_ROLES = ["SUPPLIER", "BUYER", "BOTH"] as const;
export type RegistrableRole = (typeof REGISTRABLE_ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  SUPPLIER: "Nhà cung cấp",
  BUYER: "Người mua",
  BOTH: "Nhà cung cấp & Người mua",
  ADMIN: "Quản trị viên",
};

export const VERIFICATION_STATUSES = ["UNVERIFIED", "PENDING", "VERIFIED", "REJECTED"] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  UNVERIFIED: "Chưa xác minh",
  PENDING: "Đang chờ xác minh",
  VERIFIED: "Đã xác minh",
  REJECTED: "Xác minh bị từ chối",
};

export const UNITS = ["kg", "tấn", "m³", "bao"] as const;
export type Unit = (typeof UNITS)[number];

export const UNIT_LABELS: Record<Unit, string> = {
  kg: "kg",
  "tấn": "tấn",
  "m³": "m³",
  bao: "bao",
};

// Hệ số quy đổi ra kg. Đơn vị không quy đổi được (m³, bao) trả về null
// để các bộ lọc giá/số lượng không so sánh sai đơn vị.
export function kgFactor(unit: string): number | null {
  if (unit === "kg") return 1;
  if (unit === "tấn") return 1000;
  return null;
}

export const SUPPLY_FREQUENCIES = ["ONCE", "WEEKLY", "MONTHLY", "CONTINUOUS"] as const;
export type SupplyFrequency = (typeof SUPPLY_FREQUENCIES)[number];

export const SUPPLY_FREQUENCY_LABELS: Record<SupplyFrequency, string> = {
  ONCE: "Một lần",
  WEEKLY: "Giao hàng tuần",
  MONTHLY: "Giao hàng tháng",
  CONTINUOUS: "Nguồn cung liên tục",
};

export const AVAILABILITIES = ["AVAILABLE", "LIMITED", "OUT_OF_STOCK"] as const;
export type Availability = (typeof AVAILABILITIES)[number];

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  AVAILABLE: "Sẵn hàng",
  LIMITED: "Số lượng có hạn",
  OUT_OF_STOCK: "Tạm hết hàng",
};

export const LISTING_STATUSES = ["DRAFT", "ACTIVE", "ARCHIVED"] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  DRAFT: "Bản nháp",
  ACTIVE: "Đang hiển thị",
  ARCHIVED: "Đã lưu trữ",
};

export const MODERATION_STATUSES = ["VISIBLE", "HIDDEN"] as const;
export type ModerationStatus = (typeof MODERATION_STATUSES)[number];

export const QUOTE_STATUSES = ["PENDING", "RESPONDED", "ACCEPTED", "DECLINED", "CLOSED"] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  PENDING: "Chờ phản hồi",
  RESPONDED: "Đã phản hồi",
  ACCEPTED: "Đã chấp nhận",
  DECLINED: "Từ chối",
  CLOSED: "Đã đóng",
};

export const REPORT_STATUS_LABELS: Record<string, string> = {
  OPEN: "Đang mở",
  RESOLVED: "Đã xử lý",
  DISMISSED: "Đã bỏ qua",
};

export const REPORT_REASONS = [
  "Thông tin không chính xác",
  "Hình ảnh không đúng thực tế",
  "Nội dung không phù hợp",
  "Nghi ngờ mạo danh hoặc lừa đảo",
  "Khác",
] as const;

// 34 đơn vị hành chính cấp tỉnh sau sắp xếp năm 2025.
export const PROVINCES = [
  "Hà Nội",
  "Hải Phòng",
  "Huế",
  "Đà Nẵng",
  "TP. Hồ Chí Minh",
  "Cần Thơ",
  "An Giang",
  "Bắc Ninh",
  "Cà Mau",
  "Cao Bằng",
  "Đắk Lắk",
  "Điện Biên",
  "Đồng Nai",
  "Đồng Tháp",
  "Gia Lai",
  "Hà Tĩnh",
  "Hưng Yên",
  "Khánh Hòa",
  "Lai Châu",
  "Lâm Đồng",
  "Lạng Sơn",
  "Lào Cai",
  "Nghệ An",
  "Ninh Bình",
  "Phú Thọ",
  "Quảng Ngãi",
  "Quảng Ninh",
  "Quảng Trị",
  "Sơn La",
  "Tây Ninh",
  "Thái Nguyên",
  "Thanh Hóa",
  "Tuyên Quang",
  "Vĩnh Long",
] as const;

export const CATEGORY_IMAGES: Record<string, string> = {
  "lua-gao": "/images/materials/material-rice-husk.jpg",
  dua: "/images/materials/material-coconut-shell.jpg",
  ngo: "/images/materials/material-corn-cob.jpg",
  "muop-bau": "/images/materials/material-loofah.jpg",
  "ca-phe": "/images/materials/material-coffee-husk.jpg",
  khac: "/images/materials/material-fruit-residue.jpg",
};

export function categoryImage(slug: string | null | undefined): string {
  if (slug && CATEGORY_IMAGES[slug]) return CATEGORY_IMAGES[slug];
  return "/images/materials/hero-resource.jpg";
}

export function canSell(role: string): boolean {
  return role === "SUPPLIER" || role === "BOTH";
}

export function canBuy(role: string): boolean {
  return role === "BUYER" || role === "BOTH";
}
