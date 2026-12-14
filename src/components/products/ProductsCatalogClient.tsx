"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { formatVnd, type ProductItem } from "@/lib/types";
import { TechVisual } from "@/components/brand/TechVisual";
import { CustomSelect } from "@/components/ui/CustomSelect";

const BRANDS = [
  "Tất cả",
  "Dell",
  "HP",
  "Asus",
  "Lenovo",
  "Acer",
  "Apple",
  "Linh kiện",
] as const;

const PRICE_RANGES = [
  { id: "all", label: "Tất cả" },
  { id: "under10", label: "Dưới 10 triệu" },
  { id: "10to15", label: "10 – 15 triệu" },
  { id: "15to20", label: "15 – 20 triệu" },
  { id: "over20", label: "Trên 20 triệu" },
] as const;

const USE_CASES = [
  "Tất cả",
  "Văn phòng",
  "Sinh viên",
  "Gaming",
  "Đồ họa",
  "Nâng cấp",
] as const;

const PER_PAGE = 12;

export function ProductsCatalogClient({
  products = [],
}: {
  products?: ProductItem[];
}) {
  const catalogTopRef = useRef<HTMLDivElement>(null);
  const [brand, setBrand] = useState<string>("Tất cả");
  const [priceRange, setPriceRange] = useState<string>("all");
  const [useCase, setUseCase] = useState<string>("Tất cả");
  const [sortBy, setSortBy] = useState<"default" | "asc" | "desc">("default");
  const [page, setPage] = useState(1);

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    if (catalogTopRef.current) {
      catalogTopRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const filtered = useMemo(() => {
    const list = products.filter((p) => {
      if (brand !== "Tất cả" && p.brand !== brand) return false;
      if (useCase !== "Tất cả" && p.useCase !== useCase) return false;
      if (priceRange === "under10" && p.price >= 10000000) return false;
      if (
        priceRange === "10to15" &&
        (p.price < 10000000 || p.price > 15000000)
      )
        return false;
      if (
        priceRange === "15to20" &&
        (p.price < 15000000 || p.price > 20000000)
      )
        return false;
      if (priceRange === "over20" && p.price <= 20000000) return false;
      return true;
    });

    if (sortBy === "asc") list.sort((a, b) => a.price - b.price);
    if (sortBy === "desc") list.sort((a, b) => b.price - a.price);
    return list;
  }, [brand, priceRange, useCase, sortBy, products]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (safePage - 1) * PER_PAGE,
    safePage * PER_PAGE
  );

  const hasFilters =
    brand !== "Tất cả" || priceRange !== "all" || useCase !== "Tất cả";

  const resetFilters = () => {
    setBrand("Tất cả");
    setPriceRange("all");
    setUseCase("Tất cả");
    setSortBy("default");
    setPage(1);
  };

  return (
    <div ref={catalogTopRef} className="scroll-mt-24 space-y-8">
      {/* Multi-facet Filter Box */}
      <div className="space-y-4 border border-card-border bg-card p-5 sm:p-6">
        {/* Brand row */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <span className="w-28 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            Thương hiệu
          </span>
          <div className="flex flex-wrap gap-1.5">
            {BRANDS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => {
                  setBrand(b);
                  setPage(1);
                }}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                  brand === b
                    ? "border-foreground bg-primary-solid text-primary-solid-text"
                    : "border-card-border bg-background text-muted hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* Price range row */}
        <div className="flex flex-col gap-2 border-t border-card-border/70 pt-4 sm:flex-row sm:items-center">
          <span className="w-28 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            Mức giá
          </span>
          <div className="flex flex-wrap gap-1.5">
            {PRICE_RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setPriceRange(r.id);
                  setPage(1);
                }}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                  priceRange === r.id
                    ? "border-foreground bg-primary-solid text-primary-solid-text"
                    : "border-card-border bg-background text-muted hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Use-case row */}
        <div className="flex flex-col gap-2 border-t border-card-border/70 pt-4 sm:flex-row sm:items-center">
          <span className="w-28 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            Nhu cầu
          </span>
          <div className="flex flex-wrap gap-1.5">
            {USE_CASES.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => {
                  setUseCase(u);
                  setPage(1);
                }}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                  useCase === u
                    ? "border-foreground bg-primary-solid text-primary-solid-text"
                    : "border-card-border bg-background text-muted hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom bar: count, reset, sort */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-card-border pt-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-foreground">
              <strong>{filtered.length}</strong> sản phẩm phù hợp
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-muted hover:text-foreground"
              >
                <RotateCcw className="h-3 w-3" /> Đặt lại bộ lọc
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Sắp xếp:
            </span>
            <CustomSelect
              size="sm"
              value={sortBy}
              onChange={(v) => setSortBy(v as "default" | "asc" | "desc")}
              options={[
                { value: "default", label: "Mặc định" },
                { value: "asc", label: "Giá tăng dần" },
                { value: "desc", label: "Giá giảm dần" },
              ]}
              className="w-40"
              triggerClassName="font-mono text-xs"
            />
          </div>
        </div>
      </div>

      {/* Product Grid or Clean Empty State */}
      {visible.length === 0 ? (
        <div className="border border-card-border bg-card p-14 text-center">
          <p className="font-display text-2xl font-bold uppercase text-foreground">
            Không có sản phẩm phù hợp bộ lọc
          </p>
          <p className="mt-2 text-xs text-muted">
            Thử mở rộng mức giá hoặc chọn lại thương hiệu khác.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 border border-foreground/25 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-foreground hover:border-foreground"
          >
            Xem tất cả sản phẩm
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((product) => (
            <Link
              key={product.slug}
              href={`/san-pham/${product.slug}`}
              className="group flex flex-col justify-between border border-card-border bg-card transition-colors hover:border-foreground"
            >
              <div>
                <TechVisual
                  type={product.visual}
                  imageUrl={product.imageUrl}
                  code={product.brand}
                  label={product.useCase}
                  alt={product.name}
                  aspect="4/3"
                />
                <div className="p-5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    {product.condition}
                  </p>
                  <h2 className="mt-2 line-clamp-2 text-[15px] font-bold leading-snug text-foreground">
                    {product.name}
                  </h2>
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
                <span className="font-mono text-[11px] font-medium uppercase text-muted">
                  {product.warranty.replace(" tại Fixed", "")}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => handlePageChange(safePage - 1)}
            className="h-9 border border-card-border bg-card px-3 font-mono text-xs text-muted transition-colors hover:border-foreground hover:text-foreground disabled:opacity-40"
          >
            ← Trước
          </button>
          {Array.from({ length: totalPages }).map((_, idx) => {
            const p = idx + 1;
            return (
              <button
                key={p}
                type="button"
                onClick={() => handlePageChange(p)}
                className={`flex h-9 w-9 items-center justify-center border font-mono text-xs transition-colors ${
                  safePage === p
                    ? "border-foreground bg-primary-solid text-primary-solid-text"
                    : "border-card-border bg-card text-muted hover:border-foreground hover:text-foreground"
                }`}
              >
                {p}
              </button>
            );
          })}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => handlePageChange(safePage + 1)}
            className="h-9 border border-card-border bg-card px-3 font-mono text-xs text-muted transition-colors hover:border-foreground hover:text-foreground disabled:opacity-40"
          >
            Sau →
          </button>
        </div>
      )}
    </div>
  );
}
