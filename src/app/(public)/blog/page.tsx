import React from "react";
import type { Metadata } from "next";
import { BlogHubClient } from "@/components/blog/BlogHubClient";
import { getPublishedBlogPosts } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog Kiến Thức Sửa Chữa & Nâng Cấp Laptop",
  description:
    "Chia sẻ kinh nghiệm sửa lỗi laptop, bảng giá minh bạch tại Tân Phú, cách tự kiểm tra RAM/SSD và bảo dưỡng máy bền bỉ từ đội ngũ kỹ thuật Fixed.",
};

export default async function BlogPage() {
  const posts = await getPublishedBlogPosts();
  return (
    <div className="pt-24">
      <section className="border-b border-card-border bg-background engineering-grid py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
            FIXED EDITORIAL · KNOWLEDGE BASE
          </span>
          <h1 className="mt-2 font-display text-3xl leading-[1.18] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-5xl">
            Blog kiến thức &amp; hướng dẫn
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            Tổng hợp bài viết thực tế từ phòng lab Fixed: hướng dẫn xử lý nhanh
            khi máy gặp sự cố, mẹo nâng cấp đúng nhu cầu và bảng giá tham khảo
            minh bạch.
          </p>
        </div>
      </section>

      <section className="bg-background py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlogHubClient posts={posts} />
        </div>
      </section>
    </div>
  );
}
