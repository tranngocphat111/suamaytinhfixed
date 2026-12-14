"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { MessageCircle, ArrowUpRight, RotateCcw } from "lucide-react";
import {
  DEFAULT_STORE_INFO,
  getSkuSlug,
  type ServiceSku,
  type StoreInfo,
} from "@/lib/types";
import { TechVisual } from "@/components/brand/TechVisual";
import { CustomSelect } from "@/components/ui/CustomSelect";

interface ServiceDetailClientProps {
  skus: ServiceSku[];
  brands: string[];
  serviceTitle: string;
  storeInfo?: StoreInfo;
}

export function ServiceDetailClient({
  skus,
  brands,
  serviceTitle,
  storeInfo = DEFAULT_STORE_INFO,
}: ServiceDetailClientProps) {
  const STORE_INFO = storeInfo;
  const [selectedBrand, setSelectedBrand] = useState("Tất cả");
  const [selectedSubType, setSelectedSubType] = useState("Tất cả");
  const [sortBy, setSortBy] = useState<"default" | "asc" | "desc">("default");

  // Show brand filter ONLY when SKUs are actually brand-specific (e.g. battery/keyboard/speaker/fan for Dell/HP/MacBook)
  // rather than universal components (e.g. generic RAM/SSD tiers) so filtering by brand never hides universal upgrades.
  const isBrandSpecific = useMemo(() => {
    const mentioned = skus.filter(
      (s) =>
        s.brand &&
        s.brand !== "Đa hãng" &&
        s.brand !== "Tất cả" &&
        s.name.toLowerCase().includes(s.brand.toLowerCase())
    );
    return mentioned.length >= 2;
  }, [skus]);

  const brandOptions = useMemo(() => {
    if (!isBrandSpecific) return [];
    const skuBrands = skus.map((s) => s.brand).filter(Boolean);
    const merged = Array.from(new Set([...brands, ...skuBrands]));
    return ["Tất cả", ...merged];
  }, [isBrandSpecific, brands, skus]);

  // Sub-type options tailored specifically to this service (e.g. RAM / SSD, FHD / 144Hz, 1 bên / 2 bên...)
  const subTypeOptions = useMemo(() => {
    const unique = Array.from(new Set(skus.map((s) => s.subType)));
    return unique.length > 1 ? ["Tất cả", ...unique] : [];
  }, [skus]);

  const filteredSkus = useMemo(() => {
    const list = skus.filter((s) => {
      if (selectedBrand !== "Tất cả" && s.brand !== selectedBrand) return false;
      if (selectedSubType !== "Tất cả" && s.subType !== selectedSubType)
        return false;
      return true;
    });

    if (sortBy === "asc") {
      list.sort((a, b) => (a.price ?? 99999999) - (b.price ?? 99999999));
    } else if (sortBy === "desc") {
      list.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    }
    return list;
  }, [skus, selectedBrand, selectedSubType, sortBy]);

  const hasFilter = selectedBrand !== "Tất cả" || selectedSubType !== "Tất cả";

  const resetFilters = () => {
    setSelectedBrand("Tất cả");
    setSelectedSubType("Tất cả");
    setSortBy("default");
  };

  return (
    <div className="space-y-6">
      {/* Dedicated Per-Service Filter Card (Brand + Sub-type + Sort) */}
      <div className="space-y-4 border border-card-border bg-card p-5">
        {/* Row 1: Thương hiệu (chỉ hiện cho dịch vụ phân theo hãng máy) */}
        {brandOptions.length > 0 && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <span className="w-28 shrink-0 font-mono text-xs font-semibold uppercase tracking-wider text-muted">
              Thương hiệu
            </span>
            <div className="flex flex-wrap gap-1.5">
              {brandOptions.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setSelectedBrand(b)}
                  className={`rounded-full border px-3.5 py-1 font-mono text-xs transition-colors ${
                    selectedBrand === b
                      ? "border-foreground bg-primary-solid text-primary-solid-text"
                      : "border-card-border bg-background text-muted hover:border-foreground/40 hover:text-foreground"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Row 2: Phân loại riêng của dịch vụ (hiện khi có >= 2 loại gói) */}
        {subTypeOptions.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-card-border/70 pt-4 sm:flex-row sm:items-center">
            <span className="w-28 shrink-0 font-mono text-xs font-semibold uppercase tracking-wider text-muted">
              Loại gói
            </span>
            <div className="flex flex-wrap gap-1.5">
              {subTypeOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedSubType(opt)}
                  className={`rounded-full border px-3.5 py-1 font-mono text-xs transition-colors ${
                    selectedSubType === opt
                      ? "border-foreground bg-primary-solid text-primary-solid-text"
                      : "border-card-border bg-background text-muted hover:border-foreground/40 hover:text-foreground"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Row 3: Sort + Result count + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-card-border/70 pt-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-foreground">
              Hiển thị <strong>{filteredSkus.length}</strong> / {skus.length} gói
            </span>
            {hasFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-mono text-xs text-muted hover:text-foreground"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Đặt lại bộ lọc
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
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

      {/* Empty state if brand has no exact SKU yet */}
      {filteredSkus.length === 0 ? (
        <div className="border border-card-border bg-card p-10 text-center">
          <p className="font-display text-xl font-bold text-foreground">
            Fixed vẫn hỗ trợ {serviceTitle} cho dòng {selectedBrand}
          </p>
          <p className="mt-2 text-sm text-muted">
            Mã linh kiện cho hãng {selectedBrand} có nhiều đời máy khác nhau —
            nhắn Zalo kèm model máy để kỹ thuật viên báo giá chính xác trong 5
            phút.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="border border-card-border bg-background px-4 py-2 font-mono text-xs uppercase text-foreground hover:border-foreground"
            >
              Xem tất cả các hãng
            </button>
            <a
              href={`${STORE_INFO.zaloUrl}?text=${encodeURIComponent(
                `Chào Fixed, tôi cần tư vấn ${serviceTitle} cho laptop hãng ${selectedBrand}.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-primary-solid px-5 py-2 font-mono text-xs font-semibold uppercase text-primary-solid-text"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Hỏi báo giá {selectedBrand} qua Zalo
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredSkus.map((sku) => {
            const skuHref = `/dich-vu/${getSkuSlug(sku)}`;
            return (
              <div
                key={sku.id}
                className="group flex flex-col justify-between border border-card-border bg-card transition-colors duration-300 hover:border-foreground"
              >
                <Link href={skuHref} className="block flex-1">
                  <TechVisual
                    type={sku.visual}
                    imageUrl={sku.imageUrl}
                    code={isBrandSpecific ? sku.brand : sku.subType}
                    label={sku.subType}
                    alt={sku.name}
                    aspect="4/3"
                  />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold leading-snug text-foreground group-hover:underline">
                        {sku.name}
                      </h3>
                      <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs text-muted">
                      <span className="border border-card-border bg-background px-2.5 py-1">
                        Thời gian: {sku.turnaround}
                      </span>
                      <span className="border border-card-border bg-background px-2.5 py-1">
                        BH: {sku.warranty}
                      </span>
                    </div>
                  </div>
                </Link>

                <div className="flex items-center justify-between border-t border-card-border bg-stage/35 px-5 py-4">
                  <p className="font-display text-2xl font-extrabold tracking-tight text-price">
                    {sku.priceLabel}
                  </p>
                  <a
                    href={`${STORE_INFO.zaloUrl}?text=${encodeURIComponent(
                      `Chào Fixed, tôi cần tư vấn gói "${sku.name}" (${serviceTitle}).`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Nhắn Zalo hỏi báo giá ${sku.name}`}
                    className="inline-flex items-center gap-1.5 bg-primary-solid px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-primary-solid-text hover:opacity-85"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Nhắn Zalo
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
