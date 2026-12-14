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
  CircuitBoard,
  DatabaseBackup,
} from "lucide-react";
import { FixedLogo } from "@/components/brand/FixedLogo";
import { useTheme } from "@/components/layout/ThemeProvider";
import { SearchModal } from "@/components/layout/SearchModal";
import { DEFAULT_STORE_INFO, type StoreInfo } from "@/lib/types";

export interface NavServiceLink {
  slug: string;
  label: string;
}

const FALLBACK_SERVICES: NavServiceLink[] = [
  { slug: "sua-laptop", label: "Sửa Laptop Lấy Liền" },
  { slug: "sua-laptop-khong-len-nguon", label: "Sửa Không Lên Nguồn" },
  { slug: "sua-main-chuyen-sau", label: "Sửa Main Chuyên Sâu" },
  { slug: "nang-cap-ram-ssd", label: "Nâng Cấp RAM/SSD" },
  { slug: "thay-nang-cap-ssd", label: "Thay / Nâng Cấp SSD" },
  { slug: "thay-man-hinh", label: "Thay Màn Hình Laptop" },
  { slug: "thay-pin-laptop", label: "Thay Pin Laptop" },
  { slug: "thay-ban-phim-laptop", label: "Thay Bàn Phím Laptop" },
  { slug: "ve-sinh-laptop", label: "Vệ Sinh & Tra Keo" },
  { slug: "cai-windows-macos", label: "Cài Windows / macOS" },
  { slug: "sua-ban-le", label: "Sửa Bản Lề Laptop" },
  { slug: "thay-quat-tan-nhiet", label: "Thay Quạt Tản Nhiệt" },
  { slug: "thay-loa-laptop", label: "Thay Loa Laptop" },
  { slug: "thay-vo-laptop", label: "Thay Vỏ Laptop" },
  { slug: "cuu-du-lieu-xu-ly-tu-xa", label: "Cứu Dữ Liệu & Hỗ Trợ Từ Xa" },
];

function getServiceIcon(slug: string) {
  if (slug.includes("pin")) return BatteryCharging;
  if (slug.includes("ban-phim")) return Keyboard;
  if (slug.includes("man-hinh")) return Monitor;
  if (slug.includes("ve-sinh")) return Wind;
  if (slug.includes("quat")) return Fan;
  if (slug.includes("loa")) return Volume2;
  if (slug.includes("vo")) return Laptop;
  if (slug.includes("ban-le")) return SlidersHorizontal;
  if (slug.includes("ram")) return Cpu;
  if (slug.includes("ssd")) return HardDrive;
  if (slug.includes("windows") || slug.includes("macos")) return ShieldCheck;
  if (slug.includes("main")) return CircuitBoard;
  if (slug.includes("du-lieu")) return DatabaseBackup;
  return Wrench;
}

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
  services = FALLBACK_SERVICES,
}: {
  storeInfo?: StoreInfo;
  services?: NavServiceLink[];
}) {
  const STORE_INFO = storeInfo;
  const serviceList = services.length > 0 ? services : FALLBACK_SERVICES;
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
      if (e.key === "Escape") {
        setServicesOpen(false);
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
            ? "border-b border-card-border bg-background/97 py-3"
            : "border-b border-transparent bg-transparent py-4"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Exact FIXED Brand Logo */}
          <Link href="/" className="shrink-0" aria-label="FIXED Trang chủ">
            <FixedLogo size="sm" />
          </Link>

          {/* Center: Desktop Nav with Direct /dich-vu Link + Complete Mega Dropdown */}
          <nav
            className="hidden items-center gap-6 lg:flex"
            aria-label="Điều hướng chính"
          >
            <Link
              href="/"
              className={`relative text-[13px] font-semibold tracking-[0.04em] uppercase transition-colors ${
                pathname === "/"
                  ? "text-foreground"
                  : "text-foreground/70 hover:text-foreground"
              }`}
            >
              Trang chủ
              {pathname === "/" && (
                <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] bg-foreground" />
              )}
            </Link>

            {/* Dịch Vụ: Direct link to /dich-vu + dropdown button showing all active services */}
            <div
              ref={dropdownRef}
              className="relative flex items-center"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <Link
                href="/dich-vu"
                onClick={() => setServicesOpen(false)}
                className={`relative py-1 text-[13px] font-semibold tracking-[0.04em] uppercase transition-colors ${
                  isServiceRoute
                    ? "text-foreground"
                    : "text-foreground/70 hover:text-foreground"
                }`}
              >
                Dịch vụ
                {isServiceRoute && (
                  <span className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-foreground" />
                )}
              </Link>
              <button
                type="button"
                aria-label="Mở danh sách nhóm dịch vụ"
                aria-expanded={servicesOpen}
                onClick={() => setServicesOpen((v) => !v)}
                className="ml-0.5 inline-flex h-6 w-5 items-center justify-center text-foreground/70 transition-colors hover:text-foreground"
              >
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    servicesOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {servicesOpen && (
                <div className="absolute top-full left-0 z-50 w-[560px] pt-2">
                  <div className="border border-card-border bg-card p-3 shadow-lg">
                    <div className="mb-2 flex items-center justify-between border-b border-card-border px-2.5 pb-2">
                      <span className="font-mono text-xs font-semibold text-foreground/80">
                        Dịch vụ sửa chữa &amp; nâng cấp ({serviceList.length})
                      </span>
                      <span className="font-mono text-xs text-muted">
                        Kiểm tra 0đ
                      </span>
                    </div>

                    <div className="grid max-h-[60vh] grid-cols-2 gap-1 overflow-y-auto">
                      {serviceList.map((item) => {
                        const Icon = getServiceIcon(item.slug);
                        const href = `/dich-vu/${item.slug}`;
                        const active = pathname === href;
                        return (
                          <Link
                            key={item.slug}
                            href={href}
                            onClick={() => setServicesOpen(false)}
                            className={`flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium transition-colors ${
                              active
                                ? "bg-primary-solid text-primary-solid-text"
                                : "text-foreground/85 hover:bg-stage hover:text-foreground"
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0 opacity-75" />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>

                    <div className="mt-2 border-t border-card-border pt-2">
                      <Link
                        href="/dich-vu"
                        onClick={() => setServicesOpen(false)}
                        className="flex items-center justify-center gap-1.5 bg-stage/70 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-foreground transition-colors hover:bg-primary-solid hover:text-primary-solid-text"
                      >
                        Xem tất cả {serviceList.length} dịch vụ →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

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
                      : "text-foreground/70 hover:text-foreground"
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
              aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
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

              <div className="border-b border-card-border/60">
                <div className="flex items-center justify-between">
                  <Link
                    href="/dich-vu"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 py-3 text-sm font-semibold uppercase tracking-wide text-foreground"
                  >
                    Dịch vụ ({serviceList.length})
                  </Link>
                  <button
                    type="button"
                    aria-label="Mở danh sách nhóm dịch vụ"
                    aria-expanded={mobileServicesOpen}
                    onClick={() => setMobileServicesOpen((v) => !v)}
                    className="flex h-10 w-10 items-center justify-center text-foreground"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        mobileServicesOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>
                {mobileServicesOpen && (
                  <div className="mb-3 grid grid-cols-1 gap-1 bg-background p-2">
                    {serviceList.map((item) => {
                      const Icon = getServiceIcon(item.slug);
                      return (
                        <Link
                          key={item.slug}
                          href={`/dich-vu/${item.slug}`}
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
                      className="mt-1 bg-primary-solid py-2 text-center font-mono text-xs font-semibold uppercase text-primary-solid-text"
                    >
                      Xem tất cả {serviceList.length} dịch vụ →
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
