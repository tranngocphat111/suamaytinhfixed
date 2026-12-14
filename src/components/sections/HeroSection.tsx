"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Clock,
  MapPin,
} from "lucide-react";
import { DEFAULT_STORE_INFO, type StoreInfo } from "@/lib/types";
import { CountUpMetric } from "@/components/ui/Motion";

function extractWeekdayHours(hoursWeekday?: string): string {
  const match = (hoursWeekday || "").match(
    /(\d{1,2}:\d{2}\s*[–\-]\s*\d{1,2}:\d{2})/
  );
  return match ? match[1] : "08:00 – 20:00";
}

export function HeroSection({
  storeInfo = DEFAULT_STORE_INFO,
}: {
  storeInfo?: StoreInfo;
}) {
  const STORE_INFO = storeInfo;
  const openHours = extractWeekdayHours(STORE_INFO.hoursWeekday);

  return (
    <section className="relative overflow-hidden border-b border-card-border bg-background engineering-grid pt-24 pb-14 sm:pt-32 sm:pb-20">
      {/* Subtle Oversized Watermark Typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-14 flex justify-center overflow-hidden select-none sm:top-10"
      >
        <span
          className="font-display text-[24vw] leading-[0.85] font-extrabold tracking-[-0.04em] uppercase"
          style={{ color: "var(--watermark)" }}
        >
          FIXED
        </span>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy Column — zero initial opacity delay for instant Mobile LCP */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-foreground/15 bg-card px-4 py-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="font-mono text-xs font-medium tracking-[0.06em] text-foreground/85">
                243 Tân Sơn Nhì · Mở cửa {openHours}
              </span>
            </div>

            <h1 className="font-display text-3xl leading-[1.15] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-5xl lg:text-[52px]">
              Sửa Laptop Nhanh,{" "}
              <span className="block text-foreground/65">
                Chuẩn &amp; Minh Bạch
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted">
              Trung tâm sửa chữa, nâng cấp laptop &amp; PC chuyên sâu tại Tân
              Phú, TP.HCM. Kiểm tra chẩn đoán miễn phí, báo giá rõ ràng trước
              khi làm — khách hàng ngồi xem sửa lấy liền trong ngày.
            </p>

            {/* Quick trust highlights */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-0.5 font-mono text-xs text-foreground/85">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-muted" />
                Lấy ngay 30–60 phút
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-muted" />
                Kiểm tra miễn phí 100%
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-muted" />
                Tân Phú, TP.HCM
              </span>
            </div>

            {/* Primary & Secondary CTAs — kept high above mobile fold */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#dat-lich"
                className="group inline-flex items-center gap-3 rounded-full bg-primary-solid py-3 pr-4 pl-6 text-xs font-semibold uppercase tracking-[0.1em] text-primary-solid-text transition-opacity duration-200 hover:opacity-90"
              >
                <span>Đặt lịch sửa ngay</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-background/15 transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </a>

              <a
                href={STORE_INFO.zaloUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-foreground/25 bg-card px-5 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-foreground transition-colors duration-200 hover:border-foreground"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Nhắn Zalo 5 phút</span>
              </a>

              <Link
                href="/bao-gia"
                className="px-2 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-foreground/75 underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                Xem bảng giá →
              </Link>
            </div>
          </div>

          {/* Right Studio Hardware Visual — eager high-priority LCP image */}
          <div className="lg:col-span-6">
            <div className="group relative border border-card-border bg-card p-3 sm:p-4">
              <span className="pointer-events-none absolute -top-px -left-px h-3.5 w-3.5 border-t-2 border-l-2 border-foreground" />
              <span className="pointer-events-none absolute -top-px -right-px h-3.5 w-3.5 border-t-2 border-r-2 border-foreground" />
              <span className="pointer-events-none absolute -bottom-px -left-px h-3.5 w-3.5 border-b-2 border-l-2 border-foreground" />
              <span className="pointer-events-none absolute -bottom-px -right-px h-3.5 w-3.5 border-b-2 border-r-2 border-foreground" />

              <div className="relative aspect-[16/10] overflow-hidden bg-stage">
                <img
                  src="/images/hero-laptop.jpg"
                  alt="Sửa chữa và nâng cấp laptop chuyên sâu tại Sửa Máy Tính Fixed Tân Phú"
                  width={1376}
                  height={768}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute top-3 left-3 border border-foreground/15 bg-card/95 px-3 py-1 font-mono text-xs font-semibold tracking-[0.08em] text-foreground">
                  FIXED · TÂN SƠN NHÌ
                </div>
                <div className="absolute right-3 bottom-3 border border-foreground/15 bg-card/95 px-3 py-1.5 font-mono text-xs tracking-[0.06em] text-foreground">
                  KIỂM TRA:{" "}
                  <span className="font-bold text-price">0 VNĐ</span> · BH:{" "}
                  <span className="font-bold">3–36 THÁNG</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Architectural Metrics Bar */}
        <div className="mt-12 grid grid-cols-2 divide-y divide-card-border border border-card-border bg-card sm:mt-16 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {STORE_INFO.stats.map((stat) => (
            <div
              key={stat.label}
              className="px-5 py-5 transition-colors hover:bg-stage/40 sm:px-6"
            >
              <p className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                <CountUpMetric value={stat.value} />
              </p>
              <p className="mt-1 font-mono text-xs uppercase tracking-[0.08em] text-foreground/70">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
