"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, ArrowUpRight } from "lucide-react";
import {
  BLOG_POSTS,
  PRODUCTS,
  SERVICES,
  formatVnd,
  getVisualImageUrl,
  type BlogPost,
  type ProductItem,
  type ServiceItem,
} from "@/data/mockData";

type ScopeTab = "all" | "services" | "products" | "blog";

export function SearchPageClient({
  services: allServices = SERVICES,
  products: allProducts = PRODUCTS,
  posts: allPosts = BLOG_POSTS,
}: {
  services?: ServiceItem[];
  products?: ProductItem[];
  posts?: BlogPost[];
}) {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQ);
  const [scope, setScope] = useState<ScopeTab>("all");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const services = !q
      ? allServices
      : allServices.filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.summary.toLowerCase().includes(q) ||
            s.category.toLowerCase().includes(q)
        );
    const products = !q
      ? allProducts
      : allProducts.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.shortSpec.toLowerCase().includes(q) ||
            p.useCase.toLowerCase().includes(q)
        );
    const posts = !q
      ? allPosts
      : allPosts.filter(
          (b) =>
            b.title.toLowerCase().includes(q) ||
            b.excerpt.toLowerCase().includes(q) ||
            b.category.toLowerCase().includes(q)
        );
    return { services, products, posts };
  }, [query, allServices, allProducts, allPosts]);

  const totalCount =
    results.services.length + results.products.length + results.posts.length;

  return (
    <div className="space-y-8">
      {/* Search Bar */}
      <div className="border border-card-border bg-card p-4 sm:p-6">
        <div className="flex items-center border border-card-border bg-background px-4 focus-within:border-foreground">
          <Search className="h-4 w-4 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập từ khóa: sửa laptop, RAM 16GB, SSD, Dell, vệ sinh, vô nước..."
            className="h-12 w-full bg-transparent px-3 text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="font-mono text-[10px] uppercase tracking-wider text-muted hover:text-foreground"
            >
              Xóa
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `Tất cả (${totalCount})` },
                { id: "services", label: `Dịch vụ (${results.services.length})` },
                { id: "products", label: `Sản phẩm (${results.products.length})` },
                { id: "blog", label: `Blog (${results.posts.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setScope(t.id)}
                className={`rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                  scope === t.id
                    ? "border-foreground bg-primary-solid text-primary-solid-text"
                    : "border-card-border bg-background text-muted hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {totalCount === 0 && (
        <div className="border border-card-border bg-card p-12 text-center">
          <p className="font-display text-2xl font-bold uppercase text-foreground">
            Không tìm thấy kết quả phù hợp
          </p>
          <p className="mt-2 text-xs text-muted">
            Thử tìm từ khóa ngắn hơn như &ldquo;RAM&rdquo;, &ldquo;SSD&rdquo;,
            &ldquo;màn hình&rdquo; hoặc &ldquo;Dell&rdquo;.
          </p>
        </div>
      )}

      {/* Services matches */}
      {(scope === "all" || scope === "services") &&
        results.services.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Dịch vụ ({results.services.length})
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {results.services.map((s) => (
                <Link
                  key={s.slug}
                  href={`/dich-vu/${s.slug}`}
                  className="group flex flex-col justify-between border border-card-border bg-card p-5 transition-colors hover:border-foreground"
                >
                  <div>
                    <span className="font-mono text-[10px] uppercase text-muted">
                      {s.code} · {s.category}
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-foreground">
                      {s.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-muted">
                      {s.summary}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-card-border pt-3">
                    <span className="font-display text-lg font-extrabold text-price">
                      {s.priceText}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

      {/* Products matches */}
      {(scope === "all" || scope === "products") &&
        results.products.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Laptop &amp; Linh kiện ({results.products.length})
            </h2>
            <div className="divide-y divide-card-border border border-card-border bg-card">
              {results.products.map((p) => (
                <Link
                  key={p.slug}
                  href={`/san-pham/${p.slug}`}
                  className="group flex flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-stage/60 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="h-14 w-20 shrink-0 overflow-hidden border border-card-border bg-stage">
                      <img
                        src={p.imageUrl || getVisualImageUrl(p.visual)}
                        alt={p.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground group-hover:underline">
                        {p.name}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-xs text-muted">
                        {p.shortSpec}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-display text-lg font-extrabold text-price">
                    {formatVnd(p.price)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

      {/* Blog matches */}
      {(scope === "all" || scope === "blog") && results.posts.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            Bài viết ({results.posts.length})
          </h2>
          <div className="divide-y divide-card-border border border-card-border bg-card">
            {results.posts.map((b) => (
              <Link
                key={b.slug}
                href={`/blog/${b.slug}`}
                className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-stage/60"
              >
                <div>
                  <span className="font-mono text-[10px] uppercase text-muted">
                    {b.category} · {b.readTime}
                  </span>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">
                    {b.title}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
