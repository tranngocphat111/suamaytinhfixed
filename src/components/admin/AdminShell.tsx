"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Wrench,
  Layers,
  Laptop,
  FileText,
  Users,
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
import type { UserRole } from "@/lib/auth";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const ADMIN_NAV: NavItem[] = [
  { label: "Tổng quan", href: "/admin", icon: LayoutDashboard, roles: ["ADMIN"] },
  { label: "Đặt lịch & Phiếu máy", href: "/admin/leads", icon: ClipboardList, roles: ["ADMIN"] },
  { label: "Nhóm dịch vụ (Cha)", href: "/admin/services", icon: Wrench, roles: ["ADMIN"] },
  { label: "Gói dịch vụ con", href: "/admin/service-items", icon: Layers, roles: ["ADMIN"] },
  { label: "Laptop & Linh kiện", href: "/admin/products", icon: Laptop, roles: ["ADMIN"] },
  { label: "Bài viết Blog & SEO", href: "/admin/blog", icon: FileText, roles: ["ADMIN", "EDITOR"] },
  { label: "Tài khoản & Phân quyền", href: "/admin/users", icon: Users, roles: ["ADMIN"] },
  { label: "Cài đặt & Email", href: "/admin/settings", icon: Settings, roles: ["ADMIN"] },
];

export interface AdminShellUser {
  name: string;
  email: string;
  role: UserRole;
}

export function AdminShell({
  user,
  children,
}: {
  user: AdminShellUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem("fixed_admin_session")) return;
    } catch {
      return;
    }
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.token) {
          try {
            window.localStorage.setItem("fixed_admin_session", data.token);
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch(() => {});
  }, []);

  const visibleNav = ADMIN_NAV.filter((item) => item.roles.includes(user.role));
  const isAdmin = user.role === "ADMIN";
  const homeHref = isAdmin ? "/admin" : "/admin/blog";

  const handleLogout = async () => {
    try {
      window.localStorage.removeItem("fixed_admin_session");
    } catch {
      // ignore storage errors
    }
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar — Sticky full viewport height */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-card-border bg-card lg:flex">
        <div className="border-b border-card-border px-6 py-5">
          <Link href={homeHref} className="block">
            <FixedLogo size="sm" />
          </Link>
          <span
            className={`mt-2 inline-block border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] ${
              isAdmin
                ? "border-card-border bg-background text-muted"
                : "border-blue-500/35 bg-blue-500/10 text-blue-700 dark:text-blue-400"
            }`}
          >
            {isAdmin ? "QUẢN TRỊ VIÊN" : "NGƯỜI ĐĂNG BÀI"}
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {visibleNav.map((item) => {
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
          className="fixed inset-0 z-50 flex bg-black/55 lg:hidden"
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
              {visibleNav.map((item) => {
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
            <div className="border-t border-card-border p-3 space-y-1">
              <Link
                href="/"
                className="flex items-center justify-between px-3.5 py-2 text-xs text-muted hover:text-foreground"
              >
                <span>Xem trang khách</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-between px-3.5 py-2 text-xs text-muted hover:text-foreground"
              >
                <span>Đăng xuất</span>
                <LogOut className="h-3.5 w-3.5" />
              </button>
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
                {isAdmin
                  ? "Hệ Thống Quản Trị Nội Dung & Lịch Hẹn"
                  : "Khu Vực Biên Tập & Đăng Bài Blog"}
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
              <span
                className={`h-2 w-2 rounded-full ${
                  isAdmin ? "bg-emerald-500" : "bg-blue-500"
                }`}
              />
              <span className="hidden sm:inline">{user.name}</span>
              <span className="border-l border-card-border pl-2 text-[10px] uppercase text-muted">
                {isAdmin ? "Quản trị" : "Biên tập"}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
