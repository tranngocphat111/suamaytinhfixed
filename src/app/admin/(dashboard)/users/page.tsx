"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Shield,
  PenTool,
  Lock,
  Unlock,
  Loader2,
  KeyRound,
  Eye,
  EyeOff,
  Copy,
  Check,
  RefreshCw,
} from "lucide-react";
import {
  BulkActionBar,
  TableCheckbox,
  useTableSelection,
} from "@/components/admin/BulkSelectBar";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { fieldBorderClass, isValidEmail } from "@/lib/formValidation";

interface StaffAccount {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "EDITOR";
  active: boolean;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<StaffAccount[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffAccount | null>(null);
  const [bulkDeleteMode, setBulkDeleteMode] = useState<"selected" | "all" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedCreds, setCopiedCreds] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "EDITOR" as "ADMIN" | "EDITOR",
    active: true,
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      if (!res.ok) throw new Error("Không tải được danh sách tài khoản.");
      const data = await res.json();
      setUsers(data.users || []);
      setCurrentUserId(data.currentUserId || "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi kết nối server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const deletableUserIds = useMemo(
    () => users.filter((u) => u.id !== currentUserId).map((u) => u.id),
    [users, currentUserId]
  );

  const selection = useTableSelection(deletableUserIds, deletableUserIds);

  const generateQuickPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    let rand = "";
    for (let i = 0; i < 6; i++) {
      rand += chars[Math.floor(Math.random() * chars.length)];
    }
    const nextPass = `Fixed@${rand}`;
    setForm((prev) => ({ ...prev, password: nextPass }));
    setShowPassword(true);
    setCopiedCreds(false);
  };

  const copyCredentials = () => {
    if (!form.email || !form.password) return;
    const text = `Thông tin đăng nhập Fixed:\nEmail: ${form.email}\nMật khẩu: ${form.password}`;
    navigator.clipboard?.writeText(text);
    setCopiedCreds(true);
    setTimeout(() => setCopiedCreds(false), 2000);
  };

  const openCreate = () => {
    setEditingId(null);
    setError("");
    setFieldErrors({});
    setShowPassword(true);
    setCopiedCreds(false);
    setForm({
      name: "",
      email: "",
      password: "",
      role: "EDITOR",
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (u: StaffAccount) => {
    setEditingId(u.id);
    setError("");
    setFieldErrors({});
    setShowPassword(false);
    setCopiedCreds(false);
    setForm({
      name: u.name,
      email: u.email,
      password: "",
      role: u.role,
      active: u.active,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim()) {
      errs.name = "Vui lòng nhập họ tên hiển thị.";
    }
    if (!form.email.trim()) {
      errs.email = "Vui lòng nhập địa chỉ email đăng nhập.";
    } else if (!isValidEmail(form.email)) {
      errs.email = "Định dạng email không hợp lệ (VD: nhanvien@gmail.com).";
    }
    if (!editingId) {
      if (!form.password) {
        errs.password = "Vui lòng nhập mật khẩu đăng nhập.";
      } else if (form.password.length < 6) {
        errs.password = "Mật khẩu cần ít nhất 6 ký tự.";
      }
    } else if (form.password && form.password.length < 6) {
      errs.password = "Mật khẩu mới cần ít nhất 6 ký tự.";
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    setError("");
    try {
      const res = await fetch(
        editingId ? `/api/admin/users/${editingId}` : "/api/admin/users",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể lưu tài khoản.");
      await loadUsers();
      setModalOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi lưu tài khoản.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (u: StaffAccount) => {
    if (u.id === currentUserId) return;
    setError("");
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !u.active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể cập nhật.");
      setUsers((prev) => prev.map((x) => (x.id === u.id ? data : x)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi cập nhật trạng thái.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleteTarget.id === currentUserId) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể xóa tài khoản.");
      setUsers((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi xóa tài khoản.");
    } finally {
      setDeleting(false);
    }
  };

  const confirmBulkDelete = async () => {
    if (!bulkDeleteMode) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          bulkDeleteMode === "all"
            ? { deleteAll: true }
            : { ids: selection.selectedIds }
        ),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể xóa danh sách tài khoản.");
      if (bulkDeleteMode === "all") {
        setUsers((prev) => prev.filter((x) => x.id === currentUserId));
      } else {
        const removed = new Set(selection.selectedIds);
        setUsers((prev) => prev.filter((x) => !removed.has(x.id)));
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
            QUẢN LÝ NHÂN SỰ &amp; PHÂN QUYỀN
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Quản lý Tài khoản &amp; Phân quyền
          </h1>
          <p className="mt-1 text-sm text-muted">
            Tạo tài khoản cho cộng tác viên đăng bài (<strong>Editor</strong> —
            chỉ thấy &amp; thao tác mục Blog) hoặc quản trị viên (
            <strong>Admin</strong> — toàn quyền hệ thống).
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex shrink-0 items-center gap-2 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Tạo tài khoản mới
        </button>
      </div>

      {/* Role Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="border border-card-border bg-card p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center border border-foreground bg-primary-solid text-primary-solid-text">
              <Shield className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                ADMIN — Toàn quyền ({users.filter((u) => u.role === "ADMIN").length})
              </p>
              <p className="text-xs text-muted">
                Quản lý Lịch hẹn, Dịch vụ, Bảng giá, Sản phẩm, Blog, Tài khoản &amp; Cài đặt Email.
              </p>
            </div>
          </div>
        </div>

        <div className="border border-card-border bg-card p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center border border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-400">
              <PenTool className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                EDITOR — Người đăng bài ({users.filter((u) => u.role === "EDITOR").length})
              </p>
              <p className="text-xs text-muted">
                Giao diện gọn riêng chỉ hiển thị mục Blog &amp; Upload ảnh. Ẩn &amp; chặn hoàn toàn các tab quản trị khác.
              </p>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Accounts Table */}
      <div className="overflow-x-auto border border-card-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 font-mono text-xs text-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Đang tải danh sách tài khoản...
          </div>
        ) : (
          <>
          <BulkActionBar
            selectedCount={selection.selectedCount}
            filteredCount={deletableUserIds.length}
            totalCount={deletableUserIds.length}
            itemLabel="tài khoản khác"
            onSelectAllFiltered={selection.selectAllFiltered}
            onClearSelection={selection.clearSelection}
            onDeleteSelected={() => setBulkDeleteMode("selected")}
            onDeleteAll={() => setBulkDeleteMode("all")}
            disabled={deleting}
          />
          <table className="w-full min-w-[800px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-card-border bg-stage font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                <th className="w-11 px-4 py-3">
                  <TableCheckbox
                    checked={selection.allPageSelected}
                    indeterminate={selection.somePageSelected}
                    disabled={deletableUserIds.length === 0}
                    ariaLabel="Chọn tất cả tài khoản khác"
                    onChange={selection.togglePage}
                  />
                </th>
                <th className="px-4 py-3">Tài khoản</th>
                <th className="px-4 py-3">Vai trò</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Ngày tạo</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border">
              {users.map((u) => {
                const isSelf = u.id === currentUserId;
                const checked = !isSelf && selection.isSelected(u.id);
                return (
                  <tr key={u.id} className={`hover:bg-stage/40 ${checked ? "bg-stage/55" : ""}`}>
                    <td className="px-4 py-3.5">
                      <TableCheckbox
                        checked={checked}
                        disabled={isSelf}
                        ariaLabel={`Chọn tài khoản ${u.name}`}
                        onChange={() => selection.toggleOne(u.id)}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground">{u.name}</p>
                        {isSelf && (
                          <span className="border border-card-border bg-stage px-1.5 py-0.5 font-mono text-[10px] uppercase text-muted">
                            Bạn
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-xs text-muted">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      {u.role === "ADMIN" ? (
                        <span className="inline-flex items-center gap-1.5 border border-foreground bg-primary-solid px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-primary-solid-text">
                          <Shield className="h-3 w-3" /> Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 border border-blue-500/35 bg-blue-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-blue-700 dark:text-blue-400">
                          <PenTool className="h-3 w-3" /> Người đăng bài
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => handleToggleActive(u)}
                        className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-xs uppercase disabled:cursor-not-allowed disabled:opacity-60 ${
                          u.active
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            : "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-400"
                        }`}
                      >
                        {u.active ? (
                          <>
                            <Unlock className="h-3 w-3" /> Hoạt động
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" /> Đã khóa
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-muted">
                      {new Date(u.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                          title="Chỉnh sửa / Đổi mật khẩu"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(u)}
                            className="flex h-8 w-8 items-center justify-center border border-card-border bg-background text-muted hover:border-red-500 hover:text-red-500"
                            title="Xóa tài khoản"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </>
        )}
      </div>

      {/* Create / Edit Modal — ZERO backdrop blur */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            noValidate
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg border border-card-border bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-card-border px-6 py-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  {editingId ? "Cập nhật tài khoản" : "Thêm nhân sự mới"}
                </span>
                <h2 className="font-display text-2xl font-extrabold text-foreground">
                  {editingId ? form.name : "Tạo tài khoản đăng bài / Admin"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center border border-card-border text-muted hover:border-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <label className="mb-1 block font-mono text-xs uppercase text-muted">
                  Họ tên hiển thị *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    clearFieldError("name");
                  }}
                  placeholder="VD: Nguyễn Văn A (CTV Content)"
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
                  Email đăng nhập *
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value });
                    clearFieldError("email");
                  }}
                  placeholder="ctv@suamaytinhfixed.com"
                  className={`h-10 w-full border bg-background px-3 font-mono text-sm focus:outline-none ${fieldBorderClass(fieldErrors.email)}`}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 font-mono text-xs uppercase text-muted">
                    <KeyRound className="h-3.5 w-3.5" />
                    {editingId
                      ? "Đặt lại mật khẩu mới (để trống nếu giữ nguyên)"
                      : "Mật khẩu đăng nhập * (tối thiểu 6 ký tự)"}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      generateQuickPassword();
                      clearFieldError("password");
                    }}
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-foreground underline underline-offset-4 hover:opacity-75"
                  >
                    <RefreshCw className="h-3 w-3" /> Tạo mật khẩu nhanh
                  </button>
                </div>
                <div className={`flex items-center border bg-background ${fieldBorderClass(fieldErrors.password)}`}>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => {
                      setForm({ ...form, password: e.target.value });
                      setCopiedCreds(false);
                      clearFieldError("password");
                    }}
                    placeholder={
                      editingId
                        ? "Nhập mật khẩu mới nếu muốn cấp lại..."
                        : "Nhập mật khẩu..."
                    }
                    className="h-10 w-full bg-transparent px-3 font-mono text-sm text-foreground focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    className="flex h-10 w-10 shrink-0 items-center justify-center text-muted hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {fieldErrors.password}
                  </p>
                )}
                {form.password && form.email && (
                  <div className="mt-2 flex items-center justify-between border border-card-border bg-stage/60 px-3 py-1.5">
                    <span className="text-[11px] text-muted">
                      Gửi nhanh thông tin đăng nhập cho nhân viên:
                    </span>
                    <button
                      type="button"
                      onClick={copyCredentials}
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-foreground hover:underline"
                    >
                      {copiedCreds ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" /> Đã sao chép
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Sao chép TK &amp; MK
                        </>
                      )}
                    </button>
                  </div>
                )}
                {editingId && !form.password && (
                  <p className="mt-1.5 text-[11px] text-muted">
                    Vì lý do bảo mật, mật khẩu cũ được mã hóa một chiều nên không hiển thị lại. Nếu nhân viên quên mật khẩu, bạn chỉ cần nhập mật khẩu mới hoặc bấm <strong>Tạo mật khẩu nhanh</strong> để cấp lại.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-xs uppercase text-muted">
                  Phân quyền *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, role: "EDITOR" })}
                    disabled={editingId === currentUserId}
                    className={`border p-3 text-left transition-colors ${
                      form.role === "EDITOR"
                        ? "border-foreground bg-primary-solid text-primary-solid-text"
                        : "border-card-border bg-background text-foreground hover:border-foreground/50"
                    }`}
                  >
                    <p className="font-mono text-xs font-bold uppercase">
                      Editor (Đăng bài)
                    </p>
                    <p className="mt-1 text-[11px] opacity-80">
                      Chỉ truy cập &amp; viết bài Blog
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, role: "ADMIN" })}
                    className={`border p-3 text-left transition-colors ${
                      form.role === "ADMIN"
                        ? "border-foreground bg-primary-solid text-primary-solid-text"
                        : "border-card-border bg-background text-foreground hover:border-foreground/50"
                    }`}
                  >
                    <p className="font-mono text-xs font-bold uppercase">
                      Admin (Toàn quyền)
                    </p>
                    <p className="mt-1 text-[11px] opacity-80">
                      Đầy đủ mọi chức năng hệ thống
                    </p>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-card-border bg-stage/50 px-6 py-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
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
                {saving ? "Đang lưu..." : editingId ? "Lưu thay đổi" : "Tạo tài khoản"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa tài khoản nhân sự"
        description={`Bạn có chắc muốn xóa vĩnh viễn tài khoản "${deleteTarget?.name ?? ""}" (${deleteTarget?.email ?? ""})?`}
        confirmLabel="Xóa tài khoản"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(bulkDeleteMode)}
        title={
          bulkDeleteMode === "all"
            ? `Xóa toàn bộ ${deletableUserIds.length} tài khoản khác`
            : `Xóa ${selection.selectedCount} tài khoản đã chọn`
        }
        description={
          bulkDeleteMode === "all"
            ? `Bạn có chắc muốn xóa vĩnh viễn toàn bộ ${deletableUserIds.length} tài khoản nhân sự khác (tài khoản Admin bạn đang đăng nhập sẽ được giữ lại an toàn)?`
            : `Bạn có chắc muốn xóa vĩnh viễn ${selection.selectedCount} tài khoản đã chọn? Thao tác này không thể hoàn tác.`
        }
        confirmLabel={
          bulkDeleteMode === "all" ? "Xóa tất cả" : `Xóa ${selection.selectedCount} tài khoản`
        }
        loading={deleting}
        onConfirm={confirmBulkDelete}
        onCancel={() => setBulkDeleteMode(null)}
      />
    </div>
  );
}
