"use client";

import React from "react";
import { REPAIR_PROCESS } from "@/data/mockData";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export function ProcessSection() {
  return (
    <section className="border-b border-card-border bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left sticky intro + studio photo */}
          <Reveal className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                WORKFLOW · 01 — 06
              </span>
              <h2 className="mt-2 font-display text-3xl leading-[1.2] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-4xl">
                Quy trình 6 bước minh bạch
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Mọi thiết bị tiếp nhận tại 243 Tân Sơn Nhì đều đi qua quy trình
                kiểm soát chuẩn xác, rõ ràng từ khâu chẩn đoán đến bàn giao.
              </p>
            </div>

            <div className="group overflow-hidden border border-card-border bg-stage">
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src="/images/workshop-repair.jpg"
                  alt="Quy trình sửa laptop minh bạch tại Fixed"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="border-t border-card-border bg-card px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
                100% RÕ RÀNG · NGỒI XEM TRỰC TIẾP
              </div>
            </div>
          </Reveal>

          {/* Right 6-step grid with staggered scroll reveal */}
          <div className="lg:col-span-8">
            <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {REPAIR_PROCESS.map((item) => (
                <StaggerItem key={item.step} className="h-full">
                  <div className="group flex h-full flex-col justify-between border border-card-border bg-card p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex h-9 w-9 items-center justify-center border border-foreground/20 bg-stage font-mono text-xs font-bold text-foreground transition-colors group-hover:border-foreground group-hover:bg-primary-solid group-hover:text-primary-solid-text">
                          {item.step}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                          {item.meta}
                        </span>
                      </div>
                      <h3 className="mt-5 text-base font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
