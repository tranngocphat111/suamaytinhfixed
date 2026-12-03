"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Sun,
  Moon,
  Phone,
  Menu,
  X,
  ArrowUpRight,
  LayoutDashboard,
  ChevronDown,
  Wrench,
  Keyboard,
  BatteryCharging,
  SlidersHorizontal,
  Fan,
  Volume2,
  Laptop,
  Cpu,
  HardDrive,
  Monitor,
  Wind,
  ShieldCheck,
} from "lucide-react";
import { FixedLogo } from "@/components/brand/FixedLogo";
import { useTheme } from "@/components/layout/ThemeProvider";
import { SearchModal } from "@/components/layout/SearchModal";
import { DEFAULT_STORE_INFO, type StoreInfo } from "@/lib/types";

const SERVICE_DROPDOWN_ITEMS = [
  {
    label: "Sửa Không Lên Nguồn",
    href: "/dich-vu/sua-laptop-khong-len-nguon",
    icon: Wrench,
  },
  {
    label: "Thay Bàn Phím",
    href: "/dich-vu/thay-ban-phim-laptop",
    icon: Keyboard,
  },
  {
    label: "Thay Pin Laptop",
    href: "/dich-vu/thay-pin-laptop",
    icon: BatteryCharging,
  },
  {
    label: "Sửa Bản Lề",
    href: "/dich-vu/sua-ban-le",
    icon: SlidersHorizontal,
  },
  {
    label: "Thay Quạt Tản Nhiệt",
    href: "/dich-vu/thay-quat-tan-nhiet",
    icon: Fan,
  },
  {
    label: "Thay Loa Laptop",
    href: "/dich-vu/thay-loa-laptop",
    icon: Volume2,
  },
  {
    label: "Thay Vỏ Laptop",
    href: "/dich-vu/thay-vo-laptop",
    icon: Laptop,
  },
  {
    label: "Nâng Cấp RAM/SSD",
    href: "/dich-vu/nang-cap-ram-ssd",
    icon: Cpu,
  },
  {
    label: "Thay / Nâng Cấp SSD",
    href: "/dich-vu/thay-nang-cap-ssd",
    icon: HardDrive,
  },
  {
    label: "Thay Màn Hình",
    href: "/dich-vu/thay-man-hinh",
    icon: Monitor,
  },
  {
    label: "Vệ Sinh Laptop",
    href: "/dich-vu/ve-sinh-laptop",
    icon: Wind,
  },
  {
    label: "Cài Windows / macOS",
    href: "/dich-vu/cai-windows-macos",
    icon: ShieldCheck,
  },
];

const NAV_LINKS = [
  { label: "Trang chủ", href: "/" },
  { label: "Sửa Laptop", href: "/dich-vu/sua-laptop" },
  { label: "Báo giá", href: "/bao-gia" },
  { label: "Sản phẩm", href: "/san-pham" },
  { label: "Blog", href: "/blog" },
  { label: "Liên hệ", href: "/lien-he" },
];

export function Navbar({
  storeInfo = DEFAULT_STORE_INFO,
}: {
  storeInfo?: StoreInfo;
}) {
  const STORE_INFO = storeInfo;
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y > 180 && y > lastY + 8) {
        setHidden(true);
        setServicesOpen(false);
      } else if (y < lastY - 6 || y <= 80) {
        setHidden(false);
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setServicesOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const isServiceRoute =
    pathname.startsWith("/dich-vu") && pathname !== "/dich-vu/sua-laptop";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out ${
          hidden && !mobileOpen ? "-translate-y-full" : "translate-y-0"
        } ${
          scrolled || mobileOpen
            ? "border-b border-card-border bg-background/92 py-3 backdrop-blur-md"
            : "border-b border-transparent bg-transparent py-4"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Exact FIXED Brand Logo */}
          <Link href="/" className="shrink-0" aria-label="FIXED Trang chủ">
            <FixedLogo size="sm" />
          </Link>

          {/* Center: Desktop Nav with Full Services Dropdown */}
          <nav
            className="hidden items-center gap-6 lg:flex"
            aria-label="Điều hướng chính"
          >
            {/* Trang chủ */}
            <Link
              href="/"
              className={`relative text-[13px] font-semibold tracking-[0.04em] uppercase transition-colors ${
                pathname === "/"
                  ? "text-foreground"
                  : "text-foreground/65 hover:text-foreground"
              }`}
            >
              Trang chủ
              {pathname === "/" && (
                <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] bg-foreground" />
              )}
            </Link>

            {/* Dịch Vụ Dropdown (All 12+ repair services) */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setServicesOpen((v) => !v)}
                className={`relative inline-flex items-center gap-1 py-1 text-[13px] font-semibold tracking-[0.04em] uppercase transition-colors ${
                  isServiceRoute
                    ? "text-foreground"
                    : "text-foreground/65 hover:text-foreground"
                }`}
              >
                <span>Dịch vụ</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    servicesOpen ? "rotate-180" : ""
                  }`}
                />
                {isServiceRoute && (
                  <span className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-foreground" />
                )}
              </button>

              {servicesOpen && (
                <div className="absolute top-full left-0 z-50 w-[520px] pt-2">
                  <div className="border border-card-border bg-card p-3 shadow-lg">
                    <div className="mb-2 flex items-center justify-between border-b border-card-border px-2.5 pb-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                        Dịch vụ sửa chữa &amp; nâng cấp
                      </span>
                      <span className="font-mono text-[10px] text-muted">
                        Kiểm tra 0đ
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1">
                      {SERVICE_DROPDOWN_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setServicesOpen(false)}
                            className={`flex items-center gap-2.5 px-3 py-2.5 text-[13px] font-medium transition-colors ${
                              active
                                ? "bg-primary-solid text-primary-solid-text"
                                : "text-foreground/85 hover:bg-stage hover:text-foreground"
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0 opacity-75" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>

                    <div className="mt-2 border-t border-card-border pt-2">
                      <Link
                        href="/dich-vu"
                        onClick={() => setServicesOpen(false)}
                        className="flex items-center justify-center gap-1.5 bg-stage/70 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-primary-solid hover:text-primary-solid-text"
                      >
                        Xem tất cả 15 dịch vụ →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Remaining links */}
            {NAV_LINKS.slice(1).map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dich-vu/sua-laptop" &&
                  pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative text-[13px] font-semibold tracking-[0.04em] uppercase transition-colors ${
                    isActive
                      ? "text-foreground"
                      : "text-foreground/65 hover:text-foreground"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] bg-foreground" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Tìm kiếm"
              title="Tìm kiếm (Ctrl+K)"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-foreground/15 bg-card/70 text-foreground/80 transition-colors hover:border-foreground hover:text-foreground"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Đổi giao diện Sáng / Tối"
              title="Chế độ Sáng / Tối"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-foreground/15 bg-card/70 text-foreground/80 transition-colors hover:border-foreground hover:text-foreground"
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>

            <Link
              href="/admin"
              title="Trang Quản Trị (Admin)"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-foreground/15 bg-card/70 text-foreground/75 transition-colors hover:border-foreground hover:text-foreground sm:flex"
            >
              <LayoutDashboard className="h-4 w-4" />
            </Link>

            <a
              href={`tel:${STORE_INFO.hotlineRaw}`}
              className="hidden items-center gap-2 rounded-full border border-foreground/20 bg-primary-solid px-4 py-2 font-mono text-xs font-semibold tracking-wider text-primary-solid-text transition-opacity hover:opacity-85 md:inline-flex"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{STORE_INFO.hotlineDisplay}</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Mở menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-foreground/15 bg-card/70 text-foreground lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="max-h-[82vh] overflow-y-auto border-t border-card-border bg-card px-4 py-5 lg:hidden">
            <div className="flex flex-col space-y-1">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between border-b border-card-border/60 py-3 text-sm font-semibold uppercase tracking-wide text-foreground"
              >
                <span>Trang chủ</span>
                <ArrowUpRight className="h-4 w-4 opacity-50" />
              </Link>

              {/* Expandable Services list on Mobile */}
              <div className="border-b border-card-border/60">
                <button
                  type="button"
                  onClick={() => setMobileServicesOpen((v) => !v)}
                  className="flex w-full items-center justify-between py-3 text-sm font-semibold uppercase tracking-wide text-foreground"
                >
                  <span>Dịch vụ sửa chữa (15)</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      mobileServicesOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {mobileServicesOpen && (
                  <div className="mb-3 grid grid-cols-1 gap-1 bg-background p-2">
                    {SERVICE_DROPDOWN_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-foreground/85 hover:bg-stage"
                        >
                          <Icon className="h-3.5 w-3.5 text-muted" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                    <Link
                      href="/dich-vu"
                      onClick={() => setMobileOpen(false)}
                      className="mt-1 bg-primary-solid py-2 text-center font-mono text-[11px] font-semibold uppercase text-primary-solid-text"
                    >
                      Xem tất cả dịch vụ →
                    </Link>
                  </div>
                )}
              </div>

              {NAV_LINKS.slice(1).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between border-b border-card-border/60 py-3 text-sm font-semibold uppercase tracking-wide text-foreground/80"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-4 w-4 opacity-50" />
                </Link>
              ))}

              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between border-b border-card-border/60 py-3 text-sm font-semibold uppercase tracking-wide text-muted"
              >
                <span>Trang Quản Trị (Admin)</span>
                <LayoutDashboard className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <a
                href={`tel:${STORE_INFO.hotlineRaw}`}
                className="flex items-center justify-center gap-2 bg-primary-solid py-3 font-mono text-xs font-semibold text-primary-solid-text"
              >
                <Phone className="h-3.5 w-3.5" />
                Gọi ngay
              </a>
              <a
                href={STORE_INFO.zaloUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 border border-foreground/25 py-3 font-mono text-xs font-semibold text-foreground"
              >
                Nhắn Zalo
              </a>
            </div>
          </div>
        )}
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
