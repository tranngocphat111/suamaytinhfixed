"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Eye,
  EyeOff,
  Search,
  ExternalLink,
} from "lucide-react";
import {
  SERVICES,
  getSkuSlug,
  getVisualImageUrl,
  slugifyVi,
} from "@/data/mockData";
import { ImagePickerField } from "@/components/admin/ImagePickerField";
import { AdminPagination } from "@/components/admin/AdminPagination";

interface AdminSku {
  id: string;
  slug: string;
  name: string;
  subType: string;
  priceLabel: string;
  turnaround: string;
  warranty: string;
  imageUrl: string;
}

interface AdminService {
  slug: string;
  code: string;
  title: string;
  category: "Sửa chữa" | "Nâng cấp" | "Vệ sinh & Phần mềm" | "Sửa Main";
  priceText: string;
  turnaround: string;
  warranty: string;
  summary: string;
  description: string;
  imageUrl: string;
  brands: string[];
  skus: AdminSku[];
  commonIssues: { title: string; detail: string }[];
  faqs: { q: string; a: string }[];
  active: boolean;
}

const ALL_BRANDS = ["Dell", "HP", "Asus", "Lenovo", "Acer", "Apple", "MSI"];

export default function AdminServicesPage() {
  const [items, setItems] = useState<AdminService[]>(
    SERVICES.map((s) => ({
      slug: s.slug,
      code: s.code,
      title: s.title,
      category: s.category,
      priceText: s.priceText,
      turnaround: s.turnaround,
      warranty: s.warranty,
      summary: s.summary,
      description: s.description,
      imageUrl: getVisualImageUrl(s.visual),
      brands: [...s.brands],
      skus: s.skus.map((sku) => ({
        id: sku.id,
        slug: getSkuSlug(sku),
        name: sku.name,
        subType: sku.subType,
        priceLabel: sku.priceLabel,
        turnaround: sku.turnaround,
        warranty: sku.warranty,
        imageUrl: getVisualImageUrl(sku.visual),
      })),
      commonIssues: s.commonIssues.map((c) => ({ ...c })),
      faqs: s.faqs.map((f) => ({ ...f })),
      active: true,
    }))
  );

  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("Tất cả");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [editing, setEditing] = useState<AdminService | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [tab, setTab] = useState<"info" | "skus" | "issues" | "faq">("info");

  // Draft states for sub-items inside modal
  const [newSku, setNewSku] = useState({
    name: "",
    subType: "Phổ thông",
    priceLabel: "350.000đ",
    turnaround: "30 phút",
    warranty: "6 tháng",
    imageUrl: "/images/workshop-repair.jpg",
  });
  const [newIssue, setNewIssue] = useState({ title: "", detail: "" });
  const [newFaq, setNewFaq] = useState({ q: "", a: "" });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((s) => {
      if (catFilter !== "Tất cả" && s.category !== catFilter) return false;
      if (
        q &&
        !s.title.toLowerCase().includes(q) &&
        !s.code.toLowerCase().includes(q) &&
        !s.slug.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [items, query, catFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const openAdd = () => {
    setIsNew(true);
    setTab("info");
    setEditing({
      slug: "",
      code: `SVC-${String(items.length + 1).padStart(2, "0")}`,
      title: "",
      category: "Sửa chữa",
      priceText: "Từ 250.000đ",
      turnaround: "30 – 60 phút",
      warranty: "Bảo hành 6 tháng",
      summary: "",
      description: "",
      imageUrl: "/images/workshop-repair.jpg",
      brands: ["Dell", "HP", "Asus", "Lenovo", "Acer"],
      skus: [],
      commonIssues: [],
      faqs: [],
      active: true,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    const finalItem: AdminService = {
      ...editing,
      slug: editing.slug.trim() || slugifyVi(editing.title),
    };
    if (isNew) {
      setItems((prev) => [finalItem, ...prev]);
    } else {
      setItems((prev) =>
        prev.map((i) => (i.slug === editing.slug ? finalItem : i))
      );
    }
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            SERVICE &amp; PRICING CMS
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Quản lý Dịch vụ, Gói con &amp; Bảng giá
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/service-items"
            className="inline-flex items-center gap-2 border border-card-border bg-card px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-foreground hover:border-foreground"
          >
            Quản lý tất cả gói con →
          </Link>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Thêm dịch vụ mới
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-col justify-between gap-3 border border-card-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {["Tất cả", "Sửa chữa", "Nâng cấp", "Vệ sinh & Phần mềm", "Sửa Main"].map(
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
            placeholder="Tìm tên dịch vụ, mã..."
            className="h-9 w-full bg-transparent px-2 text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
        </div>
      </div>

      {/* Services Table WITH Thumbnails & SKU Counts */}
      <div className="overflow-x-auto border border-card-border bg-card">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-card-border bg-stage font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="px-4 py-3">Ảnh &amp; Dịch vụ</th>
              <th className="px-4 py-3">Danh mục</th>
              <th className="px-4 py-3">Gói con / FAQ</th>
              <th className="px-4 py-3">Giá hiển thị</th>
              <th className="px-4 py-3">Hiển thị</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-card-border">
            {paginated.map((svc) => (
              <tr key={svc.slug} className="hover:bg-stage/40">
                <td className="max-w-md px-4 py-3.5">
                  <div className="flex items-center gap-3.5">
                    <div className="h-14 w-20 shrink-0 overflow-hidden border border-card-border bg-stage">
                      <img
                        src={svc.imageUrl}
                        alt={svc.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[11px] text-muted">
                        {svc.code} · /dich-vu/{svc.slug}
                      </span>
                      <p className="truncate font-semibold text-foreground">
                        {svc.title}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {svc.turnaround} · {svc.warranty}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className="border border-card-border bg-background px-2.5 py-1 font-mono text-xs">
                    {svc.category}
                  </span>
                </td>
                <td className="px-4 py-3.5 font-mono text-xs text-muted">
                  <p className="font-semibold text-foreground">
                    {svc.skus.length} gói con
                  </p>
                  <p>{svc.faqs.length} FAQ · {svc.commonIssues.length} lỗi</p>
                </td>
                <td className="px-4 py-3.5 font-display text-lg font-extrabold text-price">
                  {svc.priceText}
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) =>
                        prev.map((i) =>
                          i.slug === svc.slug ? { ...i, active: !i.active } : i
                        )
                      )
                    }
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-xs uppercase ${
                      svc.active
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-card-border bg-stage text-muted"
                    }`}
                  >
                    {svc.active ? (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Đang hiện
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Đang ẩn
                      </>
                    )}
                  </button>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Link
                      href={`/dich-vu/${svc.slug}`}
                      target="_blank"
                      className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                      title="Xem ngoài trang khách"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNew(false);
                        setTab("info");
                        setEditing({
                          ...svc,
                          brands: [...svc.brands],
                          skus: svc.skus.map((x) => ({ ...x })),
                          commonIssues: svc.commonIssues.map((x) => ({ ...x })),
                          faqs: svc.faqs.map((x) => ({ ...x })),
                        });
                      }}
                      className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                      title="Chỉnh sửa đầy đủ"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) =>
                          prev.filter((i) => i.slug !== svc.slug)
                        )
                      }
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
        <AdminPagination
          totalItems={filtered.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Full 4-Tab Service Editor Modal — ZERO backdrop blur! */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col border border-card-border bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-card-border px-6 py-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  {editing.code} · {isNew ? "Tạo dịch vụ mới" : "Chỉnh sửa dịch vụ"}
                </span>
                <h2 className="font-display text-2xl font-extrabold text-foreground">
                  {editing.title || "Dịch vụ mới"}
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

            {/* 4 Tabs */}
            <div className="flex flex-wrap border-b border-card-border bg-stage/60 px-6">
              {(
                [
                  ["info", "1. Thông tin & Ảnh"],
                  ["skus", `2. Gói dịch vụ con (${editing.skus.length})`],
                  ["issues", `3. Lỗi thường gặp (${editing.commonIssues.length})`],
                  ["faq", `4. FAQ (${editing.faqs.length})`],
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

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {tab === "info" && (
                <>
                  <ImagePickerField
                    label="Ảnh bìa dịch vụ"
                    value={editing.imageUrl}
                    onChange={(imageUrl) => setEditing({ ...editing, imageUrl })}
                  />

                  <div className="grid grid-cols-1 gap-4 border-t border-card-border pt-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Tên dịch vụ *
                      </label>
                      <input
                        type="text"
                        required
                        value={editing.title}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            title: e.target.value,
                            slug: isNew ? slugifyVi(e.target.value) : editing.slug,
                          })
                        }
                        className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Đường dẫn Slug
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
                        Danh mục
                      </label>
                      <select
                        value={editing.category}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            category: e.target.value as AdminService["category"],
                          })
                        }
                        className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                      >
                        <option value="Sửa chữa">Sửa chữa</option>
                        <option value="Nâng cấp">Nâng cấp</option>
                        <option value="Vệ sinh & Phần mềm">Vệ sinh &amp; Phần mềm</option>
                        <option value="Sửa Main">Sửa Main</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Giá hiển thị nổi bật
                      </label>
                      <input
                        type="text"
                        value={editing.priceText}
                        onChange={(e) =>
                          setEditing({ ...editing, priceText: e.target.value })
                        }
                        className="h-10 w-full border border-card-border bg-background px-3 font-mono text-sm font-bold text-price focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Thời gian &amp; Bảo hành
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={editing.turnaround}
                          onChange={(e) =>
                            setEditing({
                              ...editing,
                              turnaround: e.target.value,
                            })
                          }
                          placeholder="30 – 60 phút"
                          className="h-10 w-full border border-card-border bg-background px-3 text-xs focus:border-foreground focus:outline-none"
                        />
                        <input
                          type="text"
                          value={editing.warranty}
                          onChange={(e) =>
                            setEditing({ ...editing, warranty: e.target.value })
                          }
                          placeholder="BH 6 tháng"
                          className="h-10 w-full border border-card-border bg-background px-3 text-xs focus:border-foreground focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Mô tả ngắn (hiện trên Card)
                      </label>
                      <textarea
                        rows={2}
                        value={editing.summary}
                        onChange={(e) =>
                          setEditing({ ...editing, summary: e.target.value })
                        }
                        className="w-full border border-card-border bg-background p-3 text-sm focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Mô tả chi tiết trang dịch vụ
                      </label>
                      <textarea
                        rows={3}
                        value={editing.description}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            description: e.target.value,
                          })
                        }
                        className="w-full border border-card-border bg-background p-3 text-sm focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-2 block font-mono text-xs uppercase text-muted">
                        Các hãng máy hỗ trợ
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {ALL_BRANDS.map((b) => {
                          const checked = editing.brands.includes(b);
                          return (
                            <button
                              key={b}
                              type="button"
                              onClick={() =>
                                setEditing({
                                  ...editing,
                                  brands: checked
                                    ? editing.brands.filter((x) => x !== b)
                                    : [...editing.brands, b],
                                })
                              }
                              className={`border px-3 py-1 font-mono text-xs ${
                                checked
                                  ? "border-foreground bg-primary-solid text-primary-solid-text"
                                  : "border-card-border bg-background text-muted"
                              }`}
                            >
                              {b}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {tab === "skus" && (
                <div className="space-y-5">
                  <div className="space-y-2.5">
                    {editing.skus.map((sku) => (
                      <div
                        key={sku.id}
                        className="flex items-center justify-between gap-3 border border-card-border bg-background p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={sku.imageUrl}
                            alt={sku.name}
                            className="h-12 w-16 shrink-0 border border-card-border object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {sku.name}
                            </p>
                            <p className="font-mono text-xs text-muted">
                              /dich-vu/{sku.slug} · {sku.turnaround} · BH {sku.warranty}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="font-display text-base font-extrabold text-price">
                            {sku.priceLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                skus: editing.skus.filter((s) => s.id !== sku.id),
                              })
                            }
                            className="text-muted hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add SKU Box */}
                  <div className="border border-card-border bg-stage/40 p-4 space-y-3">
                    <p className="font-mono text-xs font-semibold uppercase text-foreground">
                      + Thêm gói dịch vụ con mới (tự sinh trang chi tiết riêng)
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={newSku.name}
                        onChange={(e) =>
                          setNewSku({ ...newSku, name: e.target.value })
                        }
                        placeholder="VD: Nâng cấp RAM 32GB DDR5..."
                        className="h-10 border border-card-border bg-card px-3 text-sm sm:col-span-2"
                      />
                      <input
                        type="text"
                        value={newSku.priceLabel}
                        onChange={(e) =>
                          setNewSku({ ...newSku, priceLabel: e.target.value })
                        }
                        placeholder="Giá (VD: 1.950.000đ)"
                        className="h-10 border border-card-border bg-card px-3 font-mono text-sm"
                      />
                      <input
                        type="text"
                        value={newSku.subType}
                        onChange={(e) =>
                          setNewSku({ ...newSku, subType: e.target.value })
                        }
                        placeholder="Phân loại (VD: Nâng cấp RAM)"
                        className="h-10 border border-card-border bg-card px-3 text-sm"
                      />
                      <input
                        type="text"
                        value={newSku.turnaround}
                        onChange={(e) =>
                          setNewSku({ ...newSku, turnaround: e.target.value })
                        }
                        placeholder="Thời gian (VD: 20 phút)"
                        className="h-10 border border-card-border bg-card px-3 text-sm"
                      />
                      <input
                        type="text"
                        value={newSku.warranty}
                        onChange={(e) =>
                          setNewSku({ ...newSku, warranty: e.target.value })
                        }
                        placeholder="Bảo hành (VD: 36 tháng)"
                        className="h-10 border border-card-border bg-card px-3 text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!newSku.name.trim()) return;
                        setEditing({
                          ...editing,
                          skus: [
                            ...editing.skus,
                            {
                              ...newSku,
                              id: `sku-${Date.now()}`,
                              slug: slugifyVi(newSku.name),
                            },
                          ],
                        });
                        setNewSku({ ...newSku, name: "" });
                      }}
                      className="bg-primary-solid px-4 py-2 font-mono text-xs font-semibold uppercase text-primary-solid-text"
                    >
                      + Thêm gói con
                    </button>
                  </div>
                </div>
              )}

              {tab === "issues" && (
                <div className="space-y-4">
                  {editing.commonIssues.map((iss, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 border border-card-border bg-background p-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {iss.title}
                        </p>
                        <p className="mt-1 text-xs text-muted">{iss.detail}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            commonIssues: editing.commonIssues.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="text-muted hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <div className="border border-card-border bg-stage/40 p-4 space-y-3">
                    <input
                      type="text"
                      value={newIssue.title}
                      onChange={(e) =>
                        setNewIssue({ ...newIssue, title: e.target.value })
                      }
                      placeholder="Triệu chứng lỗi thường gặp..."
                      className="h-10 w-full border border-card-border bg-card px-3 text-sm"
                    />
                    <textarea
                      rows={2}
                      value={newIssue.detail}
                      onChange={(e) =>
                        setNewIssue({ ...newIssue, detail: e.target.value })
                      }
                      placeholder="Nguyên nhân & cách khắc phục..."
                      className="w-full border border-card-border bg-card p-3 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newIssue.title.trim()) return;
                        setEditing({
                          ...editing,
                          commonIssues: [...editing.commonIssues, newIssue],
                        });
                        setNewIssue({ title: "", detail: "" });
                      }}
                      className="bg-primary-solid px-4 py-2 font-mono text-xs font-semibold uppercase text-primary-solid-text"
                    >
                      + Thêm lỗi thường gặp
                    </button>
                  </div>
                </div>
              )}

              {tab === "faq" && (
                <div className="space-y-4">
                  {editing.faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 border border-card-border bg-background p-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          Q: {faq.q}
                        </p>
                        <p className="mt-1 text-xs text-muted">A: {faq.a}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            faqs: editing.faqs.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-muted hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <div className="border border-card-border bg-stage/40 p-4 space-y-3">
                    <input
                      type="text"
                      value={newFaq.q}
                      onChange={(e) =>
                        setNewFaq({ ...newFaq, q: e.target.value })
                      }
                      placeholder="Câu hỏi khách thường hỏi..."
                      className="h-10 w-full border border-card-border bg-card px-3 text-sm"
                    />
                    <textarea
                      rows={2}
                      value={newFaq.a}
                      onChange={(e) =>
                        setNewFaq({ ...newFaq, a: e.target.value })
                      }
                      placeholder="Câu trả lời chi tiết..."
                      className="w-full border border-card-border bg-card p-3 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newFaq.q.trim()) return;
                        setEditing({
                          ...editing,
                          faqs: [...editing.faqs, newFaq],
                        });
                        setNewFaq({ q: "", a: "" });
                      }}
                      className="bg-primary-solid px-4 py-2 font-mono text-xs font-semibold uppercase text-primary-solid-text"
                    >
                      + Thêm câu hỏi FAQ
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-card-border bg-stage/50 px-6 py-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="border border-card-border bg-card px-5 py-2.5 font-mono text-xs uppercase text-muted hover:border-foreground hover:text-foreground"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="bg-primary-solid px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-primary-solid-text hover:opacity-90"
              >
                Lưu dịch vụ
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
