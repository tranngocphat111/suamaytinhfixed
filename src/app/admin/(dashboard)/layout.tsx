"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Wrench,
  Layers,
  Laptop,
  FileText,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";
import { FixedLogo } from "@/components/brand/FixedLogo";
import { useTheme } from "@/components/layout/ThemeProvider";

const ADMIN_NAV = [
  { label: "Tổng quan", href: "/admin", icon: LayoutDashboard },
  { label: "Đặt lịch & Phiếu máy", href: "/admin/leads", icon: ClipboardList },
  { label: "Nhóm dịch vụ (Cha)", href: "/admin/services", icon: Wrench },
  { label: "Gói dịch vụ con", href: "/admin/service-items", icon: Layers },
  { label: "Laptop & Linh kiện", href: "/admin/products", icon: Laptop },
  { label: "Bài viết Blog & SEO", href: "/admin/blog", icon: FileText },
  { label: "Cài đặt cửa hàng", href: "/admin/settings", icon: Settings },
];

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar — Sticky full viewport height */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-card-border bg-card lg:flex">
        <div className="border-b border-card-border px-6 py-5">
          <Link href="/admin" className="block">
            <FixedLogo size="sm" />
          </Link>
          <span className="mt-2 inline-block border border-card-border bg-background px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
            ADMIN CONSOLE
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-primary-solid text-primary-solid-text"
                    : "text-muted hover:bg-stage hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-card-border p-3 space-y-1">
          <Link
            href="/"
            className="flex items-center justify-between px-3.5 py-2 text-xs text-muted transition-colors hover:bg-stage hover:text-foreground"
          >
            <span>Xem trang khách</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-between px-3.5 py-2 text-xs text-muted transition-colors hover:bg-stage hover:text-foreground"
          >
            <span>Đăng xuất</span>
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="flex w-64 flex-col border-r border-card-border bg-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-card-border px-5 py-4">
              <FixedLogo size="sm" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="flex h-8 w-8 items-center justify-center border border-card-border"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium ${
                      active
                        ? "bg-primary-solid text-primary-solid-text"
                        : "text-muted hover:bg-stage hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-card-border p-3">
              <Link
                href="/"
                className="flex items-center justify-between px-3.5 py-2 text-xs text-muted hover:text-foreground"
              >
                <span>Xem trang khách</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-card-border bg-card px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Mở menu quản trị"
              className="flex h-9 w-9 items-center justify-center border border-card-border text-foreground lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                FIXED · 243 TÂN SƠN NHÌ
              </p>
              <p className="text-xs font-semibold text-foreground">
                Hệ Thống Quản Trị Nội Dung &amp; Lịch Hẹn
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Đổi giao diện Sáng / Tối"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-card-border text-muted hover:border-foreground hover:text-foreground"
            >
              {theme === "light" ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
            </button>

            <Link
              href="/"
              className="hidden items-center gap-1.5 border border-card-border bg-background px-3.5 py-2 font-mono text-[10px] uppercase tracking-wider text-foreground hover:border-foreground sm:inline-flex"
            >
              Trang khách <ExternalLink className="h-3 w-3" />
            </Link>

            <div className="flex h-9 items-center gap-2 border border-card-border bg-stage px-3 font-mono text-[11px]">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="hidden sm:inline">Admin Fixed</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
