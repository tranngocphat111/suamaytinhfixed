import type { VisualType } from "@/components/brand/TechVisual";

export const STORE_INFO = {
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
  hoursWeekday: "Thứ 2 – Thứ 7: 08:00 – 21:00",
  hoursWeekend: "Chủ Nhật: 08:30 – 18:00",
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
  price: number | null; // null = Liên hệ
  priceLabel: string;
  turnaround: string;
  warranty: string;
  visual: VisualType;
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
  brands: string[];
  commonIssues: { title: string; detail: string }[];
  skus: ServiceSku[];
  faqs: { q: string; a: string }[];
}

export const SERVICES: ServiceItem[] = [
  {
    slug: "sua-laptop",
    code: "SVC-01",
    title: "Sửa Laptop Lấy Liền",
    shortTitle: "Sửa Laptop",
    category: "Sửa chữa",
    featured: true,
    priceFrom: 200000,
    priceText: "Từ 200.000đ",
    turnaround: "30 phút – 3 giờ",
    warranty: "Bảo hành 3 – 12 tháng",
    summary:
      "Khắc phục lỗi nguồn, màn hình, bàn phím, sạc, wifi cho Dell, HP, Asus, Lenovo, Acer, MacBook. Ngồi xem sửa trực tiếp.",
    description:
      "Dịch vụ kiểm tra và sửa chữa tổng quát laptop tại 243 Tân Sơn Nhì. Kỹ thuật viên kiểm tra trực tiếp trước mặt khách, giải thích rõ nguyên nhân bằng ngôn ngữ dễ hiểu và chỉ tiến hành sửa khi bạn đồng ý báo giá.",
    visual: "workshop-repair",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "Apple", "MSI"],
    commonIssues: [
      {
        title: "Laptop bật không lên nguồn / đèn nguồn nhấp nháy",
        detail:
          "Thường do lỗi mạch sạc, chạm tụ nguồn đầu vào, lỗi IC nguồn hoặc kiệt pin CMOS.",
      },
      {
        title: "Máy chạy chậm, đứng hình, tự tắt nguồn đột ngột",
        detail:
          "Do ổ cứng bad sector, keo tản nhiệt khô gây quá nhiệt CPU/GPU hoặc lỗi hệ điều hành.",
      },
      {
        title: "Laptop sạc không vào pin hoặc báo Plugged in not charging",
        detail:
          "Kiểm tra adapter sạc, chân jack nguồn, cell pin chai hoặc mạch quản lý sạc trên main.",
      },
      {
        title: "Mất Wi-Fi, chập chờn Bluetooth, loa rè hoặc không nhận USB",
        detail:
          "Xử lý driver, vệ sinh chân tiếp xúc card Wi-Fi hoặc thay cụm loa/cổng kết nối chuẩn zin.",
      },
    ],
    skus: [
      {
        id: "sl-1",
        name: "Sửa lỗi không lên nguồn Dell / HP / Asus",
        brand: "Dell",
        subType: "Nguồn",
        price: 350000,
        priceLabel: "Từ 350.000đ",
        turnaround: "2 – 4 giờ",
        warranty: "6 tháng",
        visual: "mainboard-ic",
      },
      {
        id: "sl-2",
        name: "Sửa mạch sạc / thay chân jack nguồn Laptop",
        brand: "HP",
        subType: "Nguồn",
        price: 250000,
        priceLabel: "Từ 250.000đ",
        turnaround: "1 – 2 giờ",
        warranty: "6 tháng",
        visual: "battery",
      },
      {
        id: "sl-3",
        name: "Thay card Wi-Fi Intel AX200 / AX210 chuẩn Wi-Fi 6",
        brand: "Asus",
        subType: "Kết nối",
        price: 380000,
        priceLabel: "Từ 380.000đ",
        turnaround: "30 phút",
        warranty: "12 tháng",
        visual: "ram-ssd",
      },
      {
        id: "sl-4",
        name: "Sửa bản lề gãy / gia cố vỏ khung chắc chắn",
        brand: "Lenovo",
        subType: "Khung vỏ",
        price: 250000,
        priceLabel: "Từ 250.000đ",
        turnaround: "1 – 3 giờ",
        warranty: "6 tháng",
        visual: "workshop-repair",
      },
      {
        id: "sl-5",
        name: "Sửa nguồn & lỗi hiển thị MacBook Air / Pro",
        brand: "Apple",
        subType: "MacBook",
        price: 650000,
        priceLabel: "Từ 650.000đ",
        turnaround: "Trong ngày",
        warranty: "6 tháng",
        visual: "hud-mainboard",
      },
      {
        id: "sl-6",
        name: "Thay quạt tản nhiệt Laptop Gaming (MSI / Acer / Asus)",
        brand: "MSI",
        subType: "Tản nhiệt",
        price: 350000,
        priceLabel: "Từ 350.000đ",
        turnaround: "45 phút",
        warranty: "6 tháng",
        visual: "cooling",
      },
    ],
    faqs: [
      {
        q: "Kiểm tra máy có mất phí không nếu tôi chưa muốn sửa ngay?",
        a: "Hoàn toàn miễn phí 100%. Fixed kiểm tra, báo rõ tình trạng và chi phí — nếu bạn chưa sửa ngay vẫn nhận lại máy nguyên vẹn không mất bất kỳ khoản phí nào.",
      },
      {
        q: "Tôi có thể ngồi xem kỹ thuật viên tháo máy và sửa trực tiếp không?",
        a: "Có. Với các lỗi lấy liền (vệ sinh, nâng cấp, thay màn hình, pin, phím, kiểm tra nguồn), bạn được ngồi trực tiếp cạnh bàn kỹ thuật quan sát toàn bộ quá trình.",
      },
      {
        q: "Nếu ca khó cần giữ máy lại thì có giấy tờ cam kết không?",
        a: "Fixed lập phiếu nhận máy chi tiết (ghi rõ cấu hình, số serial, tình trạng ngoại quan) và ký tên trực tiếp lên linh kiện quan trọng để minh bạch tuyệt đối.",
      },
    ],
  },
  {
    slug: "nang-cap-ram-ssd",
    code: "SVC-02",
    title: "Nâng Cấp RAM & SSD",
    shortTitle: "Nâng Cấp RAM/SSD",
    category: "Nâng cấp",
    featured: true,
    priceFrom: 350000,
    priceText: "RAM từ 350K · SSD từ 650K",
    turnaround: "15 – 30 phút",
    warranty: "Bảo hành 36 tháng chính hãng",
    summary:
      "Tăng tốc khởi động máy gấp 5 lần, đa nhiệm mượt mà. Miễn phí công lắp đặt & chuyển dữ liệu hệ điều hành.",
    description:
      "Tư vấn đúng chuẩn bus RAM (DDR4/DDR5) và khe SSD (SATA/NVMe Gen3/Gen4) tương thích tuyệt đối với bo mạch máy bạn. Linh kiện chính hãng Samsung, Crucial, Kingston, WD — lắp đặt lấy ngay sau 20 phút.",
    visual: "ram-ssd",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "MSI"],
    commonIssues: [
      {
        title: "Máy khởi động mất hơn 1 phút, mở Chrome 5 tab đã lag",
        detail:
          "Dấu hiệu điển hình của ổ HDD cũ hoặc RAM 4GB–8GB bị tràn bộ nhớ liên tục.",
      },
      {
        title: "Ổ C luôn báo đỏ, không cài thêm được phần mềm đồ họa/học tập",
        detail:
          "Nâng cấp lên SSD NVMe 512GB / 1TB giúp vừa rộng dung lượng vừa tăng tốc đọc ghi.",
      },
      {
        title: "Không biết máy có mấy khe RAM và nâng tối đa bao nhiêu GB",
        detail:
          "Nhắn mã máy qua Zalo 0909 450 122 — kỹ thuật viên tra cứu chính xác trong 2 phút.",
      },
    ],
    skus: [
      {
        id: "up-1",
        slug: "nang-cap-ram-8gb",
        name: "Nâng cấp RAM 8GB DDR4 Bus 3200MHz (Crucial / Samsung)",
        brand: "Dell",
        subType: "Nâng cấp RAM",
        price: 450000,
        priceLabel: "450.000đ",
        turnaround: "15 phút",
        warranty: "36 tháng",
        visual: "ram-ssd",
        description:
          "Nâng cấp thanh RAM 8GB DDR4 SO-DIMM chuẩn Bus 3200MHz chính hãng Crucial / Samsung / Kingston. Phù hợp mở rộng từ 4GB lên 12GB hoặc chạy Dual-Channel 16GB mượt mà cho học tập & văn phòng.",
        specs: [
          { label: "Dung lượng", value: "8GB DDR4 SO-DIMM" },
          { label: "Tốc độ Bus", value: "3200MHz (tương thích ngược 2666/2400MHz)" },
          { label: "Thương hiệu", value: "Crucial / Samsung / SK Hynix chính hãng" },
          { label: "Công lắp đặt", value: "Miễn phí 100% · Ngồi xem trực tiếp" },
          { label: "Thời gian thực hiện", value: "15 phút lấy ngay" },
          { label: "Chế độ bảo hành", value: "36 tháng 1 đổi 1 tại Fixed" },
        ],
      },
      {
        id: "up-2",
        slug: "nang-cap-ram-16gb",
        name: "Nâng cấp RAM 16GB DDR4 Bus 3200MHz chính hãng",
        brand: "HP",
        subType: "Nâng cấp RAM",
        price: 850000,
        priceLabel: "850.000đ",
        turnaround: "15 phút",
        warranty: "36 tháng",
        visual: "hud-mainboard",
        description:
          "Gói nâng cấp RAM 16GB DDR4 Bus 3200MHz bán chạy nhất tại Fixed. Giải quyết triệt để tình trạng tràn RAM khi mở 20+ tab Chrome, họp Zoom, chạy Excel nặng, Photoshop, AutoCAD hoặc lập trình.",
        specs: [
          { label: "Dung lượng", value: "16GB DDR4 SO-DIMM (1×16GB hoặc 2×8GB)" },
          { label: "Tốc độ Bus", value: "3200MHz · Điện áp thấp 1.2V" },
          { label: "Thương hiệu", value: "Crucial / Samsung / Kingston chính hãng" },
          { label: "Kiểm tra tương thích", value: "Test Dual-Channel bằng CPU-Z trực tiếp" },
          { label: "Công lắp đặt", value: "Miễn phí 100% + vệ sinh khe RAM" },
          { label: "Chế độ bảo hành", value: "36 tháng 1 đổi 1 tại Fixed" },
        ],
      },
      {
        id: "up-3",
        slug: "nang-cap-ram-16gb-ddr5",
        name: "Nâng cấp RAM 16GB DDR5 Bus 4800/5600MHz",
        brand: "Asus",
        subType: "Nâng cấp RAM",
        price: 1150000,
        priceLabel: "1.150.000đ",
        turnaround: "15 phút",
        warranty: "36 tháng",
        visual: "mainboard-ic",
        description:
          "Thanh RAM thế hệ mới DDR5 Bus 4800/5600MHz chuyên dùng cho Laptop Intel Gen 12–14 và AMD Ryzen 6000/7000/8000 series. Băng thông cực cao, tiết kiệm điện và ổn định khi render/gaming.",
      },
      {
        id: "up-4",
        slug: "nang-cap-ssd-256gb",
        name: "Nâng cấp SSD NVMe M.2 256GB (Miễn phí cài Win)",
        brand: "Lenovo",
        subType: "Nâng cấp SSD",
        price: 650000,
        priceLabel: "650.000đ",
        turnaround: "30 phút",
        warranty: "36 tháng",
        visual: "ram-ssd",
        description:
          "Thay thế ổ HDD cũ chậm lag bằng SSD NVMe M.2 256GB giúp máy khởi động chỉ 10 giây. Đã bao gồm công lắp đặt, cài Windows sạch và chuyển dữ liệu miễn phí.",
      },
      {
        id: "up-5",
        slug: "nang-cap-ssd-512gb",
        name: "Nâng cấp SSD NVMe M.2 512GB Gen4 tốc độ cao",
        brand: "Acer",
        subType: "Nâng cấp SSD",
        price: 1050000,
        priceLabel: "1.050.000đ",
        turnaround: "30 phút",
        warranty: "36 tháng",
        visual: "workshop-repair",
        description:
          "SSD NVMe PCIe Gen4 dung lượng 512GB tốc độ đọc lên đến 5000MB/s — lưu trữ thoải mái tài liệu, phần mềm đồ họa, game nặng. Miễn phí clone toàn bộ hệ điều hành từ ổ cũ.",
      },
      {
        id: "up-6",
        slug: "nang-cap-ssd-1tb",
        name: "Nâng cấp SSD NVMe M.2 1TB Samsung / WD Black",
        brand: "MSI",
        subType: "Nâng cấp SSD",
        price: 1850000,
        priceLabel: "1.850.000đ",
        turnaround: "30 phút",
        warranty: "36 tháng",
        visual: "laptop-gaming",
        description:
          "Ổ cứng NVMe 1TB cao cấp Samsung / WD Black chuyên cho dựng phim, thiết kế 3D và laptop Gaming. Tốc độ siêu nhanh, độ bền TBW cao, bảo hành 36 tháng 1 đổi 1.",
      },
    ],
    faqs: [
      {
        q: "Nâng cấp SSD có bị mất dữ liệu cũ không?",
        a: "Không. Fixed hỗ trợ clone nguyên hệ điều hành và toàn bộ dữ liệu từ ổ cũ sang SSD mới miễn phí theo yêu cầu.",
      },
      {
        q: "Giá linh kiện đã bao gồm công lắp chưa?",
        a: "Đã bao gồm trọn gói công tháo lắp, kiểm tra nhiệt độ và cài đặt cơ bản — cam kết không phát sinh phụ phí.",
      },
    ],
  },
  {
    slug: "thay-man-hinh",
    code: "SVC-03",
    title: "Thay Màn Hình Laptop",
    shortTitle: "Thay Màn Hình",
    category: "Sửa chữa",
    featured: true,
    priceFrom: 950000,
    priceText: "Từ 950.000đ",
    turnaround: "30 – 45 phút",
    warranty: "Bảo hành 6 – 12 tháng",
    summary:
      "Màn hình IPS FHD, 144Hz Gaming, 2K/Retina chuẩn màu. Thay lấy liền, test điểm chết & hở sáng trực tiếp.",
    description:
      "Khắc phục triệt để tình trạng màn hình bể, sọc ngang dọc, chảy mực, đốm sáng, tối đen hoặc chớp nháy. Có sẵn đa dạng kích thước 13.3\", 14\", 15.6\", 16\" cho mọi dòng máy phổ thông đến Gaming & MacBook.",
    visual: "screen",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "Apple", "MSI"],
    commonIssues: [
      {
        title: "Màn hình nứt vỡ, chảy mực đen sau khi va đập hoặc cấn vật cứng",
        detail: "Cần thay tấm nền mới chuẩn đúng mã chân cáp 30-pin / 40-pin.",
      },
      {
        title: "Xuất hiện sọc dọc, sọc ngang hoặc nhấp nháy liên tục",
        detail:
          "Kiểm tra cáp màn hình trước; nếu chỉ lỏng/đứt cáp Fixed sẽ ưu tiên sửa cáp tiết kiệm chi phí thay vì ép thay màn.",
      },
      {
        title: "Màn hình tối mờ nhìn kỹ vẫn thấy hình ẩn bên trong",
        detail:
          "Có thể do lỗi mạch cao áp/đèn nền trên mainboard hoặc chết LED nền của màn hình.",
      },
    ],
    skus: [
      {
        id: "mh-1",
        name: "Màn hình 14.0 inch Full HD IPS (30 pin tràn viền)",
        brand: "Dell",
        subType: "FHD IPS",
        price: 1150000,
        priceLabel: "1.150.000đ",
        turnaround: "30 phút",
        warranty: "6 tháng",
        visual: "screen",
      },
      {
        id: "mh-2",
        name: "Màn hình 15.6 inch Full HD IPS chống chói",
        brand: "HP",
        subType: "FHD IPS",
        price: 1200000,
        priceLabel: "1.200.000đ",
        turnaround: "30 phút",
        warranty: "6 tháng",
        visual: "screen",
      },
      {
        id: "mh-3",
        name: "Màn hình 15.6 inch FHD IPS 144Hz cho Laptop Gaming",
        brand: "Asus",
        subType: "144Hz Gaming",
        price: 1650000,
        priceLabel: "1.650.000đ",
        turnaround: "40 phút",
        warranty: "6 tháng",
        visual: "screen",
      },
      {
        id: "mh-4",
        name: "Thay cụm màn hình MacBook Air M1 / M2 chuẩn zin",
        brand: "Apple",
        subType: "Retina",
        price: 4200000,
        priceLabel: "Từ 4.200.000đ",
        turnaround: "60 phút",
        warranty: "6 tháng",
        visual: "screen",
      },
    ],
    faqs: [
      {
        q: "Thay màn hình xong có bị hở viền hay bụi vào bên trong không?",
        a: "Kỹ thuật viên sử dụng keo viền chuyên dụng và vệ sinh sạch khung bezel trước khi ép lại, đảm bảo khít đẹp như nguyên bản.",
      },
    ],
  },
  {
    slug: "ve-sinh-laptop",
    code: "SVC-04",
    title: "Vệ Sinh & Tra Keo Tản Nhiệt",
    shortTitle: "Vệ Sinh Laptop",
    category: "Vệ sinh & Phần mềm",
    featured: true,
    priceFrom: 200000,
    priceText: "200.000đ trọn gói",
    turnaround: "45 – 60 phút",
    warranty: "Giảm ngay 10–15°C",
    summary:
      "Tháo sạch quạt, khe tản nhiệt, vệ sinh mainboard và tra keo tản nhiệt cao cấp MX-6 / PTM7950. Lấy ngay.",
    description:
      "Laptop dùng 6–12 tháng thường tích bụi dày đặc ở lá tản nhiệt khiến quạt hú to, máy nóng và tự giảm xung (thermal throttling). Gói vệ sinh chuyên sâu của Fixed giúp máy mát êm và tăng tuổi thọ mainboard rõ rệt.",
    visual: "cooling",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "Apple", "MSI"],
    commonIssues: [
      {
        title: "Quạt kêu to bất thường, bàn phím nóng rát tay khi dùng lâu",
        detail: "Bụi bám kín cửa gió và keo tản nhiệt CPU/GPU đã khô cứng.",
      },
      {
        title: "Chơi game hoặc render bị tụt FPS đột ngột sau 10 phút",
        detail: "Nhiệt độ chạm ngưỡng 95–100°C buộc CPU/GPU giảm xung tự vệ.",
      },
    ],
    skus: [
      {
        id: "vs-1",
        name: "Vệ sinh Laptop Văn phòng + Keo Arctic MX-6",
        brand: "Dell",
        subType: "Văn phòng",
        price: 200000,
        priceLabel: "200.000đ",
        turnaround: "45 phút",
        warranty: "Bảo dưỡng chuẩn",
        visual: "cooling",
      },
      {
        id: "vs-2",
        name: "Vệ sinh Laptop Gaming 2 quạt + Keo PTM7950 / Thermal Pad",
        brand: "MSI",
        subType: "Gaming",
        price: 280000,
        priceLabel: "280.000đ",
        turnaround: "60 phút",
        warranty: "Đo test nhiệt độ",
        visual: "cooling",
      },
      {
        id: "vs-3",
        name: "Vệ sinh & bảo dưỡng MacBook Pro / Air",
        brand: "Apple",
        subType: "MacBook",
        price: 250000,
        priceLabel: "250.000đ",
        turnaround: "60 phút",
        warranty: "Vệ sinh an toàn",
        visual: "cooling",
      },
    ],
    faqs: [
      {
        q: "Bao lâu nên vệ sinh và tra keo tản nhiệt 1 lần?",
        a: "Nên vệ sinh định kỳ mỗi 6–12 tháng với máy văn phòng, và mỗi 6 tháng với laptop gaming / đồ họa chạy tải nặng thường xuyên.",
      },
    ],
  },
  {
    slug: "cai-windows-macos",
    code: "SVC-05",
    title: "Cài Windows, macOS & Phần Mềm",
    shortTitle: "Cài Win & Phần Mềm",
    category: "Vệ sinh & Phần mềm",
    featured: true,
    priceFrom: 150000,
    priceText: "150.000đ · PM 50.000đ",
    turnaround: "30 – 45 phút",
    warranty: "Hỗ trợ từ xa miễn phí",
    summary:
      "Cài Windows 10/11 sạch từ ISO gốc, đủ driver, Office & phần mềm đồ họa/văn phòng. Diệt virus, tối ưu mượt mà.",
    description:
      "Không dùng bản Ghost rác chứa mã độc. Fixed cài đặt trực tiếp từ bộ cài gốc Microsoft / Apple, tối ưu dịch vụ nền, cài đặt đầy đủ driver chính hãng và các phần mềm chuyên ngành theo yêu cầu (Office, Photoshop, AutoCAD, Premiere...).",
    visual: "software",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "Apple", "MSI"],
    commonIssues: [
      {
        title: "Máy dính màn hình xanh (BSOD), không vào được Windows",
        detail: "Xung đột driver, lỗi file hệ thống hoặc nhiễm virus phá phân vùng khởi động.",
      },
      {
        title: "Máy mới mua chưa có Windows / thiếu driver âm thanh & touchpad",
        detail: "Cài đặt chuẩn bản quyền kỹ thuật số và trọn bộ driver chính hãng theo mã máy.",
      },
    ],
    skus: [
      {
        id: "sw-1",
        name: "Cài Windows 10 / 11 sạch + Driver + Bộ phần mềm cơ bản",
        brand: "Dell",
        subType: "Windows",
        price: 150000,
        priceLabel: "150.000đ",
        turnaround: "30 – 45 phút",
        warranty: "Hỗ trợ Ultraview",
        visual: "software",
      },
      {
        id: "sw-2",
        name: "Cài phần mềm chuyên ngành theo yêu cầu (Adobe, CAD...)",
        brand: "Asus",
        subType: "Phần mềm",
        price: 50000,
        priceLabel: "50.000đ / PM",
        turnaround: "15 – 20 phút",
        warranty: "Ổn định lâu dài",
        visual: "software",
      },
      {
        id: "sw-3",
        name: "Cài lại macOS / nâng hạ phiên bản MacBook",
        brand: "Apple",
        subType: "macOS",
        price: 200000,
        priceLabel: "Từ 200.000đ",
        turnaround: "45 – 60 phút",
        warranty: "Hỗ trợ kỹ thuật",
        visual: "software",
      },
    ],
    faqs: [
      {
        q: "Cài lại Windows có giữ lại được tài liệu ở ổ D và màn hình Desktop không?",
        a: "Có. Kỹ thuật viên sẽ sao lưu toàn bộ dữ liệu trên Desktop, Documents, Downloads sang phân vùng an toàn trước khi cài mới.",
      },
    ],
  },
  {
    slug: "sua-main-chuyen-sau",
    code: "SVC-06",
    title: "Sửa Mainboard Chuyên Sâu",
    shortTitle: "Sửa Main Chuyên Sâu",
    category: "Sửa Main",
    featured: false,
    priceFrom: 450000,
    priceText: "Kiểm tra 0đ · Báo giá trước",
    turnaround: "Trong ngày – 24 giờ",
    warranty: "Bảo hành 3 – 6 tháng",
    summary:
      "Xử lý các ca khó: chập cháy mạch nguồn, lỗi IC, vô nước, lỗi VGA/CPU bằng thiết bị đo hiển vi chuyên dụng.",
    description:
      "Thế mạnh kỹ thuật cốt lõi của Fixed: thay vì ép khách thay nguyên bo mạch chủ tốn 4–8 triệu, đội ngũ kỹ thuật phần cứng chuyên sâu sẽ đo đạc sơ đồ mạch, sửa chữa chuẩn từng IC/tụ/mosfet giúp tiết kiệm 60–80% chi phí.",
    visual: "hud-mainboard",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "Apple", "MSI"],
    commonIssues: [
      {
        title: "Laptop vô nước, cà phê, chất lỏng bị tắt ngang",
        detail:
          "Tuyệt đối không cố bật lại hay sấy nóng — mang ngay tới Fixed để vệ sinh siêu âm và xử lý mạch chạm sớm nhất.",
      },
      {
        title: "Sửa nơi khác trả về báo hỏng main cần thay mới",
        detail:
          "Fixed nhận kiểm tra lại miễn phí bằng kính hiển vi và máy cấp nguồn chuyên dụng.",
      },
    ],
    skus: [
      {
        id: "mb-1",
        name: "Sửa chạm nguồn đầu vào / thay IC sạc, IC 3V–5V",
        brand: "Dell",
        subType: "Mạch nguồn",
        price: 450000,
        priceLabel: "Từ 450.000đ",
        turnaround: "4 – 8 giờ",
        warranty: "3 – 6 tháng",
        visual: "hud-mainboard",
      },
      {
        id: "mb-2",
        name: "Xử lý Laptop / MacBook bị vô nước chuyên sâu",
        brand: "Apple",
        subType: "Vô nước",
        price: 550000,
        priceLabel: "Từ 550.000đ",
        turnaround: "Trong ngày",
        warranty: "3 tháng",
        visual: "mainboard-ic",
      },
      {
        id: "mb-3",
        name: "Nạp BIOS / Phá mật khẩu BIOS phần cứng",
        brand: "HP",
        subType: "BIOS",
        price: 350000,
        priceLabel: "Từ 350.000đ",
        turnaround: "1 – 2 giờ",
        warranty: "6 tháng",
        visual: "mainboard-ic",
      },
    ],
    faqs: [
      {
        q: "Sửa main không thành công có bị tính phí kiểm tra không?",
        a: "Không. Cam kết không sửa được không thu bất kỳ chi phí nào.",
      },
    ],
  },
  {
    slug: "thay-pin-laptop",
    code: "SVC-07",
    title: "Thay Pin Laptop Chính Hãng",
    shortTitle: "Thay Pin Laptop",
    category: "Sửa chữa",
    featured: false,
    priceFrom: 450000,
    priceText: "Từ 450.000đ",
    turnaround: "15 – 20 phút",
    warranty: "Bảo hành 6 – 12 tháng 1 đổi 1",
    summary:
      "Thay pin chai, pin phồng đội touchpad/vỏ máy. Cell pin chuẩn dung lượng thực, an toàn cháy nổ.",
    description:
      "Pin laptop phồng rất nguy hiểm vì có thể đẩy cong mainboard hoặc nứt trackpad. Fixed cung cấp pin chuẩn OEM/Zin mới 100%, đo kiểm dung lượng thực tế bằng phần mềm trước khi bàn giao.",
    visual: "battery",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "Apple"],
    commonIssues: [
      {
        title: "Pin chai nặng, rút sạc là sập nguồn ngay",
        detail: "Cell pin đã hết chu kỳ sạc xả, cần thay cụm pin mới.",
      },
      {
        title: "Touchpad bị đội cao, khó bấm chuột trái phải",
        detail: "Pin bên dưới đã phồng khí — cần tháo bỏ và thay càng sớm càng tốt.",
      },
    ],
    skus: [
      {
        id: "pin-1",
        slug: "thay-pin-laptop-dell",
        name: "Thay pin Laptop Dell (Latitude / Inspiron / Vostro / XPS)",
        brand: "Dell",
        subType: "Pin OEM chuẩn",
        price: 550000,
        priceLabel: "Từ 550.000đ",
        turnaround: "20 phút",
        warranty: "12 tháng",
        visual: "battery",
      },
      {
        id: "pin-2",
        slug: "thay-pin-laptop-hp",
        name: "Thay pin Laptop HP (Pavilion / ProBook / EliteBook / Envy)",
        brand: "HP",
        subType: "Pin OEM chuẩn",
        price: 550000,
        priceLabel: "Từ 550.000đ",
        turnaround: "20 phút",
        warranty: "12 tháng",
        visual: "battery",
      },
      {
        id: "pin-3",
        slug: "thay-pin-laptop-asus",
        name: "Thay pin Laptop Asus (Vivobook / Zenbook / TUF / ROG)",
        brand: "Asus",
        subType: "Pin OEM chuẩn",
        price: 580000,
        priceLabel: "Từ 580.000đ",
        turnaround: "20 phút",
        warranty: "12 tháng",
        visual: "laptop-office",
      },
      {
        id: "pin-4",
        slug: "thay-pin-laptop-lenovo",
        name: "Thay pin Laptop Lenovo (ThinkPad / IdeaPad / Legion)",
        brand: "Lenovo",
        subType: "Pin OEM chuẩn",
        price: 600000,
        priceLabel: "Từ 600.000đ",
        turnaround: "20 phút",
        warranty: "12 tháng",
        visual: "laptop-gaming",
      },
      {
        id: "pin-5",
        slug: "thay-pin-macbook",
        name: "Thay pin MacBook Air / Pro chuẩn dung lượng thực",
        brand: "Apple",
        subType: "Pin MacBook",
        price: 1150000,
        priceLabel: "Từ 1.150.000đ",
        turnaround: "45 phút",
        warranty: "6 tháng",
        visual: "hero-laptop",
      },
    ],
    faqs: [
      {
        q: "Pin thay mới bảo hành thế nào?",
        a: "Bảo hành 1 đổi 1 trong 6–12 tháng nếu pin tụt dung lượng nhanh, không nhận sạc hoặc phồng.",
      },
    ],
  },
  {
    slug: "thay-ban-phim-laptop",
    code: "SVC-08",
    title: "Thay Bàn Phím Laptop",
    shortTitle: "Thay Bàn Phím",
    category: "Sửa chữa",
    featured: false,
    priceFrom: 300000,
    priceText: "Từ 300.000đ",
    turnaround: "30 – 60 phút",
    warranty: "Bảo hành 6 – 12 tháng",
    summary:
      "Khắc phục bàn phím liệt nút, chạm phím tự gõ, mất đèn nền LED. Gõ êm nảy chuẩn như phím zin.",
    description:
      "Thay bàn phím gắn ngoài hoặc bàn phím âm vỏ hàn tán nhiệt bằng kỹ thuật chuẩn xác, đảm bảo độ nảy đều, không lún phím và giữ nguyên thẩm mỹ mặt C.",
    visual: "keyboard",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "MSI"],
    commonIssues: [
      {
        title: "Liệt hàng phím hoặc tự nhảy ký tự liên tục khi mở máy",
        detail: "Thường do ẩm mạch phím hoặc nước lọt xuống màng dẫn điện.",
      },
    ],
    skus: [
      {
        id: "kb-1",
        slug: "thay-ban-phim-laptop-dell",
        name: "Thay bàn phím Laptop Dell (không LED / có LED)",
        brand: "Dell",
        subType: "Phím phổ thông",
        price: 350000,
        priceLabel: "Từ 350.000đ",
        turnaround: "30 phút",
        warranty: "12 tháng",
        visual: "keyboard",
      },
      {
        id: "kb-2",
        slug: "thay-ban-phim-laptop-hp",
        name: "Thay bàn phím Laptop HP (Pavilion / ProBook / EliteBook)",
        brand: "HP",
        subType: "Phím phổ thông",
        price: 380000,
        priceLabel: "Từ 380.000đ",
        turnaround: "35 phút",
        warranty: "12 tháng",
        visual: "keyboard",
      },
      {
        id: "kb-3",
        slug: "thay-ban-phim-laptop-asus",
        name: "Thay bàn phím Laptop Asus có đèn nền LED / Gaming RGB",
        brand: "Asus",
        subType: "Backlit LED",
        price: 550000,
        priceLabel: "Từ 550.000đ",
        turnaround: "45 phút",
        warranty: "6 tháng",
        visual: "laptop-gaming",
      },
      {
        id: "kb-4",
        slug: "thay-ban-phim-laptop-lenovo",
        name: "Thay bàn phím Laptop Lenovo ThinkPad / IdeaPad chuẩn êm",
        brand: "Lenovo",
        subType: "Backlit LED",
        price: 480000,
        priceLabel: "Từ 480.000đ",
        turnaround: "40 phút",
        warranty: "6 – 12 tháng",
        visual: "keyboard",
      },
      {
        id: "kb-5",
        slug: "thay-ban-phim-laptop-acer",
        name: "Thay bàn phím Laptop Acer Aspire / Nitro Gaming",
        brand: "Acer",
        subType: "Backlit LED",
        price: 450000,
        priceLabel: "Từ 450.000đ",
        turnaround: "45 phút",
        warranty: "6 tháng",
        visual: "keyboard",
      },
    ],
    faqs: [
      {
        q: "Bị kẹt 1–2 nút có cần thay cả bàn phím không?",
        a: "Nếu chỉ bung xương nút bấm cơ học, Fixed hỗ trợ vệ sinh và gắn lại miễn phí hoặc chi phí rất nhỏ; chỉ thay mới khi hỏng mạch phím.",
      },
    ],
  },
  {
    slug: "cuu-du-lieu-xu-ly-tu-xa",
    code: "SVC-09",
    title: "Cứu Dữ Liệu & Hỗ Trợ Từ Xa",
    shortTitle: "Cứu Dữ Liệu",
    category: "Vệ sinh & Phần mềm",
    featured: false,
    priceFrom: 100000,
    priceText: "Từ 100.000đ",
    turnaround: "Nhanh trong ngày",
    warranty: "Bảo mật dữ liệu 100%",
    summary:
      "Khôi phục file xóa nhầm, ổ cứng bad không nhận, xử lý lỗi phần mềm khẩn cấp qua Ultraview/AnyDesk.",
    description:
      "Hỗ trợ cấp cứu file kế toán, tài liệu công việc bị xóa nhầm hoặc ổ cứng lỗi phân vùng. Đồng thời hỗ trợ khắc phục lỗi phần mềm, máy in, Office từ xa nhanh chóng trong 15 phút.",
    visual: "software",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "Apple"],
    commonIssues: [
      {
        title: "Lỡ format phân vùng hoặc xóa nhầm thư mục quan trọng",
        detail: "Ngưng ghi thêm dữ liệu mới lên ổ cứng để tỷ lệ khôi phục đạt cao nhất.",
      },
    ],
    skus: [
      {
        id: "dt-1",
        name: "Xử lý sự cố phần mềm từ xa qua Ultraview / AnyDesk",
        brand: "Dell",
        subType: "Từ xa",
        price: 100000,
        priceLabel: "Từ 100.000đ",
        turnaround: "15 – 30 phút",
        warranty: "Hỗ trợ tận tâm",
        visual: "software",
      },
      {
        id: "dt-2",
        name: "Khôi phục dữ liệu cơ bản ổ cứng / USB / thẻ nhớ",
        brand: "HP",
        subType: "Dữ liệu",
        price: 300000,
        priceLabel: "Từ 300.000đ",
        turnaround: "2 – 6 giờ",
        warranty: "Cam kết bảo mật",
        visual: "ram-ssd",
      },
    ],
    faqs: [
      {
        q: "Dữ liệu công ty có được cam kết bảo mật không?",
        a: "Tuyệt đối. Dữ liệu chỉ được sao chép trực tiếp sang ổ cứng khách hàng mang theo và xóa sạch file tạm ngay khi bàn giao.",
      },
    ],
  },
  {
    slug: "sua-laptop-khong-len-nguon",
    code: "SVC-10",
    title: "Sửa Laptop Không Lên Nguồn",
    shortTitle: "Sửa Không Lên Nguồn",
    category: "Sửa chữa",
    featured: false,
    priceFrom: 350000,
    priceText: "Từ 350.000đ",
    turnaround: "2 – 4 giờ",
    warranty: "Bảo hành 6 tháng",
    summary:
      "Khắc phục laptop bấm nguồn không phản hồi, đèn nguồn chớp tắt, kích nguồn không lên hình. Kiểm tra đo đạc miễn phí.",
    description:
      "Xử lý triệt để các nguyên nhân khiến laptop không lên nguồn: hỏng mạch sạc đầu vào, chạm tụ 19V, lỗi IC nguồn 3V/5V, lỗi BIOS hoặc chập nguồn trên bo mạch chủ. Cam kết kiểm tra miễn phí và báo giá trước.",
    visual: "mainboard-ic",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "Apple", "MSI"],
    commonIssues: [
      {
        title: "Cắm sạc không sáng đèn báo, bấm nút nguồn im lặng hoàn toàn",
        detail: "Thường do hỏng adapter, đứt chân nguồn DC hoặc chạm mạch đầu vào 19V.",
      },
      {
        title: "Đèn nguồn sáng, quạt quay rồi tắt ngang sau 3–5 giây",
        detail: "Lỗi mạch nguồn thứ cấp, RAM lỏng tiếp xúc hoặc lỗi file BIOS trên main.",
      },
    ],
    skus: [
      {
        id: "kln-1",
        name: "Kiểm tra & sửa chạm nguồn đầu vào 19V",
        brand: "Dell",
        subType: "Mạch nguồn",
        price: 350000,
        priceLabel: "Từ 350.000đ",
        turnaround: "2 – 3 giờ",
        warranty: "6 tháng",
        visual: "mainboard-ic",
      },
      {
        id: "kln-2",
        name: "Sửa lỗi IC nguồn 3V/5V & kích nguồn không lên hình",
        brand: "HP",
        subType: "IC nguồn",
        price: 450000,
        priceLabel: "Từ 450.000đ",
        turnaround: "2 – 4 giờ",
        warranty: "6 tháng",
        visual: "hud-mainboard",
      },
      {
        id: "kln-3",
        name: "Nạp lại ROM BIOS sửa lỗi không khởi động",
        brand: "Asus",
        subType: "BIOS",
        price: 350000,
        priceLabel: "Từ 350.000đ",
        turnaround: "1 – 2 giờ",
        warranty: "6 tháng",
        visual: "workshop-repair",
      },
    ],
    faqs: [
      {
        q: "Sửa không lên nguồn có bị mất dữ liệu ổ cứng không?",
        a: "Không. Toàn bộ dữ liệu nằm trong ổ SSD/HDD được giữ nguyên vẹn 100% trong quá trình kiểm tra và sửa mạch nguồn.",
      },
    ],
  },
  {
    slug: "sua-ban-le",
    code: "SVC-11",
    title: "Sửa Bản Lề Laptop",
    shortTitle: "Sửa Bản Lề",
    category: "Sửa chữa",
    featured: false,
    priceFrom: 250000,
    priceText: "Từ 250.000đ",
    turnaround: "1 – 2 giờ",
    warranty: "Bảo hành 6 tháng",
    summary:
      "Hàn gia cố chân ốc bản lề gãy, bung viền màn hình, bản lề cứng khó gập mở. Đảm bảo mở gập nhẹ êm, không nứt vỏ lại.",
    description:
      "Bản lề laptop dùng lâu ngày bị khô cứng sẽ kéo bung chân ốc nhựa mặt C/D và có nguy cơ làm vỡ màn hình nếu cố gập. Fixed vệ sinh xả nhẹ trục bản lề và đúc gia cố chân ốc siêu chắc bằng keo kỹ thuật chuyên dụng.",
    visual: "workshop-repair",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "MSI"],
    commonIssues: [
      {
        title: "Mở gập màn hình phát tiếng kêu rắc, hở góc viền nhựa",
        detail: "Chân ốc đồng giữ bản lề đã bị gãy rời khỏi vỏ máy.",
      },
      {
        title: "Bản lề quá cứng, phải dùng 2 tay giữ chặt mới mở được",
        detail: "Cần tháo cân chỉnh xả lực trục bản lề trước khi bị gãy vỡ vỏ.",
      },
    ],
    skus: [
      {
        id: "bl-1",
        name: "Gia cố sửa bản lề 1 bên + xả nhẹ trục gập mở",
        brand: "Dell",
        subType: "1 bên",
        price: 250000,
        priceLabel: "250.000đ",
        turnaround: "1 giờ",
        warranty: "6 tháng",
        visual: "workshop-repair",
      },
      {
        id: "bl-2",
        name: "Phục hồi trọn bộ bản lề 2 bên chắc chắn như mới",
        brand: "HP",
        subType: "2 bên",
        price: 400000,
        priceLabel: "400.000đ",
        turnaround: "1.5 – 2 giờ",
        warranty: "6 tháng",
        visual: "laptop-office",
      },
    ],
    faqs: [
      {
        q: "Gia cố bản lề xong có chắc bền và thẩm mỹ không?",
        a: "Chân ốc được đúc gia cố bên trong nên mặt ngoài giữ nguyên thẩm mỹ đẹp như cũ, đồng thời trục bản lề được bôi trơn xả nhẹ nên không bị gãy lại.",
      },
    ],
  },
  {
    slug: "thay-quat-tan-nhiet",
    code: "SVC-12",
    title: "Thay Quạt Tản Nhiệt Laptop",
    shortTitle: "Thay Quạt Tản Nhiệt",
    category: "Sửa chữa",
    featured: false,
    priceFrom: 300000,
    priceText: "Từ 300.000đ",
    turnaround: "30 – 45 phút",
    warranty: "Bảo hành 6 tháng",
    summary:
      "Thay quạt tản nhiệt kêu rẹt rẹt, kẹt trục, báo lỗi Fan Error hoặc không quay. Tặng kèm tra keo tản nhiệt MX-6.",
    description:
      "Quạt tản nhiệt hỏng khiến CPU/GPU tăng nhiệt đột biến trên 95°C và tự tắt máy để bảo vệ chip. Fixed thay mới quạt chuẩn mã zin cho các dòng Ultrabook, Gaming (2 quạt) và MacBook, lấy ngay trong 45 phút.",
    visual: "cooling",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "MSI", "Apple"],
    commonIssues: [
      {
        title: "Quạt phát tiếng kêu rè rè, lạch cạch to bất thường",
        detail: "Bạc đạn/trục quạt đã bị mòn hoặc khô dầu, cánh quạt cọ vỏ.",
      },
      {
        title: "Khởi động báo System Fan (90B) Error hoặc máy nóng rát",
        detail: "Quạt đã chết hẳn hoặc đứt dây cảm biến tốc độ vòng quay.",
      },
    ],
    skus: [
      {
        id: "fan-1",
        slug: "thay-quat-tan-nhiet-dell",
        name: "Thay quạt tản nhiệt Laptop Dell (tặng tra keo MX-6)",
        brand: "Dell",
        subType: "Quạt Văn phòng",
        price: 300000,
        priceLabel: "Từ 300.000đ",
        turnaround: "30 phút",
        warranty: "6 tháng",
        visual: "cooling",
      },
      {
        id: "fan-2",
        slug: "thay-quat-tan-nhiet-hp",
        name: "Thay quạt tản nhiệt Laptop HP (Pavilion / ProBook / Victus)",
        brand: "HP",
        subType: "Quạt Văn phòng",
        price: 320000,
        priceLabel: "Từ 320.000đ",
        turnaround: "30 phút",
        warranty: "6 tháng",
        visual: "cooling",
      },
      {
        id: "fan-3",
        slug: "thay-quat-tan-nhiet-asus-gaming",
        name: "Thay quạt CPU / GPU Laptop Asus (Vivobook / TUF / ROG)",
        brand: "Asus",
        subType: "Quạt Gaming",
        price: 380000,
        priceLabel: "Từ 380.000đ",
        turnaround: "45 phút",
        warranty: "6 tháng",
        visual: "laptop-gaming",
      },
      {
        id: "fan-4",
        slug: "thay-quat-tan-nhiet-msi-acer",
        name: "Thay quạt tản nhiệt Laptop MSI / Acer Nitro / Lenovo Legion",
        brand: "MSI",
        subType: "Quạt Gaming",
        price: 420000,
        priceLabel: "Từ 420.000đ",
        turnaround: "45 phút",
        warranty: "6 tháng",
        visual: "hud-mainboard",
      },
    ],
    faqs: [
      {
        q: "Thay quạt có được vệ sinh luôn khe gió không?",
        a: "Có. Fixed vệ sinh sạch toàn bộ lá đồng tản nhiệt và tra keo mới miễn phí đi kèm khi thay quạt.",
      },
    ],
  },
  {
    slug: "thay-loa-laptop",
    code: "SVC-13",
    title: "Thay Loa Laptop",
    shortTitle: "Thay Loa Laptop",
    category: "Sửa chữa",
    featured: false,
    priceFrom: 300000,
    priceText: "Từ 300.000đ",
    turnaround: "30 phút",
    warranty: "Bảo hành 6 tháng",
    summary:
      "Khắc phục loa laptop bị rè, vỡ tiếng, mất tiếng 1 bên hoặc không có âm thanh. Thay cặp loa mới chuẩn âm thanh trong trẻo.",
    description:
      "Màng loa laptop sau 2–3 năm sử dụng ở mức âm lượng cao thường bị rách gân cao su gây rè khó chịu khi họp Zoom hoặc xem phim. Fixed thay cặp loa zin đúng chuẩn kích thước & công suất từng dòng máy.",
    visual: "laptop-office",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "Apple", "MSI"],
    commonIssues: [
      {
        title: "Bật nhạc hoặc họp online bị rè, vỡ tiếng ở âm lượng trên 50%",
        detail: "Gân màng loa đã bị mục rách do nhiệt độ và thời gian sử dụng.",
      },
      {
        title: "Loa mất tiếng hoàn toàn nhưng cắm tai nghe vẫn nghe bình thường",
        detail: "Kiểm tra cuộn dây loa hoặc cổng jack 3.5mm bị kẹt tiếp điểm.",
      },
    ],
    skus: [
      {
        id: "loa-1",
        slug: "thay-loa-laptop-dell",
        name: "Thay Loa Laptop Dell (Latitude / Inspiron / XPS / Vostro)",
        brand: "Dell",
        subType: "Loa cặp zin",
        price: 350000,
        priceLabel: "Từ 350.000đ",
        turnaround: "30 phút",
        warranty: "6 tháng",
        visual: "laptop-office",
      },
      {
        id: "loa-2",
        slug: "thay-loa-laptop-hp",
        name: "Thay Loa Laptop HP (Pavilion / Envy / EliteBook B&O)",
        brand: "HP",
        subType: "Loa cặp zin",
        price: 380000,
        priceLabel: "Từ 380.000đ",
        turnaround: "30 phút",
        warranty: "6 tháng",
        visual: "workshop-repair",
      },
      {
        id: "loa-3",
        slug: "thay-loa-laptop-asus",
        name: "Thay Loa Laptop Asus (Vivobook / Zenbook / TUF / ROG)",
        brand: "Asus",
        subType: "Loa cặp zin",
        price: 380000,
        priceLabel: "Từ 380.000đ",
        turnaround: "30 phút",
        warranty: "6 tháng",
        visual: "laptop-gaming",
      },
      {
        id: "loa-4",
        slug: "thay-loa-laptop-lenovo",
        name: "Thay Loa Laptop Lenovo (ThinkPad / IdeaPad / Legion)",
        brand: "Lenovo",
        subType: "Loa cặp zin",
        price: 400000,
        priceLabel: "Từ 400.000đ",
        turnaround: "30 phút",
        warranty: "6 tháng",
        visual: "hud-mainboard",
      },
      {
        id: "loa-5",
        slug: "thay-loa-laptop-acer",
        name: "Thay Loa Laptop Acer (Aspire / Swift / Nitro / Predator)",
        brand: "Acer",
        subType: "Loa cặp zin",
        price: 350000,
        priceLabel: "Từ 350.000đ",
        turnaround: "30 phút",
        warranty: "6 tháng",
        visual: "laptop-office",
      },
      {
        id: "loa-6",
        slug: "thay-loa-laptop-msi",
        name: "Thay Loa Laptop MSI (Modern / Prestige / Katana / GF)",
        brand: "MSI",
        subType: "Loa Gaming",
        price: 450000,
        priceLabel: "Từ 450.000đ",
        turnaround: "40 phút",
        warranty: "6 tháng",
        visual: "laptop-gaming",
      },
      {
        id: "loa-7",
        slug: "thay-loa-macbook",
        name: "Thay cặp loa MacBook Air / Pro chuẩn âm thanh Stereo",
        brand: "Apple",
        subType: "Loa MacBook",
        price: 650000,
        priceLabel: "Từ 650.000đ",
        turnaround: "45 phút",
        warranty: "6 tháng",
        visual: "laptop-creator",
      },
    ],
    faqs: [
      {
        q: "Thay loa có lấy liền được không?",
        a: "Có, thời gian thay và test âm thanh chỉ mất khoảng 20–30 phút ngay tại quầy.",
      },
    ],
  },
  {
    slug: "thay-vo-laptop",
    code: "SVC-14",
    title: "Thay Vỏ Laptop (Mặt A / B / C / D)",
    shortTitle: "Thay Vỏ Laptop",
    category: "Sửa chữa",
    featured: false,
    priceFrom: 450000,
    priceText: "Từ 450.000đ",
    turnaround: "1 – 2 giờ",
    warranty: "Bảo hành lắp ráp 6 tháng",
    summary:
      "Thay vỏ laptop bể vỡ, móp méo, trầy xước nặng từng mặt (A, B, C, D) hoặc nguyên bộ giúp máy đẹp chắc như mới.",
    description:
      "Cung cấp vỏ linh kiện chuẩn khuôn từng mã máy: mặt A (nắp lưng màn hình), mặt B (viền màn hình), mặt C (khung bàn phím/kê tay), mặt D (mặt đáy). Chuyển toàn bộ linh kiện chuẩn xác, tặng vệ sinh máy miễn phí.",
    visual: "hero-laptop",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "MSI"],
    commonIssues: [
      {
        title: "Máy rơi rớt bị bể góc vỏ, hở mạch bên trong",
        detail: "Cần thay vỏ bảo vệ tránh bụi ẩm và va chạm vào bo mạch chủ.",
      },
    ],
    skus: [
      {
        id: "vo-1",
        name: "Thay mặt A (nắp lưng) hoặc mặt B (viền màn hình)",
        brand: "Dell",
        subType: "Mặt A / B",
        price: 450000,
        priceLabel: "Từ 450.000đ",
        turnaround: "45 – 60 phút",
        warranty: "6 tháng",
        visual: "hero-laptop",
      },
      {
        id: "vo-2",
        name: "Thay mặt C (kê tay) hoặc mặt D (đáy máy)",
        brand: "Asus",
        subType: "Mặt C / D",
        price: 550000,
        priceLabel: "Từ 550.000đ",
        turnaround: "1 – 2 giờ",
        warranty: "6 tháng",
        visual: "laptop-office",
      },
    ],
    faqs: [
      {
        q: "Cần thay vỏ nhưng không biết mã vỏ thì làm sao?",
        a: "Bạn chỉ cần chụp mặt đáy có tem model máy gửi qua Zalo 0909 450 122, Fixed kiểm tra tồn kho và báo giá chính xác ngay.",
      },
    ],
  },
  {
    slug: "thay-nang-cap-ssd",
    code: "SVC-15",
    title: "Thay & Nâng Cấp Ổ Cứng SSD",
    shortTitle: "Thay / Nâng Cấp SSD",
    category: "Nâng cấp",
    featured: false,
    priceFrom: 650000,
    priceText: "Từ 650.000đ",
    turnaround: "20 – 30 phút",
    warranty: "Bảo hành 36 tháng 1 đổi 1",
    summary:
      "Thay ổ cứng HDD cũ chậm lag hoặc SSD lỗi sang SSD SATA / NVMe Gen4 chính hãng. Tặng cài Windows & chuyển dữ liệu.",
    description:
      "Giải pháp hiệu quả nhất giúp laptop cũ hồi sinh tốc độ khởi động chỉ còn 8–10 giây. Hỗ trợ đầy đủ chuẩn 2.5\" SATA, M.2 SATA và M.2 NVMe PCIe Gen3/Gen4 từ Samsung, Crucial, Kingston, WD — bảo hành 3 năm.",
    visual: "ram-ssd",
    brands: ["Dell", "HP", "Asus", "Lenovo", "Acer", "MSI"],
    commonIssues: [
      {
        title: "Laptop khởi động 2–3 phút, ổ đĩa luôn 100% Disk trong Task Manager",
        detail: "Ổ HDD cơ học đã xuống cấp hoặc quá chậm cho Windows 10/11.",
      },
      {
        title: "Máy báo No Bootable Device hoặc không nhận ổ cứng",
        detail: "Ổ cứng cũ đã hỏng bad sector nặng, cần thay SSD mới để sử dụng ổn định.",
      },
    ],
    skus: [
      {
        id: "ssd-1",
        name: "SSD 256GB SATA / NVMe M.2 chính hãng (tặng cài Win)",
        brand: "Dell",
        subType: "256GB",
        price: 650000,
        priceLabel: "650.000đ",
        turnaround: "25 phút",
        warranty: "36 tháng",
        visual: "ram-ssd",
      },
      {
        id: "ssd-2",
        name: "SSD 512GB NVMe Gen4 tốc độ cao (Samsung / Crucial / WD)",
        brand: "Asus",
        subType: "512GB",
        price: 1050000,
        priceLabel: "1.050.000đ",
        turnaround: "30 phút",
        warranty: "36 tháng",
        visual: "hud-mainboard",
      },
      {
        id: "ssd-3",
        name: "SSD 1TB NVMe PCIe Gen4 cho Đồ họa / Gaming",
        brand: "MSI",
        subType: "1TB",
        price: 1850000,
        priceLabel: "1.850.000đ",
        turnaround: "30 phút",
        warranty: "36 tháng",
        visual: "laptop-gaming",
      },
    ],
    faqs: [
      {
        q: "Ổ cứng cũ tháo ra có tận dụng làm ổ di động được không?",
        a: "Được! Fixed có sẵn box ổ cứng USB 3.0 để biến ổ cũ của bạn thành ổ cứng di động lưu trữ dữ liệu tiện lợi.",
      },
    ],
  },
];

export interface PriceRow {
  service: string;
  price: string;
  time: string;
  warranty: string;
  note?: string;
}

export interface PriceGroup {
  code: string;
  title: string;
  rows: PriceRow[];
}

export const PRICING_GROUPS: PriceGroup[] = [
  {
    code: "01",
    title: "Cài Đặt & Vệ Sinh Bảo Dưỡng",
    rows: [
      {
        service: "Cài Windows 10 / 11 sạch + Driver + Office cơ bản",
        price: "150.000đ",
        time: "30 – 45 phút",
        warranty: "Hỗ trợ từ xa",
      },
      {
        service: "Vệ sinh toàn diện + Tra keo tản nhiệt cao cấp MX-6",
        price: "200.000đ",
        time: "45 – 60 phút",
        warranty: "Test nhiệt độ",
      },
      {
        service: "Cài phần mềm theo yêu cầu (Photoshop, AutoCAD, AI...)",
        price: "50.000đ / PM",
        time: "15 phút",
        warranty: "Ổn định",
      },
      {
        service: "Cài lại macOS / Khắc phục lỗi khởi động MacBook",
        price: "Từ 200.000đ",
        time: "45 – 60 phút",
        warranty: "Hỗ trợ kỹ thuật",
      },
      {
        service: "Xử lý sự cố phần mềm từ xa (Ultraview / AnyDesk)",
        price: "Từ 100.000đ",
        time: "15 – 30 phút",
        warranty: "Nhanh gọn",
      },
    ],
  },
  {
    code: "02",
    title: "Nâng Cấp Linh Kiện (Miễn Phí Công Lắp)",
    rows: [
      {
        service: "Nâng cấp RAM 8GB DDR4 Bus 3200MHz chính hãng",
        price: "Từ 450.000đ",
        time: "15 phút",
        warranty: "36 tháng",
      },
      {
        service: "Nâng cấp RAM 16GB DDR4 / DDR5 chính hãng",
        price: "Từ 850.000đ",
        time: "15 phút",
        warranty: "36 tháng",
      },
      {
        service: "Nâng cấp SSD NVMe M.2 256GB (Kèm cài Win)",
        price: "Từ 650.000đ",
        time: "30 phút",
        warranty: "36 tháng",
      },
      {
        service: "Nâng cấp SSD NVMe M.2 512GB / 1TB Gen4",
        price: "Từ 1.050.000đ",
        time: "30 phút",
        warranty: "36 tháng",
      },
      {
        service: "Thay card Wi-Fi 6 (Intel AX200 / AX210)",
        price: "Từ 380.000đ",
        time: "20 phút",
        warranty: "12 tháng",
      },
    ],
  },
  {
    code: "03",
    title: "Thay Thế Linh Kiện & Sửa Chữa Phần Cứng",
    rows: [
      {
        service: "Thay màn hình Laptop FHD IPS (14\" / 15.6\")",
        price: "Từ 950.000đ",
        time: "30 – 45 phút",
        warranty: "6 – 12 tháng",
      },
      {
        service: "Thay pin Laptop chuẩn OEM / Zin (không phồng)",
        price: "Từ 450.000đ",
        time: "20 phút",
        warranty: "6 – 12 tháng",
      },
      {
        service: "Thay bàn phím Laptop phổ thông / có đèn LED",
        price: "Từ 300.000đ",
        time: "30 – 60 phút",
        warranty: "6 – 12 tháng",
      },
      {
        service: "Sửa bản lề gãy / gia cố vỏ khung chắc chắn",
        price: "Từ 250.000đ",
        time: "1 – 3 giờ",
        warranty: "6 tháng",
      },
      {
        service: "Sửa main laptop chuyên sâu (nguồn, IC, chạm chập, vô nước)",
        price: "Kiểm tra 0đ · Báo giá trước",
        time: "Trong ngày",
        warranty: "3 – 6 tháng",
      },
    ],
  },
];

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
  galleryVisuals: VisualType[];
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

export const PRODUCTS: ProductItem[] = [
  {
    slug: "dell-latitude-5430-i5-1245u",
    sku: "FX-DL5430",
    name: "Dell Latitude 5430 | Core i5-1245U | 16GB | 512GB NVMe",
    brand: "Dell",
    productType: "Laptop",
    useCase: "Văn phòng",
    price: 11900000,
    oldPrice: 13200000,
    condition: "Like New 99% · Zin nguyên bản",
    warranty: "12 tháng tại Fixed",
    shortSpec: "Core i5-1245U · 16GB RAM · 512GB SSD · 14\" FHD IPS",
    featured: true,
    inStock: true,
    visual: "hero-laptop",
    galleryVisuals: ["hero-laptop", "laptop-office", "hud-mainboard"],
    specs: {
      cpu: "Intel Core i5-1245U (10 nhân 12 luồng, up to 4.4GHz)",
      gpu: "Intel Iris Xe Graphics",
      ram: "16GB DDR4 3200MHz (2 khe, nâng tối đa 64GB)",
      storage: "512GB SSD M.2 PCIe NVMe Gen4 (nâng tối đa 2TB)",
      display: "14.0 inch Full HD (1920×1080) IPS chống chói",
      battery: "58Wh · Thời lượng thực tế 5–7 giờ",
      os: "Windows 11 Pro bản quyền sạch",
      weight: "1.36 kg",
      warranty: "12 tháng phần cứng · Đổi trả 7 ngày lỗi NSX",
    },
    highlights: [
      "Đã kiểm tra kỹ 25 bước phần cứng bởi kỹ thuật viên Fixed",
      "Miễn phí vệ sinh & tra keo tản nhiệt trọn đời sử dụng",
      "Vỏ sợi carbon siêu bền, nâng cấp RAM/SSD dễ dàng",
    ],
  },
  {
    slug: "lenovo-thinkpad-x1-carbon-gen-9",
    sku: "FX-TPX1G9",
    name: "Lenovo ThinkPad X1 Carbon Gen 9 | Core i7-1185G7 | 16GB | 512GB",
    brand: "Lenovo",
    productType: "Laptop",
    useCase: "Văn phòng",
    price: 15800000,
    oldPrice: 17500000,
    condition: "Like New 98% · Hàng tuyển",
    warranty: "12 tháng tại Fixed",
    shortSpec: "Core i7-1185G7 · 16GB LPDDR4x · 512GB · 14\" FHD+ 16:10",
    featured: true,
    inStock: true,
    visual: "laptop-office",
    galleryVisuals: ["laptop-office", "hero-laptop", "hud-mainboard"],
    specs: {
      cpu: "Intel Core i7-1185G7 (4 nhân 8 luồng, vPro)",
      gpu: "Intel Iris Xe Graphics",
      ram: "16GB LPDDR4x 4266MHz (Onboard)",
      storage: "512GB SSD NVMe PCIe Gen4 (nâng tối đa 2TB)",
      display: "14.0 inch FHD+ (1920×1200) IPS 16:10 400 nits 100% sRGB",
      battery: "57Wh · Sạc nhanh Rapid Charge 65W",
      os: "Windows 11 Pro",
      weight: "1.13 kg (siêu nhẹ)",
      warranty: "12 tháng tại Fixed · Đổi 7 ngày",
    },
    highlights: [
      "Trọng lượng chỉ 1.13kg, bàn phím ThinkPad gõ tốt nhất phân khúc",
      "Màn hình tỷ lệ 16:10 100% sRGB sắc nét làm việc cả ngày không mỏi mắt",
      "Bảo hành phần cứng 12 tháng trực tiếp tại 243 Tân Sơn Nhì",
    ],
  },
  {
    slug: "macbook-air-m1-16gb-256gb",
    sku: "FX-MBAM116",
    name: "MacBook Air M1 2020 | RAM 16GB | SSD 256GB | Silver",
    brand: "Apple",
    productType: "Laptop",
    useCase: "Sinh viên",
    price: 14500000,
    condition: "Like New 99% · Pin 94%+",
    warranty: "12 tháng tại Fixed",
    shortSpec: "Apple M1 8-Core · 16GB Unified · 256GB · 13.3\" Retina",
    featured: true,
    inStock: true,
    visual: "hero-laptop",
    galleryVisuals: ["hero-laptop", "laptop-creator", "screen"],
    specs: {
      cpu: "Apple M1 (8 nhân CPU, 7 nhân GPU, 16 nhân Neural Engine)",
      gpu: "Apple M1 Integrated 7-Core GPU",
      ram: "16GB Unified Memory (đa nhiệm mượt lâu dài)",
      storage: "256GB SSD NVMe tốc độ cao",
      display: "13.3 inch Retina (2560×1600) True Tone, 400 nits, P3",
      battery: "49.9Wh · Dùng văn phòng 10–14 giờ thực tế",
      os: "macOS Sequoia mới nhất",
      weight: "1.29 kg",
      warranty: "12 tháng tại Fixed · Bao test MDM sạch",
    },
    highlights: [
      "Bản RAM 16GB hiếm, chạy mượt Photoshop, lập trình & hàng chục tab Chrome",
      "Cam kết máy sạch không MDM, không iCloud ẩn, pin zin dung lượng cao",
      "Hỗ trợ cài đặt trọn bộ phần mềm văn phòng & đồ họa miễn phí",
    ],
  },
  {
    slug: "asus-tuf-gaming-f15-rtx-4050",
    sku: "FX-TUF154050",
    name: "Asus TUF Gaming F15 | i7-12700H | 16GB | RTX 4050 6GB",
    brand: "Asus",
    productType: "Laptop",
    useCase: "Gaming",
    price: 21500000,
    oldPrice: 23400000,
    condition: "Like New 99% · Fullbox",
    warranty: "12 tháng tại Fixed",
    shortSpec: "i7-12700H · 16GB RAM · 512GB · RTX 4050 · 144Hz",
    featured: true,
    inStock: true,
    visual: "laptop-gaming",
    galleryVisuals: ["laptop-gaming", "hud-mainboard", "cooling"],
    specs: {
      cpu: "Intel Core i7-12700H (14 nhân 20 luồng, up to 4.7GHz)",
      gpu: "NVIDIA GeForce RTX 4050 6GB GDDR6 (MUX Switch)",
      ram: "16GB DDR4 3200MHz (2 khe, nâng tối đa 64GB)",
      storage: "512GB NVMe Gen4 (trống thêm 1 khe M.2 nâng cấp)",
      display: "15.6 inch FHD IPS 144Hz 100% sRGB G-Sync",
      battery: "90Wh 4-cell · Sạc 240W chuẩn hãng",
      os: "Windows 11 Home bản quyền",
      weight: "2.2 kg",
      warranty: "12 tháng tại Fixed · Tặng vệ sinh PTM7950",
    },
    highlights: [
      "Chiến mượt mọi game AAA, dựng video Premiere & đồ họa 3D Blender",
      "Đã kiểm tra nhiệt độ tải nặng và tra sẵn keo tản nhiệt cao cấp",
      "Trống thêm 1 khe SSD M.2 hỗ trợ nâng cấp ngay với giá ưu đãi",
    ],
  },
  {
    slug: "hp-elitebook-845-g9-ryzen-7",
    sku: "FX-HP845G9",
    name: "HP EliteBook 845 G9 | Ryzen 7 Pro 6850U | 16GB DDR5 | 512GB",
    brand: "HP",
    productType: "Laptop",
    useCase: "Văn phòng",
    price: 13900000,
    condition: "Like New 99% · Vỏ nhôm CNC",
    warranty: "12 tháng tại Fixed",
    shortSpec: "Ryzen 7 6850U · 16GB DDR5 · 512GB · 14\" FHD+ 16:10",
    featured: true,
    inStock: true,
    visual: "laptop-office",
    galleryVisuals: ["laptop-office", "hero-laptop", "hud-mainboard"],
    specs: {
      cpu: "AMD Ryzen 7 Pro 6850U (8 nhân 16 luồng, cực mát)",
      gpu: "AMD Radeon 680M (mạnh ngang card rời GTX 1050)",
      ram: "16GB DDR5 4800MHz (2 khe rời, nâng tối đa 64GB)",
      storage: "512GB SSD NVMe PCIe Gen4",
      display: "14.0 inch WUXGA (1920×1200) IPS chống chói",
      battery: "51Wh · Dùng văn phòng 7–8 giờ",
      os: "Windows 11 Pro",
      weight: "1.4 kg",
      warranty: "12 tháng tại Fixed",
    },
    highlights: [
      "Vỏ nhôm nguyên khối màu bạc sạch đẹp, chuẩn doanh nhân cao cấp",
      "2 khe RAM DDR5 rời cực dễ nâng cấp lâu dài",
    ],
  },
  {
    slug: "dell-precision-5560-i7-rtx-a2000",
    sku: "FX-DP5560",
    name: "Dell Precision 5560 | i7-11800H | 32GB | 1TB | RTX A2000",
    brand: "Dell",
    productType: "Laptop",
    useCase: "Đồ họa",
    price: 22900000,
    oldPrice: 24900000,
    condition: "Like New 98% · Workstation",
    warranty: "12 tháng tại Fixed",
    shortSpec: "i7-11800H · 32GB RAM · 1TB NVMe · RTX A2000 4GB",
    featured: true,
    inStock: true,
    visual: "laptop-creator",
    galleryVisuals: ["laptop-creator", "hero-laptop", "hud-mainboard"],
    specs: {
      cpu: "Intel Core i7-11800H (8 nhân 16 luồng)",
      gpu: "NVIDIA RTX A2000 4GB GDDR6 (chuẩn CAD / Revit / 3DsMax)",
      ram: "32GB DDR4 3200MHz (2 khe, tối đa 64GB)",
      storage: "1TB SSD NVMe Gen4 (2 khe M.2)",
      display: "15.6 inch FHD+ (1920×1200) 500 nits 100% sRGB viền siêu mỏng",
      battery: "86Wh · Sạc Type-C 130W zin",
      os: "Windows 11 Pro for Workstations",
      weight: "1.84 kg",
      warranty: "12 tháng tại Fixed",
    },
    highlights: [
      "Thiết kế nhôm CNC + kê tay carbon giống XPS 15 nhưng mang sức mạnh máy trạm",
      "Tối ưu chuyên dụng cho kiến trúc sư, kỹ sư cơ khí và editor chuyên nghiệp",
    ],
  },
  {
    slug: "acer-aspire-5-i5-1235u",
    sku: "FX-ACAS5",
    name: "Acer Aspire 5 | Core i5-1235U | 16GB | 512GB | 15.6\" FHD",
    brand: "Acer",
    productType: "Laptop",
    useCase: "Sinh viên",
    price: 8900000,
    condition: "Like New 98% · Phím số rời",
    warranty: "12 tháng tại Fixed",
    shortSpec: "Core i5-1235U · 16GB RAM · 512GB SSD · 15.6\" FHD IPS",
    featured: false,
    inStock: true,
    visual: "laptop-office",
    galleryVisuals: ["laptop-office", "hero-laptop"],
    specs: {
      cpu: "Intel Core i5-1235U (10 nhân 12 luồng)",
      gpu: "Intel Iris Xe Graphics",
      ram: "16GB DDR4 (đã nâng sẵn)",
      storage: "512GB SSD NVMe",
      display: "15.6 inch Full HD IPS có bàn phím số phụ",
      battery: "50Wh · 4–6 giờ",
      os: "Windows 11 Home",
      weight: "1.76 kg",
      warranty: "12 tháng tại Fixed",
    },
    highlights: [
      "Tầm giá dưới 9 triệu tốt nhất cho sinh viên kế toán, kinh tế & văn phòng",
      "Màn rộng 15.6 inch kèm cụm phím số tiện nhập liệu Excel",
    ],
  },
  {
    slug: "lenovo-legion-5-r7-rtx-3060",
    sku: "FX-LG53060",
    name: "Lenovo Legion 5 | Ryzen 7 5800H | 16GB | 512GB | RTX 3060 6GB",
    brand: "Lenovo",
    productType: "Laptop",
    useCase: "Gaming",
    price: 18500000,
    condition: "Like New 98% · Tản nhiệt cực mát",
    warranty: "12 tháng tại Fixed",
    shortSpec: "Ryzen 7 5800H · 16GB · RTX 3060 130W · 165Hz 100% sRGB",
    featured: false,
    inStock: true,
    visual: "laptop-gaming",
    galleryVisuals: ["laptop-gaming", "hud-mainboard"],
    specs: {
      cpu: "AMD Ryzen 7 5800H (8 nhân 16 luồng)",
      gpu: "NVIDIA GeForce RTX 3060 6GB (Full TGP 130W)",
      ram: "16GB DDR4 3200MHz (2 khe)",
      storage: "512GB NVMe (trống 1 khe M.2)",
      display: "15.6 inch FHD IPS 165Hz 100% sRGB 300 nits",
      battery: "80Wh · Sạc 300W",
      os: "Windows 11 Home",
      weight: "2.4 kg",
      warranty: "12 tháng tại Fixed",
    },
    highlights: [
      "Dòng Legion bền bỉ, tản nhiệt Coldfront 3.0 mát nhất phân khúc dưới 20 triệu",
      "Màn 165Hz 100% sRGB vừa chơi game vừa làm màu đồ họa chuẩn",
    ],
  },
  {
    slug: "ssd-nvme-samsung-980-500gb",
    sku: "FX-PT-SSD500",
    name: "SSD NVMe M.2 500GB Samsung 980 / Crucial P3 Plus",
    brand: "Linh kiện",
    productType: "Linh kiện",
    useCase: "Nâng cấp",
    price: 1050000,
    condition: "Mới 100% · Chính hãng",
    warranty: "36 tháng 1 đổi 1",
    shortSpec: "M.2 2280 NVMe · Đọc 3500–5000MB/s · Miễn phí lắp & cài Win",
    featured: true,
    inStock: true,
    visual: "ram-ssd",
    galleryVisuals: ["ram-ssd", "hud-mainboard"],
    specs: {
      cpu: "Tương thích mọi Laptop/PC có khe M.2 NVMe",
      gpu: "—",
      ram: "—",
      storage: "500GB / 512GB NAND TLC bền bỉ",
      display: "Chuẩn kích thước M.2 2280",
      battery: "Tiết kiệm điện năng chế độ ngủ",
      os: "Tặng kèm cài Windows sạch hoặc Clone ổ cũ",
      weight: "8g",
      warranty: "36 tháng chính hãng 1 đổi 1 tại Fixed",
    },
    highlights: [
      "Miễn phí hoàn toàn công tháo lắp và chuyển dữ liệu từ ổ cũ",
      "Tốc độ khởi động Windows giảm xuống còn 8–12 giây",
    ],
  },
  {
    slug: "ram-laptop-16gb-ddr4-3200",
    sku: "FX-PT-RAM16D4",
    name: "RAM Laptop 16GB DDR4 Bus 3200MHz (Crucial / Kingston)",
    brand: "Linh kiện",
    productType: "Linh kiện",
    useCase: "Nâng cấp",
    price: 850000,
    condition: "Mới 100% · Chính hãng",
    warranty: "36 tháng 1 đổi 1",
    shortSpec: "SO-DIMM DDR4 · 3200MHz · CL22 · Lắp lấy ngay 15 phút",
    featured: true,
    inStock: true,
    visual: "ram-ssd",
    galleryVisuals: ["ram-ssd", "workshop-repair"],
    specs: {
      cpu: "Tương thích Intel Gen 8–13 & AMD Ryzen DDR4",
      gpu: "Kích hoạt Dual-Channel tăng 20% hiệu năng iGPU",
      ram: "16GB DDR4 SO-DIMM 3200MHz (1.2V)",
      storage: "—",
      display: "—",
      battery: "Điện áp thấp 1.2V tiết kiệm pin",
      os: "Tự động nhận diện chuẩn Plug & Play",
      weight: "10g",
      warranty: "36 tháng 1 đổi 1 tại Fixed",
    },
    highlights: [
      "Kiểm tra tương thích Dual-Channel trực tiếp bằng CPU-Z trước khi bàn giao",
      "Lắp đặt lấy liền trong 15 phút, miễn phí công lắp",
    ],
  },
];

export interface BlogPost {
  slug: string;
  title: string;
  category: "Mẹo dùng máy" | "Bảng giá" | "Sửa lỗi" | "Tư vấn nâng cấp";
  date: string;
  readTime: string;
  excerpt: string;
  visual: VisualType;
  sections: { heading: string; content: string }[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "bang-gia-sua-laptop-tan-phu-minh-bach-2026",
    title: "Bảng giá sửa laptop Tân Phú 2026: Cách tránh bị báo giá ảo",
    category: "Bảng giá",
    date: "2026-11-20",
    readTime: "4 phút đọc",
    excerpt:
      "Tổng hợp mức giá thực tế các hạng mục phổ biến như cài Win, vệ sinh, nâng cấp RAM/SSD, thay màn hình và 3 nguyên tắc kiểm tra trước khi giao máy.",
    visual: "workshop-repair",
    sections: [
      {
        heading: "1. Mức giá chuẩn của các dịch vụ laptop phổ biến",
        content:
          "Tại khu vực Tân Phú (Tân Sơn Nhì, Lũy Bán Bích, Âu Cơ), chi phí cài Windows sạch rơi vào khoảng 150.000đ, vệ sinh tra keo tản nhiệt chuẩn MX-6 khoảng 200.000đ, nâng cấp SSD NVMe 256GB–512GB dao động từ 650.000đ đến 1.100.000đ đã bao gồm công lắp đặt.",
      },
      {
        heading: "2. Dấu hiệu nhận biết nơi sửa minh bạch",
        content:
          "Luôn ưu tiên nơi cho phép bạn ngồi xem trực tiếp với các lỗi lấy liền, báo giá tổng trọn gói trước khi tháo máy và lập phiếu nhận máy có chữ ký lên linh kiện nếu là ca sửa mainboard cần thời gian đo đạc.",
      },
      {
        heading: "3. Chính sách kiểm tra miễn phí tại Fixed 243 Tân Sơn Nhì",
        content:
          "Tại Sửa máy tính Fixed, mọi bước kiểm tra chẩn đoán đều miễn phí 100%. Nếu bạn chưa quyết định sửa ngay, kỹ thuật viên sẽ lắp lại máy cẩn thận và gửi trả không thu bất kỳ phụ phí nào.",
      },
    ],
  },
  {
    slug: "khi-nao-nen-nang-cap-ram-hay-ssd-cho-laptop",
    title: "Laptop chạy chậm: Nên nâng cấp RAM hay SSD trước để đáng tiền nhất?",
    category: "Tư vấn nâng cấp",
    date: "2026-11-12",
    readTime: "5 phút đọc",
    excerpt:
      "Hướng dẫn tự kiểm tra Task Manager trong 30 giây để biết chính xác máy bạn đang nghẽn ổ cứng hay thiếu RAM trước khi xuống tiền nâng cấp.",
    visual: "ram-ssd",
    sections: [
      {
        heading: "1. Mở Task Manager (Ctrl + Shift + Esc) để xem nút thắt cổ chai",
        content:
          "Nếu mục Disk thường xuyên chạm 100% dù bạn chỉ mở Word hoặc trình duyệt, máy bạn chắc chắn đang dùng ổ HDD cũ hoặc SSD đã xuống cấp — hãy ưu tiên nâng cấp SSD NVMe/SATA đầu tiên.",
      },
      {
        heading: "2. Khi nào cần nâng RAM lên 16GB?",
        content:
          "Nếu ổ cứng đã là SSD nhưng mục Memory luôn vượt 85–90% khi mở nhiều tab Chrome, họp Zoom kèm Excel/Photoshop, nâng cấp từ 8GB lên 16GB (chạy Dual-Channel) sẽ giúp máy mượt thấy rõ.",
      },
      {
        heading: "3. Kiểm tra khe trống miễn phí qua Zalo",
        content:
          "Bạn chỉ cần chụp tem mã máy ở mặt đáy gửi về Zalo 0909 450 122, kỹ thuật viên Fixed sẽ tra chính xác số khe RAM, chuẩn bus và báo giá trọn gói trong 5 phút.",
      },
    ],
  },
  {
    slug: "laptop-vo-nuoc-xu-ly-khan-cap-trong-5-phut-dau",
    title: "Laptop bị đổ nước: 4 việc cần làm ngay trong 5 phút đầu để cứu Mainboard",
    category: "Sửa lỗi",
    date: "2026-11-04",
    readTime: "4 phút đọc",
    excerpt:
      "Tuyệt đối không dùng máy sấy tóc và không cố bấm nút nguồn! Làm đúng 4 bước này giúp tỷ lệ cứu mainboard tăng lên trên 90%.",
    visual: "hud-mainboard",
    sections: [
      {
        heading: "1. Tắt nguồn cưỡng bức & rút sạc lập tức",
        content:
          "Nhấn giữ nút nguồn 5–8 giây để ngắt hoàn toàn điện, rút dây sạc và tất cả USB/chuột. Nước chỉ gây cháy chập mạch khi vẫn còn dòng điện chạy qua bo mạch chủ.",
      },
      {
        heading: "2. Úp ngược máy hình chữ V để nước thoát ra ngoài",
        content:
          "Đặt khăn giấy sạch bên dưới và mở máy úp ngược dạng lều chữ V giúp chất lỏng không chảy sâu xuống khu vực IC nguồn và CPU.",
      },
      {
        heading: "3. Tránh hai sai lầm kinh điển: sấy nóng & vùi gạo",
        content:
          "Hơi nóng máy sấy dễ làm chảy phím và đẩy nước len sâu hơn dưới gầm chip BGA; còn bụi tinh bột gạo bám vào nước sẽ tạo cặn oxy hóa ăn mòn đường mạch cực nhanh.",
      },
    ],
  },
  {
    slug: "bao-lau-nen-ve-sinh-tra-keo-tan-nhiet-laptop",
    title: "Bao lâu nên vệ sinh laptop 1 lần? Keo MX-6 và PTM7950 khác gì nhau?",
    category: "Mẹo dùng máy",
    date: "2026-10-25",
    readTime: "3 phút đọc",
    excerpt:
      "Vì sao laptop dùng hơn 1 năm hay hú quạt, tụt hiệu năng và cách chọn loại keo tản nhiệt phù hợp cho máy văn phòng lẫn laptop gaming.",
    visual: "cooling",
    sections: [
      {
        heading: "1. Chu kỳ vệ sinh tiêu chuẩn",
        content:
          "Với môi trường bụi mịn tại TP.HCM, máy văn phòng nên vệ sinh mỗi 9–12 tháng; máy gaming, thiết kế đồ họa hoạt động ở nhiệt độ cao nên vệ sinh định kỳ mỗi 6 tháng.",
      },
      {
        heading: "2. Chọn keo tản nhiệt đúng loại máy",
        content:
          "Keo Arctic MX-6 không dẫn điện, bền nhiệt rất tốt cho máy văn phòng/ultrabook. Riêng laptop gaming công suất cao dễ bị hiện tượng pump-out nên dùng tấm chuyển pha PTM7950 để giữ nhiệt ổn định suốt 1–2 năm.",
      },
    ],
  },
  {
    slug: "dau-hieu-pin-laptop-bi-phong-nguy-hiem",
    title: "Nhận biết sớm pin laptop bị phồng trước khi làm cong vỏ và hỏng Touchpad",
    category: "Sửa lỗi",
    date: "2026-10-14",
    readTime: "3 phút đọc",
    excerpt:
      "Touchpad bỗng dưng cứng khó bấm hoặc viền vỏ hơi hở là dấu hiệu cảnh báo pin Li-Polymer bên trong đang phồng khí.",
    visual: "battery",
    sections: [
      {
        heading: "1. Ba dấu hiệu cảnh báo rõ nhất",
        content:
          "Bàn di chuột (trackpad) bị nhô cao không nhấn được chuột trái/phải; mặt đáy máy bị bập bênh khi đặt trên bàn phẳng; pin tụt phần trăm đột ngột từ 40% về 0%.",
      },
      {
        heading: "2. Cần xử lý ra sao?",
        content:
          "Không ấn mạnh xuống vùng phồng và không cắm sạc để qua đêm. Mang tới cửa hàng để kỹ thuật viên tháo bỏ an toàn trong 15 phút — ngay cả khi chưa thay pin mới ngay, bạn vẫn có thể tháo pin phồng ra trước để bảo vệ mainboard.",
      },
    ],
  },
  {
    slug: "kinh-nghiem-chon-mua-laptop-cu-cho-sinh-vien-van-phong",
    title: "Kinh nghiệm chọn laptop cũ bền bỉ tầm giá 9 – 15 triệu cho sinh viên & dân văn phòng",
    category: "Tư vấn nâng cấp",
    date: "2026-10-02",
    readTime: "5 phút đọc",
    excerpt:
      "Nên chọn Dell Latitude, ThinkPad hay MacBook M1? Checklist 7 bước kiểm tra màn hình, pin, phím và bản lề trước khi mua.",
    visual: "laptop-office",
    sections: [
      {
        heading: "1. Ưu tiên dòng Business (Latitude / ThinkPad / EliteBook)",
        content:
          "Các dòng laptop doanh nhân có khung vỏ hợp kim bền bỉ, linh kiện thay thế cực kỳ sẵn có và chi phí bảo trì về sau rẻ hơn nhiều so với dòng phổ thông vỏ nhựa.",
      },
      {
        heading: "2. Cấu hình tối thiểu nên mua năm 2026",
        content:
          "Hãy chọn tối thiểu RAM 16GB (hoặc máy có 2 khe RAM rời để nâng cấp) và SSD NVMe 256GB–512GB kèm màn hình tấm nền IPS Full HD để dùng ổn định 3–5 năm tới.",
      },
    ],
  },
];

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
    code: "01 / SPEED",
    title: "Sửa nhanh — Lấy liền trong ngày",
    desc: "80% lỗi phần mềm, vệ sinh, nâng cấp RAM/SSD, thay màn hình, pin, bàn phím hoàn tất chỉ sau 15–60 phút. Không giam máy làm gián đoạn công việc.",
    telemetry: "AVG TIME: 45M",
  },
  {
    id: "transparent",
    code: "02 / TRANSPARENCY",
    title: "Báo giá trước — Ngồi xem trực tiếp",
    desc: "Kiểm tra miễn phí 100%, báo tổng giá rõ ràng trước khi chạm tua-vít. Không tráo linh kiện, không vẽ bệnh, không phụ thu sau khi sửa.",
    telemetry: "HIDDEN FEE: 0%",
  },
  {
    id: "mainboard",
    code: "03 / DEEP LAB",
    title: "Kỹ thuật chuyên sâu — Xử lý ca khó",
    desc: "Chuyên trị lỗi mainboard, chạm nguồn, IC, vô nước cho Laptop & MacBook. Ưu tiên sửa chuẩn mạch giúp tiết kiệm 60–80% so với thay nguyên main.",
    telemetry: "MAINBOARD: PRO",
  },
  {
    id: "parts",
    code: "04 / QUALITY",
    title: "Linh kiện chuẩn — Bảo hành rõ ràng",
    desc: "Nguồn linh kiện tuyển chọn lâu năm, tương thích đúng mã máy. Bảo hành 1 đổi 1 minh bạch từ 3 đến 36 tháng theo từng hạng mục.",
    telemetry: "WARRANTY: 3-36M",
  },
];

export const REVIEWS = [
  {
    id: "rv-1",
    name: "Anh Minh Tuấn",
    role: "Giám đốc Công ty TNHH ABC",
    rating: 5,
    date: "2 tuần trước",
    service: "Sửa Laptop Dell tắt nguồn",
    content:
      "Laptop Dell của mình bị tắt nguồn đột ngột giữa buổi họp. Mang qua Fixed Tân Sơn Nhì kiểm tra miễn phí, kỹ thuật báo đúng lỗi mạch nguồn và xử lý lấy luôn trong buổi. Giá rõ ràng từ đầu, rất uy tín.",
  },
  {
    id: "rv-2",
    name: "Chị Hương Giang",
    role: "Kế toán tự do · Tân Phú",
    rating: 5,
    date: "1 tháng trước",
    service: "Cứu dữ liệu & Sửa PC",
    content:
      "Máy tính không lên hình mà bên trong toàn bộ file sổ sách Excel của khách. Rất may các bạn ở Fixed xử lý nhanh, cứu nguyên vẹn 100% dữ liệu và tư vấn nâng cấp SSD xong máy chạy mượt hẳn.",
  },
  {
    id: "rv-3",
    name: "Anh Đức Anh",
    role: "Chủ quán Cafe · Tân Sơn Nhì",
    rating: 5,
    date: "1 tháng trước",
    service: "Cài Windows & Diệt virus",
    content:
      "3 máy tính tiền bị nhiễm virus chậm rì, nhờ Fixed xử lý sạch sẽ ngay trong sáng. Kỹ thuật nói chuyện dễ hiểu, không vẽ vời thêm chi phí, bảo hành hỗ trợ qua Ultraview cực nhanh.",
  },
];

export const WORKSHOP_GALLERY = [
  {
    code: "LAB-01",
    title: "Bàn kỹ thuật mở — Khách ngồi xem trực tiếp",
    caption: "243 Tân Sơn Nhì, Tân Phú",
    visual: "workshop-repair" as VisualType,
  },
  {
    code: "LAB-02",
    title: "Đo kiểm & sửa chữa Mainboard chuyên sâu",
    caption: "Xử lý nguồn, IC, vô nước",
    visual: "hud-mainboard" as VisualType,
  },
  {
    code: "LAB-03",
    title: "Kho linh kiện nâng cấp RAM / SSD chính hãng",
    caption: "Lắp đặt 15 phút · BH 36 tháng",
    visual: "ram-ssd" as VisualType,
  },
  {
    code: "LAB-04",
    title: "Kiểm tra nhiệt độ & bàn giao máy chuẩn sạch",
    caption: "Test 25 bước trước khi trả",
    visual: "hero-laptop" as VisualType,
  },
];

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

export const INITIAL_LEADS: AdminLead[] = [
  {
    id: "LD-2026-089",
    createdAt: "Hôm nay, 14:22",
    customerName: "Nguyễn Hoàng Nam",
    phone: "0938 214 559",
    address: "Tân Kỳ Tân Quý, Tân Phú",
    deviceType: "Laptop",
    source: "Trang dịch vụ: Sửa Laptop",
    timeSlot: "Chiều (13h-17h)",
    issue: "Dell XPS 13 bật đèn nguồn sáng nhưng màn hình tối đen, sạc vẫn vào.",
    status: "Mới",
    technicianNote: "Cần gọi xác nhận lịch trong 15 phút.",
  },
  {
    id: "LD-2026-088",
    createdAt: "Hôm nay, 11:05",
    customerName: "Trần Thị Mai Anh",
    phone: "0902 884 120",
    address: "Âu Cơ, Tân Phú",
    deviceType: "iMac/Macbook",
    source: "Báo giá sản phẩm: MacBook Air M1",
    timeSlot: "Chiều (13h-17h)",
    issue: "Muốn hỏi thêm bản MacBook Air M1 16GB có sẵn máy tại shop để qua xem không?",
    status: "Đã liên hệ",
    technicianNote: "Đã nhắn Zalo gửi ảnh thực tế, khách hẹn 16h30 ghé shop.",
  },
  {
    id: "LD-2026-087",
    createdAt: "Hôm nay, 09:40",
    customerName: "Lê Quốc Bảo",
    phone: "0977 512 904",
    address: "Lũy Bán Bích, Tân Phú",
    deviceType: "Laptop",
    source: "Trang chủ — Đặt lịch nhanh",
    timeSlot: "Sáng (8h-12h)",
    issue: "Asus TUF Gaming F15 quạt kêu to, nhiệt độ CPU lên 95 độ khi chơi game. Muốn vệ sinh PTM7950 + nâng thêm 16GB RAM.",
    status: "Đang sửa",
    technicianNote: "Đã nhận máy tại quầy lúc 10h15 — dự kiến xong 11h30.",
  },
  {
    id: "LD-2026-086",
    createdAt: "Hôm qua, 18:10",
    customerName: "Phạm Minh Khôi",
    phone: "0919 640 318",
    address: "Tân Sơn Nhì, Tân Phú",
    deviceType: "Máy tính bàn",
    source: "Trang Liên hệ",
    timeSlot: "Tối (18h-21h)",
    issue: "PC văn phòng cài lại Windows 11 + Office + kiểm tra ổ SSD báo lỗi.",
    status: "Hoàn thành",
    technicianNote: "Đã cài Win 11 + nâng SSD 512GB, khách thanh toán 1.200.000đ.",
  },
  {
    id: "LD-2026-085",
    createdAt: "Hôm qua, 15:32",
    customerName: "Võ Thanh Hằng",
    phone: "0984 112 773",
    address: "Celadon City, Tân Phú",
    deviceType: "Laptop",
    source: "Trang dịch vụ: Thay Màn Hình",
    timeSlot: "Cuối tuần",
    issue: "HP Pavilion 14 bị sọc dọc 1 đường bên phải sau khi cấn ba lô, xin báo giá thay màn FHD IPS.",
    status: "Đã liên hệ",
    technicianNote: "Đã báo giá 1.150.000đ bảo hành 6 tháng, khách hẹn Thứ 7 ghé.",
  },
  {
    id: "LD-2026-084",
    createdAt: "29/11, 10:15",
    customerName: "Đặng Hữu Phước",
    phone: "0908 331 942",
    address: "Bình Tân, TP.HCM",
    deviceType: "Laptop",
    source: "Trang dịch vụ: Sửa Main Chuyên Sâu",
    timeSlot: "Sáng (8h-12h)",
    issue: "Lenovo ThinkPad T14 vô nước bàn phím, đã tắt máy ngay.",
    status: "Hoàn thành",
    technicianNote: "Vệ sinh siêu âm main + thay phím mới, test ổn định 24h.",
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

export function findServiceSkuBySlug(
  slug: string
): { service: ServiceItem; sku: ServiceSku } | null {
  for (const service of SERVICES) {
    for (const sku of service.skus) {
      if (getSkuSlug(sku) === slug) {
        return { service, sku };
      }
    }
  }
  return null;
}

export function getAllServiceSlugs(): string[] {
  const slugs = new Set<string>();
  for (const service of SERVICES) {
    slugs.add(service.slug);
    for (const sku of service.skus) {
      slugs.add(getSkuSlug(sku));
    }
  }
  return Array.from(slugs);
}

export const STUDIO_IMAGE_LIBRARY = [
  { label: "Studio Laptop Hero", url: "/images/hero-laptop.jpg" },
  { label: "Mainboard & Phần cứng", url: "/images/hud-mainboard.jpg" },
  { label: "Bàn kỹ thuật sửa chữa", url: "/images/workshop-repair.jpg" },
  { label: "RAM & SSD NVMe", url: "/images/ram-ssd.jpg" },
  { label: "Laptop Văn phòng / MacBook", url: "/images/laptop-office.jpg" },
  { label: "Laptop Gaming RGB", url: "/images/laptop-gaming.jpg" },
  { label: "Laptop Đồ họa / Creator", url: "/images/laptop-creator.jpg" },
  { label: "Màn hình Laptop LCD/IPS", url: "/images/screen-repair.jpg" },
  { label: "Bàn phím LED Laptop", url: "/images/keyboard-led.jpg" },
  { label: "Quạt & Hệ thống tản nhiệt", url: "/images/cooling-fan.jpg" },
  { label: "Bo mạch IC chuyên sâu", url: "/images/mainboard-ic.jpg" },
  { label: "Phần mềm & Hệ điều hành", url: "/images/software-os.jpg" },
];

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
    battery: "/images/workshop-repair.jpg",
  };
  return map[visual] || "/images/hero-laptop.jpg";
}
