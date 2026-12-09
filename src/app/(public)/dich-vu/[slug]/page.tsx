import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ChevronRight,
  Clock,
  ShieldCheck,
  MessageCircle,
  CalendarCheck,
  AlertCircle,
  MapPin,
  Check,
  Phone,
  ArrowUpRight,
} from "lucide-react";
import {
  REPAIR_PROCESS,
  getSkuSlug,
  getVisualImageUrl,
} from "@/lib/types";
import {
  getActiveServices,
  getServiceBySlug,
  getServiceSkuBySlug,
  getStoreInfo,
} from "@/lib/data";
import { TechVisual } from "@/components/brand/TechVisual";
import { RichContent } from "@/components/ui/RichContent";
import { ServiceDetailClient } from "@/components/services/ServiceDetailClient";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { BookingForm } from "@/components/sections/BookingForm";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildServiceSchema,
  buildServiceSkuSchema,
  trimMetaDescription,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (service) {
    const img = service.imageUrl || getVisualImageUrl(service.visual);
    const desc = trimMetaDescription(service.summary);
    return {
      title: `${service.title} Tân Phú, TP.HCM`,
      description: desc,
      alternates: {
        canonical: `/dich-vu/${service.slug}`,
      },
      openGraph: {
        title: `${service.title} — ${service.priceText} | FIXED`,
        description: desc,
        url: `/dich-vu/${service.slug}`,
        images: [{ url: img, width: 1200, height: 675, alt: service.title }],
      },
      twitter: {
        card: "summary_large_image",
        title: `${service.title} — ${service.priceText}`,
        description: desc,
        images: [img],
      },
    };
  }
  const skuMatch = await getServiceSkuBySlug(slug);
  if (skuMatch) {
    const img = skuMatch.sku.imageUrl || getVisualImageUrl(skuMatch.sku.visual);
    const desc = trimMetaDescription(
      skuMatch.sku.description ||
        `${skuMatch.sku.name} lấy liền trong ${skuMatch.sku.turnaround}, bảo hành ${skuMatch.sku.warranty} tại 243 Tân Sơn Nhì, Tân Phú.`
    );
    const skuPath = `/dich-vu/${getSkuSlug(skuMatch.sku)}`;
    return {
      title: `${skuMatch.sku.name} — ${skuMatch.sku.priceLabel}`,
      description: desc,
      alternates: {
        canonical: skuPath,
      },
      openGraph: {
        title: `${skuMatch.sku.name} (${skuMatch.sku.priceLabel}) | FIXED`,
        description: desc,
        url: skuPath,
        images: [{ url: img, width: 1200, height: 675, alt: skuMatch.sku.name }],
      },
      twitter: {
        card: "summary_large_image",
        title: `${skuMatch.sku.name} — ${skuMatch.sku.priceLabel}`,
        description: desc,
        images: [img],
      },
    };
  }
  return { title: "Không tìm thấy dịch vụ" };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, storeInfo] = await Promise.all([
    getServiceBySlug(slug),
    getStoreInfo(),
  ]);

  // CASE 1: Dedicated Single Sub-Service / SKU Detail Page (e.g. /dich-vu/nang-cap-ram-16gb)
  if (!service) {
    const skuMatch = await getServiceSkuBySlug(slug);
    if (!skuMatch) notFound();

    const { service: parentService, sku } = skuMatch;
    const siblingSkus = parentService.skus.filter((item) => item.id !== sku.id);
    const defaultSpecs = sku.specs ?? [
      { label: "Nhóm dịch vụ", value: parentService.title },
      { label: "Phân loại", value: sku.subType },
      { label: "Hãng tương thích", value: parentService.brands.join(", ") },
      { label: "Thời gian thực hiện", value: `${sku.turnaround} (Lấy liền)` },
      { label: "Chi phí trọn gói", value: `${sku.priceLabel} (Đã gồm công lắp)` },
      { label: "Chế độ bảo hành", value: `${sku.warranty} tại Fixed Tân Phú` },
    ];

    const zaloPrefill = `${storeInfo.zaloUrl}?text=${encodeURIComponent(
      `Chào Fixed, tôi muốn đặt lịch gói "${sku.name}" (${sku.priceLabel}).`
    )}`;

    const skuPath = `/dich-vu/${getSkuSlug(sku)}`;

    return (
      <div className="pt-24">
        <JsonLd
          data={[
            buildServiceSkuSchema(sku, parentService, storeInfo, skuPath),
            buildBreadcrumbSchema([
              { name: "Trang chủ", path: "/" },
              { name: "Dịch vụ", path: "/dich-vu" },
              { name: parentService.shortTitle, path: `/dich-vu/${parentService.slug}` },
              { name: sku.name, path: skuPath },
            ]),
            buildFaqSchema(parentService.faqs),
          ]}
        />
        <section className="border-b border-card-border bg-background py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <nav className="mb-6 flex flex-wrap items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted">
              <Link href="/" className="hover:text-foreground">
                Trang chủ
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link href="/dich-vu" className="hover:text-foreground">
                Dịch vụ
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href={`/dich-vu/${parentService.slug}`}
                className="hover:text-foreground"
              >
                {parentService.shortTitle}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-foreground">{sku.subType}</span>
            </nav>

            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
              {/* Left Image + Commitments */}
              <div className="lg:col-span-5 space-y-5">
                <div className="border border-card-border bg-card p-3">
                  <TechVisual
                    type={sku.visual}
                    imageUrl={sku.imageUrl}
                    code={sku.subType}
                    label={sku.brand}
                    aspect="4/3"
                  />
                </div>

                <div className="border border-card-border bg-card p-6">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground">
                    Cam kết của Fixed
                  </p>
                  <ul className="mt-4 space-y-2.5 text-sm text-foreground/85">
                    {[
                      "Kiểm tra tương thích & chẩn đoán miễn phí 100%",
                      "Báo giá trọn gói — không phát sinh thêm chi phí",
                      "Khách hàng ngồi xem trực tiếp kỹ thuật viên thao tác",
                      `Bảo hành ${sku.warranty} rõ ràng tại 243 Tân Sơn Nhì`,
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 border-t border-card-border pt-4 flex items-center justify-between">
                    <span className="font-mono text-xs text-muted">
                      Hotline tư vấn nhanh
                    </span>
                    <a
                      href={`tel:${storeInfo.hotlineRaw}`}
                      className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-foreground hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {storeInfo.hotlineDisplay}
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Details, Big Price, CTAs, Specs */}
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider">
                    <span className="border border-card-border bg-card px-3 py-1 text-foreground">
                      {parentService.shortTitle}
                    </span>
                    <span className="inline-flex items-center gap-1.5 border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-700 dark:text-emerald-400">
                      <Clock className="h-3.5 w-3.5" /> {sku.turnaround}
                    </span>
                    <span className="inline-flex items-center gap-1.5 border border-card-border bg-card px-3 py-1 text-muted">
                      <ShieldCheck className="h-3.5 w-3.5" /> BH {sku.warranty}
                    </span>
                  </div>

                  <h1 className="mt-4 font-display text-3xl leading-[1.2] font-extrabold tracking-[-0.02em] text-foreground text-balance sm:text-4xl">
                    {sku.name}
                  </h1>

                  <div className="mt-4 flex flex-wrap items-baseline gap-3">
                    <span className="font-display text-4xl font-extrabold tracking-tight text-price">
                      {sku.priceLabel}
                    </span>
                    <span className="font-mono text-xs uppercase tracking-wider text-muted">
                      (Trọn gói · Miễn phí công lắp đặt)
                    </span>
                  </div>

                  <div className="mt-4">
                    <RichContent
                      content={sku.description || parentService.description}
                      className="text-[15px] text-muted"
                    />
                  </div>
                </div>

                {/* Dual CTAs */}
                <div className="flex flex-wrap gap-3">
                  <a
                    href={zaloPrefill}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary-solid px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text hover:opacity-90 sm:flex-none"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Nhắn Zalo — Báo giá 5 phút
                  </a>
                  <a
                    href="#dat-lich-goi"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-foreground/25 bg-card px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-foreground hover:border-foreground sm:flex-none"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    Đặt lịch sửa ngay
                  </a>
                </div>

                {/* Spec Table */}
                <div>
                  <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
                    Thông tin chi tiết gói dịch vụ
                  </h2>
                  <div className="divide-y divide-card-border border border-card-border bg-card">
                    {defaultSpecs.map((row) => (
                      <div
                        key={row.label}
                        className="grid grid-cols-1 gap-1 px-4 py-3.5 text-sm sm:grid-cols-12"
                      >
                        <span className="font-mono text-xs text-muted sm:col-span-4">
                          {row.label}
                        </span>
                        <span className="font-semibold text-foreground sm:col-span-8">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* FAQ from parent service */}
                {parentService.faqs.length > 0 && (
                  <div className="pt-2">
                    <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
                      Câu hỏi thường gặp
                    </h2>
                    <FaqAccordion items={parentService.faqs} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Inline Booking Form */}
        <section
          id="dat-lich-goi"
          className="border-b border-card-border bg-card py-16"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <BookingForm
              title={`Đặt lịch: ${sku.name}`}
              subtitle="Để lại SĐT và tên máy — kỹ thuật viên Fixed kiểm tra sẵn linh kiện tương thích và gọi xác nhận trong 15 phút."
              defaultContext={`Đặt gói: ${sku.name} (${sku.priceLabel})`}
            />
          </div>
        </section>

        {/* Related Packages */}
        {siblingSkus.length > 0 && (
          <section className="bg-background py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-6 flex items-end justify-between">
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  Các gói {parentService.shortTitle} khác
                </h2>
                <Link
                  href={`/dich-vu/${parentService.slug}`}
                  className="font-mono text-xs font-semibold uppercase tracking-wider text-muted hover:text-foreground"
                >
                  Xem tất cả →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {siblingSkus.slice(0, 3).map((item) => (
                  <Link
                    key={item.id}
                    href={`/dich-vu/${getSkuSlug(item)}`}
                    className="group border border-card-border bg-card p-5 transition-colors hover:border-foreground"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-foreground group-hover:underline">
                        {item.name}
                      </h3>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted group-hover:text-foreground" />
                    </div>
                    <p className="mt-1 font-mono text-xs text-muted">
                      {item.turnaround} · BH {item.warranty}
                    </p>
                    <p className="mt-3 font-display text-xl font-extrabold text-price">
                      {item.priceLabel}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  // CASE 2: Service Category Page (e.g. /dich-vu/nang-cap-ram-ssd, /dich-vu/sua-laptop)
  const allServices = await getActiveServices();
  const related = allServices.filter((s) => s.slug !== service.slug).slice(0, 3);

  const servicePath = `/dich-vu/${service.slug}`;

  return (
    <div className="pt-24">
      <JsonLd
        data={[
          buildServiceSchema(service, storeInfo, servicePath),
          buildBreadcrumbSchema([
            { name: "Trang chủ", path: "/" },
            { name: "Dịch vụ", path: "/dich-vu" },
            { name: service.shortTitle, path: servicePath },
          ]),
          buildFaqSchema(service.faqs),
        ]}
      />
      {/* Breadcrumb & Hero */}
      <section className="border-b border-card-border bg-background engineering-grid py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="mb-6 flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted">
            <Link href="/" className="hover:text-foreground">
              Trang chủ
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/dich-vu" className="hover:text-foreground">
              Dịch vụ
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground">{service.shortTitle}</span>
          </nav>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 border border-card-border bg-card px-3 py-1 font-mono text-xs uppercase tracking-[0.14em] text-muted">
                <span>{service.code}</span>
                <span>·</span>
                <span>{service.category}</span>
              </div>

              <h1 className="font-display text-3xl leading-[1.18] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-5xl">
                {service.title}
              </h1>

              <RichContent
                content={service.description}
                className="text-[15px] text-muted sm:text-base"
              />

              {/* Price / Turnaround / Warranty Badges */}
              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
                <div className="border border-card-border bg-card p-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    Chi phí
                  </p>
                  <p className="mt-1 font-display text-xl font-extrabold tracking-tight text-price">
                    {service.priceText}
                  </p>
                </div>
                <div className="border border-card-border bg-card p-4">
                  <p className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-muted">
                    <Clock className="h-3.5 w-3.5" /> Thời gian
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-foreground">
                    {service.turnaround}
                  </p>
                </div>
                <div className="border border-card-border bg-card p-4">
                  <p className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-muted">
                    <ShieldCheck className="h-3.5 w-3.5" /> Bảo hành
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-foreground">
                    {service.warranty}
                  </p>
                </div>
              </div>

              {/* Dual CTAs */}
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`${storeInfo.zaloUrl}?text=${encodeURIComponent(
                    `Chào Fixed, tôi cần tư vấn dịch vụ ${service.title}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-primary-solid px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text transition-opacity hover:opacity-85"
                >
                  <MessageCircle className="h-4 w-4" />
                  Nhắn Zalo — Báo giá 5 phút
                </a>
                <a
                  href="#dat-lich-dich-vu"
                  className="inline-flex items-center gap-2 rounded-full border border-foreground/25 bg-card px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Đặt lịch sửa ngay
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-card-border bg-card p-3">
                <TechVisual
                  type={service.visual}
                  imageUrl={service.imageUrl}
                  code={service.code}
                  label={service.shortTitle}
                  aspect="4/3"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Brands & Sub-service SKUs */}
      <section className="border-b border-card-border bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl leading-[1.2] font-extrabold tracking-tight text-foreground sm:text-4xl">
                Các gói {service.shortTitle} phổ biến
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {service.brands.map((b) => (
                <span
                  key={b}
                  className="border border-card-border bg-card px-2.5 py-1 font-mono text-xs uppercase tracking-wider text-muted"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>

          <ServiceDetailClient
            skus={service.skus}
            brands={service.brands}
            serviceTitle={service.title}
          />

          {/* Transparent Pricing Notice */}
          <div className="flex flex-col items-start justify-between gap-4 border border-foreground/20 bg-card p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-foreground" />
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Bảng giá tham khảo — Kiểm tra máy thực tế miễn phí 15 phút
                </h3>
                <p className="mt-1 text-sm text-muted">
                  Tùy từng đời máy và mã linh kiện, kỹ thuật viên sẽ kiểm tra
                  miễn phí và báo giá chính xác 100% trước khi tháo lắp.
                </p>
              </div>
            </div>
            <a
              href={storeInfo.zaloUrl}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text"
            >
              Gửi mã máy qua Zalo
            </a>
          </div>
        </div>
      </section>

      {/* Common Issues + Local Area SEO + Process */}
      <section className="border-b border-card-border bg-card py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Common issues */}
            <div className="lg:col-span-7 space-y-5">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
                Các dấu hiệu &amp; lỗi thường gặp
              </h2>

              <div className="space-y-3">
                {service.commonIssues.map((issue, idx) => (
                  <div
                    key={issue.title}
                    className="border border-card-border bg-background p-5"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-foreground/20 bg-card font-mono text-xs font-semibold">
                        0{idx + 1}
                      </span>
                      <div>
                        <h3 className="text-base font-bold text-foreground">
                          {issue.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted">
                          {issue.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Area served + Mini process */}
            <div className="lg:col-span-5 space-y-6">
              <div className="border border-card-border bg-background p-6">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-muted">
                  <MapPin className="h-3.5 w-3.5" />
                  KHU VỰC PHỤC VỤ NHANH
                </div>
                <h3 className="mt-2 font-display text-2xl font-extrabold text-foreground">
                  Tân Phú &amp; các quận lân cận
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Cửa hàng tại{" "}
                  <strong className="text-foreground">
                    243 Tân Sơn Nhì, Tân Phú
                  </strong>{" "}
                  — thuận tiện di chuyển 5–10 phút từ:
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2 font-mono text-xs">
                  {[
                    "Quận Tân Phú",
                    "Quận Tân Bình",
                    "Quận Bình Tân",
                    "Quận 11 · Đầm Sen",
                    "Khu ĐH Công Thương",
                    "Celadon City · AEON",
                  ].map((area) => (
                    <span
                      key={area}
                      className="border border-card-border bg-card px-3 py-2 text-foreground/85"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border border-card-border bg-background p-6">
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted">
                  QUY TRÌNH CHUẨN FIXED
                </span>
                <ol className="mt-4 space-y-2.5 text-sm text-foreground/85">
                  {REPAIR_PROCESS.map((p) => (
                    <li key={p.step} className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-muted">
                        {p.step}
                      </span>
                      <span>{p.title}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* FAQ */}
          {service.faqs.length > 0 && (
            <div>
              <h2 className="mb-6 font-display text-3xl font-extrabold tracking-tight text-foreground">
                Câu hỏi thường gặp
              </h2>
              <FaqAccordion items={service.faqs} />
            </div>
          )}
        </div>
      </section>

      {/* Inline Booking Form */}
      <section
        id="dat-lich-dich-vu"
        className="border-b border-card-border bg-background engineering-grid py-16"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <BookingForm
            title={`Đặt lịch ${service.shortTitle}`}
            subtitle="Điền nhanh thông tin bên dưới để kỹ thuật viên kiểm tra sẵn linh kiện và báo giá trong 15 phút."
            defaultContext={`Cần tư vấn dịch vụ: ${service.title}`}
          />
        </div>
      </section>

      {/* Related Services */}
      <section className="bg-card py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-6 font-display text-2xl font-extrabold text-foreground">
            Dịch vụ khác tại Fixed
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/dich-vu/${item.slug}`}
                className="border border-card-border bg-background p-5 transition-colors hover:border-foreground"
              >
                <span className="font-mono text-xs uppercase text-muted">
                  {item.code} · {item.turnaround}
                </span>
                <h3 className="mt-2 text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 font-display text-xl font-extrabold text-price">
                  {item.priceText}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
