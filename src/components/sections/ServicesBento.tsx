"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, MessageCircle, Wrench } from "lucide-react";
import {
  DEFAULT_STORE_INFO,
  type ServiceItem,
  type StoreInfo,
} from "@/lib/types";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export function ServicesBento({
  services = [],
  storeInfo = DEFAULT_STORE_INFO,
}: {
  services?: ServiceItem[];
  storeInfo?: StoreInfo;
}) {
  const STORE_INFO = storeInfo;
  const mainServices = services.slice(0, 5);

  return (
    <section className="border-b border-card-border bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              DỊCH VỤ CHÍNH · REPAIR &amp; UPGRADE
            </span>
            <h2 className="mt-2 font-display text-3xl leading-[1.18] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-4xl">
              Sửa chữa &amp; nâng cấp laptop
            </h2>
          </div>
          <Link
            href="/dich-vu"
            className="inline-flex items-center gap-2 border border-foreground/20 bg-card px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors duration-200 hover:border-foreground hover:bg-primary-solid hover:text-primary-solid-text"
          >
            <span>Tất cả {services.length} dịch vụ</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Reveal>

        {/* 3x2 Monochrome Grid with smooth staggered entrance */}
        <StaggerGroup className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mainServices.map((svc) => (
            <StaggerItem key={svc.slug} className="h-full">
              <Link
                href={`/dich-vu/${svc.slug}`}
                className="group relative flex h-full flex-col justify-between border border-card-border bg-card p-6 transition-colors duration-300 hover:border-foreground"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                      {svc.code} · {svc.category}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted transition-colors group-hover:border-foreground group-hover:bg-primary-solid group-hover:text-primary-solid-text">
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold tracking-tight text-foreground">
                    {svc.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">
                    {svc.summary}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-end justify-between gap-2 border-t border-card-border pt-4">
                  <div className="min-w-0">
                    <p className="font-display text-base font-extrabold tracking-tight text-price sm:text-xl">
                      {svc.priceText}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-muted">
                      {svc.turnaround}
                    </p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap font-mono text-xs font-semibold uppercase tracking-[0.08em] text-foreground/75 group-hover:text-foreground">
                    Chi tiết →
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}

          {/* 6th Card: High-Contrast Solid Dark CTA */}
          <StaggerItem className="h-full">
            <div className="flex h-full flex-col justify-between border border-foreground bg-primary-solid p-6 text-primary-solid-text">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] opacity-75">
                    QUICK DIAGNOSTIC
                  </span>
                  <Wrench className="h-4 w-4 opacity-75" />
                </div>

                <h3 className="mt-5 font-display text-2xl leading-[1.2] font-extrabold tracking-tight">
                  Không chắc máy bị lỗi gì?
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed opacity-80">
                  Chụp ảnh tình trạng hoặc nhắn mã máy qua Zalo — kỹ thuật viên
                  Fixed kiểm tra tư vấn &amp; báo giá chính xác chỉ trong 5
                  phút.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-current/15 pt-4">
                <a
                  href={STORE_INFO.zaloUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 bg-background px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-foreground transition-opacity hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" />
                  Nhắn Zalo ngay
                </a>
                <Link
                  href="/bao-gia"
                  className="inline-flex items-center justify-center border border-current/30 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] transition-colors hover:bg-background/10"
                >
                  Bảng giá
                </Link>
              </div>
            </div>
          </StaggerItem>
        </StaggerGroup>
      </div>
    </section>
  );
}
