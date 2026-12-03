"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CustomSelect } from "@/components/ui/CustomSelect";

interface AdminPaginationProps {
  totalItems: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions?: number[];
}

export function AdminPagination({
  totalItems,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 8, 10, 20, 50],
}: AdminPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, totalItems);

  const handleGo = (next: number) => {
    const clamped = Math.min(Math.max(1, next), totalPages);
    onPageChange(clamped);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Build compact page list with ellipsis for many pages
  const getPages = (): (number | "...")[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | "...")[] = [1];
    if (safePage > 3) pages.push("...");
    const from = Math.max(2, safePage - 1);
    const to = Math.min(totalPages - 1, safePage + 1);
    for (let i = from; i <= to; i++) pages.push(i);
    if (safePage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-card-border bg-stage/40 px-4 py-3.5 sm:flex-row">
      {/* Left: range + page size selector */}
      <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
        <span>
          Hiển thị <strong className="text-foreground">{start}–{end}</strong> /{" "}
          <strong className="text-foreground">{totalItems}</strong> mục
        </span>
        <span className="hidden sm:inline">·</span>
        <div className="inline-flex items-center gap-1.5">
          <span>Mỗi trang:</span>
          <CustomSelect
            size="sm"
            direction="up"
            value={String(pageSize)}
            onChange={(val) => {
              onPageSizeChange(Number(val));
              onPageChange(1);
            }}
            options={pageSizeOptions.map((opt) => ({
              value: String(opt),
              label: String(opt),
            }))}
            className="w-20"
            triggerClassName="h-8 bg-card font-mono text-xs"
          />
        </div>
      </div>

      {/* Right: Page buttons */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => handleGo(safePage - 1)}
          className="inline-flex h-8 items-center gap-1 border border-card-border bg-card px-2.5 font-mono text-xs text-foreground transition-colors hover:border-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Trước</span>
        </button>

        {getPages().map((p, idx) =>
          p === "..." ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 font-mono text-xs text-muted"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => handleGo(p)}
              className={`flex h-8 min-w-8 items-center justify-center border px-2 font-mono text-xs font-semibold transition-colors ${
                safePage === p
                  ? "border-foreground bg-primary-solid text-primary-solid-text"
                  : "border-card-border bg-card text-muted hover:border-foreground hover:text-foreground"
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => handleGo(safePage + 1)}
          className="inline-flex h-8 items-center gap-1 border border-card-border bg-card px-2.5 font-mono text-xs text-foreground transition-colors hover:border-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="hidden sm:inline">Sau</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
