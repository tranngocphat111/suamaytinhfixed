import React from "react";
import type { Metadata } from "next";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import { FacebookIcon } from "@/components/ui/FacebookIcon";
import { getMediaUrlMap, getReviews, getStoreInfo } from "@/lib/data";
import { BookingForm } from "@/components/sections/BookingForm";
import { ReviewsAndWorkshop } from "@/components/sections/ReviewsAndWorkshop";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { LazyGoogleMap } from "@/components/ui/LazyGoogleMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, buildOpenGraph } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Liên Hệ & Đặt Lịch Sửa Laptop Tân Phú",
  description:
    "Liên hệ Sửa máy tính Fixed tại 243 Tân Sơn Nhì, Phường Tân Sơn Nhì, Tân Phú, TP.HCM. Hotline & Zalo: 0909 450 122.",
  alternates: {
    canonical: "/lien-he",
  },
  openGraph: buildOpenGraph({
    title: "Liên Hệ & Đặt Lịch Sửa Laptop Tân Phú | FIXED",
    description:
      "Liên hệ Sửa máy tính Fixed tại 243 Tân Sơn Nhì, Phường Tân Sơn Nhì, Tân Phú, TP.HCM. Hotline & Zalo: 0909 450 122.",
    path: "/lien-he",
  }),
};

export default async function ContactPage() {
  const [storeInfo, reviews, mediaUrlMap] = await Promise.all([
    getStoreInfo(),
    getReviews(),
    getMediaUrlMap(),
  ]);
  return (
    <div className="pt-24">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Trang chủ", path: "/" },
          { name: "Liên hệ", path: "/lien-he" },
        ])}
      />
      <section className="border-b border-card-border bg-background engineering-grid py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: "Liên hệ" },
            ]}
          />
          <h1 className="font-display text-3xl leading-[1.18] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-5xl">
            Liên hệ &amp; đặt lịch sửa chữa
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            Ghé trực tiếp cửa hàng hoặc gửi thông tin tình trạng máy bên dưới —
            kỹ thuật viên Fixed phản hồi và báo giá tham khảo trong vòng 15
            phút.
          </p>
        </div>
      </section>

      <section className="border-b border-card-border bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Form Left */}
            <div className="lg:col-span-7">
              <BookingForm
                title="Gửi Yêu Cầu Tư Vấn & Đặt Lịch"
                subtitle="Chọn đúng loại thiết bị và khung giờ thuận tiện — Fixed ưu tiên xử lý ngay khi bạn ghé."
              />
            </div>

            {/* Store Info + Map Right */}
            <div className="lg:col-span-5 space-y-5">
              <div className="border border-card-border bg-card p-6 space-y-5">
                <h2 className="font-display text-2xl font-bold uppercase text-foreground">
                  Thông Tin Cửa Hàng
                </h2>

                <div className="space-y-4 text-sm">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-card-border bg-stage text-foreground/80">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium leading-snug text-foreground">
                        {storeInfo.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-card-border bg-stage text-foreground/80">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                        Hotline / Zalo
                      </p>
                      <a
                        href={`tel:${storeInfo.hotlineRaw}`}
                        className="mt-0.5 block font-mono text-base font-bold text-foreground hover:underline"
                      >
                        {storeInfo.hotlineDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-card-border bg-stage text-foreground/80">
                      <Mail className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                        Email
                      </p>
                      <a
                        href={`mailto:${storeInfo.email}`}
                        className="mt-0.5 block truncate text-foreground hover:underline"
                      >
                        {storeInfo.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-card-border bg-stage text-foreground/80">
                      <FacebookIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                        Facebook Fanpage
                      </p>
                      <a
                        href={storeInfo.facebookUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 block truncate font-medium text-foreground hover:underline"
                      >
                        {storeInfo.facebookHandle}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-card-border bg-stage text-foreground/80">
                      <Clock className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                        Giờ mở cửa
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-foreground">
                        {storeInfo.hoursWeekday}
                      </p>
                      <p className="font-mono text-xs text-foreground">
                        {storeInfo.hoursWeekend}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 border-t border-card-border pt-5">
                  <a
                    href={storeInfo.zaloUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-primary-solid py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-primary-solid-text"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Nhắn Zalo
                  </a>
                  <a
                    href={storeInfo.facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 border border-foreground/25 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground hover:border-foreground"
                  >
                    Facebook <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <LazyGoogleMap
                embedUrl={storeInfo.mapsEmbedUrl}
                mapsUrl={storeInfo.mapsUrl}
                address={storeInfo.address}
                title="Bản đồ Sửa máy tính Fixed 243 Tân Sơn Nhì"
                heightClass="h-64"
              />
            </div>
          </div>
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
