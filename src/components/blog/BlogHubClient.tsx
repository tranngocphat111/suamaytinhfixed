"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import { DEFAULT_BLOG_CATEGORIES, type BlogPost } from "@/lib/types";
import { formatDateVi } from "@/lib/seo";
import { TechVisual } from "@/components/brand/TechVisual";

export function BlogHubClient({
  posts = [],
}: {
  posts?: BlogPost[];
}) {
  const [cat, setCat] = useState<string>("Tất cả");

  const categories = useMemo(() => {
    const used = new Set(posts.map((p) => p.category.trim()).filter(Boolean));
    const orderedDefaults = DEFAULT_BLOG_CATEGORIES.filter((c) => used.has(c));
    const customExtras = Array.from(used).filter(
      (c) => !(DEFAULT_BLOG_CATEGORIES as readonly string[]).includes(c)
    );
    return ["Tất cả", ...orderedDefaults, ...customExtras];
  }, [posts]);

  const filtered =
    cat === "Tất cả"
      ? posts
      : posts.filter((p) => p.category === cat);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="space-y-10">
      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-card-border pb-6">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-[0.08em] transition-colors ${
                cat === c
                  ? "border-foreground bg-primary-solid text-primary-solid-text"
                  : "border-card-border bg-card text-muted hover:border-foreground/40 hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs uppercase tracking-wider text-muted">
          {filtered.length} bài viết
        </span>
      </div>

      {/* Featured 2-Column Hero Post */}
      {featured && (
        <Link
          href={`/blog/${featured.slug}`}
          className="group grid grid-cols-1 overflow-hidden border border-card-border bg-card transition-colors hover:border-foreground lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <TechVisual
              type={featured.visual}
              imageUrl={featured.coverUrl}
              code={featured.category}
              label="NỔI BẬT"
              alt={featured.title}
              aspect="video"
              priority
              className="h-full"
            />
          </div>
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center gap-3 font-mono text-xs text-muted">
                <span className="border border-foreground bg-primary-solid px-2.5 py-0.5 font-semibold uppercase text-primary-solid-text">
                  {featured.category}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDateVi(featured.date)}
                </span>
              </div>
              <h2 className="mt-4 font-display text-2xl leading-[1.25] font-extrabold tracking-tight text-foreground group-hover:underline sm:text-3xl">
                {featured.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {featured.excerpt}
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-card-border pt-4 font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
              <span className="inline-flex items-center gap-1 text-muted">
                <Clock className="h-3.5 w-3.5" /> {featured.readTime}
              </span>
              <span className="inline-flex items-center gap-1">
                Đọc ngay <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* Remaining Posts 3-Column Grid */}
      {rest.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between border border-card-border bg-card transition-colors duration-300 hover:border-foreground"
            >
              <div>
                <TechVisual
                  type={post.visual}
                  imageUrl={post.coverUrl}
                  code={post.category}
                  label={post.readTime}
                  alt={post.title}
                  aspect="4/3"
                />
                <div className="p-6">
                  <div className="flex items-center gap-2 font-mono text-xs text-muted">
                    <span>{formatDateVi(post.date)}</span>
                    <span>·</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h2 className="mt-2.5 text-base font-bold leading-snug text-foreground group-hover:underline">
                    {post.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                    {post.excerpt}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-card-border px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-muted group-hover:text-foreground">
                <span>Đọc bài viết</span>
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
