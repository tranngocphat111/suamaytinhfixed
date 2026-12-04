"use client";

import React, { useEffect, useState } from "react";
import { Save, Check, Loader2, Mail, Send } from "lucide-react";
import {
  fieldBorderClass,
  isValidEmail,
  isValidEmailList,
  isValidHttpUrl,
} from "@/lib/formValidation";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testingMail, setTestingMail] = useState(false);
  const [mailMsg, setMailMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validateSettings = () => {
    const errs: Record<string, string> = {};
    if (!form.fullName.trim()) {
      errs.fullName = "Vui lòng nhập tên cửa hàng.";
    }
    if (!form.hotlineDisplay.trim()) {
      errs.hotlineDisplay = "Vui lòng nhập số Hotline hiển thị.";
    }
    if (form.email.trim() && !isValidEmail(form.email)) {
      errs.email = "Định dạng email liên hệ không hợp lệ.";
    }
    if (form.zaloUrl.trim() && !isValidHttpUrl(form.zaloUrl)) {
      errs.zaloUrl = "Đường dẫn Zalo cần bắt đầu bằng https:// hoặc http://";
    }
    if (form.facebookUrl.trim() && !isValidHttpUrl(form.facebookUrl)) {
      errs.facebookUrl = "Đường dẫn Facebook cần bắt đầu bằng https:// hoặc http://";
    }
    if (form.notifyEnabled) {
      if (!form.notifyEmail.trim()) {
        errs.notifyEmail = "Vui lòng nhập email nhận thông báo khi có khách đặt lịch.";
      } else if (!isValidEmailList(form.notifyEmail)) {
        errs.notifyEmail = "Có địa chỉ email chưa đúng định dạng (ngăn cách nhiều email bằng dấu phẩy).";
      }
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const [form, setForm] = useState({
    fullName: "",
    tagline: "",
    hotlineDisplay: "",
    zaloUrl: "",
    email: "",
    address: "",
    hoursWeekday: "",
    hoursWeekend: "",
    facebookUrl: "",
    mapsUrl: "",
    notifyEnabled: true,
    notifyEmail: "",
  });

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data && data.fullName) {
          setForm({
            fullName: data.fullName || "",
            tagline: data.tagline || "",
            hotlineDisplay: data.hotlineDisplay || "",
            zaloUrl: data.zaloUrl || "",
            email: data.email || "",
            address: data.address || "",
            hoursWeekday: data.hoursWeekday || "",
            hoursWeekend: data.hoursWeekend || "",
            facebookUrl: data.facebookUrl || "",
            mapsUrl: data.mapsUrl || "",
            notifyEnabled: data.notifyEnabled ?? true,
            notifyEmail: data.notifyEmail || data.email || "",
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateSettings()) return;
    setSaving(true);
    setMailMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    if (!form.notifyEmail.trim()) {
      setFieldErrors((prev) => ({
        ...prev,
        notifyEmail: "Vui lòng nhập địa chỉ email nhận thông báo trước khi gửi thử.",
      }));
      return;
    }
    if (!isValidEmailList(form.notifyEmail)) {
      setFieldErrors((prev) => ({
        ...prev,
        notifyEmail: "Địa chỉ email nhận thông báo chưa đúng định dạng.",
      }));
      return;
    }
    setTestingMail(true);
    setMailMsg(null);
    try {
      await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const res = await fetch("/api/admin/settings/test-email", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setMailMsg({
          type: "err",
          text: data.error || "Chưa thể gửi email thử lúc này.",
        });
      } else {
        setMailMsg({
          type: "ok",
          text: data.message || "Đã gửi email kiểm tra thành công!",
        });
      }
    } catch {
      setMailMsg({ type: "err", text: "Lỗi kết nối máy chủ." });
    } finally {
      setTestingMail(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-16 font-mono text-xs text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Đang tải cài đặt cửa hàng...
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
          CÀI ĐẶT CỬA HÀNG &amp; THÔNG BÁO
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
          Cài đặt cửa hàng &amp; Email nhận đặt lịch
        </h1>
        <p className="mt-1 text-sm text-muted">
          Mọi thay đổi tại đây sẽ được lưu tự động và cập nhật ngay lên website.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Card 1: Thông tin cửa hàng */}
        <div className="space-y-5 border border-card-border bg-card p-6">
          <div className="border-b border-card-border pb-3">
            <h2 className="font-display text-xl font-bold text-foreground">
              1. Thông tin hiển thị cửa hàng
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Tên cửa hàng *
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => {
                  setForm({ ...form, fullName: e.target.value });
                  clearFieldError("fullName");
                }}
                className={`h-10 w-full border bg-background px-3 text-sm focus:outline-none ${fieldBorderClass(fieldErrors.fullName)}`}
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.fullName}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Khẩu hiệu (Slogan)
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Số Hotline hiển thị *
              </label>
              <input
                type="text"
                value={form.hotlineDisplay}
                onChange={(e) => {
                  setForm({ ...form, hotlineDisplay: e.target.value });
                  clearFieldError("hotlineDisplay");
                }}
                className={`h-10 w-full border bg-background px-3 font-mono text-sm focus:outline-none ${fieldBorderClass(fieldErrors.hotlineDisplay)}`}
              />
              {fieldErrors.hotlineDisplay && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.hotlineDisplay}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Email liên hệ hiển thị ngoài web
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  clearFieldError("email");
                }}
                className={`h-10 w-full border bg-background px-3 text-sm focus:outline-none ${fieldBorderClass(fieldErrors.email)}`}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Địa chỉ cửa hàng
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Giờ mở cửa (Thứ 2 – Thứ 7)
              </label>
              <input
                type="text"
                value={form.hoursWeekday}
                onChange={(e) =>
                  setForm({ ...form, hoursWeekday: e.target.value })
                }
                className="h-10 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Giờ mở cửa (Chủ Nhật)
              </label>
              <input
                type="text"
                value={form.hoursWeekend}
                onChange={(e) =>
                  setForm({ ...form, hoursWeekend: e.target.value })
                }
                className="h-10 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Đường dẫn Zalo
              </label>
              <input
                type="url"
                value={form.zaloUrl}
                onChange={(e) => {
                  setForm({ ...form, zaloUrl: e.target.value });
                  clearFieldError("zaloUrl");
                }}
                className={`h-10 w-full border bg-background px-3 font-mono text-xs focus:outline-none ${fieldBorderClass(fieldErrors.zaloUrl)}`}
              />
              {fieldErrors.zaloUrl && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.zaloUrl}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Đường dẫn Facebook Fanpage
              </label>
              <input
                type="url"
                value={form.facebookUrl}
                onChange={(e) => {
                  setForm({ ...form, facebookUrl: e.target.value });
                  clearFieldError("facebookUrl");
                }}
                className={`h-10 w-full border bg-background px-3 font-mono text-xs focus:outline-none ${fieldBorderClass(fieldErrors.facebookUrl)}`}
              />
              {fieldErrors.facebookUrl && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.facebookUrl}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Card 2: Email nhận thông báo Đặt lịch — Gọn gàng chỉ cho chủ cửa hàng */}
        <div className="space-y-5 border border-card-border bg-card p-6">
          <div className="flex items-center justify-between gap-4 border-b border-card-border pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Mail className="h-5 w-5 shrink-0 text-foreground" />
              <h2 className="font-display text-xl font-bold text-foreground">
                2. Email nhận thông báo khi có khách Đặt lịch
              </h2>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={form.notifyEnabled}
              onClick={() =>
                setForm({ ...form, notifyEnabled: !form.notifyEnabled })
              }
              className={`inline-flex w-36 shrink-0 items-center justify-between gap-2 border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                form.notifyEnabled
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-card-border bg-stage text-muted"
              }`}
            >
              <span>{form.notifyEnabled ? "Đang bật" : "Đang tắt"}</span>
              <span
                className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                  form.notifyEnabled ? "bg-emerald-600" : "bg-muted/40"
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 rounded-full bg-white transition-transform ${
                    form.notifyEnabled ? "translate-x-3.5" : "translate-x-0.5"
                  }`}
                />
              </span>
            </button>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
              Địa chỉ Email nhận thông báo *
            </label>
            <input
              type="text"
              value={form.notifyEmail}
              onChange={(e) => {
                setForm({ ...form, notifyEmail: e.target.value });
                clearFieldError("notifyEmail");
              }}
              placeholder="VD: sualaptopfixed@gmail.com"
              className={`h-11 w-full border bg-background px-3.5 font-mono text-sm focus:outline-none ${fieldBorderClass(fieldErrors.notifyEmail)}`}
            />
            {fieldErrors.notifyEmail && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {fieldErrors.notifyEmail}
              </p>
            )}
            <p className="mt-1.5 text-xs text-muted">
              Muốn gửi đồng thời cho nhiều người, bạn chỉ cần nhập cách nhau bằng
              dấu phẩy (VD: <code>chu@gmail.com, kythuat@gmail.com</code>).
            </p>
          </div>

          {mailMsg && (
            <div
              className={`border px-4 py-3 text-xs font-medium ${
                mailMsg.type === "ok"
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-400"
              }`}
            >
              {mailMsg.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-card-border pt-4">
            <button
              type="button"
              disabled={testingMail}
              onClick={handleTestEmail}
              className="inline-flex items-center gap-2 border border-foreground bg-background px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-primary-solid hover:text-primary-solid-text disabled:opacity-60"
            >
              {testingMail ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              {testingMail ? "Đang gửi mail thử..." : "Gửi email thử ngay"}
            </button>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-muted">
                {saved ? "✓ Đã lưu và đồng bộ lên website" : "Tự động lưu & đồng bộ"}
              </span>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 bg-primary-solid px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text disabled:opacity-60"
              >
                {saved ? (
                  <>
                    <Check className="h-4 w-4" /> Đã lưu
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />{" "}
                    {saving ? "Đang lưu..." : "Lưu tất cả cài đặt"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
