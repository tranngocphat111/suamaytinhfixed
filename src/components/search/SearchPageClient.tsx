"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, ArrowUpRight, Wrench, Layers, Laptop, FileText } from "lucide-react";
import {
  formatVnd,
  getSkuSlug,
  getVisualImageUrl,
  type BlogPost,
  type ProductItem,
  type ServiceItem,
} from "@/lib/types";
import { formatDateVi, normalizeVi } from "@/lib/seo";

type ScopeTab = "all" | "packages" | "services" | "products" | "blog";

const POPULAR_QUERIES = [
  "Thay pin Dell",
  "Nâng cấp RAM 16GB",
  "SSD 512GB",
  "Thay màn hình",
  "Vệ sinh laptop",
  "Không lên nguồn",
  "MacBook",
];

function matchesTokens(haystack: string, tokens: string[]): boolean {
  if (tokens.length === 0) return true;
  const norm = normalizeVi(haystack);
  return tokens.every((t) => norm.includes(t));
}

export function SearchPageClient({
  services: allServices = [],
  products: allProducts = [],
  posts: allPosts = [],
}: {
  services?: ServiceItem[];
  products?: ProductItem[];
  posts?: BlogPost[];
}) {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQ);
  const [scope, setScope] = useState<ScopeTab>("all");

  const allPackages = useMemo(
    () =>
      allServices.flatMap((svc) =>
        svc.skus.map((sku) => ({
          id: sku.id,
          slug: getSkuSlug(sku),
          name: sku.name,
          brand: sku.brand,
          subType: sku.subType,
          priceLabel: sku.priceLabel,
          turnaround: sku.turnaround,
          warranty: sku.warranty,
          parentTitle: svc.shortTitle || svc.title,
          parentCategory: svc.category,
          searchText: `${sku.name} ${sku.brand} ${sku.subType} ${sku.description || ""} ${svc.title} ${svc.shortTitle} ${svc.category}`,
        }))
      ),
    [allServices]
  );

  const results = useMemo(() => {
    const normQ = normalizeVi(query);
    const tokens = normQ ? normQ.split(" ").filter(Boolean) : [];

    const services = allServices.filter((s) =>
      matchesTokens(
        `${s.title} ${s.shortTitle} ${s.summary} ${s.category} ${s.brands.join(" ")}`,
        tokens
      )
    );
    const packages = allPackages.filter((pkg) =>
      matchesTokens(pkg.searchText, tokens)
    );
    const products = allProducts.filter((p) =>
      matchesTokens(
        `${p.name} ${p.brand} ${p.shortSpec} ${p.useCase} ${p.sku}`,
        tokens
      )
    );
    const posts = allPosts.filter((b) =>
      matchesTokens(`${b.title} ${b.excerpt} ${b.category}`, tokens)
    );

    return { services, packages, products, posts };
  }, [query, allServices, allPackages, allProducts, allPosts]);

  const totalCount =
    results.packages.length +
    results.services.length +
    results.products.length +
    results.posts.length;

  return (
    <div className="min-h-[420px] space-y-8">
      {/* Search Bar */}
      <div className="border border-card-border bg-card p-4 sm:p-6">
        <div className="flex items-center border border-card-border bg-background px-4 focus-within:border-foreground">
          <Search className="h-4 w-4 text-muted" />
          <input
            type="search"
            aria-label="Tìm kiếm dịch vụ, gói sửa chữa, laptop và bài viết"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập từ khóa (có dấu hoặc không dấu): thay pin Dell, RAM 16GB, SSD, vệ sinh..."
            className="h-12 w-full bg-transparent px-3 text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="font-mono text-xs uppercase tracking-wider text-muted hover:text-foreground"
            >
              Xóa
            </button>
          )}
        </div>

        {/* Popular quick queries */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-muted">Gợi ý nhanh:</span>
          {POPULAR_QUERIES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="border border-card-border bg-background px-2.5 py-1 text-xs text-foreground/80 transition-colors hover:border-foreground hover:text-foreground"
            >
              {term}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-card-border pt-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `Tất cả (${totalCount})` },
                { id: "packages", label: `Gói dịch vụ (${results.packages.length})` },
                { id: "services", label: `Nhóm dịch vụ (${results.services.length})` },
                { id: "products", label: `Sản phẩm (${results.products.length})` },
                { id: "blog", label: `Blog (${results.posts.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setScope(t.id)}
                className={`rounded-full border px-4 py-1.5 font-mono text-xs transition-colors ${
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

      {/* Empty State with Helpful Suggestions */}
      {totalCount === 0 && (
        <div className="border border-card-border bg-card p-10 text-center">
          <p className="font-display text-2xl font-bold text-foreground">
            Không tìm thấy kết quả cho &ldquo;{query}&rdquo;
          </p>
          <p className="mt-2 text-sm text-muted">
            Bạn có thể thử tìm bằng từ khóa ngắn hơn hoặc chọn một dịch vụ phổ
            biến bên dưới:
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {POPULAR_QUERIES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="border border-card-border bg-background px-3.5 py-2 text-xs font-medium text-foreground hover:border-foreground"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Specific Service Packages (58 SKUs) */}
      {(scope === "all" || scope === "packages") &&
        results.packages.length > 0 && (
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
              <Layers className="h-5 w-5 text-muted" />
              Gói dịch vụ cụ thể ({results.packages.length})
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {(scope === "all" && !query.trim()
                ? results.packages.slice(0, 9)
                : results.packages
              ).map((pkg) => (
                <Link
                  key={pkg.id}
                  href={`/dich-vu/${pkg.slug}`}
                  className="group flex flex-col justify-between border border-card-border bg-card p-5 transition-colors hover:border-foreground"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-xs text-muted">
                      <span>
                        {pkg.parentTitle} · {pkg.brand}
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 group-hover:text-foreground" />
                    </div>
                    <h3 className="mt-2 text-base font-bold leading-snug text-foreground group-hover:underline">
                      {pkg.name}
                    </h3>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-card-border pt-3">
                    <span className="font-display text-lg font-extrabold text-price">
                      {pkg.priceLabel}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {pkg.turnaround} · BH {pkg.warranty}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            {scope === "all" && !query.trim() && results.packages.length > 9 && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setScope("packages")}
                  className="border border-card-border bg-card px-5 py-2 font-mono text-xs font-semibold text-foreground hover:border-foreground"
                >
                  Xem tất cả {results.packages.length} gói dịch vụ →
                </button>
              </div>
            )}
          </section>
        )}

      {/* Service Groups */}
      {(scope === "all" || scope === "services") &&
        results.services.length > 0 && (
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
              <Wrench className="h-5 w-5 text-muted" />
              Nhóm dịch vụ ({results.services.length})
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {results.services.map((s) => (
                <Link
                  key={s.slug}
                  href={`/dich-vu/${s.slug}`}
                  className="group flex flex-col justify-between border border-card-border bg-card p-5 transition-colors hover:border-foreground"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-xs text-muted">
                      <span>{s.category}</span>
                      <ArrowUpRight className="h-4 w-4 group-hover:text-foreground" />
                    </div>
                    <h3 className="mt-2 text-base font-bold text-foreground group-hover:underline">
                      {s.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                      {s.summary}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-card-border pt-3">
                    <span className="font-display text-lg font-extrabold text-price">
                      {s.priceText}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {s.turnaround}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

      {/* Products */}
      {(scope === "all" || scope === "products") &&
        results.products.length > 0 && (
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
              <Laptop className="h-5 w-5 text-muted" />
              Laptop &amp; Linh kiện ({results.products.length})
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.products.map((p) => (
                <Link
                  key={p.slug}
                  href={`/san-pham/${p.slug}`}
                  className="group flex gap-4 border border-card-border bg-card p-4 transition-colors hover:border-foreground"
                >
                  <div className="h-20 w-24 shrink-0 overflow-hidden border border-card-border bg-stage">
                    <img
                      src={p.imageUrl || getVisualImageUrl(p.visual)}
                      alt={p.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-sm font-bold text-foreground group-hover:underline">
                      {p.name}
                    </h3>
                    <p className="mt-1 truncate font-mono text-xs text-muted">
                      {p.shortSpec}
                    </p>
                    <p className="mt-1.5 font-display text-base font-extrabold text-price">
                      {formatVnd(p.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

      {/* Blog */}
      {(scope === "all" || scope === "blog") && results.posts.length > 0 && (
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
            <FileText className="h-5 w-5 text-muted" />
            Bài viết kiến thức ({results.posts.length})
          </h2>
          <div className="divide-y divide-card-border border border-card-border bg-card">
            {results.posts.map((b) => (
              <Link
                key={b.slug}
                href={`/blog/${b.slug}`}
                className="group flex items-start justify-between gap-4 p-5 transition-colors hover:bg-stage/60"
              >
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-muted">
                    <span>{b.category}</span>
                    <span>·</span>
                    <span>{formatDateVi(b.date)}</span>
                    <span>·</span>
                    <span>{b.readTime}</span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-foreground group-hover:underline">
                    {b.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted">
                    {b.excerpt}
                  </p>
                </div>
                <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted group-hover:text-foreground" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
