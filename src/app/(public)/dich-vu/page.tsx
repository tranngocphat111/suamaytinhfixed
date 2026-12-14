import React from "react";
import type { Metadata } from "next";
import { ServicesHubClient } from "@/components/services/ServicesHubClient";
import { ReviewsAndWorkshop } from "@/components/sections/ReviewsAndWorkshop";
import { CommitmentsStrip } from "@/components/sections/CommitmentsStrip";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, buildOpenGraph } from "@/lib/seo";
import {
  getActiveServices,
  getMediaUrlMap,
  getReviews,
  getStoreInfo,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dịch Vụ Sửa Chữa & Nâng Cấp Laptop Tân Phú",
  description:
    "Danh mục đầy đủ dịch vụ sửa chữa laptop, nâng cấp RAM/SSD, thay màn hình, vệ sinh, cài Windows và sửa main chuyên sâu tại 243 Tân Sơn Nhì, Tân Phú.",
  alternates: {
    canonical: "/dich-vu",
  },
  openGraph: buildOpenGraph({
    title: "Dịch Vụ Sửa Chữa & Nâng Cấp Laptop Tân Phú | FIXED",
    description:
      "Danh mục đầy đủ dịch vụ sửa chữa laptop, nâng cấp RAM/SSD, thay màn hình, vệ sinh, cài Windows và sửa main chuyên sâu tại 243 Tân Sơn Nhì, Tân Phú.",
    path: "/dich-vu",
  }),
};

export default async function ServicesPage() {
  const [services, storeInfo, reviews, mediaUrlMap] = await Promise.all([
    getActiveServices(),
    getStoreInfo(),
    getReviews(),
    getMediaUrlMap(),
  ]);
  return (
    <div className="pt-24">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Trang chủ", path: "/" },
          { name: "Dịch vụ", path: "/dich-vu" },
        ])}
      />
      {/* Page Header */}
      <section className="border-b border-card-border bg-background engineering-grid py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: "Dịch vụ" },
            ]}
          />
          <h1 className="font-display text-3xl leading-[1.18] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-5xl">
            Dịch vụ sửa chữa &amp; nâng cấp laptop
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            Từ bảo dưỡng phần mềm, nâng cấp tốc độ đến xử lý mainboard chuyên
            sâu. Mọi hạng mục đều kiểm tra miễn phí 100% và báo giá minh bạch
            trước khi sửa.
          </p>
        </div>
      </section>

      <CommitmentsStrip />

      <section className="border-b border-card-border bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ServicesHubClient services={services} storeInfo={storeInfo} />
        </div>
      </section>

      <ReviewsAndWorkshop
        reviews={reviews}
        storeInfo={storeInfo}
        mediaUrlMap={mediaUrlMap}
      />
    </div>
  );
}
