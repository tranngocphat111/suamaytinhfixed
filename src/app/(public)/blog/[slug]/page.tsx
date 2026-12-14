import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ChevronRight,
  ArrowLeft,
  ArrowUpRight,
  MessageCircle,
  Phone,
  Clock,
  Calendar,
  User,
  List,
  Wrench,
} from "lucide-react";
import { getVisualImageUrl } from "@/lib/types";
import {
  getActiveServices,
  getBlogPostBySlug,
  getPublishedBlogPosts,
  getStoreInfo,
} from "@/lib/data";
import { TechVisual } from "@/components/brand/TechVisual";
import { RichContent } from "@/components/ui/RichContent";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildOpenGraph,
  formatDateVi,
  stripBrandSuffix,
  trimMetaDescription,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: "Không tìm thấy bài viết" };
  const img = post.coverUrl || getVisualImageUrl(post.visual);
  const title = stripBrandSuffix(post.metaTitle || post.title);
  const description = trimMetaDescription(post.metaDescription || post.excerpt);
  const postPath = `/blog/${post.slug}`;
  return {
    title,
    description,
    alternates: {
      canonical: postPath,
    },
    openGraph: buildOpenGraph({
      type: "article",
      title: `${title} | FIXED`,
      description,
      path: postPath,
      image: img,
      alt: post.title,
    }),
    twitter: {
      card: "summary_large_image",
      title: `${title} | FIXED`,
      description,
      images: [img],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts, allServices, storeInfo] = await Promise.all([
    getBlogPostBySlug(slug),
    getPublishedBlogPosts(),
    getActiveServices(),
    getStoreInfo(),
  ]);
  if (!post) notFound();

  const relatedPosts = allPosts.filter((p) => p.slug !== post.slug).slice(
    0,
    3
  );
  const featuredServices = allServices.slice(0, 4);

  const postPath = `/blog/${post.slug}`;

  return (
    <div className="pt-24">
      <JsonLd
        data={[
          buildBlogPostingSchema(post, storeInfo, postPath),
          buildBreadcrumbSchema([
            { name: "Trang chủ", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: postPath },
          ]),
        ]}
      />
      {/* Top Breadcrumb + 2-Column Editorial Layout */}
      <section className="border-b border-card-border bg-background py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: "Blog", href: "/blog" },
              { label: post.title },
            ]}
            className="mb-8"
          />

          {/* 2-Column Grid: Left 8 cols Article | Right 4 cols Sticky Sidebar */}
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* LEFT COLUMN: Main Article */}
            <article className="lg:col-span-8">
              <div className="border border-card-border bg-card p-6 sm:p-10">
                {/* Meta Badges */}
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
                  <span className="border border-foreground bg-primary-solid px-2.5 py-0.5 font-semibold uppercase tracking-wider text-primary-solid-text">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDateVi(post.date)}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {post.readTime}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5" />
                    {post.author || "Kỹ thuật viên Fixed"}
                  </span>
                </div>

                {/* Clean Title-Case H1 — crisp Vietnamese readability */}
                <h1 className="mt-5 font-display text-3xl leading-[1.22] font-extrabold tracking-[-0.02em] text-foreground text-balance sm:text-4xl">
                  {post.title}
                </h1>

                {/* Sapo / Lead Excerpt */}
                <p className="mt-5 border-l-2 border-foreground bg-stage/50 py-3 pr-4 pl-4 text-[15px] leading-relaxed font-medium text-foreground/85">
                  {post.excerpt}
                </p>

                {/* Cover Image */}
                <div className="my-7 overflow-hidden border border-card-border bg-stage">
                  <TechVisual
                    type={post.visual}
                    imageUrl={post.coverUrl}
                    code={post.category}
                    label="HƯỚNG DẪN KỸ THUẬT FIXED"
                    alt={post.title}
                    aspect="video"
                    priority
                  />
                </div>

                {/* Article Body Sections */}
                <div className="space-y-8">
                  {post.sections.map((sec, idx) => (
                    <section
                      key={`${sec.heading}-${idx}`}
                      id={`muc-${idx + 1}`}
                      className="scroll-mt-28 space-y-3"
                    >
                      {sec.heading && (
                        <h2 className="font-display text-xl leading-[1.3] font-bold tracking-tight text-foreground sm:text-2xl">
                          {sec.heading}
                        </h2>
                      )}
                      <RichContent content={sec.content} />
                    </section>
                  ))}
                </div>

                {/* End-of-article CTA Box */}
                <div className="mt-10 border border-foreground bg-primary-solid p-6 text-primary-solid-text sm:p-7">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] opacity-75">
                    CẦN KỸ THUẬT VIÊN KIỂM TRA TRỰC TIẾP?
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight">
                    Kiểm tra miễn phí 100% tại 243 Tân Sơn Nhì
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed opacity-85">
                    Chụp ảnh tình trạng máy hoặc nhắn mã máy qua Zalo — kỹ thuật
                    viên Fixed tư vấn &amp; báo giá chính xác chỉ trong 5 phút.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a
                      href={storeInfo.zaloUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 bg-background px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-foreground hover:opacity-90"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Nhắn Zalo ngay
                    </a>
                    <Link
                      href="/lien-he"
                      className="inline-flex items-center border border-current/35 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.12em] hover:bg-background/10"
                    >
                      Đặt lịch kiểm tra
                    </Link>
                  </div>
                </div>

                <div className="mt-8 border-t border-card-border pt-6">
                  <Link
                    href="/blog"
                    className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-muted hover:text-foreground"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại tất cả bài viết
                  </Link>
                </div>
              </div>
            </article>

            {/* RIGHT COLUMN: Sticky Sidebar (TOC + Support + Services + Mini Related) */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              {/* 1. Table of Contents */}
              <div className="border border-card-border bg-card p-5">
                <div className="flex items-center gap-2 border-b border-card-border pb-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground">
                  <List className="h-4 w-4" />
                  Mục lục bài viết
                </div>
                <ul className="mt-3.5 space-y-2.5">
                  {post.sections.map((sec, idx) => (
                    <li key={sec.heading}>
                      <a
                        href={`#muc-${idx + 1}`}
                        className="block text-sm leading-snug text-muted transition-colors hover:text-foreground hover:underline"
                      >
                        {sec.heading}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 2. Quick Support Card */}
              <div className="border border-card-border bg-card p-5 space-y-4">
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                    HỖ TRỢ KỸ THUẬT NHANH
                  </span>
                  <h3 className="mt-1 font-display text-xl font-extrabold text-foreground">
                    Sửa Máy Tính Fixed
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {storeInfo.address}
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <a
                    href={`tel:${storeInfo.hotlineRaw}`}
                    className="inline-flex items-center justify-center gap-2 bg-primary-solid py-2.5 font-mono text-xs font-semibold tracking-wider text-primary-solid-text hover:opacity-90"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Hotline: {storeInfo.hotlineDisplay}
                  </a>
                  <a
                    href={storeInfo.zaloUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 border border-foreground/25 bg-background py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-foreground hover:border-foreground"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Nhắn Zalo báo giá 5 phút
                  </a>
                </div>
              </div>

              {/* 3. Featured Services with Prominent Prices */}
              <div className="border border-card-border bg-card p-5">
                <div className="flex items-center justify-between border-b border-card-border pb-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground">
                    <Wrench className="h-3.5 w-3.5" /> Dịch vụ phổ biến
                  </span>
                  <Link
                    href="/bao-gia"
                    className="font-mono text-[11px] text-muted hover:text-foreground"
                  >
                    Bảng giá →
                  </Link>
                </div>
                <div className="mt-3 divide-y divide-card-border">
                  {featuredServices.map((svc) => (
                    <Link
                      key={svc.slug}
                      href={`/dich-vu/${svc.slug}`}
                      className="group flex items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground group-hover:underline">
                          {svc.shortTitle}
                        </p>
                        <p className="font-mono text-[11px] text-muted">
                          {svc.turnaround}
                        </p>
                      </div>
                      <span className="shrink-0 font-display text-sm font-extrabold text-price">
                        {svc.priceText}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* 4. Mini Sidebar Related Posts with Thumbnails */}
              <div className="border border-card-border bg-card p-5">
                <p className="border-b border-card-border pb-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground">
                  Bài viết đọc nhiều
                </p>
                <div className="mt-3.5 space-y-3.5">
                  {relatedPosts.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/blog/${item.slug}`}
                      className="group flex items-start gap-3"
                    >
                      <div className="w-20 shrink-0 overflow-hidden border border-card-border bg-stage">
                        <TechVisual
                          type={item.visual}
                          imageUrl={item.coverUrl}
                          alt={item.title}
                          aspect="4/3"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="font-mono text-xs text-muted">
                          {item.category}
                        </span>
                        <p className="mt-0.5 line-clamp-2 text-xs font-bold leading-snug text-foreground group-hover:underline">
                          {item.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Bottom Related Posts Section — Full 3-Column Cards WITH Images! */}
      <section className="bg-card py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Bài viết liên quan
            </h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold uppercase tracking-wider text-muted hover:text-foreground"
            >
              Tất cả bài viết <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedPosts.map((item) => (
              <Link
                key={item.slug}
                href={`/blog/${item.slug}`}
                className="group flex flex-col justify-between border border-card-border bg-background transition-colors duration-300 hover:border-foreground"
              >
                <div>
                  <TechVisual
                    type={item.visual}
                    imageUrl={item.coverUrl}
                    code={item.category}
                    label={item.readTime}
                    alt={item.title}
                    aspect="4/3"
                  />
                  <div className="p-5">
                    <div className="flex items-center gap-2 font-mono text-xs text-muted">
                      <span>{formatDateVi(item.date)}</span>
                      <span>·</span>
                      <span>{item.readTime}</span>
                    </div>
                    <h3 className="mt-2 line-clamp-2 text-base font-bold leading-snug text-foreground group-hover:underline">
                      {item.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted">
                      {item.excerpt}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-card-border px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-muted group-hover:text-foreground">
                  <span>Đọc bài viết</span>
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
