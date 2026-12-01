"use client";

import React, { useMemo, useState } from "react";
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
} from "lucide-react";
import {
  SERVICES,
  getSkuSlug,
  getVisualImageUrl,
  slugifyVi,
} from "@/data/mockData";
import { ImagePickerField } from "@/components/admin/ImagePickerField";
import { AdminPagination } from "@/components/admin/AdminPagination";

interface SubServiceRecord {
  id: string;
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

const BRANDS = ["Dell", "HP", "Asus", "Lenovo", "Acer", "MSI", "Apple"];

export default function AdminServiceItemsPage() {
  const [items, setItems] = useState<SubServiceRecord[]>(() =>
    SERVICES.flatMap((svc) =>
      svc.skus.map((sku) => ({
        id: sku.id,
        parentSlug: svc.slug,
        parentTitle: svc.shortTitle,
        slug: getSkuSlug(sku),
        name: sku.name,
        brand: sku.brand,
        subType: sku.subType,
        price: sku.price ?? 0,
        priceLabel: sku.priceLabel,
        turnaround: sku.turnaround,
        warranty: sku.warranty,
        imageUrl: getVisualImageUrl(sku.visual),
        description: sku.description || svc.description,
        specs: sku.specs
          ? sku.specs.map((x) => ({ ...x }))
          : [
              { label: "Nhóm dịch vụ", value: svc.title },
              { label: "Hãng máy", value: sku.brand },
              { label: "Thời gian thực hiện", value: sku.turnaround },
              { label: "Bảo hành", value: sku.warranty },
            ],
        active: true,
      }))
    )
  );

  const [parentFilter, setParentFilter] = useState("Tất cả");
  const [brandFilter, setBrandFilter] = useState("Tất cả");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [editing, setEditing] = useState<SubServiceRecord | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [newSpec, setNewSpec] = useState({ label: "", value: "" });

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

  const openAdd = () => {
    const defaultParent =
      SERVICES.find((s) => s.slug === parentFilter) ?? SERVICES[0];
    setIsNew(true);
    setEditing({
      id: `sku-${Date.now()}`,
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
      imageUrl: getVisualImageUrl(defaultParent.visual),
      description: "",
      specs: [
        { label: "Công lắp đặt", value: "Miễn phí 100% · Ngồi xem trực tiếp" },
        { label: "Bảo hành", value: "6 tháng tại Fixed Tân Phú" },
      ],
      active: true,
    });
  };

  const duplicateRecord = (rec: SubServiceRecord) => {
    const copy: SubServiceRecord = {
      ...rec,
      id: `sku-${Date.now()}`,
      slug: `${rec.slug}-copy`,
      name: `${rec.name} (Bản sao)`,
      specs: rec.specs.map((x) => ({ ...x })),
    };
    setItems((prev) => [copy, ...prev]);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const parentObj = SERVICES.find((s) => s.slug === editing.parentSlug);
    const finalRec: SubServiceRecord = {
      ...editing,
      parentTitle: parentObj ? parentObj.shortTitle : editing.parentTitle,
      slug: editing.slug.trim() || slugifyVi(editing.name),
    };
    if (isNew) {
      setItems((prev) => [finalRec, ...prev]);
    } else {
      setItems((prev) =>
        prev.map((i) => (i.id === editing.id ? finalRec : i))
      );
    }
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            SUB-SERVICES &amp; PACKAGES CMS
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Quản lý Gói Dịch Vụ Con (SKUs)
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
            {SERVICES.length}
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
            <select
              value={parentFilter}
              onChange={(e) => setParentFilter(e.target.value)}
              className="h-9 border border-card-border bg-background px-3 font-mono text-xs text-foreground focus:border-foreground focus:outline-none"
            >
              <option value="Tất cả">Tất cả dịch vụ cha ({SERVICES.length})</option>
              {SERVICES.map((svc) => (
                <option key={svc.slug} value={svc.slug}>
                  {svc.title} ({items.filter((i) => i.parentSlug === svc.slug).length})
                </option>
              ))}
            </select>

            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="h-9 border border-card-border bg-background px-3 font-mono text-xs text-foreground focus:border-foreground focus:outline-none"
            >
              <option value="Tất cả">Tất cả thương hiệu</option>
              {BRANDS.map((b) => (
                <option key={b} value={b}>
                  Hãng: {b}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center border border-card-border bg-background px-3 focus-within:border-foreground lg:w-80">
            <Search className="h-4 w-4 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên gói con, slug, loại gói..."
              className="h-9 w-full bg-transparent px-2 text-sm text-foreground placeholder:text-muted focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Table with Thumbnail, Parent Service, Brand, SubType, Prominent Price */}
      <div className="overflow-x-auto border border-card-border bg-card">
        <table className="w-full min-w-[940px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-card-border bg-stage font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="px-4 py-3">Ảnh &amp; Tên gói con</th>
              <th className="px-4 py-3">Dịch vụ cha</th>
              <th className="px-4 py-3">Bộ lọc (Hãng / Loại)</th>
              <th className="px-4 py-3">Giá hiển thị</th>
              <th className="px-4 py-3">Hiển thị</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-card-border">
            {paginated.map((item) => (
              <tr key={item.id} className="hover:bg-stage/40">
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
                    onClick={() =>
                      setItems((prev) =>
                        prev.map((i) =>
                          i.id === item.id ? { ...i, active: !i.active } : i
                        )
                      )
                    }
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
                      onClick={() =>
                        setItems((prev) => prev.filter((i) => i.id !== item.id))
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

      {/* Add / Edit Sub-Service Modal — ZERO blur! */}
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
                    required
                    value={editing.name}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        name: e.target.value,
                        slug: isNew ? slugifyVi(e.target.value) : editing.slug,
                      })
                    }
                    placeholder="VD: Thay Loa Laptop MSI (Modern / Katana / GF)"
                    className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Thuộc dịch vụ cha *
                  </label>
                  <select
                    value={editing.parentSlug}
                    onChange={(e) =>
                      setEditing({ ...editing, parentSlug: e.target.value })
                    }
                    className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                  >
                    {SERVICES.map((svc) => (
                      <option key={svc.slug} value={svc.slug}>
                        {svc.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Đường dẫn trang chi tiết (Slug)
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
                  <select
                    value={editing.brand}
                    onChange={(e) =>
                      setEditing({ ...editing, brand: e.target.value })
                    }
                    className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
                  >
                    {BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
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
                    required
                    value={editing.priceLabel}
                    onChange={(e) =>
                      setEditing({ ...editing, priceLabel: e.target.value })
                    }
                    placeholder="VD: 850.000đ hoặc Từ 450.000đ"
                    className="h-10 w-full border border-card-border bg-background px-3 font-mono text-sm font-bold text-price focus:border-foreground focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Giá số (để sắp xếp tăng/giảm dần)
                  </label>
                  <input
                    type="number"
                    value={editing.price}
                    onChange={(e) =>
                      setEditing({ ...editing, price: Number(e.target.value) })
                    }
                    className="h-10 w-full border border-card-border bg-background px-3 font-mono text-sm focus:border-foreground focus:outline-none"
                  />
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
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Mô tả chi tiết gói
                  </label>
                  <textarea
                    rows={3}
                    value={editing.description}
                    onChange={(e) =>
                      setEditing({ ...editing, description: e.target.value })
                    }
                    className="w-full border border-card-border bg-background p-3 text-sm focus:border-foreground focus:outline-none"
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
                className="bg-primary-solid px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-primary-solid-text hover:opacity-90"
              >
                Lưu gói dịch vụ con
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
