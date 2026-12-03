import React from "react";
import Link from "next/link";
import {
  ClipboardList,
  Wrench,
  Laptop,
  FileText,
  ArrowUpRight,
  Clock,
  Layers,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function formatLeadDate(date: Date): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function AdminOverviewPage() {
  const [
    totalLeads,
    newLeadsCount,
    repairingCount,
    serviceCount,
    serviceItemCount,
    productCount,
    blogCount,
    recentLeads,
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { status: "Mới" } }),
    prisma.lead.count({ where: { status: "Đang sửa" } }),
    prisma.service.count({ where: { active: true } }),
    prisma.serviceItem.count({ where: { active: true } }),
    prisma.product.count(),
    prisma.blogPost.count({ where: { published: true } }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  const stats = [
    {
      label: "Yêu cầu mới cần gọi",
      value: String(newLeadsCount).padStart(2, "0"),
      sub: `${totalLeads} tổng phiếu trong Neon DB`,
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
      label: "Dịch vụ / Gói con",
      value: `${serviceCount} / ${serviceItemCount}`,
      sub: "Nhóm cha / gói chi tiết",
      href: "/admin/service-items",
      icon: Wrench,
    },
    {
      label: "Laptop & Linh kiện",
      value: String(productCount).padStart(2, "0"),
      sub: `${blogCount} bài viết SEO đã xuất bản`,
      href: "/admin/products",
      icon: Laptop,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            DASHBOARD OVERVIEW · LIVE NEON POSTGRESQL
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Tổng quan cửa hàng Fixed
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/leads"
            className="bg-primary-solid px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text"
          >
            Xem lịch hẹn mới
          </Link>
          <Link
            href="/admin/products"
            className="border border-card-border bg-card px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-foreground hover:border-foreground"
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
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                  {s.label}
                </span>
                <Icon className="h-4 w-4 text-muted group-hover:text-foreground" />
              </div>
              <p className="mt-3 font-display text-4xl font-extrabold text-foreground">
                {s.value}
              </p>
              <p className="mt-1 font-mono text-xs text-muted">{s.sub}</p>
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
              <p className="font-mono text-[11px] text-muted">
                Dữ liệu thời gian thực từ Database Neon
              </p>
            </div>
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-muted hover:text-foreground"
            >
              Quản lý tất cả <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-card-border">
            {recentLeads.map((lead) => (
              <div
                key={lead.id}
                className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted">
                      {lead.code}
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
                  <span className="font-mono text-[11px] text-muted">
                    {formatLeadDate(lead.createdAt)}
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

        {/* Quick Links & Live Status */}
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
                  label: "Quản lý Gói dịch vụ con (SKUs)",
                  href: "/admin/service-items",
                  icon: Layers,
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

          <div className="border border-emerald-500/30 bg-emerald-500/5 p-5">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              DATABASE CONNECTED · NEON SINGAPORE
            </p>
            <p className="mt-2 text-xs leading-relaxed text-foreground/80">
              Hệ thống đã kết nối trực tiếp PostgreSQL (Neon) và hỗ trợ upload
              ảnh lên Cloudinary. Mọi thao tác thêm/sửa/xóa và đơn khách đặt
              lịch đều được lưu vĩnh viễn.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
