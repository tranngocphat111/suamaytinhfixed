"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Save,
  Eye,
  PenLine,
  Globe,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { DEFAULT_BLOG_CATEGORIES, slugifyVi } from "@/lib/types";
import { ImagePickerField } from "@/components/admin/ImagePickerField";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { RichContent } from "@/components/ui/RichContent";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { fieldBorderClass } from "@/lib/formValidation";

interface BlogSection {
  heading: string;
  content: string;
}

interface BlogFormState {
  slug: string;
  title: string;
  category: string;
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

const DEFAULT_STATE: BlogFormState = {
  slug: "",
  title: "",
  category: "Mẹo dùng máy",
  date: new Date().toISOString().slice(0, 10),
  readTime: "4 phút đọc",
  author: "Kỹ thuật viên Fixed",
  excerpt: "",
  coverUrl: "",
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
  keywords: "sửa laptop tân phú, nâng cấp laptop, sửa máy tính fixed",
  published: true,
};

export function BlogEditorPage({ postId }: { postId?: string }) {
  const router = useRouter();
  const isNew = !postId;
  const [form, setForm] = useState<BlogFormState>(DEFAULT_STATE);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sectionHeadingRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleAddSection = () => {
    const nextIndex = form.sections.length;
    setForm((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          heading: `${prev.sections.length + 1}. Tiêu đề phần mới`,
          content: "",
        },
      ],
    }));
    requestAnimationFrame(() => {
      setTimeout(() => {
        sectionRefs.current[nextIndex]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        sectionHeadingRefs.current[nextIndex]?.focus();
        sectionHeadingRefs.current[nextIndex]?.select();
      }, 40);
    });
  };
  const [categories, setCategories] = useState<string[]>([
    ...DEFAULT_BLOG_CATEGORIES,
  ]);

  useEffect(() => {
    fetch("/api/admin/blog", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: { category?: string }[]) => {
        if (!Array.isArray(rows)) return;
        const merged = Array.from(
          new Set([
            ...DEFAULT_BLOG_CATEGORIES,
            ...rows
              .map((r) => (typeof r.category === "string" ? r.category.trim() : ""))
              .filter(Boolean),
          ])
        );
        setCategories(merged);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!postId) return;
    setLoading(true);
    fetch(`/api/admin/blog/${postId}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Không tìm thấy bài viết cần chỉnh sửa.");
        return res.json();
      })
      .then((row) => {
        const loadedCat = (row.category || "Mẹo dùng máy").trim();
        if (loadedCat) {
          setCategories((prev) =>
            prev.includes(loadedCat) ? prev : [...prev, loadedCat]
          );
        }
        setForm({
          slug: row.slug || "",
          title: row.title || "",
          category: loadedCat,
          date: row.date || new Date().toISOString().slice(0, 10),
          readTime: row.readTime || "4 phút đọc",
          author: row.author || "Kỹ thuật viên Fixed",
          excerpt: row.excerpt || "",
          coverUrl: row.coverUrl || "",
          sections:
            Array.isArray(row.sections) && row.sections.length > 0
              ? (row.sections as BlogSection[])
              : [{ heading: "1. Nội dung chính", content: "" }],
          metaTitle: row.metaTitle || "",
          metaDescription: row.metaDescription || "",
          keywords: row.keywords || "",
          published: Boolean(row.published),
        });
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Lỗi tải bài viết."))
      .finally(() => setLoading(false));
  }, [postId]);

  const moveSection = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= form.sections.length) return;
    const arr = [...form.sections];
    const [item] = arr.splice(index, 1);
    arr.splice(nextIdx, 0, item);
    setForm({ ...form, sections: arr });
  };

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const hasSectionContent = (html: string) => {
    const plain = html
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .trim();
    return plain.length > 0 || html.includes("<img");
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.title.trim()) {
      errs.title = "Vui lòng nhập tiêu đề bài viết.";
    } else if (form.title.trim().length < 5) {
      errs.title = "Tiêu đề bài viết cần ít nhất 5 ký tự.";
    }
    if (!form.excerpt.trim()) {
      errs.excerpt = "Vui lòng nhập mô tả ngắn / đoạn mở đầu cho bài viết.";
    }
    if (!form.coverUrl.trim()) {
      errs.coverUrl = "Vui lòng tải ảnh bìa cho bài viết.";
    }
    if (!form.sections.some((sec) => hasSectionContent(sec.content))) {
      errs.sections = "Vui lòng nhập nội dung chi tiết cho ít nhất 1 phần của bài viết.";
    }
    if (!form.category.trim()) {
      errs.category = "Vui lòng chọn hoặc nhập chuyên mục.";
    }
    if (!form.date.trim()) {
      errs.date = "Vui lòng chọn ngày đăng bài viết.";
    }
    if (!form.author.trim()) {
      errs.author = "Vui lòng nhập tên tác giả hiển thị.";
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setMode("edit");
      setError("");
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    setFieldErrors({});
    setSaving(true);
    setError("");
    const payload = {
      ...form,
      slug: isNew ? slugifyVi(form.title) : form.slug.trim() || slugifyVi(form.title),
      title: form.title.trim(),
      excerpt: form.excerpt.trim(),
      metaTitle: form.metaTitle.trim() || `${form.title.trim()} | FIXED`,
      metaDescription: form.metaDescription.trim() || form.excerpt.trim(),
    };

    try {
      const res = await fetch(
        isNew ? "/api/admin/blog" : `/api/admin/blog/${postId}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể lưu bài viết.");
      router.push("/admin/blog");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi lưu bài viết.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-20 font-mono text-xs text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Đang tải trình soạn thảo bài viết...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} noValidate className="space-y-6 pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-card-border pb-5 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/blog"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Quay lại danh sách bài viết
          </Link>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {isNew ? "Soạn bài viết mới" : "Chỉnh sửa bài viết"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mode toggle: Soạn thảo / Xem trước */}
          <div className="inline-flex border border-card-border bg-card p-0.5">
            <button
              type="button"
              onClick={() => setMode("edit")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-xs font-semibold uppercase ${
                mode === "edit"
                  ? "bg-primary-solid text-primary-solid-text"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <PenLine className="h-3.5 w-3.5" /> Soạn thảo
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-xs font-semibold uppercase ${
                mode === "preview"
                  ? "bg-primary-solid text-primary-solid-text"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <Eye className="h-3.5 w-3.5" /> Xem trước
            </button>
          </div>

          {!isNew && form.slug && (
            <Link
              href={`/blog/${form.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-card-border bg-card px-3.5 py-2.5 font-mono text-xs font-semibold uppercase text-foreground hover:border-foreground"
            >
              Xem ngoài web <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-primary-solid px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text hover:opacity-90 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving
              ? "Đang lưu..."
              : form.published
                ? "Lưu & Xuất bản"
                : "Lưu bản nháp"}
          </button>
        </div>
      </div>

      {error && (
        <div className="border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-400">
          {error}
        </div>
      )}

      {mode === "preview" ? (
        /* Full-page Live Preview */
        <div className="mx-auto max-w-4xl space-y-6 border border-card-border bg-card p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
            <span className="border border-foreground bg-primary-solid px-2.5 py-0.5 font-semibold uppercase text-primary-solid-text">
              {form.category}
            </span>
            <span>{form.date}</span>
            <span>·</span>
            <span>{form.readTime}</span>
            <span>·</span>
            <span>{form.author}</span>
          </div>
          <h1 className="font-display text-3xl leading-[1.2] font-extrabold text-foreground sm:text-4xl">
            {form.title || "Tiêu đề bài viết"}
          </h1>
          {form.excerpt && (
            <p className="border-l-2 border-foreground bg-stage/60 py-3 pr-4 pl-4 text-[15px] leading-relaxed font-medium text-foreground/85">
              {form.excerpt}
            </p>
          )}
          {form.coverUrl && (
            <div className="aspect-[16/9] overflow-hidden border border-card-border bg-stage">
              <img
                src={form.coverUrl}
                alt={form.title}
                className="h-full w-full object-cover"
              />
            </div>
          )}
          <div className="space-y-8 pt-2">
            {form.sections.map((sec, idx) => (
              <section key={idx} className="space-y-3">
                {sec.heading && (
                  <h2 className="font-display text-2xl font-bold text-foreground">
                    {sec.heading}
                  </h2>
                )}
                <RichContent
                  content={sec.content || "<p><em>(Chưa có nội dung cho mục này)</em></p>"}
                />
              </section>
            ))}
          </div>
        </div>
      ) : (
        /* Spacious 2-Column Full-Page Editor */
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* LEFT 8 COLS: Title, Cover, Excerpt & Rich Text Sections */}
          <div className="space-y-6 lg:col-span-8">
            <div className="space-y-5 border border-card-border bg-card p-6">
              <div>
                <label className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-wider text-muted">
                  Tiêu đề bài viết *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => {
                    setForm({
                      ...form,
                      title: e.target.value,
                      slug: isNew ? slugifyVi(e.target.value) : form.slug,
                    });
                    if (fieldErrors.title) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next.title;
                        return next;
                      });
                    }
                  }}
                  placeholder="Nhập tiêu đề bài viết..."
                  className={`h-12 w-full border bg-background px-4 font-display text-xl font-bold text-foreground focus:outline-none ${fieldBorderClass(fieldErrors.title)}`}
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {fieldErrors.title}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-wider text-muted">
                  Mô tả ngắn / Đoạn mở đầu *
                </label>
                <textarea
                  rows={3}
                  value={form.excerpt}
                  onChange={(e) => {
                    setForm({ ...form, excerpt: e.target.value });
                    clearFieldError("excerpt");
                  }}
                  placeholder="Tóm tắt ngắn gọn nội dung chính hiển thị ngoài danh sách bài viết và ở đầu bài..."
                  className={`w-full border bg-background p-3.5 text-sm leading-relaxed text-foreground focus:outline-none ${fieldBorderClass(fieldErrors.excerpt)}`}
                />
                {fieldErrors.excerpt && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {fieldErrors.excerpt}
                  </p>
                )}
              </div>

              <div className="border-t border-card-border pt-5">
                <ImagePickerField
                  label="Ảnh bìa bài viết *"
                  value={form.coverUrl}
                  onChange={(coverUrl) => {
                    setForm({ ...form, coverUrl });
                    clearFieldError("coverUrl");
                  }}
                />
                {fieldErrors.coverUrl && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {fieldErrors.coverUrl}
                  </p>
                )}
              </div>
            </div>

            {/* Structured Rich-Text Sections */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-foreground">
                    Nội dung bài viết ({form.sections.length} phần)
                  </h2>
                  <p className="text-xs text-muted">
                    Hỗ trợ in đậm, in nghiêng, gạch chân, danh sách, chèn ảnh và dán trực tiếp từ Word. Mỗi phần sẽ tự động hiển thị trong Mục lục bài viết.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddSection}
                  className="inline-flex items-center gap-1.5 border border-foreground bg-card px-4 py-2 font-mono text-xs font-semibold uppercase text-foreground hover:bg-primary-solid hover:text-primary-solid-text"
                >
                  <Plus className="h-3.5 w-3.5" /> Thêm phần mới
                </button>
              </div>

              {fieldErrors.sections && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.sections}
                </p>
              )}

              {form.sections.map((sec, idx) => (
                <div
                  key={idx}
                  ref={(el) => {
                    sectionRefs.current[idx] = el;
                  }}
                  className={`space-y-3 border bg-card p-5 ${
                    fieldErrors.sections && idx === 0
                      ? "border-rose-500"
                      : "border-card-border"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Phần {idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        className="flex h-7 w-7 items-center justify-center border border-card-border bg-background text-muted hover:text-foreground disabled:opacity-30"
                        title="Di chuyển lên"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === form.sections.length - 1}
                        className="flex h-7 w-7 items-center justify-center border border-card-border bg-background text-muted hover:text-foreground disabled:opacity-30"
                        title="Di chuyển xuống"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      {form.sections.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              sections: form.sections.filter((_, i) => i !== idx),
                            })
                          }
                          className="flex h-7 w-7 items-center justify-center border border-card-border bg-background text-muted hover:border-red-500 hover:text-red-500"
                          title="Xóa mục này"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <input
                    ref={(el) => {
                      sectionHeadingRefs.current[idx] = el;
                    }}
                    type="text"
                    value={sec.heading}
                    onChange={(e) => {
                      const next = [...form.sections];
                      next[idx] = { ...next[idx], heading: e.target.value };
                      setForm({ ...form, sections: next });
                    }}
                    placeholder="Nhập tiêu đề phần này (có thể để trống nếu viết liền mạch)..."
                    className="h-10 w-full border border-card-border bg-background px-3.5 font-display text-base font-bold text-foreground focus:border-foreground focus:outline-none"
                  />

                  <RichTextEditor
                    value={sec.content}
                    onChange={(html) => {
                      const next = [...form.sections];
                      next[idx] = { ...next[idx], content: html };
                      setForm({ ...form, sections: next });
                      if (hasSectionContent(html)) {
                        clearFieldError("sections");
                      }
                    }}
                    minHeight="240px"
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddSection}
                className="flex w-full items-center justify-center gap-2 border border-dashed border-card-border bg-card py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-muted hover:border-foreground hover:text-foreground"
              >
                <Plus className="h-4 w-4" /> Thêm phần nội dung tiếp theo
              </button>
            </div>
          </div>

          {/* RIGHT 4 COLS: Sticky Publish Settings & Google SEO Panel */}
          <aside className="space-y-6 lg:sticky lg:top-20 lg:col-span-4">
            {/* Publish Box */}
            <div className="space-y-4 border border-card-border bg-card p-5">
              <p className="border-b border-card-border pb-2.5 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                Cài đặt xuất bản
              </p>

              <button
                type="button"
                role="switch"
                aria-checked={form.published}
                onClick={() =>
                  setForm({ ...form, published: !form.published })
                }
                className="flex w-full items-center justify-between border border-card-border bg-background px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-foreground/50"
              >
                <span>{form.published ? "Đang đăng công khai" : "Lưu bản nháp"}</span>
                <span
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                    form.published ? "bg-emerald-600" : "bg-muted/35"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      form.published ? "translate-x-[18px]" : "translate-x-[3px]"
                    }`}
                  />
                </span>
              </button>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase text-muted">
                  Chuyên mục *
                </label>
                <CustomSelect
                  allowCreate
                  createPlaceholder="Tìm hoặc gõ chuyên mục mới..."
                  createLabel="Thêm chuyên mục"
                  value={form.category}
                  onChange={(v) => {
                    const clean = v.trim();
                    if (!clean) return;
                    setCategories((prev) =>
                      prev.includes(clean) ? prev : [...prev, clean]
                    );
                    setForm({
                      ...form,
                      category: clean,
                    });
                    clearFieldError("category");
                  }}
                  options={categories}
                />
                {fieldErrors.category ? (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {fieldErrors.category}
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-muted">
                    Chọn chuyên mục có sẵn hoặc gõ tên mới ngay trong ô tìm để thêm.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-mono text-[11px] uppercase text-muted">
                    Ngày đăng *
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => {
                      setForm({ ...form, date: e.target.value });
                      clearFieldError("date");
                    }}
                    className={`h-10 w-full border bg-background px-2.5 font-mono text-xs focus:outline-none ${fieldBorderClass(fieldErrors.date)}`}
                  />
                  {fieldErrors.date && (
                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {fieldErrors.date}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] uppercase text-muted">
                    Thời gian đọc
                  </label>
                  <input
                    type="text"
                    value={form.readTime}
                    onChange={(e) =>
                      setForm({ ...form, readTime: e.target.value })
                    }
                    className="h-10 w-full border border-card-border bg-background px-2.5 text-xs focus:border-foreground focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase text-muted">
                  Tác giả hiển thị *
                </label>
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => {
                    setForm({ ...form, author: e.target.value });
                    clearFieldError("author");
                  }}
                  className={`h-10 w-full border bg-background px-3 text-sm focus:outline-none ${fieldBorderClass(fieldErrors.author)}`}
                />
                {fieldErrors.author && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {fieldErrors.author}
                  </p>
                )}
              </div>
            </div>

            {/* Google Preview */}
            <div className="space-y-4 border border-card-border bg-card p-5">
              <div className="flex items-center gap-2 border-b border-card-border pb-2.5 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                <Globe className="h-4 w-4" /> Hiển thị trên Google
              </div>

              {/* Mini Google Snippet Preview */}
              <div className="border border-card-border bg-background p-3.5">
                <p className="truncate font-mono text-[10px] text-muted">
                  https://suamaytinhfixed.com/blog/{form.slug || "duong-dan-bai-viet"}
                </p>
                <p className="mt-0.5 line-clamp-2 text-sm font-semibold text-blue-700 dark:text-blue-400">
                  {form.metaTitle || form.title || "Tiêu đề hiển thị trên Google"}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                  {form.metaDescription ||
                    form.excerpt ||
                    "Mô tả ngắn hiển thị dưới tiêu đề bài viết trên Google..."}
                </p>
              </div>

              <div>
                <div className="mb-1 flex justify-between font-mono text-[11px] text-muted">
                  <label className="uppercase">Tiêu đề tìm kiếm</label>
                  <span>{(form.metaTitle || form.title).length}/60</span>
                </div>
                <input
                  type="text"
                  value={form.metaTitle}
                  onChange={(e) =>
                    setForm({ ...form, metaTitle: e.target.value })
                  }
                  placeholder="Mặc định lấy theo tiêu đề bài viết"
                  className="h-9 w-full border border-card-border bg-background px-3 text-xs focus:border-foreground focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between font-mono text-[11px] text-muted">
                  <label className="uppercase">Mô tả tìm kiếm</label>
                  <span>
                    {(form.metaDescription || form.excerpt).length}/160
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={form.metaDescription}
                  onChange={(e) =>
                    setForm({ ...form, metaDescription: e.target.value })
                  }
                  placeholder="Mô tả ngắn hiển thị khi khách tìm kiếm trên Google..."
                  className="w-full border border-card-border bg-background p-2.5 text-xs focus:border-foreground focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase text-muted">
                  Từ khóa tìm kiếm
                </label>
                <input
                  type="text"
                  value={form.keywords}
                  onChange={(e) =>
                    setForm({ ...form, keywords: e.target.value })
                  }
                  className="h-9 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
                />
              </div>
            </div>
          </aside>
        </div>
      )}
    </form>
  );
}
