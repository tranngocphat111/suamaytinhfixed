"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PRODUCTS, formatVnd, type ProductItem } from "@/data/mockData";
import { TechVisual } from "@/components/brand/TechVisual";
import { EDITORIAL_EASE, Reveal } from "@/components/ui/Motion";

const TABS = [
  "Tất cả",
  "Văn phòng",
  "Sinh viên",
  "Gaming",
  "Đồ họa",
  "Linh kiện",
] as const;

export function ProductShowcase({
  products = PRODUCTS,
}: {
  products?: ProductItem[];
}) {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("Tất cả");

  const items = useMemo(() => {
    const featuredFirst = [...products].sort(
      (a, b) => Number(b.featured) - Number(a.featured)
    );
    if (activeTab === "Tất cả") return featuredFirst.slice(0, 8);
    if (activeTab === "Linh kiện") {
      return featuredFirst.filter((p) => p.productType === "Linh kiện");
    }
    return featuredFirst.filter((p) => p.useCase === activeTab);
  }, [activeTab, products]);

  return (
    <section className="border-b border-card-border bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Sliding Pill Tabs */}
        <Reveal className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              HARDWARE CATALOG · TEST 25 BƯỚC
            </span>
            <h2 className="mt-2 font-display text-3xl leading-[1.18] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-4xl">
              Laptop &amp; linh kiện tuyển chọn
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`relative rounded-full border px-4 py-1.5 font-mono text-xs font-medium uppercase tracking-[0.08em] transition-colors ${
                    active
                      ? "border-foreground text-primary-solid-text"
                      : "border-card-border bg-card text-muted hover:border-foreground/40 hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="showcase-tab-pill"
                      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 -z-0 rounded-full bg-primary-solid"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Animated Product Grid */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {items.map((product) => (
            <Link
              key={product.slug}
              href={`/san-pham/${product.slug}`}
              className="group flex flex-col justify-between border border-card-border bg-card transition-colors duration-300 hover:border-foreground"
            >
              <div>
                <TechVisual
                  type={product.visual}
                  imageUrl={product.imageUrl}
                  code={product.brand}
                  label={product.useCase}
                  aspect="4/3"
                />
                <div className="p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                    {product.condition}
                  </p>
                  <h3 className="mt-2 line-clamp-2 text-[15px] font-bold leading-snug text-foreground">
                    {product.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 font-mono text-xs text-muted">
                    {product.shortSpec}
                  </p>
                </div>
              </div>

              <div className="flex items-end justify-between border-t border-card-border px-5 py-4">
                <div>
                  {product.oldPrice && (
                    <p className="font-mono text-xs text-muted line-through">
                      {formatVnd(product.oldPrice)}
                    </p>
                  )}
                  <p className="font-display text-xl font-extrabold tracking-tight text-price">
                    {formatVnd(product.price)}
                  </p>
                </div>
                <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted group-hover:text-foreground">
                  {product.warranty.replace(" tại Fixed", "")}
                </span>
              </div>
            </Link>
          ))}
        </motion.div>

        <Reveal className="mt-10 flex justify-center">
          <Link
            href="/san-pham"
            className="inline-flex items-center gap-2 border border-foreground/20 bg-card px-7 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-foreground transition-colors duration-200 hover:border-foreground hover:bg-primary-solid hover:text-primary-solid-text"
          >
            <span>Xem toàn bộ kho máy &amp; linh kiện</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
