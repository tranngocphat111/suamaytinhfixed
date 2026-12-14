import React from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import { FacebookIcon } from "@/components/ui/FacebookIcon";
import { FixedLogo } from "@/components/brand/FixedLogo";
import { LazyGoogleMap } from "@/components/ui/LazyGoogleMap";
import { DEFAULT_STORE_INFO, type StoreInfo } from "@/lib/types";
import type { NavServiceLink } from "@/components/layout/Navbar";

const FALLBACK_FOOTER_SERVICES: NavServiceLink[] = [
  { slug: "sua-laptop", label: "Sửa laptop lấy liền" },
  { slug: "nang-cap-ram-ssd", label: "Nâng cấp RAM / SSD" },
  { slug: "thay-man-hinh", label: "Thay màn hình laptop" },
  { slug: "ve-sinh-laptop", label: "Vệ sinh & tra keo tản nhiệt" },
  { slug: "cai-windows-macos", label: "Cài Windows / macOS" },
  { slug: "sua-main-chuyen-sau", label: "Sửa main chuyên sâu" },
  { slug: "thay-pin-laptop", label: "Thay pin laptop" },
  { slug: "thay-ban-phim-laptop", label: "Thay bàn phím laptop" },
  { slug: "thay-nang-cap-ssd", label: "Thay / nâng cấp SSD" },
  { slug: "sua-laptop-khong-len-nguon", label: "Sửa không lên nguồn" },
  { slug: "sua-ban-le", label: "Sửa bản lề laptop" },
  { slug: "thay-quat-tan-nhiet", label: "Thay quạt tản nhiệt" },
  { slug: "thay-loa-laptop", label: "Thay loa laptop" },
  { slug: "thay-vo-laptop", label: "Thay vỏ laptop" },
  { slug: "cuu-du-lieu-xu-ly-tu-xa", label: "Cứu dữ liệu & hỗ trợ từ xa" },
];

export function Footer({
  storeInfo = DEFAULT_STORE_INFO,
  services = FALLBACK_FOOTER_SERVICES,
}: {
  storeInfo?: StoreInfo;
  services?: NavServiceLink[];
}) {
  const STORE_INFO = storeInfo;
  const serviceLinks =
    services.length > 0 ? services : FALLBACK_FOOTER_SERVICES;

  return (
    <footer className="border-t border-card-border bg-card text-foreground">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-24 sm:px-6 sm:pb-12 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Column 1: Brand & Contact Info */}
          <div className="lg:col-span-4 space-y-5">
            <FixedLogo showTagline size="md" />
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Trung tâm sửa chữa, nâng cấp laptop &amp; PC chuyên sâu tại Tân
              Phú, TP.HCM. Làm việc theo nguyên tắc: kiểm tra miễn phí, báo giá
              trước, minh bạch tuyệt đối.
            </p>

            <div className="flex flex-wrap gap-2">
              {[
                "Không tráo linh kiện",
                "Không báo giá ảo",
                "Không phát sinh phí",
              ].map((pill) => (
                <span
                  key={pill}
                  className="inline-flex items-center gap-1.5 border border-card-border bg-background px-2.5 py-1 text-xs font-medium text-foreground/85"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  {pill}
                </span>
              ))}
            </div>

            <div className="space-y-2.5 pt-2 text-xs text-foreground/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" />
                <span>{STORE_INFO.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-3.5 w-3.5 shrink-0 text-muted" />
                <a
                  href={`tel:${STORE_INFO.hotlineRaw}`}
                  className="font-mono font-semibold hover:underline"
                >
                  {STORE_INFO.hotlineDisplay}
                </a>
                <span className="text-muted">·</span>
                <a
                  href={STORE_INFO.zaloUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-foreground/75 hover:text-foreground hover:underline"
                >
                  Zalo 5 phút
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-3.5 w-3.5 shrink-0 text-muted" />
                <a
                  href={`mailto:${STORE_INFO.email}`}
                  className="hover:underline"
                >
                  {STORE_INFO.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <FacebookIcon className="h-3.5 w-3.5 shrink-0 text-muted" />
                <a
                  href={STORE_INFO.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  {STORE_INFO.facebookHandle}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" />
                <div className="font-mono text-xs text-foreground/75">
                  <p>{STORE_INFO.hoursWeekday}</p>
                  <p>{STORE_INFO.hoursWeekend}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Complete Service Groups + Explore & Policies */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-12 lg:col-span-5">
            <div className="sm:col-span-7">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                  Dịch vụ sửa chữa
                </h3>
                <Link
                  href="/dich-vu"
                  className="font-mono text-xs text-foreground/70 hover:text-foreground hover:underline"
                >
                  Tất cả →
                </Link>
              </div>
              <ul className="mt-4 grid grid-cols-1 gap-x-4 gap-y-2 text-xs text-foreground/75 sm:grid-cols-2">
                {serviceLinks.map((svc) => (
                  <li key={svc.slug}>
                    <Link
                      href={`/dich-vu/${svc.slug}`}
                      className="transition-colors hover:text-foreground hover:underline"
                    >
                      {svc.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sm:col-span-5 space-y-6">
              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                  Khám phá
                </h3>
                <ul className="mt-4 space-y-2 text-xs text-foreground/75">
                  {[
                    { label: "Tất cả dịch vụ", href: "/dich-vu" },
                    { label: "Bảng giá minh bạch", href: "/bao-gia" },
                    { label: "Laptop & Linh kiện", href: "/san-pham" },
                    { label: "Blog kiến thức", href: "/blog" },
                    { label: "Tìm kiếm nhanh", href: "/tim-kiem" },
                    { label: "Đặt lịch & Liên hệ", href: "/lien-he" },
                  ].map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="transition-colors hover:text-foreground hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                  Chính sách
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-foreground/75">
                  <li>
                    <Link
                      href="/chinh-sach-bao-hanh"
                      className="transition-colors hover:text-foreground hover:underline"
                    >
                      Chính sách bảo hành
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/chinh-sach-bao-mat"
                      className="transition-colors hover:text-foreground hover:underline"
                    >
                      Chính sách bảo mật
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/dieu-khoan-su-dung"
                      className="transition-colors hover:text-foreground hover:underline"
                    >
                      Điều khoản sử dụng
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Column 3: Lightweight Lazy Google Maps */}
          <div className="lg:col-span-3 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                Bản đồ cửa hàng
              </h3>
              <a
                href={STORE_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-foreground/75 hover:text-foreground hover:underline"
              >
                Chỉ đường <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
            <LazyGoogleMap
              embedUrl={STORE_INFO.mapsEmbedUrl}
              mapsUrl={STORE_INFO.mapsUrl}
              address={STORE_INFO.address}
              heightClass="h-48"
            />
            <p className="text-xs leading-relaxed text-muted">
              Gần Đại học Công Thương TP.HCM &amp; Celadon City · Có chỗ để xe
              thoải mái trước cửa hàng.
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-card-border pt-6 text-xs text-muted sm:flex-row">
          <p className="font-mono">
            © 2026 FIXED — Sửa Máy Tính &amp; Laptop Tân Phú, TP.HCM.
          </p>
          <div className="flex items-center gap-5 font-mono text-xs">
            <a
              href={STORE_INFO.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground"
            >
              Facebook
            </a>
            <a
              href={STORE_INFO.zaloUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground"
            >
              Zalo
            </a>
            <a
              href={STORE_INFO.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground"
            >
              Google Maps
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
