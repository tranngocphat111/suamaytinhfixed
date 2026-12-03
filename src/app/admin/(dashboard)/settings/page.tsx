"use client";

import React, { useEffect, useState } from "react";
import { Save, Check, Loader2, Mail, Send, Info } from "lucide-react";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testingMail, setTestingMail] = useState(false);
  const [mailMsg, setMailMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [hasSmtpPass, setHasSmtpPass] = useState(false);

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
    smtpHost: "smtp.gmail.com",
    smtpPort: 465,
    smtpUser: "",
    smtpPass: "",
  });

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data && data.fullName) {
          setHasSmtpPass(Boolean(data.hasSmtpPass));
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
            smtpHost: data.smtpHost || "smtp.gmail.com",
            smtpPort: Number(data.smtpPort || 465),
            smtpUser: data.smtpUser || "",
            smtpPass: "",
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMailMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const updated = await res.json();
        setHasSmtpPass(Boolean(updated.hasSmtpPass));
        setForm((prev) => ({ ...prev, smtpPass: "" }));
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    setTestingMail(true);
    setMailMsg(null);
    try {
      // Save current settings first if user typed anything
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
          text: data.error || "Không thể gửi email kiểm tra.",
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
        <Loader2 className="h-4 w-4 animate-spin" /> Đang tải cài đặt từ Neon...
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
          STORE &amp; NOTIFICATION SETTINGS · LIVE DB
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
          Cài đặt cửa hàng &amp; Email nhận đặt lịch
        </h1>
        <p className="mt-1 text-sm text-muted">
          Mọi thay đổi được lưu trực tiếp vào Database Neon và đồng bộ ngay lên
          website.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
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
                Tên thương hiệu
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Tagline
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
                Hotline hiển thị
              </label>
              <input
                type="text"
                value={form.hotlineDisplay}
                onChange={(e) =>
                  setForm({ ...form, hotlineDisplay: e.target.value })
                }
                className="h-10 w-full border border-card-border bg-background px-3 font-mono text-sm focus:border-foreground focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Email liên hệ hiển thị ngoài web
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-10 w-full border border-card-border bg-background px-3 text-sm focus:border-foreground focus:outline-none"
              />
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
                Link Zalo OA / Cá nhân
              </label>
              <input
                type="url"
                value={form.zaloUrl}
                onChange={(e) => setForm({ ...form, zaloUrl: e.target.value })}
                className="h-10 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Link Facebook Fanpage
              </label>
              <input
                type="url"
                value={form.facebookUrl}
                onChange={(e) =>
                  setForm({ ...form, facebookUrl: e.target.value })
                }
                className="h-10 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Email nhận thông báo Đặt lịch */}
        <div className="space-y-5 border border-card-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-card-border pb-3">
            <div className="flex items-center gap-2.5">
              <Mail className="h-5 w-5 text-foreground" />
              <div>
                <h2 className="font-display text-xl font-bold text-foreground">
                  2. Email nhận thông báo khi có khách Đặt lịch
                </h2>
                <p className="text-xs text-muted">
                  Tự động gửi chi tiết mã phiếu, SĐT, dòng máy &amp; lỗi về hộp thư
                  ngay khi khách bấm gửi form ngoài website.
                </p>
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 border border-card-border bg-background px-3 py-1.5 font-mono text-xs font-semibold">
              <input
                type="checkbox"
                checked={form.notifyEnabled}
                onChange={(e) =>
                  setForm({ ...form, notifyEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-foreground"
              />
              {form.notifyEnabled ? "Đang bật gửi mail" : "Đang tắt"}
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                Email nhận thông báo đặt lịch (To) *
              </label>
              <input
                type="text"
                value={form.notifyEmail}
                onChange={(e) =>
                  setForm({ ...form, notifyEmail: e.target.value })
                }
                placeholder="VD: sualaptopfixed@gmail.com (nhiều email cách nhau dấu phẩy)"
                className="h-10 w-full border border-card-border bg-background px-3 font-mono text-sm focus:border-foreground focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-muted">
                Có thể nhập nhiều email nhận cùng lúc, ngăn cách bằng dấu phẩy (VD:{" "}
                <code>chu@gmail.com, kythuat@gmail.com</code>).
              </p>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Máy chủ gửi mail (SMTP Host)
              </label>
              <input
                type="text"
                value={form.smtpHost}
                onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
                placeholder="smtp.gmail.com"
                className="h-10 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Cổng SMTP (Port)
              </label>
              <input
                type="number"
                value={form.smtpPort}
                onChange={(e) =>
                  setForm({ ...form, smtpPort: Number(e.target.value) || 465 })
                }
                placeholder="465"
                className="h-10 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Gmail / Tài khoản gửi đi (SMTP User)
              </label>
              <input
                type="email"
                value={form.smtpUser}
                onChange={(e) => setForm({ ...form, smtpUser: e.target.value })}
                placeholder="sualaptopfixed@gmail.com"
                className="h-10 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
                Mật khẩu ứng dụng (App Password){" "}
                {hasSmtpPass && (
                  <span className="text-emerald-600 dark:text-emerald-400">
                    · Đã lưu
                  </span>
                )}
              </label>
              <input
                type="password"
                value={form.smtpPass}
                onChange={(e) => setForm({ ...form, smtpPass: e.target.value })}
                placeholder={
                  hasSmtpPass
                    ? "Để trống để giữ nguyên App Password cũ"
                    : "Nhập 16 ký tự App Password Gmail"
                }
                className="h-10 w-full border border-card-border bg-background px-3 font-mono text-xs focus:border-foreground focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-start gap-2.5 border border-card-border bg-stage/60 p-4 text-xs leading-relaxed text-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
            <div>
              <p className="font-semibold text-foreground">
                Hướng dẫn nhanh dùng Gmail miễn phí (1 phút):
              </p>
              <p className="mt-0.5">
                Vào <strong>Tài khoản Google → Bảo mật → Bật Xác minh 2 bước → Mật khẩu ứng dụng (App Passwords)</strong> → tạo 1 mật khẩu tên <code>FIXED Web</code> → dán chuỗi 16 ký tự vào ô trên rồi bấm <strong>Gửi email test ngay</strong>.
              </p>
            </div>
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
              {testingMail ? "Đang gửi mail test..." : "Lưu & Gửi email test ngay"}
            </button>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-muted">
                {saved
                  ? "✓ Đã lưu vĩnh viễn vào Neon PostgreSQL"
                  : "Kết nối trực tiếp Neon DB"}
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
