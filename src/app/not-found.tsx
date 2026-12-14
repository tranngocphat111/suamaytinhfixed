import React from "react";
import Link from "next/link";
import { ArrowLeft, Search, Phone, MessageCircle, Wrench } from "lucide-react";
import { DEFAULT_STORE_INFO } from "@/lib/types";

const POPULAR_LINKS = [
  { label: "Sửa laptop lấy liền", href: "/dich-vu/sua-laptop" },
  { label: "Nâng cấp RAM / SSD", href: "/dich-vu/nang-cap-ram-ssd" },
  { label: "Thay màn hình laptop", href: "/dich-vu/thay-man-hinh" },
  { label: "Thay pin laptop", href: "/dich-vu/thay-pin-laptop" },
  { label: "Vệ sinh & tra keo tản nhiệt", href: "/dich-vu/ve-sinh-laptop" },
  { label: "Bảng giá minh bạch", href: "/bao-gia" },
];

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background engineering-grid px-4 py-16 text-foreground">
      <div className="w-full max-w-2xl border border-card-border bg-card p-8 sm:p-12">
        <div className="inline-flex items-center gap-2 border border-card-border bg-stage px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-muted">
          <span>LỖI 404</span>
          <span>·</span>
          <span>KHÔNG TÌM THẤY TRANG</span>
        </div>

        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Trang bạn tìm không tồn tại hoặc đã được chuyển vị trí
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Bạn có thể tìm kiếm dịch vụ, linh kiện cần sửa ngay bên dưới hoặc quay
          lại trang chủ Sửa Máy Tính Fixed (243 Tân Sơn Nhì, Tân Phú, TP.HCM).
        </p>

        {/* Quick Search Form */}
        <form
          action="/tim-kiem"
          method="get"
          className="mt-6 flex flex-col gap-2 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              name="q"
              aria-label="Tìm kiếm dịch vụ, laptop, bài viết"
              placeholder="Tìm dịch vụ: thay pin Dell, nâng SSD, sửa màn hình..."
              className="h-11 w-full border border-card-border bg-background pr-3 pl-10 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-11 bg-primary-solid px-6 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text transition-opacity hover:opacity-85"
          >
            Tìm kiếm
          </button>
        </form>

        {/* Popular Services */}
        <div className="mt-8 border-t border-card-border pt-6">
          <p className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            <Wrench className="h-3.5 w-3.5" />
            Dịch vụ phổ biến tại Fixed
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {POPULAR_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border border-card-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-foreground"
              >
                {item.label} →
              </Link>
            ))}
          </div>
        </div>

        {/* Navigation & Support Actions */}
        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-card-border pt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Về trang chủ
          </Link>
          <Link
            href="/dich-vu"
            className="inline-flex items-center gap-2 border border-card-border bg-background px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-foreground hover:border-foreground"
          >
            Xem tất cả dịch vụ
          </Link>
          <a
            href={`tel:${DEFAULT_STORE_INFO.hotlineRaw}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-xs font-semibold text-foreground hover:underline"
          >
            <Phone className="h-3.5 w-3.5" />
            {DEFAULT_STORE_INFO.hotlineDisplay}
          </a>
          <a
            href={DEFAULT_STORE_INFO.zaloUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-xs font-semibold text-foreground hover:underline"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Nhắn Zalo
          </a>
        </div>
      </div>
    </div>
  );
}
