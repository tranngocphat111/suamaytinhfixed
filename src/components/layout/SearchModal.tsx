"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, X, ArrowUpRight, Wrench, Laptop, FileText } from "lucide-react";
import { formatVnd } from "@/lib/types";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

interface SearchResponse {
  services: { slug: string; title: string; priceText: string; turnaround: string }[];
  skus?: {
    slug: string;
    name: string;
    parentTitle: string;
    priceLabel: string;
    turnaround: string;
  }[];
  products: {
    slug: string;
    name: string;
    shortSpec: string;
    price: number;
    imageUrl: string;
  }[];
  posts: { slug: string; title: string; category: string }[];
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResponse>({
    services: [],
    skus: [],
    products: [],
    posts: [],
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data: SearchResponse = await res.json();
          setResults(data);
        }
      } catch {
        // aborted or network error
      }
    }, query ? 180 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    onClose();
    router.push(q ? `/tim-kiem?q=${encodeURIComponent(q)}` : "/tim-kiem");
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 p-4 pt-20"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl border border-card-border bg-card text-foreground"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex items-center border-b border-card-border px-4"
        >
          <Search className="h-4 w-4 text-muted" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm dịch vụ sửa chữa, nâng cấp RAM/SSD, laptop, bài viết..."
            className="h-14 w-full bg-transparent px-3 text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mr-2 font-mono text-[10px] uppercase tracking-widest text-muted hover:text-foreground"
            >
              Xóa
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm"
            className="flex h-8 w-8 items-center justify-center border border-card-border text-muted transition-colors hover:border-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        {/* Results */}
        <div className="max-h-[65vh] overflow-y-auto divide-y divide-card-border">
          {/* Services */}
          {results.services.length > 0 && (
            <div className="p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  <Wrench className="h-3 w-3" /> Dịch vụ
                </span>
                <Link
                  href="/dich-vu"
                  onClick={onClose}
                  className="font-mono text-[10px] uppercase tracking-wider text-muted hover:text-foreground"
                >
                  Tất cả →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {results.services.map((s) => (
                  <Link
                    key={s.slug}
                    href={`/dich-vu/${s.slug}`}
                    onClick={onClose}
                    className="group flex items-center justify-between border border-transparent bg-background/60 px-3 py-2.5 transition-colors hover:border-foreground/25 hover:bg-stage"
                  >
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        {s.title}
                      </p>
                      <p className="font-mono text-[10px] text-muted">
                        {s.priceText} · {s.turnaround}
                      </p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Service Packages (SKUs) */}
          {results.skus && results.skus.length > 0 && (
            <div className="p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.12em] text-muted">
                  <Wrench className="h-3 w-3" /> Gói dịch vụ cụ thể
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {results.skus.map((k) => (
                  <Link
                    key={k.slug}
                    href={`/dich-vu/${k.slug}`}
                    onClick={onClose}
                    className="group flex items-center justify-between border border-transparent bg-background/60 px-3 py-2.5 transition-colors hover:border-foreground/25 hover:bg-stage"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {k.name}
                      </p>
                      <p className="font-mono text-xs text-muted">
                        {k.priceLabel} · {k.turnaround}
                      </p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted group-hover:text-foreground" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Products */}
          {results.products.length > 0 && (
            <div className="p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  <Laptop className="h-3 w-3" /> Laptop & Linh kiện
                </span>
                <Link
                  href="/san-pham"
                  onClick={onClose}
                  className="font-mono text-[10px] uppercase tracking-wider text-muted hover:text-foreground"
                >
                  Xem kho →
                </Link>
              </div>
              <div className="space-y-1.5">
                {results.products.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/san-pham/${p.slug}`}
                    onClick={onClose}
                    className="group flex items-center justify-between gap-3 border border-transparent bg-background/60 p-2 transition-colors hover:border-foreground/25 hover:bg-stage"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-12 w-16 shrink-0 overflow-hidden border border-card-border bg-stage">
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {p.name}
                        </p>
                        <p className="truncate font-mono text-[11px] text-muted">
                          {p.shortSpec}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-display text-sm font-extrabold text-price">
                      {formatVnd(p.price)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Blog */}
          {results.posts.length > 0 && (
            <div className="p-4">
              <span className="mb-2.5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                <FileText className="h-3 w-3" /> Kiến thức & Bảng giá
              </span>
              <div className="space-y-1">
                {results.posts.map((b) => (
                  <Link
                    key={b.slug}
                    href={`/blog/${b.slug}`}
                    onClick={onClose}
                    className="flex items-center justify-between px-2 py-2 text-xs text-foreground/80 transition-colors hover:bg-stage hover:text-foreground"
                  >
                    <span className="truncate pr-3">{b.title}</span>
                    <span className="shrink-0 font-mono text-[10px] text-muted">
                      {b.category}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.services.length === 0 &&
            (!results.skus || results.skus.length === 0) &&
            results.products.length === 0 &&
            results.posts.length === 0 && (
              <div className="p-10 text-center">
                <p className="text-sm font-medium text-foreground">
                  Không tìm thấy kết quả cho &ldquo;{query}&rdquo;
                </p>
                <p className="mt-1 text-xs text-muted">
                  Thử tìm &ldquo;RAM&rdquo;, &ldquo;SSD&rdquo;, &ldquo;màn hình&rdquo;, &ldquo;Dell&rdquo; hoặc nhắn Zalo để được tư vấn trực tiếp.
                </p>
              </div>
            )}
        </div>

        {/* Footer hint */}
        <div className="flex items-center justify-between border-t border-card-border bg-background/70 px-4 py-2.5">
          <span className="font-mono text-[10px] text-muted">
            Nhấn <kbd className="border border-card-border bg-card px-1.5 py-0.5">Enter</kbd> để xem tất cả kết quả
          </span>
          <button
            type="button"
            onClick={handleSubmit}
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-foreground hover:underline"
          >
            Trang tìm kiếm đầy đủ →
          </button>
        </div>
      </div>
    </div>
  );
}
