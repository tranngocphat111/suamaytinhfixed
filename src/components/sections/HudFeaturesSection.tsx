"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HUD_FEATURES } from "@/data/mockData";
import { EDITORIAL_EASE, Reveal } from "@/components/ui/Motion";

export function HudFeaturesSection() {
  const [activeId, setActiveId] = useState(HUD_FEATURES[0].id);
  const activeFeature =
    HUD_FEATURES.find((f) => f.id === activeId) ?? HUD_FEATURES[0];

  return (
    <section className="overflow-x-clip border-b border-card-border bg-card py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-14 max-w-2xl">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            WHY CHOOSE FIXED · PRECISION LAB
          </span>
          <h2 className="mt-2 font-display text-3xl leading-[1.18] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-4xl">
            Tiêu chuẩn kỹ thuật khác biệt
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: Smart-Drone HUD Technical Graphic */}
          <Reveal className="lg:col-span-6">
            <div className="relative mx-auto flex aspect-square max-w-lg items-center justify-center overflow-hidden border border-card-border bg-stage p-6 sm:p-10">
              {/* Slow architectural rotating dashed HUD ring */}
              <motion.svg
                viewBox="0 0 400 400"
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                className="pointer-events-none absolute inset-0 h-full w-full text-foreground/15"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="200"
                  cy="200"
                  r="175"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
              </motion.svg>

              {/* Static technical crosshairs */}
              <svg
                viewBox="0 0 400 400"
                className="pointer-events-none absolute inset-0 h-full w-full text-foreground/15"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="200"
                  cy="200"
                  r="142"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <line x1="200" y1="12" x2="200" y2="45" stroke="currentColor" strokeWidth="1" />
                <line x1="200" y1="355" x2="200" y2="388" stroke="currentColor" strokeWidth="1" />
                <line x1="12" y1="200" x2="45" y2="200" stroke="currentColor" strokeWidth="1" />
                <line x1="355" y1="200" x2="388" y2="200" stroke="currentColor" strokeWidth="1" />
              </svg>

              {/* Top-down Transparent Mainboard Cutout floating directly over HUD rings */}
              <div className="relative z-10 flex w-[82%] items-center justify-center">
                <img
                  src="/images/hud-mainboard.png"
                  alt="Kiểm tra phần cứng và mainboard chuyên sâu tại Fixed"
                  className="h-auto w-full object-contain drop-shadow-[0_18px_28px_rgba(15,23,42,0.18)]"
                />
              </div>

              {/* HUD Telemetry Callouts */}
              <div className="absolute top-3 left-3 z-20 border border-foreground/15 bg-card/90 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.1em] text-foreground backdrop-blur-sm">
                CHECK: 0Đ
              </div>
              <div className="absolute top-3 right-3 z-20 border border-foreground/15 bg-card/90 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.1em] text-foreground backdrop-blur-sm">
                {activeFeature.telemetry}
              </div>
              <div className="absolute bottom-3 left-3 z-20 border border-foreground/15 bg-card/90 px-2.5 py-1 font-mono text-[11px] tracking-[0.1em] text-muted backdrop-blur-sm">
                TEMP DROP: -12°C / MX-6
              </div>
              <div className="absolute right-3 bottom-3 z-20 inline-flex items-center gap-1.5 border border-foreground/15 bg-card/90 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.1em] text-foreground backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                STATUS: READY
              </div>
            </div>
          </Reveal>

          {/* Right: Interactive 2x2 Spec Grid with smooth layoutId indicator */}
          <Reveal delay={0.1} className="lg:col-span-6 space-y-8">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {HUD_FEATURES.map((feat) => {
                const isActive = feat.id === activeId;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => setActiveId(feat.id)}
                    onMouseEnter={() => setActiveId(feat.id)}
                    className={`relative pl-4 text-left transition-opacity duration-300 ${
                      isActive ? "opacity-100" : "opacity-50 hover:opacity-85"
                    }`}
                  >
                    {/* Base hairline */}
                    <span className="absolute top-0 bottom-0 left-0 w-[2px] bg-card-border" />
                    {/* Active sliding highlight bar */}
                    {isActive && (
                      <motion.span
                        layoutId="hud-active-bar"
                        transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                        className="absolute top-0 bottom-0 left-0 w-[2px] bg-foreground"
                      />
                    )}
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                      {feat.code}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg leading-[1.3] font-bold tracking-tight text-foreground">
                      {feat.title}
                    </h3>
                  </button>
                );
              })}
            </div>

            <div className="min-h-[150px] border-t border-card-border pt-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFeature.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                >
                  <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.14em] text-muted">
                    <span>{activeFeature.code}</span>
                    <span className="font-semibold text-foreground">
                      {activeFeature.telemetry}
                    </span>
                  </div>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">
                    {activeFeature.desc}
                  </p>
                </motion.div>
              </AnimatePresence>
              <p className="mt-4 font-mono text-xs text-foreground/80">
                Triết lý Fixed: Ưu tiên sửa đúng bệnh, tối ưu chi phí cho khách
                hàng — tuyệt đối không ép thay linh kiện mới khi chưa cần thiết.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
