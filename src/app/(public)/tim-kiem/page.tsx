import React, { Suspense } from "react";
import type { Metadata } from "next";
import { SearchPageClient } from "@/components/search/SearchPageClient";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { buildOpenGraph } from "@/lib/seo";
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
  alternates: {
    canonical: "/tim-kiem",
  },
  openGraph: buildOpenGraph({
    title: "Tìm Kiếm Dịch Vụ, Laptop & Kiến Thức | FIXED",
    description:
      "Tìm kiếm nhanh dịch vụ sửa chữa laptop, nâng cấp RAM/SSD, sản phẩm laptop và bài viết hướng dẫn tại Sửa máy tính Fixed.",
    path: "/tim-kiem",
  }),
  robots: {
    index: false,
    follow: true,
  },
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
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: "Tìm kiếm" },
            ]}
          />
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Tìm kiếm nhanh
          </h1>
        </div>
      </section>

      <section className="bg-background py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="min-h-[420px] border border-card-border bg-card p-10 text-center font-mono text-xs text-muted">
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
