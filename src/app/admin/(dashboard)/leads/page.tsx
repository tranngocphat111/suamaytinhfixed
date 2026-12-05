"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Phone,
  MessageCircle,
  X,
  Check,
  Plus,
  Copy,
  Trash2,
  Loader2,
} from "lucide-react";
import type { LeadStatus } from "@/lib/types";
import { AdminPagination } from "@/components/admin/AdminPagination";
import {
  BulkActionBar,
  TableCheckbox,
  useTableSelection,
} from "@/components/admin/BulkSelectBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { fieldBorderClass, isValidEmail, isValidVnPhone } from "@/lib/formValidation";

interface DbLead {
  id: string;
  code: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  deviceType: string;
  source: string;
  timeSlot: string;
  issue: string;
  status: LeadStatus;
  technicianNote: string;
}

const STATUSES: ("Tất cả" | LeadStatus)[] = [
  "Tất cả",
  "Mới",
  "Đã liên hệ",
  "Đang sửa",
  "Hoàn thành",
  "Hủy",
];

const STATUS_STYLE: Record<
  LeadStatus,
  { badge: string; dot: string; cardBorder: string }
> = {
  Mới: {
    badge:
      "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300",
    dot: "bg-rose-500",
    cardBorder: "border-l-4 border-l-rose-500",
  },
  "Đã liên hệ": {
    badge:
      "border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300",
    dot: "bg-sky-500",
    cardBorder: "border-l-4 border-l-sky-500",
  },
  "Đang sửa": {
    badge:
      "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300",
    dot: "bg-amber-500",
    cardBorder: "border-l-4 border-l-amber-500",
  },
  "Hoàn thành": {
    badge:
      "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-emerald-500",
    cardBorder: "border-l-4 border-l-emerald-500",
  },
  Hủy: {
    badge:
      "border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400",
    dot: "bg-slate-400",
    cardBorder: "border-l-4 border-l-slate-400",
  },
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<DbLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"Tất cả" | LeadStatus>("Tất cả");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedTicket, setCopiedTicket] = useState(false);

  const [creating, setCreating] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<DbLead | null>(null);
  const [bulkDeleteMode, setBulkDeleteMode] = useState<"selected" | "all" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [newLead, setNewLead] = useState({
    customerName: "",
    phone: "",
    email: "",
    address: "Tại cửa hàng 243 Tân Sơn Nhì",
    deviceType: "Laptop",
    timeSlot: "Khách ghé trực tiếp",
    issue: "",
    technicianNote: "",
  });

  const loadLeads = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/leads");
      if (res.ok) {
        const data = await res.json();
        setLeads(data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== "Tất cả" && l.status !== statusFilter) return false;
      if (
        q &&
        !l.customerName.toLowerCase().includes(q) &&
        !l.phone.toLowerCase().includes(q) &&
        !(l.email || "").toLowerCase().includes(q) &&
        !l.issue.toLowerCase().includes(q) &&
        !l.code.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [leads, statusFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const selection = useTableSelection(
    paginated.map((l) => l.id),
    filtered.map((l) => l.id)
  );

  const selectedLead = leads.find((l) => l.id === selectedId) ?? null;

  const openDetail = (lead: DbLead) => {
    setSelectedId(lead.id);
    setNoteDraft(lead.technicianNote);
    setSavedNotice(false);
    setCopiedTicket(false);
  };

  const updateStatus = async (id: string, status: LeadStatus) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  };

  const saveNote = async () => {
    if (!selectedId) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/leads/${selectedId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ technicianNote: noteDraft }),
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) =>
            l.id === selectedId ? { ...l, technicianNote: noteDraft } : l
          )
        );
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2000);
      }
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteLead = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/leads/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== deleteTarget.id));
        if (selectedId === deleteTarget.id) setSelectedId(null);
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  const confirmBulkDeleteLeads = async () => {
    if (!bulkDeleteMode) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/admin/leads", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          bulkDeleteMode === "all"
            ? { deleteAll: true }
            : { ids: selection.selectedIds }
        ),
      });
      if (res.ok) {
        if (bulkDeleteMode === "all") {
          setLeads([]);
          setSelectedId(null);
        } else {
          const removed = new Set(selection.selectedIds);
          setLeads((prev) => prev.filter((l) => !removed.has(l.id)));
          if (selectedId && removed.has(selectedId)) setSelectedId(null);
        }
        selection.clearSelection();
        setBulkDeleteMode(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  const copyTicketInfo = (lead: DbLead) => {
    const text = `[PHIẾU NHẬN MÁY FIXED] ${lead.code}\nKhách: ${lead.customerName} (${lead.phone})\nThiết bị: ${lead.deviceType}\nTình trạng: ${lead.issue}\nGhi chú KT: ${noteDraft || lead.technicianNote}\nTrạng thái: ${lead.status}`;
    navigator.clipboard?.writeText(text);
    setCopiedTicket(true);
    setTimeout(() => setCopiedTicket(false), 2000);
  };

  const clearFormError = (key: string) => {
    setFormErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!newLead.customerName.trim()) {
      errs.customerName = "Vui lòng nhập tên khách hàng.";
    }
    if (!newLead.phone.trim()) {
      errs.phone = "Vui lòng nhập số điện thoại khách hàng.";
    } else if (!isValidVnPhone(newLead.phone)) {
      errs.phone = "Số điện thoại chưa đúng định dạng (VD: 0909 450 122).";
    }
    if (newLead.email.trim() && !isValidEmail(newLead.email)) {
      errs.email = "Định dạng email chưa đúng (VD: khach@gmail.com).";
    }
    if (!newLead.issue.trim()) {
      errs.issue = "Vui lòng mô tả tình trạng máy hoặc yêu cầu sửa.";
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setFormErrors({});
    setSaving(true);
    try {
      const res = await fetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLead),
      });
      if (res.ok) {
        const created = await res.json();
        setLeads((prev) => [created, ...prev]);
        setCreating(false);
        setNewLead({
          customerName: "",
          phone: "",
          email: "",
          address: "Tại cửa hàng 243 Tân Sơn Nhì",
          deviceType: "Laptop",
          timeSlot: "Khách ghé trực tiếp",
          issue: "",
          technicianNote: "",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            QUẢN LÝ ĐẶT LỊCH &amp; PHIẾU NHẬN MÁY
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Quản lý Đặt lịch &amp; Phiếu nhận máy
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormErrors({});
            setCreating(true);
          }}
          className="inline-flex items-center gap-2 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Tạo phiếu nhận máy
        </button>
      </div>

      {/* Status KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["Mới", "Đã liên hệ", "Đang sửa", "Hoàn thành"] as LeadStatus[]).map(
          (st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`border p-4 text-left transition-colors ${STATUS_STYLE[st].cardBorder} ${
                statusFilter === st
                  ? "border-foreground bg-stage"
                  : "border-card-border bg-card hover:border-foreground/40"
              }`}
            >
              <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase text-muted">
                <span className={`h-2 w-2 rounded-full ${STATUS_STYLE[st].dot}`} />
                {st}
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
                {leads.filter((l) => l.status === st).length}
              </p>
            </button>
          )
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col justify-between gap-4 border border-card-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`rounded-full border px-3.5 py-1 font-mono text-xs transition-colors ${
                statusFilter === st
                  ? "border-foreground bg-primary-solid text-primary-solid-text"
                  : "border-card-border bg-background text-muted hover:text-foreground"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center border border-card-border bg-background px-3 focus-within:border-foreground lg:w-80">
          <Search className="h-4 w-4 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm tên, SĐT, mã phiếu..."
            className="h-9 w-full bg-transparent px-2 text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
        </div>
      </div>

      {/* Leads Table */}
      <div className="overflow-x-auto border border-card-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 font-mono text-xs text-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Đang tải danh sách phiếu...
          </div>
        ) : (
          <>
            <BulkActionBar
              selectedCount={selection.selectedCount}
              filteredCount={filtered.length}
              totalCount={leads.length}
              itemLabel="phiếu"
              onSelectAllFiltered={selection.selectAllFiltered}
              onClearSelection={selection.clearSelection}
              onDeleteSelected={() => setBulkDeleteMode("selected")}
              onDeleteAll={() => setBulkDeleteMode("all")}
              disabled={deleting}
            />
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-card-border bg-stage font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                  <th className="w-11 px-4 py-3">
                    <TableCheckbox
                      checked={selection.allPageSelected}
                      indeterminate={selection.somePageSelected}
                      disabled={paginated.length === 0}
                      ariaLabel="Chọn tất cả phiếu trên trang này"
                      onChange={selection.togglePage}
                    />
                  </th>
                  <th className="px-4 py-3">Mã / Thời gian</th>
                  <th className="px-4 py-3">Khách hàng</th>
                  <th className="px-4 py-3">Thiết bị &amp; Nguồn</th>
                  <th className="px-4 py-3">Mô tả lỗi / Nhu cầu</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {paginated.map((lead) => {
                  const style = STATUS_STYLE[lead.status] ?? STATUS_STYLE["Mới"];
                  const checked = selection.isSelected(lead.id);
                  return (
                    <tr
                      key={lead.id}
                      className={`transition-colors hover:bg-stage/40 ${checked ? "bg-stage/55" : ""}`}
                    >
                      <td className="px-4 py-3.5 align-top">
                        <TableCheckbox
                          checked={checked}
                          ariaLabel={`Chọn phiếu ${lead.code}`}
                          onChange={() => selection.toggleOne(lead.id)}
                        />
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-mono text-xs font-bold text-foreground">
                          {lead.code}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted">
                          {formatDate(lead.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-semibold text-foreground">
                          {lead.customerName}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-muted">
                          {lead.phone}
                        </p>
                        {lead.email && (
                          <p className="font-mono text-[11px] text-muted">
                            {lead.email}
                          </p>
                        )}
                        <p className="text-xs text-muted">{lead.address}</p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-medium text-foreground">
                          {lead.deviceType} · {lead.timeSlot}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {lead.source}
                        </p>
                      </td>
                      <td className="max-w-xs px-4 py-3.5 align-top">
                        <p className="line-clamp-2 text-foreground/85">
                          {lead.issue}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <CustomSelect
                          size="sm"
                          value={lead.status}
                          onChange={(val) =>
                            updateStatus(lead.id, val as LeadStatus)
                          }
                          options={[
                            "Mới",
                            "Đã liên hệ",
                            "Đang sửa",
                            "Hoàn thành",
                            "Hủy",
                          ]}
                          className="w-36"
                          triggerClassName={`font-mono text-xs font-semibold ${style.badge}`}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetail(lead)}
                            className="border border-card-border bg-background px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-foreground hover:border-foreground"
                          >
                            Chi tiết
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(lead)}
                            title="Xóa phiếu"
                            className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-red-500 hover:text-red-500"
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
            <AdminPagination
              totalItems={filtered.length}
              page={safePage}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </>
        )}
      </div>

      {/* Lead Detail Modal */}
      {selectedLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="w-full max-w-2xl border border-card-border bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-card-border pb-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-muted">
                  {selectedLead.code} · {formatDate(selectedLead.createdAt)}
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-foreground">
                  {selectedLead.customerName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="flex h-9 w-9 items-center justify-center border border-card-border text-muted hover:border-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 gap-3 border border-card-border bg-background p-4 sm:grid-cols-2">
                <div>
                  <span className="font-mono text-[11px] uppercase text-muted">
                    Số điện thoại
                  </span>
                  <p className="mt-0.5 font-mono text-base font-bold text-foreground">
                    {selectedLead.phone}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[11px] uppercase text-muted">
                    Email nhận phiếu hẹn
                  </span>
                  <p className="mt-0.5 font-mono text-xs text-foreground">
                    {selectedLead.email || "Chưa cung cấp"}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[11px] uppercase text-muted">
                    Khung giờ &amp; Thiết bị
                  </span>
                  <p className="mt-0.5 font-medium text-foreground">
                    {selectedLead.deviceType} · {selectedLead.timeSlot}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[11px] uppercase text-muted">
                    Địa chỉ &amp; Nguồn yêu cầu
                  </span>
                  <p className="mt-0.5 text-foreground">
                    {selectedLead.address} — {selectedLead.source}
                  </p>
                </div>
              </div>

              <div>
                <span className="font-mono text-xs uppercase tracking-wider text-muted">
                  Nội dung khách hàng gửi
                </span>
                <p className="mt-1.5 border border-card-border bg-background p-3.5 leading-relaxed text-foreground">
                  {selectedLead.issue}
                </p>
              </div>

              <div>
                <label className="font-mono text-xs uppercase tracking-wider text-muted">
                  Ghi chú kỹ thuật viên / Kết quả báo giá
                </label>
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  className="mt-1.5 w-full border border-card-border bg-background p-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-card-border pt-4">
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`tel:${selectedLead.phone.replace(/\s+/g, "")}`}
                    className="inline-flex items-center gap-1.5 border border-card-border bg-background px-3.5 py-2 font-mono text-xs uppercase text-foreground hover:border-foreground"
                  >
                    <Phone className="h-3.5 w-3.5" /> Gọi khách
                  </a>
                  <a
                    href={`https://zalo.me/${selectedLead.phone.replace(/\s+/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-card-border bg-background px-3.5 py-2 font-mono text-xs uppercase text-foreground hover:border-foreground"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> Zalo
                  </a>
                  <button
                    type="button"
                    onClick={() => copyTicketInfo(selectedLead)}
                    className="inline-flex items-center gap-1.5 border border-card-border bg-background px-3.5 py-2 font-mono text-xs uppercase text-foreground hover:border-foreground"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedTicket ? "Đã chép phiếu" : "Chép phiếu"}
                  </button>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={saveNote}
                  className="inline-flex items-center gap-1.5 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text disabled:opacity-60"
                >
                  {savedNotice ? (
                    <>
                      <Check className="h-4 w-4" /> Đã lưu vào DB
                    </>
                  ) : saving ? (
                    "Đang lưu..."
                  ) : (
                    "Lưu ghi chú"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Walk-In Ticket Creation Modal */}
      {creating && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setCreating(false)}
        >
          <form
            onSubmit={handleCreateLead}
            noValidate
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl border border-card-border bg-card p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-card-border pb-3">
              <h2 className="font-display text-2xl font-extrabold text-foreground">
                Lập phiếu nhận máy tại quầy
              </h2>
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="flex h-8 w-8 items-center justify-center border border-card-border"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-xs uppercase text-muted">
                  Tên khách hàng *
                </label>
                <input
                  type="text"
                  value={newLead.customerName}
                  onChange={(e) => {
                    setNewLead({ ...newLead, customerName: e.target.value });
                    clearFormError("customerName");
                  }}
                  placeholder="Nguyễn Văn A"
                  className={`h-10 w-full border bg-background px-3 text-sm focus:outline-none ${fieldBorderClass(formErrors.customerName)}`}
                />
                {formErrors.customerName && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {formErrors.customerName}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block font-mono text-xs uppercase text-muted">
                  Số điện thoại *
                </label>
                <input
                  type="tel"
                  value={newLead.phone}
                  onChange={(e) => {
                    setNewLead({ ...newLead, phone: e.target.value });
                    clearFormError("phone");
                  }}
                  placeholder="0909 xxx xxx"
                  className={`h-10 w-full border bg-background px-3 font-mono text-sm focus:outline-none ${fieldBorderClass(formErrors.phone)}`}
                />
                {formErrors.phone && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {formErrors.phone}
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-xs uppercase text-muted">
                  Email khách (tùy chọn — tự động gửi phiếu hẹn nếu nhập)
                </label>
                <input
                  type="email"
                  value={newLead.email}
                  onChange={(e) => {
                    setNewLead({ ...newLead, email: e.target.value });
                    clearFormError("email");
                  }}
                  placeholder="khach@gmail.com"
                  className={`h-10 w-full border bg-background px-3 text-sm focus:outline-none ${fieldBorderClass(formErrors.email)}`}
                />
                {formErrors.email && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {formErrors.email}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block font-mono text-xs uppercase text-muted">
                  Loại thiết bị
                </label>
                <CustomSelect
                  value={newLead.deviceType}
                  onChange={(val) =>
                    setNewLead({ ...newLead, deviceType: val })
                  }
                  options={[
                    { value: "Laptop", label: "Laptop" },
                    { value: "iMac/Macbook", label: "MacBook / iMac" },
                    { value: "Máy tính bàn", label: "Máy tính bàn (PC)" },
                  ]}
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-xs uppercase text-muted">
                  Địa chỉ / Nguồn
                </label>
                <input
                  type="text"
                  value={newLead.address}
                  onChange={(e) =>
                    setNewLead({ ...newLead, address: e.target.value })
                  }
                  className="h-10 w-full border border-card-border bg-background px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-xs uppercase text-muted">
                  Tình trạng máy &amp; yêu cầu sửa *
                </label>
                <textarea
                  rows={3}
                  value={newLead.issue}
                  onChange={(e) => {
                    setNewLead({ ...newLead, issue: e.target.value });
                    clearFormError("issue");
                  }}
                  placeholder="VD: Dell Latitude 5420 không lên nguồn, nhận kèm sạc zin..."
                  className={`w-full border bg-background p-3 text-sm focus:outline-none ${fieldBorderClass(formErrors.issue)}`}
                />
                {formErrors.issue && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {formErrors.issue}
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-xs uppercase text-muted">
                  Ghi chú kỹ thuật / Báo giá dự kiến
                </label>
                <input
                  type="text"
                  value={newLead.technicianNote}
                  onChange={(e) =>
                    setNewLead({ ...newLead, technicianNote: e.target.value })
                  }
                  placeholder="VD: Khách đồng ý báo giá 450.000đ, hẹn trả 17h..."
                  className="h-10 w-full border border-card-border bg-background px-3 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-card-border pt-4">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="border border-card-border px-4 py-2 font-mono text-xs uppercase text-muted"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-primary-solid px-5 py-2 font-mono text-xs font-semibold uppercase text-primary-solid-text disabled:opacity-60"
              >
                {saving ? "Đang lưu..." : "Tạo phiếu ngay"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa phiếu tiếp nhận"
        description={`Bạn có chắc muốn xóa phiếu ${deleteTarget?.code ?? ""} của khách hàng "${deleteTarget?.customerName ?? ""}"?`}
        confirmLabel="Xóa phiếu"
        loading={deleting}
        onConfirm={confirmDeleteLead}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(bulkDeleteMode)}
        title={
          bulkDeleteMode === "all"
            ? `Xóa toàn bộ ${leads.length} phiếu tiếp nhận`
            : `Xóa ${selection.selectedCount} phiếu đã chọn`
        }
        description={
          bulkDeleteMode === "all"
            ? `Bạn có chắc muốn xóa vĩnh viễn toàn bộ ${leads.length} phiếu đặt lịch và tiếp nhận máy? Thao tác này không thể hoàn tác.`
            : `Bạn có chắc muốn xóa ${selection.selectedCount} phiếu đã chọn? Thao tác này không thể hoàn tác.`
        }
        confirmLabel={
          bulkDeleteMode === "all" ? "Xóa tất cả" : `Xóa ${selection.selectedCount} phiếu`
        }
        loading={deleting}
        onConfirm={confirmBulkDeleteLeads}
        onCancel={() => setBulkDeleteMode(null)}
      />
    </div>
  );
}
