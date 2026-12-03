"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface BlogSection {
  heading: string;
  content: string;
}

interface AdminPost {
  id: string;
  slug: string;
  title: string;
  category: "Bảng giá" | "Sửa lỗi" | "Tư vấn nâng cấp" | "Mẹo dùng máy";
  date: string;
  readTime: string;
  author: string;
  excerpt: string;
  coverUrl: string;
  sections: BlogSection[];
  published: boolean;
}

interface ApiPostRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  excerpt: string;
  coverUrl: string;
  sections: unknown;
  published: boolean;
}

function mapApiPost(row: ApiPostRow): AdminPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: (row.category || "Mẹo dùng máy") as AdminPost["category"],
    date: row.date,
    readTime: row.readTime,
    author: row.author || "Kỹ thuật viên Fixed",
    excerpt: row.excerpt || "",
    coverUrl: row.coverUrl || "/images/workshop-repair.jpg",
    sections: Array.isArray(row.sections) ? (row.sections as BlogSection[]) : [],
    published: Boolean(row.published),
  };
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("Tất cả");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [deleteTarget, setDeleteTarget] = useState<AdminPost | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/blog", { cache: "no-store" });
      if (!res.ok) throw new Error("Không tải được danh sách bài viết.");
      const data: ApiPostRow[] = await res.json();
      setPosts(data.map(mapApiPost));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi kết nối server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (catFilter !== "Tất cả" && p.category !== catFilter) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.slug.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [posts, query, catFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleTogglePublished = async (post: AdminPost) => {
    const nextPublished = !post.published;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id ? { ...p, published: nextPublished } : p
      )
    );
    try {
      const res = await fetch(`/api/admin/blog/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: nextPublished }),
      });
      if (!res.ok) throw new Error();
    } catch {
      loadPosts();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/blog/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Không thể xóa bài viết.");
      setPosts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi xóa bài viết.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            QUẢN LÝ BÀI VIẾT &amp; TIN TỨC
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Quản lý Bài viết Blog &amp; SEO
          </h1>
          <p className="mt-1 text-sm text-muted">
            Bấm <strong>Viết bài mới</strong> hoặc biểu tượng bút để mở trang soạn thảo toàn màn hình hỗ trợ đầy đủ định dạng.
          </p>
        </div>
        <Link
          href="/admin/blog/new"
          className="inline-flex shrink-0 items-center gap-2 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Viết bài mới
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col justify-between gap-3 border border-card-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {["Tất cả", "Bảng giá", "Sửa lỗi", "Tư vấn nâng cấp", "Mẹo dùng máy"].map(
            (c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCatFilter(c);
                  setPage(1);
                }}
                className={`rounded-full border px-3.5 py-1 font-mono text-xs transition-colors ${
                  catFilter === c
                    ? "border-foreground bg-primary-solid text-primary-solid-text"
                    : "border-card-border bg-background text-muted hover:text-foreground"
                }`}
              >
                {c}
              </button>
            )
          )}
        </div>

        <div className="flex items-center border border-card-border bg-background px-3 focus-within:border-foreground lg:w-72">
          <Search className="h-4 w-4 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm tiêu đề, đường dẫn..."
            className="h-9 w-full bg-transparent px-2 text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Blog Table */}
      <div className="overflow-x-auto border border-card-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 font-mono text-xs text-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Đang tải danh sách bài viết...
          </div>
        ) : (
          <table className="w-full min-w-[880px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-card-border bg-stage font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                <th className="px-4 py-3">Ảnh bìa &amp; Tiêu đề</th>
                <th className="px-4 py-3">Chuyên mục</th>
                <th className="px-4 py-3">Nội dung</th>
                <th className="px-4 py-3">Ngày đăng</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border">
              {paginated.map((post) => (
                <tr key={post.id} className="hover:bg-stage/40">
                  <td className="max-w-md px-4 py-3.5">
                    <div className="flex items-center gap-3.5">
                      <div className="h-14 w-20 shrink-0 overflow-hidden border border-card-border bg-stage">
                        <img
                          src={post.coverUrl}
                          alt={post.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/blog/${post.id}/edit`}
                          className="block truncate font-semibold text-foreground hover:underline"
                        >
                          {post.title}
                        </Link>
                        <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                          /blog/{post.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="border border-card-border bg-background px-2.5 py-1 font-mono text-xs">
                      {post.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-muted">
                    <p className="font-semibold text-foreground">
                      {post.sections.length} đề mục H2
                    </p>
                    <p>{post.readTime}</p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-muted">
                    {post.date}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleTogglePublished(post)}
                      className={`border px-2.5 py-1 font-mono text-xs uppercase ${
                        post.published
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "border-card-border bg-stage text-muted"
                      }`}
                    >
                      {post.published ? "Công khai" : "Bản nháp"}
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                        title="Xem bài viết ngoài trang khách"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/admin/blog/${post.id}/edit`}
                        className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                        title="Mở trang soạn thảo bài viết"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(post)}
                        className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-red-500 hover:text-red-500"
                        title="Xóa"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <AdminPagination
          totalItems={filtered.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa bài viết"
        description={`Bạn có chắc muốn xóa bài viết "${deleteTarget?.title ?? ""}"? Thao tác này không thể hoàn tác.`}
        confirmLabel="Xóa bài viết"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
