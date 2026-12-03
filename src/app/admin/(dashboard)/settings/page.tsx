"use client";

import React, { useEffect, useState } from "react";
import { Save, Check, Loader2 } from "lucide-react";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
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
  });

  useEffect(() => {
    fetch("/api/admin/settings")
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
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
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

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-16 font-mono text-xs text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Đang tải cài đặt từ Neon...
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
          STORE CONFIGURATION · LIVE DB
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
          Cài đặt cửa hàng Fixed
        </h1>
        <p className="mt-1 text-sm text-muted">
          Mọi thay đổi ở đây được lưu trực tiếp vào Database Neon và đồng bộ lên
          website.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 border border-card-border bg-card p-6"
      >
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
              Email liên hệ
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

        <div className="flex items-center justify-between border-t border-card-border pt-5">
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
                <Save className="h-4 w-4" /> {saving ? "Đang lưu..." : "Lưu cài đặt"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
