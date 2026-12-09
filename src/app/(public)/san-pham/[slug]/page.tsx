import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ChevronRight,
  MessageCircle,
  FileText,
  ShieldCheck,
  Check,
} from "lucide-react";
import { formatVnd, getVisualImageUrl } from "@/lib/types";
import { getProductBySlug, getProducts, getStoreInfo } from "@/lib/data";
import { ProductGalleryClient } from "@/components/products/ProductGalleryClient";
import { BookingForm } from "@/components/sections/BookingForm";
import { TechVisual } from "@/components/brand/TechVisual";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbSchema,
  buildProductSchema,
  trimMetaDescription,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Không tìm thấy sản phẩm" };
  const img = product.imageUrl || getVisualImageUrl(product.visual);
  const desc = trimMetaDescription(
    `${product.name} — ${product.shortSpec}. Giá ${formatVnd(product.price)}, ${product.warranty}.`
  );
  const productPath = `/san-pham/${product.slug}`;
  return {
    title: product.name,
    description: desc,
    alternates: {
      canonical: productPath,
    },
    openGraph: {
      title: `${product.name} · ${formatVnd(product.price)} | FIXED`,
      description: desc,
      url: productPath,
      images: [{ url: img, width: 1200, height: 675, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} · ${formatVnd(product.price)}`,
      description: desc,
      images: [img],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, allProducts, storeInfo] = await Promise.all([
    getProductBySlug(slug),
    getProducts(),
    getStoreInfo(),
  ]);
  if (!product) notFound();

  const related = allProducts
    .filter((p) => p.slug !== product.slug && p.productType === product.productType)
    .slice(0, 3);

  const specRows = [
    { label: "CPU / Vi xử lý", value: product.specs.cpu },
    { label: "GPU / Đồ họa", value: product.specs.gpu },
    { label: "RAM / Bộ nhớ", value: product.specs.ram },
    { label: "Ổ cứng SSD", value: product.specs.storage },
    { label: "Màn hình", value: product.specs.display },
    { label: "Pin & Sạc", value: product.specs.battery },
    { label: "Hệ điều hành", value: product.specs.os },
    { label: "Trọng lượng", value: product.specs.weight },
    { label: "Bảo hành", value: product.specs.warranty },
  ];

  const zaloPrefill = `${storeInfo.zaloUrl}?text=${encodeURIComponent(
    `Chào Fixed, tôi muốn hỏi thông tin và xem máy: ${product.name} (SKU: ${product.sku})`
  )}`;

  const productPath = `/san-pham/${product.slug}`;

  return (
    <div className="pt-24">
      <JsonLd
        data={[
          buildProductSchema(product, storeInfo, productPath),
          buildBreadcrumbSchema([
            { name: "Trang chủ", path: "/" },
            { name: "Sản phẩm", path: "/san-pham" },
            { name: product.name, path: productPath },
          ]),
        ]}
      />
      {/* Breadcrumb & Main Split */}
      <section className="border-b border-card-border bg-background py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="mb-6 flex flex-wrap items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted">
            <Link href="/" className="hover:text-foreground">
              Trang chủ
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/san-pham" className="hover:text-foreground">
              Sản phẩm
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground">{product.sku}</span>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Gallery Left */}
            <div className="lg:col-span-5">
              <ProductGalleryClient
                visuals={product.galleryVisuals}
                images={product.gallery}
                sku={product.sku}
                label={product.useCase}
              />
            </div>

            {/* Info & Specs Right */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                  <span className="border border-card-border bg-card px-2.5 py-1 text-foreground">
                    {product.brand}
                  </span>
                  <span className="border border-card-border bg-card px-2.5 py-1 text-muted">
                    {product.condition}
                  </span>
                  <span className="inline-flex items-center gap-1.5 border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-700 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Sẵn hàng tại 243 Tân Sơn Nhì
                  </span>
                </div>

                <h1 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-foreground sm:text-4xl">
                  {product.name}
                </h1>

                <div className="mt-4 flex items-baseline gap-3">
                  <span className="font-display text-3xl font-extrabold tracking-tight text-price sm:text-4xl">
                    {formatVnd(product.price)}
                  </span>
                  {product.oldPrice && (
                    <span className="font-mono text-base text-muted line-through">
                      {formatVnd(product.oldPrice)}
                    </span>
                  )}
                </div>
              </div>

              {/* Dual CTAs */}
              <div className="flex flex-wrap gap-3">
                <a
                  href={zaloPrefill}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary-solid px-6 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-primary-solid-text transition-opacity hover:opacity-85 sm:flex-none"
                >
                  <MessageCircle className="h-4 w-4" />
                  Nhắn Zalo giữ máy
                </a>
                <a
                  href="#quote-form"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-foreground/25 bg-card px-6 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-foreground transition-colors hover:border-foreground sm:flex-none"
                >
                  <FileText className="h-4 w-4" />
                  Yêu cầu báo giá / Nâng cấp
                </a>
              </div>

              {/* Highlights */}
              <div className="border border-card-border bg-card p-5">
                <p className="mb-3 inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Cam kết khi mua tại Fixed
                </p>
                <ul className="space-y-2 text-xs text-muted">
                  {product.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 9-Row Technical Spec Table */}
              <div>
                <h2 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">
                  Thông số kỹ thuật chi tiết
                </h2>
                <div className="divide-y divide-card-border border border-card-border bg-card">
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-1 gap-1 px-4 py-3 text-xs sm:grid-cols-12"
                    >
                      <span className="font-mono text-[11px] text-muted sm:col-span-4">
                        {row.label}
                      </span>
                      <span className="font-medium text-foreground sm:col-span-8">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quote Form */}
      <section
        id="quote-form"
        className="border-b border-card-border bg-card py-16"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <BookingForm
            compact
            title="Yêu Cầu Báo Giá & Kiểm Tra Máy"
            subtitle="Để lại SĐT để Fixed gửi ảnh/video thực tế của máy và tư vấn gói nâng cấp RAM/SSD đi kèm."
            defaultContext={`Quan tâm sản phẩm: ${product.name} (${formatVnd(product.price)})`}
          />
        </div>
      </section>

      {/* Related Products */}
      <section className="bg-background py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-6 font-display text-3xl font-bold uppercase text-foreground">
            Sản Phẩm Tương Tự
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/san-pham/${item.slug}`}
                className="group border border-card-border bg-card transition-colors hover:border-foreground"
              >
                <TechVisual
                  type={item.visual}
                  imageUrl={item.imageUrl}
                  code={item.brand}
                  label={item.useCase}
                  aspect="4/3"
                />
                <div className="p-5">
                  <h3 className="line-clamp-2 text-sm font-bold text-foreground">
                    {item.name}
                  </h3>
                  <p className="mt-2 font-display text-xl font-extrabold text-price">
                    {formatVnd(item.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
