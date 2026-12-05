"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  ExternalLink,
  Loader2,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import type { PriceRow } from "@/lib/types";
import {
  BulkActionBar,
  TableCheckbox,
  useTableSelection,
} from "@/components/admin/BulkSelectBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { fieldBorderClass } from "@/lib/formValidation";

interface AdminPricingGroup {
  id: string;
  code: string;
  title: string;
  rows: PriceRow[];
  sortOrder: number;
}

interface ApiPricingRow {
  id: string;
  code: string;
  title: string;
  rows: unknown;
  sortOrder: number;
}

function mapApiGroup(row: ApiPricingRow): AdminPricingGroup {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    sortOrder: row.sortOrder ?? 0,
    rows: Array.isArray(row.rows) ? (row.rows as PriceRow[]) : [],
  };
}

export default function AdminPricingPage() {
  const [groups, setGroups] = useState<AdminPricingGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const [editing, setEditing] = useState<AdminPricingGroup | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleAddRow = () => {
    if (!editing) return;
    const nextIndex = editing.rows.length;
    setEditing({
      ...editing,
      rows: [
        ...editing.rows,
        {
          service: "",
          time: "30 phút",
          warranty: "6 tháng",
          price: "",
        },
      ],
    });
    clearFieldError("rows");
    requestAnimationFrame(() => {
      setTimeout(() => {
        rowRefs.current[nextIndex]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        rowInputRefs.current[nextIndex]?.focus();
      }, 30);
    });
  };

  const [deleteTarget, setDeleteTarget] = useState<AdminPricingGroup | null>(null);
  const [bulkDeleteMode, setBulkDeleteMode] = useState<"selected" | "all" | null>(
    null
  );

  const loadGroups = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/pricing", { cache: "no-store" });
      if (!res.ok) throw new Error("Không tải được danh sách bảng giá.");
      const data: ApiPricingRow[] = await res.json();
      setGroups(data.map(mapApiGroup));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.code.toLowerCase().includes(q) ||
        g.rows.some(
          (r) =>
            r.service.toLowerCase().includes(q) ||
            r.price.toLowerCase().includes(q)
        )
    );
  }, [groups, query]);

  const selection = useTableSelection(
    filtered.map((g) => g.id),
    filtered.map((g) => g.id)
  );

  const totalPriceRows = useMemo(
    () => groups.reduce((acc, g) => acc + g.rows.length, 0),
    [groups]
  );

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const openAdd = () => {
    const nextCode = String(groups.length + 1).padStart(2, "0");
    setIsNew(true);
    setError("");
    setFieldErrors({});
    setEditing({
      id: "",
      code: nextCode,
      title: "",
      sortOrder: groups.length,
      rows: [
        {
          service: "",
          time: "30 phút",
          warranty: "6 tháng",
          price: "",
        },
      ],
    });
  };

  const openEdit = (group: AdminPricingGroup) => {
    setIsNew(false);
    setError("");
    setFieldErrors({});
    setEditing({
      ...group,
      rows:
        group.rows.length > 0
          ? group.rows.map((r) => ({ ...r }))
          : [{ service: "", time: "30 phút", warranty: "6 tháng", price: "" }],
    });
  };

  const moveRow = (idx: number, dir: -1 | 1) => {
    if (!editing) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= editing.rows.length) return;
    const nextRows = [...editing.rows];
    const [item] = nextRows.splice(idx, 1);
    nextRows.splice(nextIdx, 0, item);
    setEditing({ ...editing, rows: nextRows });
  };

  const handleReorderGroup = async (index: number, dir: -1 | 1) => {
    const targetIndex = index + dir;
    if (targetIndex < 0 || targetIndex >= groups.length) return;
    const next = [...groups];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    const updated = next.map((g, idx) => ({ ...g, sortOrder: idx }));
    setGroups(updated);
    await Promise.all(
      updated.map((g) =>
        fetch(`/api/admin/pricing/${g.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: g.sortOrder }),
        })
      )
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const errs: Record<string, string> = {};
    if (!editing.code.trim()) {
      errs.code = "Vui lòng nhập mã thứ tự nhóm (VD: 01).";
    }
    if (!editing.title.trim()) {
      errs.title = "Vui lòng nhập tên nhóm bảng giá.";
    }
    if (editing.rows.length === 0) {
      errs.rows = "Vui lòng thêm ít nhất 1 hạng mục báo giá.";
    } else {
      editing.rows.forEach((row, idx) => {
        if (!row.service.trim()) {
          errs[`row_${idx}_service`] = "Vui lòng nhập tên hạng mục.";
        }
        if (!row.price.trim()) {
          errs[`row_${idx}_price`] = "Vui lòng nhập giá tham khảo.";
        }
      });
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    setError("");
    try {
      const payload = {
        code: editing.code.trim(),
        title: editing.title.trim(),
        sortOrder: editing.sortOrder,
        rows: editing.rows.map((r) => ({
          service: r.service.trim(),
          time: r.time.trim() || "30 phút",
          warranty: r.warranty.trim() || "6 tháng",
          price: r.price.trim(),
        })),
      };

      const res = await fetch(
        isNew ? "/api/admin/pricing" : `/api/admin/pricing/${editing.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể lưu bảng giá.");

      const mapped = mapApiGroup(data);
      if (isNew) {
        setGroups((prev) => [...prev, mapped]);
      } else {
        setGroups((prev) =>
          prev.map((g) => (g.id === mapped.id ? mapped : g))
        );
      }
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi khi lưu bảng giá.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/pricing/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Không thể xóa nhóm bảng giá.");
      setGroups((prev) => prev.filter((g) => g.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi xóa bảng giá.");
    } finally {
      setDeleting(false);
    }
  };

  const confirmBulkDelete = async () => {
    if (!bulkDeleteMode) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/pricing", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          bulkDeleteMode === "all"
            ? { deleteAll: true }
            : { ids: selection.selectedIds }
        ),
      });
      if (!res.ok) throw new Error("Không thể xóa danh sách nhóm bảng giá.");
      if (bulkDeleteMode === "all") {
        setGroups([]);
      } else {
        const removed = new Set(selection.selectedIds);
        setGroups((prev) => prev.filter((g) => !removed.has(g.id)));
      }
      selection.clearSelection();
      setBulkDeleteMode(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi xóa hàng loạt.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            QUẢN LÝ BẢNG GIÁ CÔNG KHAI
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Quản lý Bảng giá
          </h1>
          <p className="mt-1 text-sm text-muted">
            Cập nhật các nhóm bảng giá hiển thị trên trang <strong>Báo giá</strong> và mục <strong>Bảng giá minh bạch</strong> ngoài trang chủ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/bao-gia"
            target="_blank"
            className="inline-flex items-center gap-2 border border-card-border bg-card px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-foreground hover:border-foreground"
          >
            Xem trang Bảng giá <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Thêm nhóm bảng giá
          </button>
        </div>
      </div>

      {/* Summary + Search */}
      <div className="flex flex-col justify-between gap-3 border border-card-border bg-card p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-muted">
          <span>
            Nhóm bảng giá:{" "}
            <strong className="text-foreground">{groups.length}</strong>
          </span>
          <span>·</span>
          <span>
            Tổng hạng mục báo giá:{" "}
            <strong className="text-foreground">{totalPriceRows}</strong>
          </span>
        </div>

        <div className="flex items-center border border-card-border bg-background px-3 focus-within:border-foreground sm:w-80">
          <Search className="h-4 w-4 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tên nhóm hoặc hạng mục giá..."
            className="h-9 w-full bg-transparent px-2 text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* Pricing Groups Table */}
      <div className="overflow-x-auto border border-card-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 font-mono text-xs text-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Đang tải bảng giá...
          </div>
        ) : (
          <>
            <BulkActionBar
              selectedCount={selection.selectedCount}
              filteredCount={filtered.length}
              totalCount={groups.length}
              itemLabel="nhóm bảng giá"
              onSelectAllFiltered={selection.selectAllFiltered}
              onClearSelection={selection.clearSelection}
              onDeleteSelected={() => setBulkDeleteMode("selected")}
              onDeleteAll={() => setBulkDeleteMode("all")}
              disabled={deleting}
            />
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-card-border bg-stage font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                  <th className="w-11 px-4 py-3">
                    <TableCheckbox
                      checked={selection.allPageSelected}
                      indeterminate={selection.somePageSelected}
                      disabled={filtered.length === 0}
                      ariaLabel="Chọn tất cả nhóm bảng giá"
                      onChange={selection.togglePage}
                    />
                  </th>
                  <th className="w-20 px-4 py-3">Mã</th>
                  <th className="px-4 py-3">Nhóm bảng giá &amp; Các hạng mục</th>
                  <th className="w-32 px-4 py-3">Số dòng</th>
                  <th className="w-44 px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-12 text-center text-sm text-muted"
                    >
                      Chưa có nhóm bảng giá nào phù hợp.
                    </td>
                  </tr>
                ) : (
                  filtered.map((group, idx) => {
                    const checked = selection.isSelected(group.id);
                    return (
                      <tr
                        key={group.id}
                        className={`align-top hover:bg-stage/40 ${
                          checked ? "bg-stage/55" : ""
                        }`}
                      >
                        <td className="px-4 py-4">
                          <TableCheckbox
                            checked={checked}
                            ariaLabel={`Chọn nhóm ${group.title}`}
                            onChange={() => selection.toggleOne(group.id)}
                          />
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-flex h-8 w-8 items-center justify-center border border-foreground/20 bg-stage font-mono text-xs font-bold text-foreground">
                            {group.code}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-display text-base font-extrabold uppercase text-foreground">
                            {group.title}
                          </p>
                          <div className="mt-2.5 divide-y divide-card-border border border-card-border bg-background/70">
                            {group.rows.slice(0, 4).map((r, rIdx) => (
                              <div
                                key={`${r.service}-${rIdx}`}
                                className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-xs"
                              >
                                <span className="font-medium text-foreground/90">
                                  {r.service}
                                </span>
                                <span className="shrink-0 font-mono font-bold text-price">
                                  {r.price}
                                </span>
                              </div>
                            ))}
                            {group.rows.length > 4 && (
                              <div className="px-3 py-1 font-mono text-[11px] text-muted">
                                + {group.rows.length - 4} hạng mục khác...
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4 font-mono text-xs font-semibold text-foreground">
                          {group.rows.length} hạng mục
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {!query.trim() && (
                              <>
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleReorderGroup(idx, -1)}
                                  title="Đưa lên trên"
                                  className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground disabled:opacity-30"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === groups.length - 1}
                                  onClick={() => handleReorderGroup(idx, 1)}
                                  title="Đưa xuống dưới"
                                  className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground disabled:opacity-30"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => openEdit(group)}
                              title="Chỉnh sửa nhóm & dòng giá"
                              className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(group)}
                              title="Xóa nhóm bảng giá"
                              className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-rose-500 hover:text-rose-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </>
        )}
      </div>

      {/* Add / Edit Pricing Group Modal */}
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
                  {isNew ? "Tạo nhóm bảng giá mới" : `Chỉnh sửa nhóm ${editing.code}`}
                </span>
                <h2 className="font-display text-2xl font-extrabold text-foreground">
                  {editing.title || "Nhóm bảng giá mới"}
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

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {/* Group Meta */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-3">
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Mã số nhóm *
                  </label>
                  <input
                    type="text"
                    value={editing.code}
                    onChange={(e) => {
                      setEditing({ ...editing, code: e.target.value });
                      clearFieldError("code");
                    }}
                    placeholder="VD: 01"
                    className={`h-10 w-full border bg-background px-3 font-mono text-sm font-bold focus:outline-none ${fieldBorderClass(fieldErrors.code)}`}
                  />
                  {fieldErrors.code && (
                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {fieldErrors.code}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-9">
                  <label className="mb-1 block font-mono text-xs uppercase text-muted">
                    Tên nhóm bảng giá *
                  </label>
                  <input
                    type="text"
                    value={editing.title}
                    onChange={(e) => {
                      setEditing({ ...editing, title: e.target.value });
                      clearFieldError("title");
                    }}
                    placeholder="VD: Cài đặt & Vệ sinh bảo dưỡng"
                    className={`h-10 w-full border bg-background px-3 text-sm font-semibold focus:outline-none ${fieldBorderClass(fieldErrors.title)}`}
                  />
                  {fieldErrors.title && (
                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {fieldErrors.title}
                    </p>
                  )}
                </div>
              </div>

              {/* Price Rows List */}
              <div className="space-y-3 border-t border-card-border pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                      Danh sách hạng mục báo giá ({editing.rows.length} dòng)
                    </h3>
                    {fieldErrors.rows && (
                      <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {fieldErrors.rows}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleAddRow}
                    className="inline-flex items-center gap-1.5 border border-foreground bg-background px-3.5 py-1.5 font-mono text-xs font-semibold uppercase text-foreground hover:bg-primary-solid hover:text-primary-solid-text"
                  >
                    <Plus className="h-3.5 w-3.5" /> Thêm dòng giá
                  </button>
                </div>

                <div className="space-y-3">
                  {editing.rows.map((row, idx) => (
                    <div
                      key={idx}
                      ref={(el) => {
                        rowRefs.current[idx] = el;
                      }}
                      className="space-y-3 border border-card-border bg-background p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-semibold uppercase text-muted">
                          Hạng mục #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveRow(idx, -1)}
                            title="Lên trên"
                            className="flex h-7 w-7 items-center justify-center border border-card-border bg-card text-muted hover:text-foreground disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === editing.rows.length - 1}
                            onClick={() => moveRow(idx, 1)}
                            title="Xuống dưới"
                            className="flex h-7 w-7 items-center justify-center border border-card-border bg-card text-muted hover:text-foreground disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          {editing.rows.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setEditing({
                                  ...editing,
                                  rows: editing.rows.filter((_, i) => i !== idx),
                                })
                              }
                              title="Xóa dòng này"
                              className="flex h-7 w-7 items-center justify-center border border-card-border bg-card text-muted hover:border-rose-500 hover:text-rose-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                        <div className="sm:col-span-5">
                          <label className="mb-1 block font-mono text-[10px] uppercase text-muted">
                            Tên hạng mục *
                          </label>
                          <input
                            ref={(el) => {
                              rowInputRefs.current[idx] = el;
                            }}
                            type="text"
                            value={row.service}
                            onChange={(e) => {
                              const next = [...editing.rows];
                              next[idx] = { ...next[idx], service: e.target.value };
                              setEditing({ ...editing, rows: next });
                              clearFieldError(`row_${idx}_service`);
                            }}
                            placeholder="VD: Cài Windows 10/11 + Office"
                            className={`h-9 w-full border bg-card px-3 text-sm focus:outline-none ${fieldBorderClass(fieldErrors[`row_${idx}_service`])}`}
                          />
                          {fieldErrors[`row_${idx}_service`] && (
                            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                              {fieldErrors[`row_${idx}_service`]}
                            </p>
                          )}
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1 block font-mono text-[10px] uppercase text-muted">
                            Thời gian
                          </label>
                          <input
                            type="text"
                            value={row.time}
                            onChange={(e) => {
                              const next = [...editing.rows];
                              next[idx] = { ...next[idx], time: e.target.value };
                              setEditing({ ...editing, rows: next });
                            }}
                            placeholder="30 phút"
                            className="h-9 w-full border border-card-border bg-card px-2.5 text-xs focus:border-foreground focus:outline-none"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1 block font-mono text-[10px] uppercase text-muted">
                            Bảo hành
                          </label>
                          <input
                            type="text"
                            value={row.warranty}
                            onChange={(e) => {
                              const next = [...editing.rows];
                              next[idx] = {
                                ...next[idx],
                                warranty: e.target.value,
                              };
                              setEditing({ ...editing, rows: next });
                            }}
                            placeholder="6 tháng"
                            className="h-9 w-full border border-card-border bg-card px-2.5 text-xs focus:border-foreground focus:outline-none"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="mb-1 block font-mono text-[10px] uppercase text-muted">
                            Giá tham khảo *
                          </label>
                          <input
                            type="text"
                            value={row.price}
                            onChange={(e) => {
                              const next = [...editing.rows];
                              next[idx] = { ...next[idx], price: e.target.value };
                              setEditing({ ...editing, rows: next });
                              clearFieldError(`row_${idx}_price`);
                            }}
                            placeholder="VD: 150.000đ"
                            className={`h-9 w-full border bg-card px-3 font-mono text-sm font-bold text-price focus:outline-none ${fieldBorderClass(fieldErrors[`row_${idx}_price`])}`}
                          />
                          {fieldErrors[`row_${idx}_price`] && (
                            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                              {fieldErrors[`row_${idx}_price`]}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={handleAddRow}
                    className="flex w-full items-center justify-center gap-2 border border-dashed border-card-border bg-background py-3 font-mono text-xs font-semibold uppercase tracking-wider text-muted transition-colors hover:border-foreground hover:text-foreground"
                  >
                    <Plus className="h-4 w-4" /> Thêm dòng giá tiếp theo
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
                {saving ? "Đang lưu..." : "Lưu bảng giá"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa nhóm bảng giá"
        description={`Bạn có chắc muốn xóa nhóm "${deleteTarget?.title ?? ""}" cùng toàn bộ ${deleteTarget?.rows.length ?? 0} hạng mục báo giá bên trong?`}
        confirmLabel="Xóa nhóm giá"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(bulkDeleteMode)}
        title={
          bulkDeleteMode === "all"
            ? `Xóa toàn bộ ${groups.length} nhóm bảng giá`
            : `Xóa ${selection.selectedCount} nhóm bảng giá đã chọn`
        }
        description={
          bulkDeleteMode === "all"
            ? `Bạn có chắc muốn xóa vĩnh viễn toàn bộ ${groups.length} nhóm bảng giá? Thao tác này không thể hoàn tác.`
            : `Bạn có chắc muốn xóa ${selection.selectedCount} nhóm bảng giá đã chọn? Thao tác này không thể hoàn tác.`
        }
        confirmLabel={
          bulkDeleteMode === "all"
            ? "Xóa tất cả"
            : `Xóa ${selection.selectedCount} nhóm`
        }
        loading={deleting}
        onConfirm={confirmBulkDelete}
        onCancel={() => setBulkDeleteMode(null)}
      />
    </div>
  );
}
