import React, { Suspense } from "react";
import type { Metadata } from "next";
import { SearchPageClient } from "@/components/search/SearchPageClient";
import {
  getActiveServices,
  getProducts,
  getPublishedBlogPosts,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tìm Kiếm Dịch Vụ, Laptop & Kiến Thức",
  description:
    "Tìm kiếm nhanh dịch vụ sửa chữa laptop, nâng cấp RAM/SSD, sản phẩm laptop và bài viết hướng dẫn tại Sửa máy tính Fixed.",
};

export default async function SearchPage() {
  const [services, products, posts] = await Promise.all([
    getActiveServices(),
    getProducts(),
    getPublishedBlogPosts(),
  ]);
  return (
    <div className="pt-24">
      <section className="border-b border-card-border bg-background engineering-grid py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
            GLOBAL SEARCH · FIXED INDEX
          </span>
          <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-tight text-foreground sm:text-5xl">
            Tìm Kiếm Nhanh
          </h1>
        </div>
      </section>

      <section className="bg-background py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="border border-card-border bg-card p-10 text-center font-mono text-xs text-muted">
                Đang tải bộ máy tìm kiếm...
              </div>
            }
          >
            <SearchPageClient
              services={services}
              products={products}
              posts={posts}
            />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
