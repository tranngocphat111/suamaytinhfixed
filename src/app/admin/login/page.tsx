"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { FixedLogo } from "@/components/brand/FixedLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@suamaytinhfixed.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại.");
        return;
      }
      const nextDest = data.user?.role === "EDITOR" ? "/admin/blog" : "/admin";
      router.push(nextDest);
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background engineering-grid px-4 py-12">
      <div className="w-full max-w-md border border-card-border bg-card p-8 sm:p-10">
        <div className="mb-8 flex flex-col items-start">
          <FixedLogo size="md" />
          <span className="mt-2 border border-card-border bg-stage px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            ADMIN CONSOLE · NEON POSTGRESQL
          </span>
        </div>

        <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
          Đăng nhập quản trị
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Quản lý lịch hẹn sửa chữa, dịch vụ, bảng giá, kho máy và bài viết SEO.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-[0.14em] text-muted">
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
            <label className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Mật khẩu
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu quản trị..."
              className="h-10 w-full border border-card-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
            />
          </div>

          {error && (
            <p className="border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 bg-primary-solid font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary-solid-text transition-opacity hover:opacity-85 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang xác thực...
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" />
                Đăng nhập vào Admin
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-card-border pt-5 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Về trang khách
          </Link>
          <span className="font-mono text-[10px] text-muted">
            HttpOnly Session Auth
          </span>
        </div>
      </div>
    </div>
  );
}
