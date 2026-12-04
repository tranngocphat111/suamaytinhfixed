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
  Copy,
  Eye,
  EyeOff,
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

interface ParentServiceOption {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  imageUrl: string;
}

interface SubServiceRecord {
  id: string;
  serviceId: string;
  parentSlug: string;
  parentTitle: string;
  slug: string;
  name: string;
  brand: string;
  subType: string;
  price: number;
  priceLabel: string;
  turnaround: string;
  warranty: string;
  imageUrl: string;
  description: string;
  specs: { label: string; value: string }[];
  active: boolean;
}

interface ApiItemRow {
  id: string;
  serviceId: string;
  slug: string;
  name: string;
  brand: string;
  subType: string;
  price: number | null;
  priceLabel: string;
  turnaround: string;
  warranty: string;
  imageUrl: string;
  description: string;
  specs: unknown;
  active: boolean;
  service: { id: string; slug: string; title: string; shortTitle: string };
}

function mapApiItem(row: ApiItemRow): SubServiceRecord {
  return {
    id: row.id,
    serviceId: row.serviceId,
    parentSlug: row.service?.slug || "",
    parentTitle: row.service?.shortTitle || row.service?.title || "",
    slug: row.slug,
    name: row.name,
    brand: row.brand || "Dell",
    subType: row.subType || "Phổ thông",
    price: row.price ?? 0,
    priceLabel: row.priceLabel || "Liên hệ",
    turnaround: row.turnaround || "30 phút",
    warranty: row.warranty || "6 tháng",
    imageUrl: row.imageUrl || "/images/workshop-repair.jpg",
    description: row.description || "",
    specs: Array.isArray(row.specs)
      ? (row.specs as { label: string; value: string }[])
      : [],
    active: Boolean(row.active),
  };
}

const BRANDS = ["Dell", "HP", "Asus", "Lenovo", "Acer", "MSI", "Apple"];

export default function AdminServiceItemsPage() {
  const [items, setItems] = useState<SubServiceRecord[]>([]);
  const [services, setServices] = useState<ParentServiceOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/service-items", { cache: "no-store" });
      if (!res.ok) throw new Error("Không tải được danh sách gói dịch vụ con.");
      const data: { items: ApiItemRow[]; services: ParentServiceOption[] } =
        await res.json();
      setItems(data.items.map(mapApiItem));
      setServices(data.services);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi kết nối server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const [parentFilter, setParentFilter] = useState("Tất cả");
  const [brandFilter, setBrandFilter] = useState("Tất cả");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [editing, setEditing] = useState<SubServiceRecord | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [newSpec, setNewSpec] = useState({ label: "", value: "" });
  const [deleteTarget, setDeleteTarget] = useState<SubServiceRecord | null>(null);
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
    return items.filter((item) => {
      if (parentFilter !== "Tất cả" && item.parentSlug !== parentFilter)
        return false;
      if (brandFilter !== "Tất cả" && item.brand !== brandFilter) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.slug.toLowerCase().includes(q) &&
        !item.subType.toLowerCase().includes(q) &&
        !item.parentTitle.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [items, parentFilter, brandFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const selection = useTableSelection(
    paginated.map((i) => i.id),
    filtered.map((i) => i.id)
  );

  const openAdd = () => {
    const defaultParent =
      services.find((s) => s.slug === parentFilter) ?? services[0];
    if (!defaultParent) return;
    setIsNew(true);
    setError("");
    setFieldErrors({});
    setEditing({
      id: "",
      serviceId: defaultParent.id,
      parentSlug: defaultParent.slug,
      parentTitle: defaultParent.shortTitle,
      slug: "",
      name: "",
      brand: "Dell",
      subType: "Phổ thông",
      price: 350000,
      priceLabel: "Từ 350.000đ",
      turnaround: "30 phút",
      warranty: "6 tháng",
      imageUrl: defaultParent.imageUrl?.startsWith("http")
        ? defaultParent.imageUrl
        : "",
      description: "",
      specs: [
        { label: "Công lắp đặt", value: "Miễn phí 100% · Ngồi xem trực tiếp" },
        { label: "Bảo hành", value: "6 tháng tại Fixed Tân Phú" },
      ],
      active: true,
    });
  };

  const duplicateRecord = async (rec: SubServiceRecord) => {
    setError("");
    try {
      const res = await fetch("/api/admin/service-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: rec.serviceId,
          slug: `${rec.slug}-copy`,
          name: `${rec.name} (Bản sao)`,
          brand: rec.brand,
          subType: rec.subType,
          price: rec.price,
          priceLabel: rec.priceLabel,
          turnaround: rec.turnaround,
          warranty: rec.warranty,
          imageUrl: rec.imageUrl,
          description: rec.description,
          specs: rec.specs,
          active: rec.active,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể nhân bản gói con.");
      setItems((prev) => [mapApiItem(data), ...prev]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi nhân bản.");
    }
  };

  const handleToggleActive = async (item: SubServiceRecord) => {
    const nextActive = !item.active;
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, active: nextActive } : i))
    );
    try {
      const res = await fetch(`/api/admin/service-items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: nextActive }),
      });
      if (!res.ok) throw new Error();
    } catch {
      loadData();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/service-items/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Không thể xóa gói con.");
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi xóa gói con.");
    } finally {
      setDeleting(false);
    }
  };

  const confirmBulkDelete = async () => {
    if (!bulkDeleteMode) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/service-items", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          bulkDeleteMode === "all"
            ? { deleteAll: true }
            : { ids: selection.selectedIds }
        ),
      });
      if (!res.ok) throw new Error("Không thể xóa danh sách gói con.");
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
      errs.name = "Vui lòng nhập tên gói dịch vụ con.";
    }
    if (!editing.parentSlug.trim() && !editing.serviceId.trim()) {
      errs.parentSlug = "Vui lòng chọn dịch vụ cha.";
    }
    if (!editing.priceLabel.trim()) {
      errs.priceLabel = "Vui lòng nhập giá hiển thị (VD: 450.000đ hoặc Liên hệ).";
    }
    if (Number.isNaN(Number(editing.price)) || Number(editing.price) < 0) {
      errs.price = "Giá số không được nhỏ hơn 0.";
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});
    setSaving(true);
    setError("");
    const parentObj = services.find((s) => s.slug === editing.parentSlug);
    const payload = {
      serviceId: parentObj ? parentObj.id : editing.serviceId,
      slug: editing.slug.trim() || slugifyVi(editing.name),
      name: editing.name.trim(),
      brand: editing.brand,
      subType: editing.subType.trim() || "Phổ thông",
      price: Number(editing.price) || 0,
      priceLabel: editing.priceLabel.trim(),
      turnaround: editing.turnaround.trim(),
      warranty: editing.warranty.trim(),
      imageUrl: editing.imageUrl.trim() || "/images/workshop-repair.jpg",
      description: editing.description.trim(),
      specs: editing.specs,
      active: editing.active,
    };

    try {
      const res = await fetch(
        isNew
          ? "/api/admin/service-items"
          : `/api/admin/service-items/${editing.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể lưu gói con.");
      const mapped = mapApiItem(data);
      if (isNew) {
        setItems((prev) => [mapped, ...prev]);
      } else {
        setItems((prev) => prev.map((i) => (i.id === mapped.id ? mapped : i)));
      }
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi lưu gói con.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            QUẢN LÝ GÓI DỊCH VỤ CHI TIẾT
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Quản lý Gói Dịch Vụ Con
          </h1>
          <p className="mt-1 text-sm text-muted">
            Quản lý từng gói chi tiết theo hãng &amp; loại máy (VD: Nâng cấp RAM
            16GB, Thay Loa Laptop MSI, Thay Pin Dell...) hiển thị trong các bộ
            lọc và trang chi tiết riêng.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex shrink-0 items-center gap-2 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Thêm gói dịch vụ con
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="border border-card-border bg-card p-4">
          <p className="font-mono text-[11px] uppercase text-muted">
            Tổng gói dịch vụ con
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold">
            {items.length}
          </p>
        </div>
        <div className="border border-card-border bg-card p-4">
          <p className="font-mono text-[11px] uppercase text-muted">
            Nhóm dịch vụ cha
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold">
            {services.length}
          </p>
        </div>
        <div className="border border-card-border bg-card p-4">
          <p className="font-mono text-[11px] uppercase text-muted">
            Đang hiển thị
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold">
            {items.filter((i) => i.active).length}
          </p>
        </div>
        <div className="border border-card-border bg-card p-4">
          <p className="font-mono text-[11px] uppercase text-muted">
            Kết quả đang lọc
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold">
            {filtered.length}
          </p>
        </div>
      </div>

      {/* Multi-Filter Bar: Parent Service + Brand + Search */}
      <div className="space-y-3 border border-card-border bg-card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <CustomSelect
              size="sm"
              searchable
              value={parentFilter}
              onChange={(v) => {
                setParentFilter(v);
                setPage(1);
              }}
              options={[
                {
                  value: "Tất cả",
                  label: `Tất cả dịch vụ cha (${services.length})`,
                },
                ...services.map((svc) => ({
                  value: svc.slug,
                  label: svc.title,
                  meta: `${items.filter((i) => i.parentSlug === svc.slug).length} gói`,
                })),
              ]}
              className="w-72"
              triggerClassName="font-mono text-xs"
            />

            <CustomSelect
              size="sm"
              value={brandFilter}
              onChange={(v) => {
                setBrandFilter(v);
                setPage(1);
              }}
              options={[
                { value: "Tất cả", label: "Tất cả thương hiệu" },
                ...BRANDS.map((b) => ({ value: b, label: `Hãng: ${b}` })),
              ]}
              className="w-48"
              triggerClassName="font-mono text-xs"
            />
          </div>

          <div className="flex items-center border border-card-border bg-background px-3 focus-within:border-foreground lg:w-80">
            <Search className="h-4 w-4 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên gói con, đường dẫn, loại gói..."
              className="h-9 w-full bg-transparent px-2 text-sm text-foreground placeholder:text-muted focus:outline-none"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Table with Thumbnail, Parent Service, Brand, SubType, Prominent Price */}
      <div className="overflow-x-auto border border-card-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 font-mono text-xs text-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Đang tải danh sách gói dịch vụ...
          </div>
        ) : (
        <>
        <BulkActionBar
          selectedCount={selection.selectedCount}
          filteredCount={filtered.length}
          totalCount={items.length}
          itemLabel="gói con"
          onSelectAllFiltered={selection.selectAllFiltered}
          onClearSelection={selection.clearSelection}
          onDeleteSelected={() => setBulkDeleteMode("selected")}
          onDeleteAll={() => setBulkDeleteMode("all")}
          disabled={deleting}
        />
        <table className="w-full min-w-[980px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-card-border bg-stage font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="w-11 px-4 py-3">
                <TableCheckbox
                  checked={selection.allPageSelected}
                  indeterminate={selection.somePageSelected}
                  disabled={paginated.length === 0}
                  ariaLabel="Chọn tất cả gói con trên trang này"
                  onChange={selection.togglePage}
                />
              </th>
              <th className="px-4 py-3">Ảnh &amp; Tên gói con</th>
              <th className="px-4 py-3">Dịch vụ cha</th>
              <th className="px-4 py-3">Bộ lọc (Hãng / Loại)</th>
              <th className="px-4 py-3">Giá hiển thị</th>
              <th className="px-4 py-3">Hiển thị</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-card-border">
            {paginated.map((item) => {
              const checked = selection.isSelected(item.id);
              return (
              <tr key={item.id} className={`hover:bg-stage/40 ${checked ? "bg-stage/55" : ""}`}>
                <td className="px-4 py-3.5">
                  <TableCheckbox
                    checked={checked}
                    ariaLabel={`Chọn gói ${item.name}`}
                    onChange={() => selection.toggleOne(item.id)}
                  />
                </td>
                <td className="max-w-md px-4 py-3.5">
                  <div className="flex items-center gap-3.5">
                    <div className="h-14 w-20 shrink-0 overflow-hidden border border-card-border bg-stage">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">
                        {item.name}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                        /dich-vu/{item.slug}
                      </p>
                      <p className="text-xs text-muted">
                        {item.turnaround} · BH {item.warranty}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-block border border-card-border bg-background px-2.5 py-1 font-mono text-xs font-semibold text-foreground">
                    {item.parentTitle}
                  </span>
                </td>
                <td className="px-4 py-3.5 font-mono text-xs">
                  <span className="border border-card-border bg-stage px-2 py-0.5 text-foreground">
                    {item.brand}
                  </span>
                  <span className="ml-1.5 border border-card-border bg-background px-2 py-0.5 text-muted">
                    {item.subType}
                  </span>
                </td>
                <td className="px-4 py-3.5 font-display text-lg font-extrabold text-price">
                  {item.priceLabel}
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(item)}
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-xs uppercase ${
                      item.active
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-card-border bg-stage text-muted"
                    }`}
                  >
                    {item.active ? (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Hiện
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Ẩn
                      </>
                    )}
                  </button>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Link
                      href={`/dich-vu/${item.slug}`}
                      target="_blank"
                      className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                      title="Xem trang chi tiết gói con"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => duplicateRecord(item)}
                      className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                      title="Nhân bản nhanh cho hãng khác"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNew(false);
                        setEditing({
                          ...item,
                          specs: item.specs.map((x) => ({ ...x })),
                        });
                      }}
                      className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                      title="Chỉnh sửa"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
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

      {/* Add / Edit Sub-Service Modal — ZERO blur! */}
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
                  {isNew ? "Tạo gói dịch vụ con mới" : "Chỉnh sửa gói dịch vụ con"}
                </span>
                <h2 className="font-display text-2xl font-extrabold text-foreground">
                  {editing.name || "Gói dịch vụ con mới"}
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

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <ImagePickerField
                label="Ảnh đại diện gói dịch vụ con"
                value={editing.imageUrl}
                onChange={(imageUrl) => setEditing({ ...editing, imageUrl })}
              />

              <div className="grid grid-cols-1 gap-4 border-t border-card-border pt-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Tên gói dịch vụ con *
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
                    placeholder="VD: Thay Loa Laptop MSI (Modern / Katana / GF)"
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
                    Thuộc dịch vụ cha *
                  </label>
                  <CustomSelect
                    searchable
                    value={editing.parentSlug}
                    onChange={(val) =>
                      setEditing({ ...editing, parentSlug: val })
                    }
                    options={services.map((svc) => ({
                      value: svc.slug,
                      label: svc.title,
                    }))}
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Đường dẫn trang chi tiết
                  </label>
                  <input
                    type="text"
                    value={editing.slug}
                    onChange={(e) =>
                      setEditing({ ...editing, slug: e.target.value })
                    }
                    placeholder="vd: thay-loa-laptop-msi"
                    className="h-10 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Thương hiệu (dùng cho bộ lọc hãng)
                  </label>
                  <CustomSelect
                    value={editing.brand}
                    onChange={(val) => setEditing({ ...editing, brand: val })}
                    options={BRANDS}
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Loại gói (dùng cho bộ lọc phân loại riêng)
                  </label>
                  <input
                    type="text"
                    value={editing.subType}
                    onChange={(e) =>
                      setEditing({ ...editing, subType: e.target.value })
                    }
                    placeholder="VD: Nâng cấp RAM, Loa Gaming, FHD IPS..."
                    className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Giá hiển thị *
                  </label>
                  <input
                    type="text"
                    value={editing.priceLabel}
                    onChange={(e) => {
                      setEditing({ ...editing, priceLabel: e.target.value });
                      clearFieldError("priceLabel");
                    }}
                    placeholder="VD: 850.000đ hoặc Từ 450.000đ"
                    className={`h-10 w-full border bg-background px-3 font-mono text-sm font-bold text-price focus:outline-none ${fieldBorderClass(fieldErrors.priceLabel)}`}
                  />
                  {fieldErrors.priceLabel && (
                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {fieldErrors.priceLabel}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Giá số (để sắp xếp tăng/giảm dần)
                  </label>
                  <input
                    type="number"
                    value={editing.price}
                    onChange={(e) => {
                      setEditing({ ...editing, price: Number(e.target.value) });
                      clearFieldError("price");
                    }}
                    className={`h-10 w-full border bg-background px-3 font-mono text-sm focus:outline-none ${fieldBorderClass(fieldErrors.price)}`}
                  />
                  {fieldErrors.price && (
                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {fieldErrors.price}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Thời gian làm
                  </label>
                  <input
                    type="text"
                    value={editing.turnaround}
                    onChange={(e) =>
                      setEditing({ ...editing, turnaround: e.target.value })
                    }
                    className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Thời gian bảo hành
                  </label>
                  <input
                    type="text"
                    value={editing.warranty}
                    onChange={(e) =>
                      setEditing({ ...editing, warranty: e.target.value })
                    }
                    className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block font-mono text-xs uppercase text-muted">
                    Mô tả chi tiết gói (hỗ trợ định dạng)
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
              </div>

              {/* Technical Specs for this sub-service */}
              <div className="border-t border-card-border pt-5 space-y-3">
                <label className="block font-mono text-xs font-semibold uppercase text-muted">
                  Bảng thông số chi tiết của gói ({editing.specs.length} dòng)
                </label>
                <div className="space-y-2">
                  {editing.specs.map((sp, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 border border-card-border bg-background px-3 py-2 text-xs"
                    >
                      <span className="w-40 shrink-0 font-mono text-muted">
                        {sp.label}
                      </span>
                      <span className="flex-1 font-semibold text-foreground">
                        {sp.value}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            specs: editing.specs.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-muted hover:text-red-500"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    value={newSpec.label}
                    onChange={(e) =>
                      setNewSpec({ ...newSpec, label: e.target.value })
                    }
                    placeholder="Tên thông số (VD: Tốc độ Bus)"
                    className="h-10 border border-card-border bg-background px-3 text-xs sm:col-span-4"
                  />
                  <input
                    type="text"
                    value={newSpec.value}
                    onChange={(e) =>
                      setNewSpec({ ...newSpec, value: e.target.value })
                    }
                    placeholder="Giá trị (VD: 3200MHz · 1.2V)"
                    className="h-10 border border-card-border bg-background px-3 text-xs sm:col-span-6"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newSpec.label.trim() || !newSpec.value.trim()) return;
                      setEditing({
                        ...editing,
                        specs: [...editing.specs, { ...newSpec }],
                      });
                      setNewSpec({ label: "", value: "" });
                    }}
                    className="border border-foreground bg-card px-3 font-mono text-xs font-semibold uppercase text-foreground hover:bg-primary-solid hover:text-primary-solid-text sm:col-span-2"
                  >
                    + Thêm
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-card-border bg-stage/50 px-6 py-4">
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
                {saving ? "Đang lưu..." : "Lưu gói dịch vụ con"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa gói dịch vụ con"
        description={`Bạn có chắc muốn xóa gói "${deleteTarget?.name ?? ""}"? Thao tác này không thể hoàn tác.`}
        confirmLabel="Xóa gói con"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(bulkDeleteMode)}
        title={
          bulkDeleteMode === "all"
            ? `Xóa toàn bộ ${items.length} gói dịch vụ con`
            : `Xóa ${selection.selectedCount} gói con đã chọn`
        }
        description={
          bulkDeleteMode === "all"
            ? `Bạn có chắc muốn xóa vĩnh viễn toàn bộ ${items.length} gói dịch vụ con? Thao tác này không thể hoàn tác.`
            : `Bạn có chắc muốn xóa ${selection.selectedCount} gói dịch vụ con đã chọn? Thao tác này không thể hoàn tác.`
        }
        confirmLabel={
          bulkDeleteMode === "all" ? "Xóa tất cả" : `Xóa ${selection.selectedCount} gói`
        }
        loading={deleting}
        onConfirm={confirmBulkDelete}
        onCancel={() => setBulkDeleteMode(null)}
      />
    </div>
  );
}
