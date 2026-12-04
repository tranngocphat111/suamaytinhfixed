"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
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
  Loader2,
} from "lucide-react";
import { slugifyVi } from "@/lib/types";
import { ImagePickerField } from "@/components/admin/ImagePickerField";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { AdminPagination } from "@/components/admin/AdminPagination";
import {
  BulkActionBar,
  TableCheckbox,
  useTableSelection,
} from "@/components/admin/BulkSelectBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { fieldBorderClass } from "@/lib/formValidation";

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
  id: string;
  slug: string;
  code: string;
  title: string;
  shortTitle?: string;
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

interface ApiServiceRow {
  id: string;
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  category: string;
  priceText: string;
  turnaround: string;
  warranty: string;
  summary: string;
  description: string;
  imageUrl: string;
  brands: unknown;
  commonIssues: unknown;
  faqs: unknown;
  active: boolean;
  items?: {
    id: string;
    slug: string;
    name: string;
    subType: string;
    priceLabel: string;
    turnaround: string;
    warranty: string;
    imageUrl: string;
  }[];
}

function mapApiService(row: ApiServiceRow): AdminService {
  return {
    id: row.id,
    slug: row.slug,
    code: row.code,
    title: row.title,
    shortTitle: row.shortTitle || row.title,
    category: (row.category || "Sửa chữa") as AdminService["category"],
    priceText: row.priceText || "Liên hệ",
    turnaround: row.turnaround || "30 – 60 phút",
    warranty: row.warranty || "Bảo hành 6 tháng",
    summary: row.summary || "",
    description: row.description || "",
    imageUrl: row.imageUrl || "/images/workshop-repair.jpg",
    brands: Array.isArray(row.brands) ? (row.brands as string[]) : [],
    skus: Array.isArray(row.items)
      ? row.items.map((sku) => ({
          id: sku.id,
          slug: sku.slug,
          name: sku.name,
          subType: sku.subType,
          priceLabel: sku.priceLabel,
          turnaround: sku.turnaround,
          warranty: sku.warranty,
          imageUrl: sku.imageUrl || "/images/workshop-repair.jpg",
        }))
      : [],
    commonIssues: Array.isArray(row.commonIssues)
      ? (row.commonIssues as { title: string; detail: string }[])
      : [],
    faqs: Array.isArray(row.faqs) ? (row.faqs as { q: string; a: string }[]) : [],
    active: Boolean(row.active),
  };
}

export default function AdminServicesPage() {
  const [items, setItems] = useState<AdminService[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/services", { cache: "no-store" });
      if (!res.ok) throw new Error("Không tải được danh sách dịch vụ.");
      const data: ApiServiceRow[] = await res.json();
      setItems(data.map(mapApiService));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi kết nối server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("Tất cả");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [editing, setEditing] = useState<AdminService | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [tab, setTab] = useState<"info" | "skus" | "issues" | "faq">("info");
  const [deleteTarget, setDeleteTarget] = useState<AdminService | null>(null);
  const [bulkDeleteMode, setBulkDeleteMode] = useState<"selected" | "all" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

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

  const selection = useTableSelection(
    paginated.map((s) => s.id),
    filtered.map((s) => s.id)
  );

  const openAdd = () => {
    setIsNew(true);
    setTab("info");
    setError("");
    setFieldErrors({});
    setEditing({
      id: "",
      slug: "",
      code: `SVC-${String(items.length + 1).padStart(2, "0")}`,
      title: "",
      category: "Sửa chữa",
      priceText: "Từ 250.000đ",
      turnaround: "30 – 60 phút",
      warranty: "Bảo hành 6 tháng",
      summary: "",
      description: "",
      imageUrl: "",
      brands: ["Dell", "HP", "Asus", "Lenovo", "Acer"],
      skus: [],
      commonIssues: [],
      faqs: [],
      active: true,
    });
  };

  const handleToggleActive = async (svc: AdminService) => {
    const nextActive = !svc.active;
    setItems((prev) =>
      prev.map((i) => (i.id === svc.id ? { ...i, active: nextActive } : i))
    );
    try {
      const res = await fetch(`/api/admin/services/${svc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: nextActive }),
      });
      if (!res.ok) throw new Error();
    } catch {
      loadServices();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/services/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Không thể xóa dịch vụ.");
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi khi xóa.");
    } finally {
      setDeleting(false);
    }
  };

  const confirmBulkDelete = async () => {
    if (!bulkDeleteMode) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/services", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          bulkDeleteMode === "all"
            ? { deleteAll: true }
            : { ids: selection.selectedIds }
        ),
      });
      if (!res.ok) throw new Error("Không thể xóa danh sách dịch vụ.");
      if (bulkDeleteMode === "all") {
        setItems([]);
      } else {
        const removed = new Set(selection.selectedIds);
        setItems((prev) => prev.filter((i) => !removed.has(i.id)));
      }
      selection.clearSelection();
      setBulkDeleteMode(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi khi xóa hàng loạt.");
    } finally {
      setDeleting(false);
    }
  };

  const handleAddInlineSku = async () => {
    if (!editing || !newSku.name.trim()) return;
    if (!isNew && editing.id) {
      try {
        const res = await fetch("/api/admin/service-items", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serviceId: editing.id,
            name: newSku.name.trim(),
            slug: slugifyVi(newSku.name),
            brand: editing.brands[0] || "Dell",
            subType: newSku.subType.trim() || "Phổ thông",
            priceLabel: newSku.priceLabel.trim() || "Liên hệ",
            turnaround: newSku.turnaround.trim() || "30 phút",
            warranty: newSku.warranty.trim() || "6 tháng",
            imageUrl: newSku.imageUrl || editing.imageUrl,
          }),
        });
        if (!res.ok) throw new Error("Không thể thêm gói con.");
        const created = await res.json();
        const mappedSku: AdminSku = {
          id: created.id,
          slug: created.slug,
          name: created.name,
          subType: created.subType,
          priceLabel: created.priceLabel,
          turnaround: created.turnaround,
          warranty: created.warranty,
          imageUrl: created.imageUrl,
        };
        setEditing({ ...editing, skus: [...editing.skus, mappedSku] });
        setItems((prev) =>
          prev.map((i) =>
            i.id === editing.id ? { ...i, skus: [...i.skus, mappedSku] } : i
          )
        );
        setNewSku({ ...newSku, name: "" });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Lỗi thêm gói con.");
      }
      return;
    }
    setEditing({
      ...editing,
      skus: [
        ...editing.skus,
        {
          ...newSku,
          id: `draft-${Date.now()}`,
          slug: slugifyVi(newSku.name),
        },
      ],
    });
    setNewSku({ ...newSku, name: "" });
  };

  const handleDeleteInlineSku = async (skuId: string) => {
    if (!editing) return;
    if (!isNew && !skuId.startsWith("draft-")) {
      try {
        await fetch(`/api/admin/service-items/${skuId}`, { method: "DELETE" });
        setItems((prev) =>
          prev.map((i) =>
            i.id === editing.id
              ? { ...i, skus: i.skus.filter((s) => s.id !== skuId) }
              : i
          )
        );
      } catch {
        // ignore and refresh on next save
      }
    }
    setEditing({
      ...editing,
      skus: editing.skus.filter((s) => s.id !== skuId),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const errs: Record<string, string> = {};
    if (!editing.title.trim()) {
      errs.title = "Vui lòng nhập tên dịch vụ.";
    }
    if (!editing.priceText.trim()) {
      errs.priceText = "Vui lòng nhập giá hiển thị (VD: Từ 250.000đ hoặc Liên hệ).";
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setTab("info");
      return;
    }
    setFieldErrors({});
    setSaving(true);
    setError("");
    const payload = {
      slug: editing.slug.trim() || slugifyVi(editing.title),
      code: editing.code.trim(),
      title: editing.title.trim(),
      shortTitle: editing.shortTitle || editing.title.trim(),
      category: editing.category,
      priceText: editing.priceText.trim(),
      turnaround: editing.turnaround.trim(),
      warranty: editing.warranty.trim(),
      summary: editing.summary.trim(),
      description: editing.description.trim(),
      imageUrl: editing.imageUrl.trim() || "/images/workshop-repair.jpg",
      brands: editing.brands,
      commonIssues: editing.commonIssues,
      faqs: editing.faqs,
      active: editing.active,
    };

    try {
      if (isNew) {
        const res = await fetch("/api/admin/services", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Không thể tạo dịch vụ.");

        // Persist any draft SKUs added during creation
        for (const sku of editing.skus) {
          await fetch("/api/admin/service-items", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              serviceId: data.id,
              name: sku.name,
              slug: sku.slug,
              brand: editing.brands[0] || "Dell",
              subType: sku.subType,
              priceLabel: sku.priceLabel,
              turnaround: sku.turnaround,
              warranty: sku.warranty,
              imageUrl: sku.imageUrl || payload.imageUrl,
            }),
          });
        }
        await loadServices();
      } else {
        const res = await fetch(`/api/admin/services/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Không thể lưu dịch vụ.");
        const updated = mapApiService(data);
        setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      }
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi lưu dịch vụ.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            QUẢN LÝ DỊCH VỤ &amp; BẢNG GIÁ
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

      {error && (
        <div className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Services Table WITH Thumbnails & SKU Counts */}
      <div className="overflow-x-auto border border-card-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 font-mono text-xs text-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Đang tải danh sách dịch vụ...
          </div>
        ) : (
        <>
        <BulkActionBar
          selectedCount={selection.selectedCount}
          filteredCount={filtered.length}
          totalCount={items.length}
          itemLabel="dịch vụ"
          onSelectAllFiltered={selection.selectAllFiltered}
          onClearSelection={selection.clearSelection}
          onDeleteSelected={() => setBulkDeleteMode("selected")}
          onDeleteAll={() => setBulkDeleteMode("all")}
          disabled={deleting}
        />
        <table className="w-full min-w-[940px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-card-border bg-stage font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="w-11 px-4 py-3">
                <TableCheckbox
                  checked={selection.allPageSelected}
                  indeterminate={selection.somePageSelected}
                  disabled={paginated.length === 0}
                  ariaLabel="Chọn tất cả dịch vụ trên trang này"
                  onChange={selection.togglePage}
                />
              </th>
              <th className="px-4 py-3">Ảnh &amp; Dịch vụ</th>
              <th className="px-4 py-3">Danh mục</th>
              <th className="px-4 py-3">Gói con / Hỏi đáp</th>
              <th className="px-4 py-3">Giá hiển thị</th>
              <th className="px-4 py-3">Hiển thị</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-card-border">
            {paginated.map((svc) => {
              const checked = selection.isSelected(svc.id);
              return (
              <tr key={svc.slug} className={`hover:bg-stage/40 ${checked ? "bg-stage/55" : ""}`}>
                <td className="px-4 py-3.5">
                  <TableCheckbox
                    checked={checked}
                    ariaLabel={`Chọn dịch vụ ${svc.title}`}
                    onChange={() => selection.toggleOne(svc.id)}
                  />
                </td>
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
                  <p>{svc.faqs.length} hỏi đáp · {svc.commonIssues.length} lỗi</p>
                </td>
                <td className="px-4 py-3.5 font-display text-lg font-extrabold text-price">
                  {svc.priceText}
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(svc)}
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
                        setFieldErrors({});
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
                      onClick={() => setDeleteTarget(svc)}
                      className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-red-500 hover:text-red-500"
                      title="Xóa"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
        </>
        )}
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
            noValidate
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
                  ["faq", `4. Hỏi đáp (${editing.faqs.length})`],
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
                        value={editing.title}
                        onChange={(e) => {
                          setEditing({
                            ...editing,
                            title: e.target.value,
                            slug: isNew ? slugifyVi(e.target.value) : editing.slug,
                          });
                          clearFieldError("title");
                        }}
                        placeholder="VD: Sửa Laptop Lấy Liền"
                        className={`h-10 w-full border bg-background px-3 text-sm focus:outline-none ${fieldBorderClass(fieldErrors.title)}`}
                      />
                      {fieldErrors.title && (
                        <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                          {fieldErrors.title}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Đường dẫn dịch vụ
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
                      <CustomSelect
                        value={editing.category}
                        onChange={(val) =>
                          setEditing({
                            ...editing,
                            category: val as AdminService["category"],
                          })
                        }
                        options={[
                          "Sửa chữa",
                          "Nâng cấp",
                          "Vệ sinh & Phần mềm",
                          "Sửa Main",
                        ]}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Giá hiển thị nổi bật *
                      </label>
                      <input
                        type="text"
                        value={editing.priceText}
                        onChange={(e) => {
                          setEditing({ ...editing, priceText: e.target.value });
                          clearFieldError("priceText");
                        }}
                        placeholder="VD: Từ 250.000đ"
                        className={`h-10 w-full border bg-background px-3 font-mono text-sm font-bold text-price focus:outline-none ${fieldBorderClass(fieldErrors.priceText)}`}
                      />
                      {fieldErrors.priceText && (
                        <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                          {fieldErrors.priceText}
                        </p>
                      )}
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
                      <label className="mb-1.5 block font-mono text-xs uppercase text-muted">
                        Mô tả chi tiết trang dịch vụ (hỗ trợ định dạng)
                      </label>
                      <RichTextEditor
                        value={editing.description}
                        onChange={(html) =>
                          setEditing({ ...editing, description: html })
                        }
                        minHeight="140px"
                        allowImages={false}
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
                            onClick={() => handleDeleteInlineSku(sku.id)}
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
                      onClick={handleAddInlineSku}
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
                      + Thêm câu hỏi thường gặp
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
                disabled={saving}
                className="inline-flex items-center gap-2 bg-primary-solid px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-primary-solid-text hover:opacity-90 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {saving ? "Đang lưu..." : "Lưu dịch vụ"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa nhóm dịch vụ"
        description={`Bạn có chắc muốn xóa dịch vụ "${deleteTarget?.title ?? ""}" và toàn bộ gói con thuộc dịch vụ này?`}
        confirmLabel="Xóa dịch vụ"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(bulkDeleteMode)}
        title={
          bulkDeleteMode === "all"
            ? `Xóa toàn bộ ${items.length} nhóm dịch vụ`
            : `Xóa ${selection.selectedCount} dịch vụ đã chọn`
        }
        description={
          bulkDeleteMode === "all"
            ? `Bạn có chắc muốn xóa vĩnh viễn toàn bộ ${items.length} nhóm dịch vụ cùng tất cả gói con liên quan? Thao tác này không thể hoàn tác.`
            : `Bạn có chắc muốn xóa ${selection.selectedCount} nhóm dịch vụ đã chọn và toàn bộ gói con thuộc các dịch vụ này? Thao tác này không thể hoàn tác.`
        }
        confirmLabel={
          bulkDeleteMode === "all" ? "Xóa tất cả" : `Xóa ${selection.selectedCount} dịch vụ`
        }
        loading={deleting}
        onConfirm={confirmBulkDelete}
        onCancel={() => setBulkDeleteMode(null)}
      />
    </div>
  );
}
