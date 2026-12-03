"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Clock,
  MapPin,
} from "lucide-react";
import { DEFAULT_STORE_INFO, type StoreInfo } from "@/lib/types";
import { CountUpMetric, EDITORIAL_EASE } from "@/components/ui/Motion";

export function HeroSection({
  storeInfo = DEFAULT_STORE_INFO,
}: {
  storeInfo?: StoreInfo;
}) {
  const STORE_INFO = storeInfo;
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Subtle depth parallax on scroll — refined, non-gimmicky
  const watermarkY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const imageY = useTransform(scrollYProgress, [0, 1], [0, -32]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-card-border bg-background engineering-grid pt-28 pb-16 sm:pt-36 sm:pb-20"
    >
      {/* Subtle Oversized Watermark Typography with gentle scroll parallax */}
      <motion.div
        aria-hidden="true"
        style={{ y: watermarkY }}
        className="pointer-events-none absolute inset-x-0 top-14 flex justify-center overflow-hidden select-none sm:top-10"
      >
        <span
          className="font-display text-[24vw] leading-[0.85] font-extrabold tracking-[-0.04em] uppercase"
          style={{ color: "var(--watermark)" }}
        >
          FIXED
        </span>
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              className="inline-flex items-center gap-2.5 rounded-full border border-foreground/15 bg-card/90 px-4 py-1.5 backdrop-blur-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-foreground/85">
                243 Tân Sơn Nhì · Mở cửa 08:00 – 21:00
              </span>
            </motion.div>

            {/* Clean Title-Case H1 — crisp Vietnamese diacritics, zero awkward wrapping */}
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EDITORIAL_EASE }}
              className="font-display text-4xl leading-[1.15] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-5xl lg:text-[52px]"
            >
              Sửa Laptop Nhanh,
              <span className="block text-foreground/60">
                Chuẩn &amp; Minh Bạch
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EDITORIAL_EASE }}
              className="max-w-xl text-base leading-relaxed text-muted"
            >
              Trung tâm sửa chữa, nâng cấp laptop &amp; PC chuyên sâu tại Tân
              Phú, TP.HCM. Kiểm tra chẩn đoán miễn phí, báo giá rõ ràng trước
              khi làm — khách hàng ngồi xem sửa lấy liền trong ngày.
            </motion.p>

            {/* Quick trust highlights */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: EDITORIAL_EASE }}
              className="flex flex-wrap gap-x-6 gap-y-2 pt-1 font-mono text-xs text-foreground/80"
            >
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
            </motion.div>

            {/* Smart-Drone style Pill CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: EDITORIAL_EASE }}
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <a
                href="#dat-lich"
                className="group inline-flex items-center gap-3 rounded-full bg-primary-solid py-3.5 pr-4 pl-7 text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text transition-opacity duration-200 hover:opacity-90"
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
                className="inline-flex items-center gap-2 rounded-full border border-foreground/25 bg-card/85 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-foreground backdrop-blur-sm transition-colors duration-200 hover:border-foreground hover:bg-card"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Nhắn Zalo 5 phút</span>
              </a>

              <Link
                href="/bao-gia"
                className="px-2 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                Xem bảng giá →
              </Link>
            </motion.div>
          </div>

          {/* Right Studio Hardware Visual with gentle parallax */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.14, ease: EDITORIAL_EASE }}
            style={{ y: imageY }}
            className="lg:col-span-6"
          >
            <div className="group relative border border-card-border bg-card p-3 sm:p-4">
              {/* Technical corner ticks */}
              <span className="pointer-events-none absolute -top-px -left-px h-3.5 w-3.5 border-t-2 border-l-2 border-foreground" />
              <span className="pointer-events-none absolute -top-px -right-px h-3.5 w-3.5 border-t-2 border-r-2 border-foreground" />
              <span className="pointer-events-none absolute -bottom-px -left-px h-3.5 w-3.5 border-b-2 border-l-2 border-foreground" />
              <span className="pointer-events-none absolute -bottom-px -right-px h-3.5 w-3.5 border-b-2 border-r-2 border-foreground" />

              <div className="relative aspect-[16/10] overflow-hidden bg-stage">
                <img
                  src="/images/hero-laptop.jpg"
                  alt="Sửa chữa & nâng cấp laptop chuyên sâu tại Fixed"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 border border-foreground/15 bg-card/90 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground backdrop-blur-sm">
                  FIXED LAB · TÂN SƠN NHÌ
                </div>
                <div className="absolute right-3 bottom-3 border border-foreground/15 bg-card/92 px-3 py-1.5 font-mono text-[11px] tracking-[0.08em] text-foreground backdrop-blur-sm">
                  KIỂM TRA: <span className="font-bold text-price">0 VNĐ</span>{" "}
                  · BH: <span className="font-bold">3–36 THÁNG</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Architectural Metrics Bar with Count-Up */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.35, ease: EDITORIAL_EASE }}
          className="mt-14 grid grid-cols-2 border border-card-border bg-card sm:mt-16 lg:grid-cols-4 divide-y sm:divide-y-0 divide-card-border sm:divide-x"
        >
          {STORE_INFO.stats.map((stat) => (
            <div
              key={stat.label}
              className="px-5 py-5 transition-colors hover:bg-stage/40 sm:px-6"
            >
              <p className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                <CountUpMetric value={stat.value} />
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
