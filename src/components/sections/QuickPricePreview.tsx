"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import {
  DEFAULT_STORE_INFO,
  type PriceGroup,
  type StoreInfo,
} from "@/lib/types";
import { Reveal } from "@/components/ui/Motion";

const SUMMARY_PRICES = [
  {
    name: "Cài Windows 10/11 sạch + Driver + Office cơ bản",
    time: "30–45 phút",
    price: "150.000đ",
  },
  {
    name: "Vệ sinh toàn diện + Tra keo tản nhiệt Arctic MX-6",
    time: "45–60 phút",
    price: "200.000đ",
  },
  {
    name: "Cài phần mềm chuyên ngành theo yêu cầu",
    time: "15 phút",
    price: "50.000đ / PM",
  },
  {
    name: "Nâng cấp RAM 8GB / 16GB DDR4–DDR5 chính hãng",
    time: "15 phút",
    price: "Từ 450.000đ",
  },
  {
    name: "Nâng cấp SSD NVMe M.2 256GB / 512GB (kèm cài Win)",
    time: "30 phút",
    price: "Từ 650.000đ",
  },
  {
    name: "Thay màn hình FHD IPS / 144Hz Gaming",
    time: "30–45 phút",
    price: "Từ 950.000đ",
  },
  {
    name: "Thay pin Laptop / MacBook chuẩn dung lượng",
    time: "20 phút",
    price: "Từ 450.000đ",
  },
  {
    name: "Sửa mainboard chuyên sâu (nguồn, IC, vô nước)",
    time: "Trong ngày",
    price: "Kiểm tra 0đ · Báo giá trước",
  },
];

export function QuickPricePreview({
  storeInfo = DEFAULT_STORE_INFO,
  pricingGroups = [],
}: {
  storeInfo?: StoreInfo;
  pricingGroups?: PriceGroup[];
}) {
  const STORE_INFO = storeInfo;
  const liveRows = pricingGroups
    .flatMap((g) => g.rows)
    .slice(0, 8)
    .map((r) => ({
      name: r.service,
      time: r.time,
      price: r.price,
    }));
  const displayPrices = liveRows.length > 0 ? liveRows : SUMMARY_PRICES;
  return (
    <section className="border-b border-card-border bg-card py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl leading-[1.18] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-4xl">
              Bảng giá minh bạch
            </h2>
          </div>
          <Link
            href="/bao-gia"
            className="inline-flex items-center gap-2 border border-foreground/20 bg-background px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors duration-200 hover:border-foreground hover:bg-primary-solid hover:text-primary-solid-text"
          >
            <span>Xem bảng giá chi tiết</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="overflow-hidden border border-card-border bg-background">
            <div className="hidden grid-cols-12 border-b border-card-border bg-stage px-6 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted sm:grid">
              <span className="col-span-7">Hạng mục dịch vụ</span>
              <span className="col-span-2">Thời gian</span>
              <span className="col-span-3 text-right">Chi phí tham khảo</span>
            </div>
            <div className="divide-y divide-card-border">
              {displayPrices.map((row) => (
                <div
                  key={row.name}
                  className="grid grid-cols-1 gap-1.5 bg-card px-5 py-4.5 transition-colors duration-200 hover:bg-stage/60 sm:grid-cols-12 sm:items-center sm:px-6"
                >
                  <span className="text-[15px] font-semibold text-foreground sm:col-span-7">
                    {row.name}
                  </span>
                  <span className="font-mono text-xs text-muted sm:col-span-2">
                    {row.time}
                  </span>
                  <span className="font-display text-lg font-extrabold tracking-tight text-price sm:col-span-3 sm:text-right sm:text-xl">
                    {row.price}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex flex-col items-start justify-between gap-3 border-t border-card-border bg-stage/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
              <p className="font-mono text-xs text-muted">
                CAM KẾT BÁO GIÁ TRƯỚC — KHÔNG PHÁT SINH · KIỂM TRA MIỄN PHÍ 100%
              </p>
              <a
                href={STORE_INFO.zaloUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-foreground hover:underline"
              >
                <MessageCircle className="h-4 w-4" />
                Nhắn mã máy báo giá chuẩn →
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
