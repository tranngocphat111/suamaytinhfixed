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
  Star,
  Copy,
  Loader2,
} from "lucide-react";
import { formatVnd, slugifyVi } from "@/lib/types";
import {
  ImagePickerField,
  MultiImageGalleryField,
} from "@/components/admin/ImagePickerField";
import { AdminPagination } from "@/components/admin/AdminPagination";
import {
  BulkActionBar,
  TableCheckbox,
  useTableSelection,
} from "@/components/admin/BulkSelectBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { fieldBorderClass } from "@/lib/formValidation";

interface AdminProduct {
  id: string;
  slug: string;
  sku: string;
  name: string;
  brand: string;
  productType: "Laptop" | "Linh kiện";
  useCase: string;
  price: number;
  oldPrice?: number;
  condition: string;
  warranty: string;
  shortSpec: string;
  featured: boolean;
  inStock: boolean;
  imageUrl: string;
  gallery: string[];
  specs: {
    cpu: string;
    gpu: string;
    ram: string;
    storage: string;
    display: string;
    battery: string;
    os: string;
    weight: string;
    warranty: string;
  };
  highlights: string[];
}

interface ApiProductRow {
  id: string;
  slug: string;
  sku: string;
  name: string;
  brand: string;
  productType: string;
  useCase: string;
  price: number;
  oldPrice: number | null;
  condition: string;
  warranty: string;
  shortSpec: string;
  featured: boolean;
  inStock: boolean;
  imageUrl: string;
  gallery: unknown;
  specs: unknown;
  highlights: unknown;
}

const DEFAULT_SPECS: AdminProduct["specs"] = {
  cpu: "",
  gpu: "",
  ram: "",
  storage: "",
  display: "",
  battery: "",
  os: "",
  weight: "",
  warranty: "",
};

function mapApiProduct(row: ApiProductRow): AdminProduct {
  const rawSpecs =
    row.specs && typeof row.specs === "object"
      ? (row.specs as Partial<AdminProduct["specs"]>)
      : {};
  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    brand: row.brand,
    productType: (row.productType === "Linh kiện" ? "Linh kiện" : "Laptop") as
      | "Laptop"
      | "Linh kiện",
    useCase: row.useCase,
    price: Number(row.price || 0),
    oldPrice: row.oldPrice ?? undefined,
    condition: row.condition,
    warranty: row.warranty,
    shortSpec: row.shortSpec,
    featured: Boolean(row.featured),
    inStock: Boolean(row.inStock),
    imageUrl: row.imageUrl || "/images/laptop-office.jpg",
    gallery: Array.isArray(row.gallery) ? (row.gallery as string[]) : [],
    specs: { ...DEFAULT_SPECS, ...rawSpecs },
    highlights: Array.isArray(row.highlights) ? (row.highlights as string[]) : [],
  };
}

export default function AdminProductsPage() {
  const [items, setItems] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/products", { cache: "no-store" });
      if (!res.ok) throw new Error("Không tải được danh sách sản phẩm.");
      const data: ApiProductRow[] = await res.json();
      setItems(data.map(mapApiProduct));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi kết nối server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"Tất cả" | "Laptop" | "Linh kiện">("Tất cả");
  const [brandFilter, setBrandFilter] = useState("Tất cả");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [activeTab, setActiveTab] = useState<"general" | "specs">("general");
  const [newHighlight, setNewHighlight] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((p) => {
      if (typeFilter !== "Tất cả" && p.productType !== typeFilter) return false;
      if (brandFilter !== "Tất cả" && p.brand !== brandFilter) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q) &&
        !p.shortSpec.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [items, query, typeFilter, brandFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const selection = useTableSelection(
    paginated.map((p) => p.id),
    filtered.map((p) => p.id)
  );

  const openAdd = () => {
    setIsNew(true);
    setActiveTab("general");
    setError("");
    setFieldErrors({});
    setEditing({
      id: "",
      slug: "",
      sku: `FX-${String(items.length + 101)}`,
      name: "",
      brand: "Dell",
      productType: "Laptop",
      useCase: "Văn phòng",
      price: 12500000,
      oldPrice: undefined,
      condition: "Like New 99% · Zin nguyên bản",
      warranty: "12 tháng tại Fixed",
      shortSpec: "Core i5 · 16GB RAM · 512GB SSD · 14\" FHD IPS",
      featured: true,
      inStock: true,
      imageUrl: "",
      gallery: [],
      specs: {
        cpu: "Intel Core i5 thế hệ 12",
        gpu: "Intel Iris Xe Graphics",
        ram: "16GB DDR4 3200MHz",
        storage: "512GB SSD NVMe PCIe Gen4",
        display: "14.0 inch Full HD IPS chống chói",
        battery: "56Wh · 5–7 giờ thực tế",
        os: "Windows 11 Pro bản quyền sạch",
        weight: "1.35 kg",
        warranty: "12 tháng tại Fixed · Đổi 7 ngày",
      },
      highlights: [
        "Đã kiểm tra kỹ 25 bước phần cứng bởi kỹ thuật viên Fixed",
        "Miễn phí vệ sinh & tra keo tản nhiệt trọn đời",
      ],
    });
  };

  const duplicateItem = async (p: AdminProduct) => {
    setError("");
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...p,
          slug: `${p.slug}-copy-${Date.now().toString().slice(-3)}`,
          sku: `${p.sku}-2`,
          name: `${p.name} (Bản sao)`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể nhân bản sản phẩm.");
      setItems((prev) => [mapApiProduct(data), ...prev]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi nhân bản.");
    }
  };

  const handleToggleField = async (
    p: AdminProduct,
    field: "featured" | "inStock"
  ) => {
    const nextVal = !p[field];
    setItems((prev) =>
      prev.map((i) => (i.id === p.id ? { ...i, [field]: nextVal } : i))
    );
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextVal }),
      });
      if (!res.ok) throw new Error();
    } catch {
      loadProducts();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Không thể xóa sản phẩm.");
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi xóa sản phẩm.");
    } finally {
      setDeleting(false);
    }
  };

  const confirmBulkDelete = async () => {
    if (!bulkDeleteMode) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          bulkDeleteMode === "all"
            ? { deleteAll: true }
            : { ids: selection.selectedIds }
        ),
      });
      if (!res.ok) throw new Error("Không thể xóa danh sách sản phẩm.");
      if (bulkDeleteMode === "all") {
        setItems([]);
      } else {
        const removed = new Set(selection.selectedIds);
        setItems((prev) => prev.filter((i) => !removed.has(i.id)));
      }
      selection.clearSelection();
      setBulkDeleteMode(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi xóa hàng loạt.");
    } finally {
      setDeleting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const errs: Record<string, string> = {};
    if (!editing.name.trim()) {
      errs.name = "Vui lòng nhập tên sản phẩm.";
    }
    if (!Number.isFinite(editing.price) || editing.price <= 0) {
      errs.price = "Vui lòng nhập giá bán lớn hơn 0.";
    }
    if (
      editing.oldPrice !== undefined &&
      editing.oldPrice > 0 &&
      editing.oldPrice <= editing.price
    ) {
      errs.oldPrice = "Giá gốc gạch ngang phải lớn hơn giá bán hiện tại.";
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setActiveTab("general");
      return;
    }
    setFieldErrors({});
    setSaving(true);
    setError("");
    const payload = {
      slug: editing.slug.trim() || slugifyVi(editing.name),
      sku: editing.sku.trim(),
      name: editing.name.trim(),
      brand: editing.brand,
      productType: editing.productType,
      useCase: editing.useCase,
      price: Number(editing.price || 0),
      oldPrice: editing.oldPrice ? Number(editing.oldPrice) : null,
      condition: editing.condition.trim(),
      warranty: editing.warranty.trim(),
      shortSpec: editing.shortSpec.trim(),
      featured: editing.featured,
      inStock: editing.inStock,
      imageUrl: editing.imageUrl.trim() || "/images/laptop-office.jpg",
      gallery: editing.gallery,
      specs: editing.specs,
      highlights: editing.highlights,
    };

    try {
      const res = await fetch(
        isNew ? "/api/admin/products" : `/api/admin/products/${editing.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể lưu sản phẩm.");
      const mapped = mapApiProduct(data);
      if (isNew) {
        setItems((prev) => [mapped, ...prev]);
      } else {
        setItems((prev) => prev.map((i) => (i.id === mapped.id ? mapped : i)));
      }
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi lưu sản phẩm.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            QUẢN LÝ KHO MÁY &amp; LINH KIỆN
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Quản lý Laptop &amp; Linh kiện
          </h1>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Thêm sản phẩm mới
        </button>
      </div>

      {/* Quick KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="border border-card-border bg-card p-4">
          <p className="font-mono text-[11px] uppercase text-muted">Tổng sản phẩm</p>
          <p className="mt-1 font-display text-2xl font-extrabold">{items.length}</p>
        </div>
        <div className="border border-card-border bg-card p-4">
          <p className="font-mono text-[11px] uppercase text-muted">Laptop sẵn kho</p>
          <p className="mt-1 font-display text-2xl font-extrabold">
            {items.filter((i) => i.productType === "Laptop" && i.inStock).length}
          </p>
        </div>
        <div className="border border-card-border bg-card p-4">
          <p className="font-mono text-[11px] uppercase text-muted">Linh kiện nâng cấp</p>
          <p className="mt-1 font-display text-2xl font-extrabold">
            {items.filter((i) => i.productType === "Linh kiện").length}
          </p>
        </div>
        <div className="border border-card-border bg-card p-4">
          <p className="font-mono text-[11px] uppercase text-muted">Đang nổi bật</p>
          <p className="mt-1 font-display text-2xl font-extrabold">
            {items.filter((i) => i.featured).length}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col justify-between gap-3 border border-card-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {(["Tất cả", "Laptop", "Linh kiện"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-full border px-3.5 py-1 font-mono text-xs transition-colors ${
                typeFilter === t
                  ? "border-foreground bg-primary-solid text-primary-solid-text"
                  : "border-card-border bg-background text-muted hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}

          <CustomSelect
            size="sm"
            value={brandFilter}
            onChange={(val) => {
              setBrandFilter(val);
              setPage(1);
            }}
            options={[
              "Tất cả",
              "Dell",
              "HP",
              "Asus",
              "Lenovo",
              "Acer",
              "Apple",
              "Linh kiện",
            ].map((b) => ({ value: b, label: `Hãng: ${b}` }))}
            className="w-40"
            triggerClassName="h-8 font-mono text-xs"
          />
        </div>

        <div className="flex items-center border border-card-border bg-background px-3 focus-within:border-foreground lg:w-80">
          <Search className="h-4 w-4 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tên máy, mã máy, cấu hình..."
            className="h-9 w-full bg-transparent px-2 text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Table WITH Real Product Thumbnails */}
      <div className="overflow-x-auto border border-card-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 font-mono text-xs text-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Đang tải danh sách sản phẩm...
          </div>
        ) : (
        <>
        <BulkActionBar
          selectedCount={selection.selectedCount}
          filteredCount={filtered.length}
          totalCount={items.length}
          itemLabel="sản phẩm"
          onSelectAllFiltered={selection.selectAllFiltered}
          onClearSelection={selection.clearSelection}
          onDeleteSelected={() => setBulkDeleteMode("selected")}
          onDeleteAll={() => setBulkDeleteMode("all")}
          disabled={deleting}
        />
        <table className="w-full min-w-[960px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-card-border bg-stage font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="w-11 px-4 py-3">
                <TableCheckbox
                  checked={selection.allPageSelected}
                  indeterminate={selection.somePageSelected}
                  disabled={paginated.length === 0}
                  ariaLabel="Chọn tất cả sản phẩm trên trang này"
                  onChange={selection.togglePage}
                />
              </th>
              <th className="px-4 py-3">Ảnh &amp; Sản phẩm</th>
              <th className="px-4 py-3">Phân loại</th>
              <th className="px-4 py-3">Giá bán</th>
              <th className="px-4 py-3">Nổi bật</th>
              <th className="px-4 py-3">Tồn kho</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-card-border">
            {paginated.map((p) => {
              const checked = selection.isSelected(p.id);
              return (
              <tr key={p.slug} className={`hover:bg-stage/40 ${checked ? "bg-stage/55" : ""}`}>
                <td className="px-4 py-3.5">
                  <TableCheckbox
                    checked={checked}
                    ariaLabel={`Chọn sản phẩm ${p.name}`}
                    onChange={() => selection.toggleOne(p.id)}
                  />
                </td>
                <td className="max-w-md px-4 py-3.5">
                  <div className="flex items-center gap-3.5">
                    <div className="h-14 w-20 shrink-0 overflow-hidden border border-card-border bg-stage">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-muted">
                          {p.sku}
                        </span>
                        <span className="font-mono text-[10px] text-muted">
                          · {p.gallery.length} ảnh
                        </span>
                      </div>
                      <p className="truncate font-semibold text-foreground">
                        {p.name}
                      </p>
                      <p className="truncate font-mono text-xs text-muted">
                        {p.shortSpec}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-block border border-card-border bg-background px-2.5 py-1 font-mono text-xs">
                    {p.brand} · {p.useCase}
                  </span>
                  <p className="mt-1 text-xs text-muted">{p.condition}</p>
                </td>
                <td className="px-4 py-3.5">
                  {p.oldPrice && (
                    <p className="font-mono text-xs text-muted line-through">
                      {formatVnd(p.oldPrice)}
                    </p>
                  )}
                  <p className="font-display text-lg font-extrabold text-price">
                    {formatVnd(p.price)}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleToggleField(p, "featured")}
                    className={`flex h-8 w-8 items-center justify-center border ${
                      p.featured
                        ? "border-amber-500/40 bg-amber-500/10 text-amber-500"
                        : "border-card-border bg-background text-muted hover:text-foreground"
                    }`}
                    title="Ghim lên trang chủ"
                  >
                    <Star
                      className={`h-4 w-4 ${p.featured ? "fill-current" : ""}`}
                    />
                  </button>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleToggleField(p, "inStock")}
                    className={`border px-2.5 py-1 font-mono text-xs uppercase ${
                      p.inStock
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-card-border bg-stage text-muted"
                    }`}
                  >
                    {p.inStock ? "Còn hàng" : "Tạm hết"}
                  </button>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Link
                      href={`/san-pham/${p.slug}`}
                      target="_blank"
                      className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                      title="Xem ngoài trang khách"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => duplicateItem(p)}
                      className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                      title="Nhân bản sản phẩm"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNew(false);
                        setActiveTab("general");
                        setEditing({
                          ...p,
                          specs: { ...p.specs },
                          gallery: [...p.gallery],
                          highlights: [...p.highlights],
                        });
                      }}
                      className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                      title="Chỉnh sửa đầy đủ"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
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

      {/* Full-Featured Product Modal — ZERO backdrop blur! */}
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
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-card-border px-6 py-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  {isNew ? "Tạo sản phẩm mới" : `Chỉnh sửa · ${editing.sku}`}
                </span>
                <h2 className="font-display text-2xl font-extrabold text-foreground">
                  {editing.name || "Sản phẩm mới"}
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

            {/* Modal Tabs */}
            <div className="flex border-b border-card-border bg-stage/60 px-6">
              {[
                { id: "general", label: "1. Thông tin & Hình ảnh" },
                { id: "specs", label: "2. Thông số kỹ thuật (9 mục) & Cam kết" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as "general" | "specs")}
                  className={`border-b-2 px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider transition-colors ${
                    activeTab === t.id
                      ? "border-foreground text-foreground"
                      : "border-transparent text-muted hover:text-foreground"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {activeTab === "general" ? (
                <>
                  <ImagePickerField
                    label="Ảnh đại diện sản phẩm"
                    value={editing.imageUrl}
                    onChange={(url) => setEditing({ ...editing, imageUrl: url })}
                  />

                  <MultiImageGalleryField
                    images={editing.gallery}
                    onChange={(gallery) => setEditing({ ...editing, gallery })}
                  />

                  <div className="grid grid-cols-1 gap-4 border-t border-card-border pt-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Tên sản phẩm *
                      </label>
                      <input
                        type="text"
                        value={editing.name}
                        onChange={(e) => {
                          setEditing({
                            ...editing,
                            name: e.target.value,
                            slug: isNew ? slugifyVi(e.target.value) : editing.slug,
                          });
                          clearFieldError("name");
                        }}
                        placeholder="VD: Dell Latitude 5430 | Core i5-1245U | 16GB | 512GB NVMe"
                        className={`h-10 w-full border bg-background px-3 text-sm focus:outline-none ${fieldBorderClass(fieldErrors.name)}`}
                      />
                      {fieldErrors.name && (
                        <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Mã sản phẩm
                      </label>
                      <input
                        type="text"
                        value={editing.sku}
                        onChange={(e) =>
                          setEditing({ ...editing, sku: e.target.value })
                        }
                        className="h-10 w-full border border-card-border bg-background px-3 font-mono text-sm focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Đường dẫn sản phẩm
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
                        Giá bán (VNĐ) *
                      </label>
                      <input
                        type="number"
                        value={editing.price}
                        onChange={(e) => {
                          setEditing({
                            ...editing,
                            price: Number(e.target.value),
                          });
                          clearFieldError("price");
                        }}
                        className={`h-10 w-full border bg-background px-3 font-mono text-sm font-bold text-price focus:outline-none ${fieldBorderClass(fieldErrors.price)}`}
                      />
                      {fieldErrors.price && (
                        <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                          {fieldErrors.price}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Giá gốc gạch ngang (tùy chọn)
                      </label>
                      <input
                        type="number"
                        value={editing.oldPrice ?? ""}
                        onChange={(e) => {
                          setEditing({
                            ...editing,
                            oldPrice: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          });
                          clearFieldError("oldPrice");
                        }}
                        placeholder="Để trống nếu không giảm giá"
                        className={`h-10 w-full border bg-background px-3 font-mono text-sm focus:outline-none ${fieldBorderClass(fieldErrors.oldPrice)}`}
                      />
                      {fieldErrors.oldPrice && (
                        <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                          {fieldErrors.oldPrice}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Loại sản phẩm
                      </label>
                      <CustomSelect
                        value={editing.productType}
                        onChange={(val) =>
                          setEditing({
                            ...editing,
                            productType: val as "Laptop" | "Linh kiện",
                          })
                        }
                        options={[
                          { value: "Laptop", label: "Laptop" },
                          { value: "Linh kiện", label: "Linh kiện nâng cấp" },
                        ]}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Hãng
                      </label>
                      <CustomSelect
                        value={editing.brand}
                        onChange={(val) =>
                          setEditing({ ...editing, brand: val })
                        }
                        options={[
                          "Dell",
                          "HP",
                          "Asus",
                          "Lenovo",
                          "Acer",
                          "Apple",
                          "Linh kiện",
                        ]}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Nhu cầu sử dụng
                      </label>
                      <CustomSelect
                        value={editing.useCase}
                        onChange={(val) =>
                          setEditing({ ...editing, useCase: val })
                        }
                        options={[
                          "Văn phòng",
                          "Sinh viên",
                          "Gaming",
                          "Đồ họa",
                          "Nâng cấp",
                        ]}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Tình trạng máy
                      </label>
                      <input
                        type="text"
                        value={editing.condition}
                        onChange={(e) =>
                          setEditing({ ...editing, condition: e.target.value })
                        }
                        className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-mono text-xs uppercase text-muted">
                        Dòng thông số tóm tắt (hiện trên Card)
                      </label>
                      <input
                        type="text"
                        value={editing.shortSpec}
                        onChange={(e) =>
                          setEditing({ ...editing, shortSpec: e.target.value })
                        }
                        className="h-10 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2 flex flex-wrap gap-6 pt-1">
                      <label className="inline-flex items-center gap-2 text-sm font-medium">
                        <input
                          type="checkbox"
                          checked={editing.inStock}
                          onChange={(e) =>
                            setEditing({
                              ...editing,
                              inStock: e.target.checked,
                            })
                          }
                          className="h-4 w-4 accent-foreground"
                        />
                        Còn hàng tại cửa hàng
                      </label>
                      <label className="inline-flex items-center gap-2 text-sm font-medium">
                        <input
                          type="checkbox"
                          checked={editing.featured}
                          onChange={(e) =>
                            setEditing({
                              ...editing,
                              featured: e.target.checked,
                            })
                          }
                          className="h-4 w-4 accent-foreground"
                        />
                        Hiển thị nổi bật ngoài Trang chủ
                      </label>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {(
                      [
                        ["cpu", "CPU / Vi xử lý"],
                        ["gpu", "GPU / Card đồ họa"],
                        ["ram", "RAM / Khả năng nâng cấp"],
                        ["storage", "Ổ cứng SSD"],
                        ["display", "Màn hình"],
                        ["battery", "Pin & Sạc"],
                        ["os", "Hệ điều hành"],
                        ["weight", "Trọng lượng"],
                        ["warranty", "Chế độ bảo hành"],
                      ] as const
                    ).map(([key, label]) => (
                      <div
                        key={key}
                        className={key === "warranty" ? "sm:col-span-2" : ""}
                      >
                        <label className="mb-1 block font-mono text-xs uppercase text-muted">
                          {label}
                        </label>
                        <input
                          type="text"
                          value={editing.specs[key]}
                          onChange={(e) =>
                            setEditing({
                              ...editing,
                              specs: {
                                ...editing.specs,
                                [key]: e.target.value,
                              },
                            })
                          }
                          className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Highlights list */}
                  <div className="border-t border-card-border pt-5 space-y-3">
                    <label className="block font-mono text-xs font-semibold uppercase text-muted">
                      Điểm nổi bật &amp; Cam kết ({editing.highlights.length})
                    </label>
                    <div className="space-y-2">
                      {editing.highlights.map((h, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 border border-card-border bg-background px-3 py-2 text-sm"
                        >
                          <span className="flex-1">{h}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                highlights: editing.highlights.filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="text-muted hover:text-red-500"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newHighlight}
                        onChange={(e) => setNewHighlight(e.target.value)}
                        placeholder="Thêm 1 điểm nổi bật mới..."
                        className="h-10 flex-1 border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newHighlight.trim()) return;
                          setEditing({
                            ...editing,
                            highlights: [
                              ...editing.highlights,
                              newHighlight.trim(),
                            ],
                          });
                          setNewHighlight("");
                        }}
                        className="border border-foreground bg-card px-4 font-mono text-xs font-semibold uppercase text-foreground hover:bg-primary-solid hover:text-primary-solid-text"
                      >
                        + Thêm
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-card-border bg-stage/50 px-6 py-4">
              <span className="font-mono text-xs text-muted">
                Giá hiển thị:{" "}
                <strong className="text-price">
                  {formatVnd(editing.price || 0)}
                </strong>
              </span>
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
                  {saving ? "Đang lưu..." : "Lưu sản phẩm"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa sản phẩm"
        description={`Bạn có chắc muốn xóa sản phẩm "${deleteTarget?.name ?? ""}"? Thao tác này không thể hoàn tác.`}
        confirmLabel="Xóa sản phẩm"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(bulkDeleteMode)}
        title={
          bulkDeleteMode === "all"
            ? `Xóa toàn bộ ${items.length} sản phẩm`
            : `Xóa ${selection.selectedCount} sản phẩm đã chọn`
        }
        description={
          bulkDeleteMode === "all"
            ? `Bạn có chắc muốn xóa vĩnh viễn toàn bộ ${items.length} laptop và linh kiện trong kho? Thao tác này không thể hoàn tác.`
            : `Bạn có chắc muốn xóa ${selection.selectedCount} sản phẩm đã chọn? Thao tác này không thể hoàn tác.`
        }
        confirmLabel={
          bulkDeleteMode === "all" ? "Xóa tất cả" : `Xóa ${selection.selectedCount} sản phẩm`
        }
        loading={deleting}
        onConfirm={confirmBulkDelete}
        onCancel={() => setBulkDeleteMode(null)}
      />
    </div>
  );
}
