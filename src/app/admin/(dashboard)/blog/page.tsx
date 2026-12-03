"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  Globe,
  Eye,
  Loader2,
} from "lucide-react";
import { slugifyVi } from "@/data/mockData";
import { ImagePickerField } from "@/components/admin/ImagePickerField";
import { AdminPagination } from "@/components/admin/AdminPagination";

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
  metaTitle: string;
  metaDescription: string;
  keywords: string;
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
  metaTitle: string;
  metaDescription: string;
  keywords: string;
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
    metaTitle: row.metaTitle || "",
    metaDescription: row.metaDescription || "",
    keywords: row.keywords || "",
    published: Boolean(row.published),
  };
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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

  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("Tất cả");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [editing, setEditing] = useState<AdminPost | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [tab, setTab] = useState<"editor" | "seo" | "preview">("editor");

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

  const openAdd = () => {
    setIsNew(true);
    setTab("editor");
    setError("");
    setEditing({
      id: "",
      slug: "",
      title: "",
      category: "Mẹo dùng máy",
      date: new Date().toISOString().slice(0, 10),
      readTime: "4 phút đọc",
      author: "Kỹ thuật viên Fixed",
      excerpt: "",
      coverUrl: "/images/workshop-repair.jpg",
      sections: [
        {
          heading: "1. Nguyên nhân phổ biến",
          content: "",
        },
        {
          heading: "2. Cách xử lý & lời khuyên từ kỹ thuật viên Fixed",
          content: "",
        },
      ],
      metaTitle: "",
      metaDescription: "",
      keywords: "sửa laptop tân phú, sửa máy tính fixed",
      published: true,
    });
  };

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

  const handleDelete = async (post: AdminPost) => {
    if (!confirm(`Xóa bài viết "${post.title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/blog/${post.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Không thể xóa bài viết.");
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi xóa bài viết.");
    }
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    if (!editing) return;
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= editing.sections.length) return;
    const arr = [...editing.sections];
    const [item] = arr.splice(index, 1);
    arr.splice(nextIdx, 0, item);
    setEditing({ ...editing, sections: arr });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setSaving(true);
    setError("");
    const payload = {
      slug: editing.slug.trim() || slugifyVi(editing.title),
      title: editing.title.trim(),
      category: editing.category,
      date: editing.date,
      readTime: editing.readTime.trim(),
      author: editing.author.trim(),
      excerpt: editing.excerpt.trim(),
      coverUrl: editing.coverUrl.trim() || "/images/workshop-repair.jpg",
      sections: editing.sections,
      metaTitle: editing.metaTitle.trim() || `${editing.title} | Fixed`,
      metaDescription: editing.metaDescription.trim() || editing.excerpt,
      keywords: editing.keywords.trim(),
      published: editing.published,
    };

    try {
      const res = await fetch(
        isNew ? "/api/admin/blog" : `/api/admin/blog/${editing.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể lưu bài viết.");
      const mapped = mapApiPost(data);
      if (isNew) {
        setPosts((prev) => [mapped, ...prev]);
      } else {
        setPosts((prev) => prev.map((p) => (p.id === mapped.id ? mapped : p)));
      }
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi lưu bài viết.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            EDITORIAL &amp; SEO CMS
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Quản lý Bài viết Blog &amp; SEO
          </h1>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Viết bài mới
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col justify-between gap-3 border border-card-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {["Tất cả", "Bảng giá", "Sửa lỗi", "Tư vấn nâng cấp", "Mẹo dùng máy"].map(
            (c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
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
            onChange={(e) => setQuery(e.target.value)}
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

      {/* Blog Table WITH Cover Thumbnails */}
      <div className="overflow-x-auto border border-card-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 font-mono text-xs text-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Đang tải bài viết từ Neon PostgreSQL...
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
              <tr key={post.slug} className="hover:bg-stage/40">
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
                      <p className="truncate font-semibold text-foreground">
                        {post.title}
                      </p>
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
                    <button
                      type="button"
                      onClick={() => {
                        setIsNew(false);
                        setTab("editor");
                        setEditing({
                          ...post,
                          sections: post.sections.map((s) => ({ ...s })),
                        });
                      }}
                      className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                      title="Mở trình soạn thảo"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(post)}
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

      {/* Full Blog & SEO Editor Modal — ZERO backdrop blur! */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-5xl flex-col border border-card-border bg-card shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-card-border px-6 py-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  {isNew ? "Soạn bài viết mới" : "Trình soạn thảo Blog & SEO"}
                </span>
                <h2 className="font-display text-2xl font-extrabold text-foreground">
                  {editing.title || "Bài viết chưa có tiêu đề"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="flex h-9 w-9 items-center justify-center border border-card-border text-muted hover:border-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 3 Tabs */}
            <div className="flex flex-wrap border-b border-card-border bg-stage/60 px-6">
              {(
                [
                  ["editor", "1. Nội dung & Ảnh bìa"],
                  ["seo", "2. Tối ưu SEO Google"],
                  ["preview", "3. Xem trước bài viết"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`border-b-2 px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider transition-colors ${
                    tab === id
                      ? "border-foreground text-foreground"
                      : "border-transparent text-muted hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {tab === "editor" && (
                <>
                  <ImagePickerField
                    label="Ảnh bìa bài viết (Cover Image)"
                    value={editing.coverUrl}
                    onChange={(coverUrl) =>
                      setEditing({ ...editing, coverUrl })
                    }
                  />

                  <div className="grid grid-cols-1 gap-4 border-t border-card-border pt-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Tiêu đề bài viết (H1) *
                      </label>
                      <input
                        type="text"
                        required
                        value={editing.title}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            title: e.target.value,
                            slug: isNew
                              ? slugifyVi(e.target.value)
                              : editing.slug,
                          })
                        }
                        placeholder="VD: Cách xử lý laptop không lên nguồn tại nhà trước khi mang ra tiệm"
                        className="h-11 w-full border border-card-border bg-background px-3 text-base font-semibold focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Chuyên mục
                      </label>
                      <select
                        value={editing.category}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            category: e.target.value as AdminPost["category"],
                          })
                        }
                        className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                      >
                        {["Bảng giá", "Sửa lỗi", "Tư vấn nâng cấp", "Mẹo dùng máy"].map(
                          (c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Đường dẫn (Slug)
                      </label>
                      <input
                        type="text"
                        value={editing.slug}
                        onChange={(e) =>
                          setEditing({ ...editing, slug: e.target.value })
                        }
                        className="h-10 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Ngày đăng &amp; Thời gian đọc
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="date"
                          value={editing.date}
                          onChange={(e) =>
                            setEditing({ ...editing, date: e.target.value })
                          }
                          className="h-10 border border-card-border bg-background px-3 font-mono text-xs"
                        />
                        <input
                          type="text"
                          value={editing.readTime}
                          onChange={(e) =>
                            setEditing({ ...editing, readTime: e.target.value })
                          }
                          placeholder="4 phút đọc"
                          className="h-10 border border-card-border bg-background px-3 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Tác giả
                      </label>
                      <input
                        type="text"
                        value={editing.author}
                        onChange={(e) =>
                          setEditing({ ...editing, author: e.target.value })
                        }
                        className="h-10 w-full border border-card-border bg-background px-3 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Đoạn tóm tắt mở đầu (Excerpt)
                      </label>
                      <textarea
                        rows={2}
                        value={editing.excerpt}
                        onChange={(e) =>
                          setEditing({ ...editing, excerpt: e.target.value })
                        }
                        placeholder="Tóm tắt ngắn gọn nội dung chính của bài viết..."
                        className="w-full border border-card-border bg-background p-3 text-sm focus:border-foreground focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Structured Content Sections Editor */}
                  <div className="border-t border-card-border pt-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                          Nội dung chi tiết bài viết ({editing.sections.length} mục H2)
                        </p>
                        <p className="text-xs text-muted">
                          Mỗi mục tự động tạo thành Mục lục bài viết chuẩn SEO.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            sections: [
                              ...editing.sections,
                              {
                                heading: `${editing.sections.length + 1}. Tiêu đề mục mới`,
                                content: "",
                              },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1.5 border border-foreground bg-card px-3.5 py-2 font-mono text-xs font-semibold uppercase text-foreground hover:bg-primary-solid hover:text-primary-solid-text"
                      >
                        <Plus className="h-3.5 w-3.5" /> Thêm mục nội dung
                      </button>
                    </div>

                    <div className="space-y-4">
                      {editing.sections.map((sec, idx) => (
                        <div
                          key={idx}
                          className="border border-card-border bg-background p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-semibold uppercase text-muted">
                              Mục #{idx + 1} (Heading H2)
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveSection(idx, -1)}
                                disabled={idx === 0}
                                className="flex h-7 w-7 items-center justify-center border border-card-border bg-card text-muted hover:text-foreground disabled:opacity-30"
                                title="Di chuyển lên"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveSection(idx, 1)}
                                disabled={idx === editing.sections.length - 1}
                                className="flex h-7 w-7 items-center justify-center border border-card-border bg-card text-muted hover:text-foreground disabled:opacity-30"
                                title="Di chuyển xuống"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditing({
                                    ...editing,
                                    sections: editing.sections.filter(
                                      (_, i) => i !== idx
                                    ),
                                  })
                                }
                                className="flex h-7 w-7 items-center justify-center border border-card-border bg-card text-muted hover:border-red-500 hover:text-red-500"
                                title="Xóa mục này"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <input
                            type="text"
                            value={sec.heading}
                            onChange={(e) => {
                              const next = [...editing.sections];
                              next[idx] = { ...next[idx], heading: e.target.value };
                              setEditing({ ...editing, sections: next });
                            }}
                            placeholder="Tiêu đề mục H2..."
                            className="h-10 w-full border border-card-border bg-card px-3 text-sm font-bold focus:border-foreground focus:outline-none"
                          />

                          <textarea
                            rows={4}
                            value={sec.content}
                            onChange={(e) => {
                              const next = [...editing.sections];
                              next[idx] = { ...next[idx], content: e.target.value };
                              setEditing({ ...editing, sections: next });
                            }}
                            placeholder="Nhập nội dung chi tiết cho mục này..."
                            className="w-full border border-card-border bg-card p-3 text-sm leading-relaxed focus:border-foreground focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {tab === "seo" && (
                <div className="space-y-6">
                  {/* Live Google Search Snippet Preview */}
                  <div className="border border-card-border bg-background p-5">
                    <div className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted">
                      <Globe className="h-3.5 w-3.5" />
                      Xem trước hiển thị trên Google Search
                    </div>
                    <div className="max-w-2xl border border-card-border bg-card p-5">
                      <p className="font-mono text-xs text-muted">
                        https://suamaytinhfixed.com/blog/
                        {editing.slug || "duong-dan-bai-viet"}
                      </p>
                      <p className="mt-1 text-lg font-semibold text-blue-700 dark:text-blue-400">
                        {editing.metaTitle || editing.title || "Tiêu đề bài viết SEO"}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        {editing.metaDescription ||
                          editing.excerpt ||
                          "Mô tả ngắn hiển thị dưới tiêu đề bài viết trên trang tìm kiếm Google..."}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-xs text-muted">
                        <label className="uppercase">Meta Title</label>
                        <span>
                          {(editing.metaTitle || editing.title).length} / 60 ký tự
                        </span>
                      </div>
                      <input
                        type="text"
                        value={editing.metaTitle}
                        onChange={(e) =>
                          setEditing({ ...editing, metaTitle: e.target.value })
                        }
                        placeholder="Tiêu đề hiển thị trên Google..."
                        className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div>
                      <div className="mb-1 flex justify-between font-mono text-xs text-muted">
                        <label className="uppercase">Meta Description</label>
                        <span>
                          {(editing.metaDescription || editing.excerpt).length} / 160 ký tự
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={editing.metaDescription}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            metaDescription: e.target.value,
                          })
                        }
                        placeholder="Mô tả tóm tắt hấp dẫn giúp tăng tỷ lệ click từ Google..."
                        className="w-full border border-card-border bg-background p-3 text-sm focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Từ khóa SEO (cách nhau dấu phẩy)
                      </label>
                      <input
                        type="text"
                        value={editing.keywords}
                        onChange={(e) =>
                          setEditing({ ...editing, keywords: e.target.value })
                        }
                        className="h-10 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {tab === "preview" && (
                <div className="mx-auto max-w-3xl space-y-6 border border-card-border bg-background p-6 sm:p-8">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase text-muted">
                    <Eye className="h-3.5 w-3.5" />
                    <span>{editing.category}</span>
                    <span>·</span>
                    <span>{editing.date}</span>
                    <span>·</span>
                    <span>{editing.readTime}</span>
                  </div>
                  <h1 className="font-display text-3xl leading-[1.2] font-extrabold text-foreground">
                    {editing.title || "Tiêu đề bài viết"}
                  </h1>
                  <p className="text-base text-muted">{editing.excerpt}</p>
                  {editing.coverUrl && (
                    <div className="aspect-[16/9] overflow-hidden border border-card-border bg-stage">
                      <img
                        src={editing.coverUrl}
                        alt={editing.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="space-y-6 pt-2">
                    {editing.sections.map((s, i) => (
                      <div key={i} className="space-y-2">
                        <h2 className="text-xl font-bold text-foreground">
                          {s.heading}
                        </h2>
                        <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/85">
                          {s.content || "(Chưa có nội dung cho mục này)"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-card-border bg-stage/50 px-6 py-4">
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={editing.published}
                  onChange={(e) =>
                    setEditing({ ...editing, published: e.target.checked })
                  }
                  className="h-4 w-4 accent-foreground"
                />
                Xuất bản công khai ngay
              </label>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="border border-card-border bg-card px-5 py-2.5 font-mono text-xs uppercase text-muted hover:border-foreground hover:text-foreground"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-primary-solid px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-primary-solid-text hover:opacity-90 disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {saving ? "Đang lưu..." : "Lưu bài viết"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
