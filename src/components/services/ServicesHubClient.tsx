"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import {
  DEFAULT_STORE_INFO,
  type ServiceItem,
  type StoreInfo,
} from "@/lib/types";
import { TechVisual } from "@/components/brand/TechVisual";

const CATEGORIES = [
  "Tất cả",
  "Sửa chữa",
  "Nâng cấp",
  "Vệ sinh & Phần mềm",
  "Sửa Main",
] as const;

export function ServicesHubClient({
  services = [],
  storeInfo = DEFAULT_STORE_INFO,
}: {
  services?: ServiceItem[];
  storeInfo?: StoreInfo;
}) {
  const STORE_INFO = storeInfo;
  const [activeCat, setActiveCat] =
    useState<(typeof CATEGORIES)[number]>("Tất cả");

  const filtered =
    activeCat === "Tất cả"
      ? services
      : services.filter((s) => s.category === activeCat);

  return (
    <div>
      {/* Filter bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-card-border pb-6">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = activeCat === cat;
            const count =
              cat === "Tất cả"
                ? services.length
                : services.filter((s) => s.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-[0.08em] transition-colors ${
                  isActive
                    ? "border-foreground bg-primary-solid text-primary-solid-text"
                    : "border-card-border bg-card text-muted hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
        <span className="font-mono text-xs uppercase tracking-wider text-muted">
          Hiển thị <strong className="text-foreground">{filtered.length}</strong>{" "}
          / {services.length} dịch vụ
        </span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((svc) => (
          <Link
            key={svc.slug}
            href={`/dich-vu/${svc.slug}`}
            className="group flex flex-col justify-between border border-card-border bg-card transition-colors hover:border-foreground"
          >
            <div>
              <TechVisual
                type={svc.visual}
                imageUrl={svc.imageUrl}
                code={svc.code}
                label={svc.category}
                alt={svc.title}
                aspect="4/3"
              />
              <div className="p-6">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  {svc.category} · {svc.turnaround}
                </span>
                <h2 className="mt-2 text-xl font-bold text-foreground">
                  {svc.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {svc.summary}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-card-border px-6 py-4">
              <div className="min-w-0">
                <p className="font-display text-base font-extrabold tracking-tight text-price sm:text-xl">
                  {svc.priceText}
                </p>
                <p className="mt-0.5 font-mono text-xs text-muted">
                  {svc.warranty}
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-card-border text-muted transition-colors group-hover:border-foreground group-hover:bg-primary-solid group-hover:text-primary-solid-text">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}

        {/* Quick quote CTA card */}
        <div className="flex flex-col justify-between border border-foreground bg-primary-solid p-6 text-primary-solid-text">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-70">
              BÁO GIÁ NHANH 5 PHÚT
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight">
              Cần kiểm tra lỗi khác?
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed opacity-75">
              Gửi ảnh chụp lỗi hoặc tên mã máy qua Zalo — kỹ thuật viên Fixed
              kiểm tra &amp; báo chi phí trọn gói trong 5 phút.
            </p>
          </div>
          <div className="mt-6 flex gap-2.5 border-t border-current/15 pt-4">
            <a
              href={STORE_INFO.zaloUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 bg-background px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Nhắn Zalo
            </a>
            <Link
              href="/bao-gia"
              className="inline-flex items-center justify-center border border-current/30 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em]"
            >
              Bảng giá
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
