import type { VisualType } from "@/components/brand/TechVisual";

export interface StoreInfo {
  brand: string;
  fullName: string;
  tagline: string;
  hotlineDisplay: string;
  hotlineRaw: string;
  zaloUrl: string;
  email: string;
  facebookUrl: string;
  facebookHandle: string;
  mapsUrl: string;
  mapsEmbedUrl: string;
  address: string;
  shortAddress: string;
  hoursWeekday: string;
  hoursWeekend: string;
  stats: { value: string; label: string }[];
}

export const DEFAULT_STORE_INFO: StoreInfo = {
  brand: "FIXED",
  fullName: "Sửa Máy Tính Fixed",
  tagline: "Repair and care your laptop!",
  hotlineDisplay: "0909 450 122",
  hotlineRaw: "0909450122",
  zaloUrl: "https://zalo.me/0909450122",
  email: "sualaptopfixed@gmail.com",
  facebookUrl: "https://www.facebook.com/sualaptopfixed",
  facebookHandle: "facebook.com/sualaptopfixed",
  mapsUrl:
    "https://www.google.com/maps/place/S%E1%BB%ADa+m%C3%A1y+t%C3%ADnh+Fixed/@10.797811,106.631376,17z/data=!4m6!3m5!1s0x317529136a9764e9:0xd36063123403ba4d!8m2!3d10.7978109!4d106.6313759!16s%2Fg%2F11z37q1syv?hl=vi",
  mapsEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.16!2d106.6313759!3d10.7978109!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317529136a9764e9%3A0xd36063123403ba4d!2zU-G7rWEgbcOheSB0w61uaCBGaXhlZA!5e0!3m2!1svi!2s!4v1733045000000!5m2!1svi!2s",
  address: "243 Tân Sơn Nhì, Phường Tân Sơn Nhì, Quận Tân Phú, TP.HCM",
  shortAddress: "243 Tân Sơn Nhì, Tân Phú, TP.HCM",
  hoursWeekday: "Thứ 2 – Thứ 7: 08:00 – 20:00",
  hoursWeekend: "Chủ Nhật: 08:30 – 17:30",
  stats: [
    { value: "15.247+", label: "Máy tính đã phục hồi" },
    { value: "97.8%", label: "Khách hàng hài lòng" },
    { value: "< 15 PHÚT", label: "Phản hồi báo giá Zalo" },
    { value: "0 ĐỒNG", label: "Phí kiểm tra chẩn đoán" },
  ],
};

export interface ServiceSku {
  id: string;
  slug?: string;
  name: string;
  brand: string;
  subType: string;
  price: number | null;
  priceLabel: string;
  turnaround: string;
  warranty: string;
  visual: VisualType;
  imageUrl?: string;
  description?: string;
  specs?: { label: string; value: string }[];
}

export interface ServiceItem {
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  category: "Sửa chữa" | "Nâng cấp" | "Vệ sinh & Phần mềm" | "Sửa Main";
  featured: boolean;
  priceFrom: number | null;
  priceText: string;
  turnaround: string;
  warranty: string;
  summary: string;
  description: string;
  visual: VisualType;
  imageUrl?: string;
  brands: string[];
  commonIssues: { title: string; detail: string }[];
  skus: ServiceSku[];
  faqs: { q: string; a: string }[];
}

export interface PriceRow {
  service: string;
  time: string;
  warranty: string;
  price: string;
}

export interface PriceGroup {
  code: string;
  title: string;
  rows: PriceRow[];
}

export interface ProductItem {
  slug: string;
  sku: string;
  name: string;
  brand: "Dell" | "HP" | "Asus" | "Lenovo" | "Acer" | "Apple" | "Linh kiện";
  productType: "Laptop" | "Linh kiện";
  useCase: "Văn phòng" | "Sinh viên" | "Gaming" | "Đồ họa" | "Nâng cấp";
  price: number;
  oldPrice?: number;
  condition: string;
  warranty: string;
  shortSpec: string;
  featured: boolean;
  inStock: boolean;
  visual: VisualType;
  imageUrl?: string;
  galleryVisuals: VisualType[];
  gallery?: string[];
  specs: {
    cpu: string;
    gpu: string;
    ram: string;
    storage: string;
    display: string;
    battery: string;
    os: string;
    weight: string;
    warranty: string;
  };
  highlights: string[];
}

export const DEFAULT_BLOG_CATEGORIES = [
  "Bảng giá",
  "Sửa lỗi",
  "Tư vấn nâng cấp",
  "Mẹo dùng máy",
] as const;

export interface BlogPost {
  slug: string;
  title: string;
  category: string;
  date: string;
  updatedAt?: string;
  readTime: string;
  author?: string;
  excerpt: string;
  visual: VisualType;
  coverUrl?: string;
  metaTitle?: string;
  metaDescription?: string;
  sections: { heading: string; content: string }[];
}

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  date: string;
  service: string;
  content: string;
  ownerReply?: string;
}

export interface MediaAssetItem {
  id: string;
  label: string;
  url: string;
  provider: string;
}

export type LeadStatus = "Mới" | "Đã liên hệ" | "Đang sửa" | "Hoàn thành" | "Hủy";

export interface AdminLead {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  deviceType: string;
  source: string;
  timeSlot: string;
  issue: string;
  status: LeadStatus;
  technicianNote: string;
}

export const REPAIR_PROCESS = [
  {
    step: "01",
    title: "Tiếp nhận & kiểm tra nhanh",
    desc: "Lắng nghe biểu hiện lỗi, kiểm tra tổng quan ngoại hình, sạc, nguồn và phần mềm ngay trước mặt khách hàng.",
    meta: "05 – 10 PHÚT · MIỄN PHÍ",
  },
  {
    step: "02",
    title: "Chẩn đoán & tư vấn tối ưu",
    desc: "Giải thích nguyên nhân dễ hiểu, ưu tiên phương án sửa chữa tiết kiệm nhất trước khi đề xuất thay linh kiện mới.",
    meta: "KHÔNG KỸ THUẬT HÓA",
  },
  {
    step: "03",
    title: "Báo giá minh bạch trước khi làm",
    desc: "Thông báo chính xác tổng chi phí, loại linh kiện, thời gian hoàn thành và chế độ bảo hành. Cam kết không phát sinh.",
    meta: "ĐỒNG Ý MỚI SỬA",
  },
  {
    step: "04",
    title: "Lập phiếu nhận máy rõ ràng",
    desc: "Với ca cần giữ máy (sửa main chuyên sâu), lập phiếu chi tiết và ký tên xác nhận lên từng linh kiện quan trọng.",
    meta: "MINH BẠCH 100%",
  },
  {
    step: "05",
    title: "Tiến hành sửa chữa chuẩn xác",
    desc: "Các dịch vụ lấy liền được thực hiện ngay tại bàn kỹ thuật để khách quan sát trực tiếp; ca mainboard xử lý trong phòng lab.",
    meta: "NGỒI XEM TRỰC TIẾP",
  },
  {
    step: "06",
    title: "Kiểm tra tải & bàn giao bảo hành",
    desc: "Test kỹ nhiệt độ, phím, loa, Wi-Fi, nguồn và dán tem bảo hành điện tử; thông báo khách nhận máy qua Zalo / điện thoại.",
    meta: "BẢO HÀNH 3 – 36 THÁNG",
  },
];

export const HUD_FEATURES = [
  {
    id: "speed",
    code: "01 / NHANH CHÓNG",
    title: "Sửa nhanh — Lấy liền trong ngày",
    desc: "80% lỗi phần mềm, vệ sinh, nâng cấp RAM/SSD, thay màn hình, pin, bàn phím hoàn tất chỉ sau 15–60 phút. Không giam máy làm gián đoạn công việc.",
    telemetry: "TRUNG BÌNH: 45 PHÚT",
  },
  {
    id: "transparent",
    code: "02 / MINH BẠCH",
    title: "Báo giá trước — Ngồi xem trực tiếp",
    desc: "Kiểm tra miễn phí 100%, báo tổng giá rõ ràng trước khi chạm tua-vít. Không tráo linh kiện, không vẽ bệnh, không phụ thu sau khi sửa.",
    telemetry: "PHÍ PHÁT SINH: 0Đ",
  },
  {
    id: "mainboard",
    code: "03 / CHUYÊN SÂU",
    title: "Kỹ thuật chuyên sâu — Xử lý ca khó",
    desc: "Chuyên trị lỗi mainboard, chạm nguồn, IC, vô nước cho Laptop & MacBook. Ưu tiên sửa chuẩn mạch giúp tiết kiệm 60–80% so với thay nguyên main.",
    telemetry: "MAINBOARD: CHUYÊN SÂU",
  },
  {
    id: "parts",
    code: "04 / CHẤT LƯỢNG",
    title: "Linh kiện chuẩn — Bảo hành rõ ràng",
    desc: "Nguồn linh kiện tuyển chọn lâu năm, tương thích đúng mã máy. Bảo hành 1 đổi 1 minh bạch từ 3 đến 36 tháng theo từng hạng mục.",
    telemetry: "BẢO HÀNH: 3–36 THÁNG",
  },
];

export const WORKSHOP_GALLERY = [
  {
    code: "LAB-01",
    title: "Bàn kỹ thuật mở — Khách ngồi xem trực tiếp",
    caption: "243 Tân Sơn Nhì, Tân Phú",
    visual: "workshop-repair" as VisualType,
    localPath: "/images/workshop-repair.jpg",
  },
  {
    code: "LAB-02",
    title: "Đo kiểm & sửa chữa Mainboard chuyên sâu",
    caption: "Xử lý nguồn, IC, vô nước",
    visual: "hud-mainboard" as VisualType,
    localPath: "/images/hud-mainboard.jpg",
  },
  {
    code: "LAB-03",
    title: "Kho linh kiện nâng cấp RAM / SSD chính hãng",
    caption: "Lắp đặt 15 phút · BH 36 tháng",
    visual: "ram-ssd" as VisualType,
    localPath: "/images/ram-ssd.jpg",
  },
  {
    code: "LAB-04",
    title: "Kiểm tra nhiệt độ & bàn giao máy chuẩn sạch",
    caption: "Test 25 bước trước khi trả",
    visual: "hero-laptop" as VisualType,
    localPath: "/images/hero-laptop.jpg",
  },
];

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat("vi-VN").format(amount) + "đ";
}

export function slugifyVi(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getSkuSlug(sku: ServiceSku): string {
  return sku.slug || `${slugifyVi(sku.name).slice(0, 48)}-${sku.id}`;
}

export function getVisualImageUrl(visual: VisualType): string {
  const map: Partial<Record<VisualType, string>> = {
    "hero-laptop": "/images/hero-laptop.jpg",
    "hud-mainboard": "/images/hud-mainboard.jpg",
    "workshop-repair": "/images/workshop-repair.jpg",
    "laptop-office": "/images/laptop-office.jpg",
    "laptop-gaming": "/images/laptop-gaming.jpg",
    "laptop-creator": "/images/laptop-creator.jpg",
    "ram-ssd": "/images/ram-ssd.jpg",
    screen: "/images/screen-repair.jpg",
    keyboard: "/images/keyboard-led.jpg",
    cooling: "/images/cooling-fan.jpg",
    software: "/images/software-os.jpg",
    "mainboard-ic": "/images/mainboard-ic.jpg",
  };
  return map[visual] ?? "/images/workshop-repair.jpg";
}
