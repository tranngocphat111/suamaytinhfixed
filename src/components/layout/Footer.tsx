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
import { DEFAULT_STORE_INFO, type StoreInfo } from "@/lib/types";

export function Footer({
  storeInfo = DEFAULT_STORE_INFO,
}: {
  storeInfo?: StoreInfo;
}) {
  const STORE_INFO = storeInfo;
  return (
    <footer className="border-t border-card-border bg-card text-foreground">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Column 1: Brand & Contact Info */}
          <div className="lg:col-span-4 space-y-6">
            <FixedLogo showTagline size="md" />
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Trung tâm sửa chữa, nâng cấp laptop & PC chuyên sâu tại Tân Phú,
              TP.HCM. Làm việc theo nguyên tắc: kiểm tra miễn phí, báo giá trước,
              minh bạch tuyệt đối.
            </p>

            {/* 3-NO Trust Pills */}
            <div className="flex flex-wrap gap-2">
              {[
                "Không tráo linh kiện",
                "Không báo giá ảo",
                "Không phát sinh phí",
              ].map((pill) => (
                <span
                  key={pill}
                  className="inline-flex items-center gap-1.5 border border-card-border bg-background px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-foreground/80"
                >
                  <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  {pill}
                </span>
              ))}
            </div>

            <div className="space-y-2.5 pt-2 text-xs text-foreground/80">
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
                  className="font-mono text-muted hover:text-foreground hover:underline"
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
                <div className="font-mono text-[11px] text-muted">
                  <p>{STORE_INFO.hoursWeekday}</p>
                  <p>{STORE_INFO.hoursWeekend}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="grid grid-cols-2 gap-8 lg:col-span-4">
            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground">
                Dịch vụ chính
              </h3>
              <ul className="mt-5 space-y-2.5 text-xs text-muted">
                {[
                  { label: "Sửa laptop lấy liền", href: "/dich-vu/sua-laptop" },
                  {
                    label: "Nâng cấp RAM / SSD",
                    href: "/dich-vu/nang-cap-ram-ssd",
                  },
                  {
                    label: "Thay màn hình laptop",
                    href: "/dich-vu/thay-man-hinh",
                  },
                  {
                    label: "Vệ sinh & tra keo tản nhiệt",
                    href: "/dich-vu/ve-sinh-laptop",
                  },
                  {
                    label: "Cài Windows / macOS",
                    href: "/dich-vu/cai-windows-macos",
                  },
                  {
                    label: "Sửa main chuyên sâu",
                    href: "/dich-vu/sua-main-chuyen-sau",
                  },
                  { label: "Thay pin / bàn phím", href: "/dich-vu/thay-pin-laptop" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground">
                Khám phá
              </h3>
              <ul className="mt-5 space-y-2.5 text-xs text-muted">
                {[
                  { label: "Bảng giá minh bạch", href: "/bao-gia" },
                  { label: "Laptop & Linh kiện", href: "/san-pham" },
                  { label: "Blog kiến thức", href: "/blog" },
                  { label: "Tìm kiếm nhanh", href: "/tim-kiem" },
                  { label: "Đặt lịch & Liên hệ", href: "/lien-he" },
                  { label: "Trang Quản Trị (Admin)", href: "/admin" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 3: Google Maps */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground">
                Bản đồ cửa hàng
              </h3>
              <a
                href={STORE_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-muted hover:text-foreground"
              >
                Chỉ đường <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
            <div className="overflow-hidden border border-card-border bg-stage">
              <iframe
                title="Bản đồ Sửa máy tính Fixed - 243 Tân Sơn Nhì"
                src={STORE_INFO.mapsEmbedUrl}
                className="h-52 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <p className="font-mono text-[10px] text-muted">
              Gần Đại học Công Thương TP.HCM &amp; Celadon City · Có chỗ để xe
              thoải mái trước cửa hàng.
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-card-border pt-6 text-[11px] text-muted sm:flex-row">
          <p className="font-mono">
            © 2026 FIXED — Sửa Máy Tính &amp; Laptop Tân Phú, TP.HCM.
          </p>
          <div className="flex items-center gap-5 font-mono text-[10px] uppercase tracking-[0.16em]">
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
