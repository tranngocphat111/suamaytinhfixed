"use client";

import React from "react";
import { ShieldCheck, Clock3, FileCheck2 } from "lucide-react";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/Motion";

const COMMITMENTS = [
  {
    code: "01",
    icon: FileCheck2,
    title: "Không báo giá ảo — Không phát sinh",
    desc: "Kiểm tra miễn phí và báo tổng chi phí trọn gói trước khi sửa. Giá chốt là giá cuối.",
  },
  {
    code: "02",
    icon: Clock3,
    title: "Không giam máy lâu quá hẹn",
    desc: "80% hạng mục sửa lấy ngay 30–60 phút. Ca mainboard chuyên sâu hoàn tất trong 24 giờ.",
  },
  {
    code: "03",
    icon: ShieldCheck,
    title: "Không tự ý thay thế linh kiện",
    desc: "Ngồi xem sửa trực tiếp tại bàn kỹ thuật. Chỉ thay thế khi có sự đồng ý rõ ràng từ khách hàng.",
  },
];

export function CommitmentsStrip() {
  return (
    <section className="border-b border-card-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              GIÁ THẬT · KHÔNG BẤT NGỜ
            </span>
            <h2 className="mt-1.5 font-display text-2xl leading-[1.2] font-extrabold tracking-[-0.02em] text-foreground text-balance sm:text-3xl">
              Cam kết 3 Không tại Fixed
            </h2>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            TRANSPARENT REPAIR STANDARD
          </p>
        </Reveal>

        <StaggerGroup className="grid grid-cols-1 border border-card-border divide-y md:grid-cols-3 md:divide-x md:divide-y-0 divide-card-border">
          {COMMITMENTS.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem
                key={item.code}
                className="group bg-background/40 p-6 transition-colors duration-300 hover:bg-stage/60"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center border border-foreground/20 bg-card font-mono text-xs font-bold text-foreground transition-colors group-hover:border-foreground group-hover:bg-primary-solid group-hover:text-primary-solid-text">
                    {item.code}
                  </span>
                  <Icon className="h-4 w-4 text-muted transition-colors group-hover:text-foreground" />
                </div>
                <h3 className="mt-5 text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.desc}
                </p>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
