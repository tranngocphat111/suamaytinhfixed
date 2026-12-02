"use client";

import React from "react";
import { Star, ArrowUpRight } from "lucide-react";
import { REVIEWS, STORE_INFO, WORKSHOP_GALLERY } from "@/data/mockData";
import { TechVisual } from "@/components/brand/TechVisual";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export function ReviewsAndWorkshop() {
  return (
    <section className="border-b border-card-border bg-card py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Reviews */}
        <div>
          <Reveal className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                KHÁCH HÀNG NÓI GÌ VỀ FIXED
              </span>
              <h2 className="mt-2 font-display text-3xl leading-[1.18] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-4xl">
                Đánh giá thực tế từ khách hàng
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="inline-flex items-center gap-2 border border-card-border bg-background px-3.5 py-2 font-mono text-xs">
                <span className="inline-flex text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </span>
                <span className="font-bold">5.0</span>
                <span className="text-muted">· Google Maps</span>
              </div>
              <a
                href={STORE_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="hidden items-center gap-1 font-mono text-xs font-medium uppercase tracking-[0.12em] text-muted hover:text-foreground sm:inline-flex"
              >
                Xem trên Google <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </Reveal>

          <StaggerGroup className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {REVIEWS.map((rv) => (
              <StaggerItem key={rv.id} className="h-full">
                <div className="flex h-full flex-col justify-between border border-card-border bg-background p-6 transition-colors duration-300 hover:border-foreground/40">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: rv.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                        {rv.date}
                      </span>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-foreground/85">
                      &ldquo;{rv.content}&rdquo;
                    </p>
                    {rv.ownerReply && (
                      <div className="mt-4 border-l-2 border-card-border bg-stage/50 py-2 pr-3 pl-3 text-xs text-muted">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-foreground">
                          Phản hồi từ Fixed:
                        </span>{" "}
                        {rv.ownerReply}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 space-y-3 border-t border-card-border pt-4">
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {rv.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">{rv.role}</p>
                    </div>
                    <div>
                      <span className="inline-block whitespace-nowrap border border-card-border bg-card px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted">
                        {rv.service}
                      </span>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        {/* Workshop Gallery */}
        <div>
          <Reveal className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                STUDIO LAB · 243 TÂN SƠN NHÌ
              </span>
              <h2 className="mt-2 font-display text-2xl leading-[1.2] font-extrabold tracking-[-0.02em] text-foreground text-balance sm:text-3xl">
                Xưởng kỹ thuật thực tế
              </h2>
            </div>
            <p className="font-mono text-xs text-muted">
              Không gian sạch sẽ · Bàn sửa mở minh bạch
            </p>
          </Reveal>

          <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WORKSHOP_GALLERY.map((item) => (
              <StaggerItem key={item.code}>
                <div className="group overflow-hidden border border-card-border bg-background transition-colors hover:border-foreground/40">
                  <TechVisual
                    type={item.visual}
                    code={item.code}
                    label={item.caption}
                    aspect="square"
                  />
                  <div className="border-t border-card-border p-4">
                    <p className="text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted">
                      {item.caption}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
