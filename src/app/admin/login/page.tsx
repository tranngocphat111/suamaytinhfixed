"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, ArrowLeft } from "lucide-react";
import { FixedLogo } from "@/components/brand/FixedLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@suamaytinhfixed.com");
  const [password, setPassword] = useState("••••••••••••");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/admin");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background engineering-grid px-4 py-12">
      <div className="w-full max-w-md border border-card-border bg-card p-8 sm:p-10">
        <div className="mb-8 flex flex-col items-start">
          <FixedLogo size="md" />
          <span className="mt-2 border border-card-border bg-stage px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            ADMIN CONSOLE · UI PREVIEW
          </span>
        </div>

        <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-foreground">
          Đăng Nhập Quản Trị
        </h1>
        <p className="mt-1.5 text-xs text-muted">
          Quản lý lịch hẹn sửa chữa, dịch vụ, bảng giá, kho máy và bài viết SEO.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
              Tài khoản Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 w-full border border-card-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
              Mật khẩu
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 w-full border border-card-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 bg-primary-solid font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-solid-text transition-opacity hover:opacity-85"
          >
            <Lock className="h-3.5 w-3.5" />
            Đăng nhập vào Admin
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        <div className="mt-6 border-t border-card-border pt-5 flex items-center justify-between text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> Về trang khách
          </Link>
          <span className="font-mono text-[10px] text-muted">
            Demo mode · Bấm đăng nhập ngay
          </span>
        </div>
      </div>
    </div>
  );
}
