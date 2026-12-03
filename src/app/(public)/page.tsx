import React from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { HeroSection } from "@/components/sections/HeroSection";
import { CommitmentsStrip } from "@/components/sections/CommitmentsStrip";
import { ServicesBento } from "@/components/sections/ServicesBento";
import { HudFeaturesSection } from "@/components/sections/HudFeaturesSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { QuickPricePreview } from "@/components/sections/QuickPricePreview";
import { ProductShowcase } from "@/components/sections/ProductShowcase";
import { ReviewsAndWorkshop } from "@/components/sections/ReviewsAndWorkshop";
import { BookingForm } from "@/components/sections/BookingForm";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { Reveal } from "@/components/ui/Motion";
import {
  getActiveServices,
  getMediaUrlMap,
  getProducts,
  getPublishedBlogPosts,
  getReviews,
  getStoreInfo,
} from "@/lib/data";

export const dynamic = "force-dynamic";

const HOME_FAQS = [
  {
    q: "Laptop sửa tại Fixed có lâu không?",
    a: "Các dịch vụ cài Windows, vệ sinh tra keo, nâng cấp RAM/SSD, thay màn hình, pin, bàn phím đều hoàn tất lấy liền trong 15–60 phút. Riêng các ca sửa mainboard chuyên sâu xử lý trong ngày hoặc tối đa 24 giờ.",
  },
  {
    q: "Fixed có kiểm tra và báo giá trước khi sửa không?",
    a: "100% có. Bạn được kiểm tra chẩn đoán hoàn toàn miễn phí và nhận báo giá tổng trọn gói trước khi kỹ thuật viên tiến hành sửa. Không đồng ý sửa không mất bất kỳ khoản phí nào.",
  },
  {
    q: "Chế độ bảo hành tại Fixed như thế nào?",
    a: "Tất cả dịch vụ sửa chữa và linh kiện thay thế đều có phiếu/tem bảo hành minh bạch từ 3 đến 36 tháng (1 đổi 1 với linh kiện RAM, SSD, pin, màn hình theo tiêu chuẩn).",
  },
  {
    q: "Tôi có thể ngồi xem kỹ thuật viên sửa trực tiếp không?",
    a: "Có. Toàn bộ bàn kỹ thuật lấy liền tại 243 Tân Sơn Nhì được thiết kế mở để bạn quan sát trực tiếp từ khâu tháo máy, kiểm tra linh kiện đến lắp hoàn thiện.",
  },
];

export default async function HomePage() {
  const [services, products, blogPosts, storeInfo, reviews, mediaUrlMap] =
    await Promise.all([
      getActiveServices(),
      getProducts(),
      getPublishedBlogPosts(),
      getStoreInfo(),
      getReviews(),
      getMediaUrlMap(),
    ]);

  return (
    <>
      <HeroSection storeInfo={storeInfo} />
      <CommitmentsStrip />
      <ServicesBento services={services} storeInfo={storeInfo} />
      <HudFeaturesSection />
      <ProcessSection />
      <QuickPricePreview storeInfo={storeInfo} />
      <ProductShowcase products={products} />
      <ReviewsAndWorkshop
        reviews={reviews}
        storeInfo={storeInfo}
        mediaUrlMap={mediaUrlMap}
      />

      {/* FAQ + Blog Preview Band */}
      <section className="border-b border-card-border bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            {/* FAQ Left */}
            <Reveal className="lg:col-span-6 space-y-6">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                  FAQ · GIẢI ĐÁP NHANH
                </span>
                <h2 className="mt-2 font-display text-3xl leading-[1.2] font-extrabold tracking-[-0.025em] text-foreground text-balance">
                  Câu hỏi thường gặp
                </h2>
              </div>
              <FaqAccordion items={HOME_FAQS} />
            </Reveal>

            {/* Latest Blog Right */}
            <Reveal delay={0.1} className="lg:col-span-6 space-y-6">
              <div className="flex items-end justify-between">
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                    KNOWLEDGE HUB
                  </span>
                  <h2 className="mt-2 font-display text-3xl leading-[1.2] font-extrabold tracking-[-0.025em] text-foreground text-balance">
                    Kiến thức &amp; bảng giá
                  </h2>
                </div>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1 font-mono text-xs font-medium uppercase tracking-[0.12em] text-muted hover:text-foreground"
                >
                  Tất cả bài viết <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-card-border border-y border-card-border">
                {blogPosts.slice(0, 4).map((post) => (
                  <Link
                    key={post.slug}
                    href={`/blog/${post.slug}`}
                    className="group flex items-start justify-between gap-4 bg-card/50 px-5 py-4 transition-colors hover:bg-stage/70"
                  >
                    <div>
                      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted">
                        <span>{post.category}</span>
                        <span>·</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h3 className="mt-1 text-[15px] font-semibold text-foreground group-hover:underline">
                        {post.title}
                      </h3>
                    </div>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Booking Section */}
      <section
        id="dat-lich"
        className="bg-background engineering-grid py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-5 space-y-6">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                  APPOINTMENT · 243 TÂN SƠN NHÌ
                </span>
                <h2 className="mt-2 font-display text-3xl leading-[1.2] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-4xl">
                  Đặt lịch trước — Không cần chờ đợi
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Gửi trước mã máy hoặc triệu chứng lỗi để kỹ thuật viên chuẩn
                  bị sẵn linh kiện tương thích, ghé cửa hàng là xử lý ngay.
                </p>
              </div>

              <ul className="space-y-3 border-t border-card-border pt-6 text-sm text-foreground/85">
                {[
                  "Miễn phí kiểm tra & vệ sinh bụi cơ bản khi đặt lịch trước",
                  "Giảm ưu đãi cho sinh viên & khách hàng thân thiết tại Tân Phú",
                  "Phản hồi xác nhận lịch & báo giá tham khảo trong 15 phút",
                  "Hỗ trợ tư vấn kỹ thuật trực tuyến 24/7 qua Zalo",
                ].map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-foreground/20 bg-card text-foreground">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="text-sm leading-relaxed">{benefit}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-7">
              <BookingForm />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
