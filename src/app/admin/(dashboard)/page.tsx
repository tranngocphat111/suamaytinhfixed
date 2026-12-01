import React from "react";
import Link from "next/link";
import {
  ClipboardList,
  Wrench,
  Laptop,
  FileText,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import {
  BLOG_POSTS,
  INITIAL_LEADS,
  PRODUCTS,
  SERVICES,
} from "@/data/mockData";

export default function AdminOverviewPage() {
  const newLeadsCount = INITIAL_LEADS.filter((l) => l.status === "Mới").length;
  const repairingCount = INITIAL_LEADS.filter(
    (l) => l.status === "Đang sửa"
  ).length;

  const stats = [
    {
      label: "Yêu cầu mới cần gọi",
      value: String(newLeadsCount).padStart(2, "0"),
      sub: `${INITIAL_LEADS.length} tổng lịch hẹn gần đây`,
      href: "/admin/leads",
      icon: ClipboardList,
    },
    {
      label: "Đang sửa tại quầy",
      value: String(repairingCount).padStart(2, "0"),
      sub: "Theo dõi tiến độ kỹ thuật",
      href: "/admin/leads",
      icon: Clock,
    },
    {
      label: "Dịch vụ đang hiển thị",
      value: String(SERVICES.length).padStart(2, "0"),
      sub: "Sửa chữa, nâng cấp, bảo dưỡng",
      href: "/admin/services",
      icon: Wrench,
    },
    {
      label: "Laptop & Linh kiện",
      value: String(PRODUCTS.length).padStart(2, "0"),
      sub: `${BLOG_POSTS.length} bài viết SEO đã đăng`,
      href: "/admin/products",
      icon: Laptop,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            DASHBOARD OVERVIEW
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold uppercase tracking-tight text-foreground sm:text-4xl">
            Tổng Quan Cửa Hàng Fixed
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/leads"
            className="bg-primary-solid px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-solid-text"
          >
            Xem lịch hẹn mới
          </Link>
          <Link
            href="/admin/products"
            className="border border-card-border bg-card px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-foreground hover:border-foreground"
          >
            + Thêm sản phẩm
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={s.href}
              className="group border border-card-border bg-card p-5 transition-colors hover:border-foreground"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                  {s.label}
                </span>
                <Icon className="h-4 w-4 text-muted group-hover:text-foreground" />
              </div>
              <p className="mt-3 font-display text-4xl font-bold text-foreground">
                {s.value}
              </p>
              <p className="mt-1 font-mono text-[11px] text-muted">{s.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Recent Leads + Quick Modules */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8 border border-card-border bg-card">
          <div className="flex items-center justify-between border-b border-card-border px-5 py-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
                Yêu cầu đặt lịch &amp; báo giá mới nhất
              </h2>
              <p className="font-mono text-[10px] text-muted">
                Ưu tiên gọi xác nhận trong 15 phút
              </p>
            </div>
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-muted hover:text-foreground"
            >
              Quản lý tất cả <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-card-border">
            {INITIAL_LEADS.slice(0, 5).map((lead) => (
              <div
                key={lead.id}
                className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] text-muted">
                      {lead.id}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {lead.customerName}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      · {lead.phone}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-muted">
                    {lead.issue}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-[10px] text-muted">
                    {lead.createdAt}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                      lead.status === "Mới"
                        ? "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
                        : lead.status === "Đã liên hệ"
                          ? "border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300"
                          : lead.status === "Đang sửa"
                            ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                            : lead.status === "Hoàn thành"
                              ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                              : "border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        lead.status === "Mới"
                          ? "bg-rose-500"
                          : lead.status === "Đã liên hệ"
                            ? "bg-sky-500"
                            : lead.status === "Đang sửa"
                              ? "bg-amber-500"
                              : lead.status === "Hoàn thành"
                                ? "bg-emerald-500"
                                : "bg-slate-400"
                      }`}
                    />
                    {lead.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links & Status */}
        <div className="xl:col-span-4 space-y-4">
          <div className="border border-card-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Lối tắt quản trị
            </h2>
            <div className="space-y-2">
              {[
                {
                  label: "Quản lý Nhóm dịch vụ (Cha)",
                  href: "/admin/services",
                  icon: Wrench,
                },
                {
                  label: "Quản lý Gói dịch vụ con (theo hãng/loại)",
                  href: "/admin/service-items",
                  icon: ClipboardList,
                },
                {
                  label: "Cập nhật kho Laptop & Linh kiện",
                  href: "/admin/products",
                  icon: Laptop,
                },
                {
                  label: "Viết bài Blog SEO mới",
                  href: "/admin/blog",
                  icon: FileText,
                },
              ].map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center justify-between border border-card-border bg-background px-4 py-3 text-xs font-medium text-foreground transition-colors hover:border-foreground"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="h-3.5 w-3.5 text-muted" />
                      {link.label}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted" />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="border border-card-border bg-stage p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              GIAI ĐOẠN 1 · UI PREVIEW
            </p>
            <p className="mt-2 text-xs leading-relaxed text-foreground/80">
              Giao diện Admin hiện đang chạy trên dữ liệu mẫu có tương tác trực
              tiếp (thêm/sửa/lọc/đổi trạng thái). Ở Giai đoạn 2 sẽ kết nối
              PostgreSQL &amp; thông báo Telegram/Zalo thời gian thực.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
