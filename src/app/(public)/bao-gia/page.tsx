import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { MessageCircle, ShieldCheck, Phone, ArrowRight, ArrowUpRight } from "lucide-react";
import { getPricingGroups, getStoreInfo } from "@/lib/data";
import { BookingForm } from "@/components/sections/BookingForm";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, buildOpenGraph, normalizeVi } from "@/lib/seo";

export const dynamic = "force-dynamic";

function resolvePricingRowHref(serviceName: string): string {
  const n = normalizeVi(serviceName);
  if (n.includes("ban le")) return "/dich-vu/sua-ban-le";
  if (n.includes("man hinh")) return "/dich-vu/thay-man-hinh";
  if (n.includes("pin")) return "/dich-vu/thay-pin-laptop";
  if (n.includes("ban phim") || n.includes("phim")) return "/dich-vu/thay-ban-phim-laptop";
  if (n.includes("quat")) return "/dich-vu/thay-quat-tan-nhiet";
  if (n.includes("loa")) return "/dich-vu/thay-loa-laptop";
  if (n.includes("vo laptop") || n.includes("thay vo")) return "/dich-vu/thay-vo-laptop";
  if (n.includes("ssd")) return "/dich-vu/thay-nang-cap-ssd";
  if (n.includes("ram")) return "/dich-vu/nang-cap-ram-ssd";
  if (n.includes("ve sinh") || n.includes("keo tan nhiet")) return "/dich-vu/ve-sinh-laptop";
  if (n.includes("windows") || n.includes("macos") || n.includes("phan mem")) return "/dich-vu/cai-windows-macos";
  if (n.includes("tu xa") || n.includes("du lieu") || n.includes("ultraview")) return "/dich-vu/cuu-du-lieu-xu-ly-tu-xa";
  if (n.includes("khong len nguon") || n.includes("mat nguon")) return "/dich-vu/sua-laptop-khong-len-nguon";
  if (n.includes("main") || n.includes("ic") || n.includes("vo nuoc")) return "/dich-vu/sua-main-chuyen-sau";
  return "/dich-vu/sua-laptop";
}

export const metadata: Metadata = {
  title: "Bảng Giá Sửa Laptop Minh Bạch Tân Phú",
  description:
    "Bảng giá minh bạch dịch vụ sửa laptop, cài Windows 150K, vệ sinh 200K, nâng cấp RAM/SSD, thay màn hình tại Sửa máy tính Fixed Tân Phú.",
  alternates: {
    canonical: "/bao-gia",
  },
  openGraph: buildOpenGraph({
    title: "Bảng Giá Sửa Laptop Minh Bạch Tân Phú | FIXED",
    description:
      "Bảng giá minh bạch dịch vụ sửa laptop, cài Windows 150K, vệ sinh 200K, nâng cấp RAM/SSD, thay màn hình tại Sửa máy tính Fixed Tân Phú.",
    path: "/bao-gia",
  }),
};

export default async function PricingPage() {
  const [pricingGroups, storeInfo] = await Promise.all([
    getPricingGroups(),
    getStoreInfo(),
  ]);
  return (
    <div className="pt-24">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Trang chủ", path: "/" },
          { name: "Bảng giá", path: "/bao-gia" },
        ])}
      />
      {/* Header */}
      <section className="border-b border-card-border bg-background engineering-grid py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: "Bảng giá" },
            ]}
          />
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="font-display text-3xl leading-[1.18] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-5xl">
                Bảng giá &amp; báo giá nhanh
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                Giá công khai rõ ràng trước khi sửa — không phụ thu, không vẽ
                bệnh. Chụp ảnh tình trạng hoặc tem mã máy gửi Zalo để nhận báo
                giá chính xác trong 5 phút.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-foreground bg-primary-solid p-6 text-primary-solid-text">
                <p className="text-sm font-semibold">
                  Gửi ảnh lỗi hoặc mã máy qua Zalo — kỹ thuật viên báo giá chuẩn
                  ngay!
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={storeInfo.zaloUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-background px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Nhắn Zalo ngay
                  </a>
                  <a
                    href={`tel:${storeInfo.hotlineRaw}`}
                    className="inline-flex items-center gap-2 border border-current/30 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {storeInfo.hotlineDisplay}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full Categorized Price Tables */}
      <section className="border-b border-card-border bg-card py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {pricingGroups.map((group) => (
            <div key={group.code}>
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center border border-foreground/20 bg-stage font-mono text-xs font-semibold text-foreground">
                  {group.code}
                </span>
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-foreground sm:text-3xl">
                  {group.title}
                </h2>
              </div>

              <div className="overflow-hidden border border-card-border">
                <div className="hidden grid-cols-12 border-b border-card-border bg-stage px-6 py-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted md:grid">
                  <span className="col-span-6">Hạng mục</span>
                  <span className="col-span-2">Thời gian</span>
                  <span className="col-span-2">Bảo hành</span>
                  <span className="col-span-2 text-right">Giá tham khảo</span>
                </div>
                <div className="divide-y divide-card-border bg-background">
                  {group.rows.map((row) => {
                    const targetHref = resolvePricingRowHref(row.service);
                    return (
                      <div
                        key={row.service}
                        className="grid grid-cols-1 gap-1.5 px-5 py-4.5 transition-colors hover:bg-stage/50 md:grid-cols-12 md:items-center md:px-6"
                      >
                        <Link
                          href={targetHref}
                          className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-foreground hover:underline md:col-span-6"
                        >
                          <span>{row.service}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted opacity-60 transition-opacity group-hover:opacity-100" />
                        </Link>
                        <span className="font-mono text-xs text-muted md:col-span-2">
                          {row.time}
                        </span>
                        <span className="font-mono text-xs text-muted md:col-span-2">
                          {row.warranty}
                        </span>
                        <span className="font-display text-lg font-extrabold tracking-tight text-price md:col-span-2 md:text-right sm:text-xl">
                          {row.price}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}

          {/* 4 Pricing Commitments */}
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Kiểm tra chẩn đoán miễn phí 100%",
              "Báo giá trọn gói trước — không phát sinh",
              "Miễn phí công lắp khi nâng cấp RAM / SSD",
              "Bảo hành rõ ràng 3 – 36 tháng theo từng gói",
            ].map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 border border-card-border bg-background p-4"
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-medium text-foreground">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quote Request Form */}
      <section className="bg-background engineering-grid py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
          <BookingForm
            title="Nhận Báo Giá Chi Tiết Theo Mã Máy"
            subtitle="Nhập tên dòng máy (ví dụ: Dell Latitude 5420, Asus Vivobook...) và lỗi đang gặp để Fixed gửi báo giá chính xác."
          />
          <div className="flex justify-center">
            <Link
              href="/dich-vu"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted hover:text-foreground"
            >
              Xem chi tiết từng nhóm dịch vụ <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
