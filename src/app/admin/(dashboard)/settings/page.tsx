"use client";

import React, { useState } from "react";
import { Save, Check } from "lucide-react";
import { STORE_INFO } from "@/data/mockData";

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    fullName: STORE_INFO.fullName,
    tagline: STORE_INFO.tagline,
    hotlineDisplay: STORE_INFO.hotlineDisplay,
    zaloUrl: STORE_INFO.zaloUrl,
    email: STORE_INFO.email,
    address: STORE_INFO.address,
    hoursWeekday: STORE_INFO.hoursWeekday,
    hoursWeekend: STORE_INFO.hoursWeekend,
    facebookUrl: STORE_INFO.facebookUrl,
    mapsUrl: STORE_INFO.mapsUrl,
  });
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          STORE CONFIGURATION
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold uppercase tracking-tight text-foreground sm:text-4xl">
          Cài Đặt Cửa Hàng Fixed
        </h1>
        <p className="mt-1 text-xs text-muted">
          Thay đổi hotline, Zalo, địa chỉ và giờ mở cửa hiển thị đồng bộ trên
          toàn bộ website mà không cần chỉnh code.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 border border-card-border bg-card p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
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
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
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
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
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
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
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
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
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
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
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
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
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
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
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
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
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
          <span className="font-mono text-[10px] text-muted">
            {saved
              ? "Đã lưu cấu hình thành công (UI Preview)"
              : "Sẵn sàng đồng bộ Database ở Giai đoạn 2"}
          </span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-primary-solid px-6 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-solid-text"
          >
            {saved ? (
              <>
                <Check className="h-3.5 w-3.5" /> Đã lưu
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" /> Lưu cài đặt
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
