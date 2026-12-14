import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Phone, MessageCircle } from "lucide-react";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, buildOpenGraph } from "@/lib/seo";
import { getStoreInfo } from "@/lib/data";

export const dynamic = "force-dynamic";

const PAGE_TITLE = "Chính Sách Bảo Hành Sửa Chữa & Linh Kiện";
const PAGE_DESC =
  "Quy định bảo hành minh bạch từ 3 đến 36 tháng cho dịch vụ sửa chữa, thay thế linh kiện và laptop tại Sửa Máy Tính Fixed Tân Phú.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  alternates: { canonical: "/chinh-sach-bao-hanh" },
  openGraph: buildOpenGraph({
    title: `${PAGE_TITLE} | FIXED`,
    description: PAGE_DESC,
    path: "/chinh-sach-bao-hanh",
  }),
};

export default async function WarrantyPolicyPage() {
  const storeInfo = await getStoreInfo();

  return (
    <div className="pt-24">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Trang chủ", path: "/" },
          { name: "Chính sách bảo hành", path: "/chinh-sach-bao-hanh" },
        ])}
      />
      <section className="border-b border-card-border bg-background engineering-grid py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: "Chính sách bảo hành" },
            ]}
          />
          <h1 className="font-display text-3xl leading-[1.18] font-extrabold tracking-tight text-foreground sm:text-4xl">
            Chính sách bảo hành tại Fixed
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Áp dụng cho tất cả dịch vụ sửa chữa, nâng cấp linh kiện và laptop
            cung cấp trực tiếp tại {storeInfo.address}.
          </p>
        </div>
      </section>

      <section className="bg-background py-12 sm:py-16">
        <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8 text-sm leading-relaxed text-foreground/85">
          <div className="border border-card-border bg-card p-6 space-y-3">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              1. Thời hạn bảo hành tiêu chuẩn
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-muted">
              <li>
                <strong className="text-foreground">RAM &amp; Ổ cứng SSD chính hãng:</strong>{" "}
                Bảo hành 1 đổi 1 từ 24 – 36 tháng theo tiêu chuẩn hãng sản xuất.
              </li>
              <li>
                <strong className="text-foreground">Pin, Màn hình, Bàn phím, Quạt, Loa:</strong>{" "}
                Bảo hành từ 6 – 12 tháng (1 đổi 1 nếu lỗi kỹ thuật từ nhà sản xuất).
              </li>
              <li>
                <strong className="text-foreground">Sửa chữa Mainboard / IC nguồn / Bản lề:</strong>{" "}
                Bảo hành từ 3 – 6 tháng theo đúng hạng mục ghi trên phiếu biên nhận.
              </li>
              <li>
                <strong className="text-foreground">Laptop tuyển chọn tại Fixed:</strong>{" "}
                Bảo hành phần cứng 12 tháng trực tiếp tại cửa hàng, hỗ trợ cài đặt &amp; vệ sinh định kỳ.
              </li>
            </ul>
          </div>

          <div className="border border-card-border bg-card p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-foreground">
              2. Điều kiện tiếp nhận bảo hành
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-muted">
              <li>
                Sản phẩm / linh kiện còn trong thời hạn bảo hành ghi trên tem bảo
                hành hoặc phiếu nhận máy (có thể tra cứu nhanh bằng Số điện thoại).
              </li>
              <li>
                Tem bảo hành của Fixed còn nguyên vẹn, không rách nát, tẩy xóa
                hoặc có dấu hiệu tự ý tháo lắp từ bên ngoài.
              </li>
              <li>
                Lỗi phát sinh thuộc đúng hạng mục đã sửa chữa hoặc lỗi kỹ thuật
                của linh kiện thay thế.
              </li>
            </ul>
          </div>

          <div className="border border-card-border bg-card p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-foreground">
              3. Trường hợp ngoài phạm vi bảo hành
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-muted">
              <li>
                Thiết bị bị rơi vỡ, móp méo, cong vênh, nứt màn hình do tác động
                vật lý từ người sử dụng.
              </li>
              <li>
                Thiết bị bị vào nước, chất lỏng, ẩm mốc, cháy nổ do dùng sai bộ
                sạc hoặc nguồn điện không ổn định.
              </li>
              <li>
                Lỗi phần mềm do virus, cài đặt phần mềm không rõ nguồn gốc (Fixed
                vẫn hỗ trợ kiểm tra &amp; xử lý tối ưu chi phí cho khách cũ).
              </li>
            </ul>
          </div>

          <div className="border border-card-border bg-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-foreground">
              4. Quy trình &amp; Liên hệ bảo hành
            </h2>
            <p className="text-muted">
              Khách hàng chỉ cần mang máy trực tiếp tới{" "}
              <strong className="text-foreground">{storeInfo.address}</strong>{" "}
              ({storeInfo.hoursWeekday} · {storeInfo.hoursWeekend}) hoặc nhắn
              Zalo trước để kỹ thuật viên ưu tiên xử lý lấy liền.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={`tel:${storeInfo.hotlineRaw}`}
                className="inline-flex items-center gap-2 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold text-primary-solid-text"
              >
                <Phone className="h-3.5 w-3.5" />
                Gọi {storeInfo.hotlineDisplay}
              </a>
              <a
                href={storeInfo.zaloUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-card-border bg-background px-5 py-2.5 font-mono text-xs font-semibold text-foreground hover:border-foreground"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Nhắn Zalo hỗ trợ
              </a>
              <Link
                href="/lien-he"
                className="inline-flex items-center gap-2 border border-card-border bg-background px-5 py-2.5 font-mono text-xs font-semibold text-foreground hover:border-foreground"
              >
                Đặt lịch kiểm tra
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
