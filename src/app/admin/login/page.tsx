"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, ArrowLeft, Loader2, Eye, EyeOff } from "lucide-react";
import { FixedLogo } from "@/components/brand/FixedLogo";
import { fieldBorderClass, isValidEmail } from "@/lib/formValidation";

const ADMIN_STORAGE_KEY = "fixed_admin_session";

function resolvePostLoginDest(role?: string): string {
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    const from = params.get("from");
    if (from && from.startsWith("/admin") && from !== "/admin/login") {
      if (role === "EDITOR" && !from.startsWith("/admin/blog")) {
        return "/admin/blog";
      }
      return from;
    }
  }
  return role === "EDITOR" ? "/admin/blog" : "/admin";
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  useEffect(() => {
    let active = true;
    const savedToken = (() => {
      try {
        return window.localStorage.getItem(ADMIN_STORAGE_KEY);
      } catch {
        return null;
      }
    })();

    if (!savedToken) {
      setRestoring(false);
      return;
    }

    fetch("/api/auth/restore", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: savedToken }),
    })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          try {
            window.localStorage.removeItem(ADMIN_STORAGE_KEY);
          } catch {
            // ignore
          }
          setRestoring(false);
          return;
        }
        const data = await res.json();
        if (data.token) {
          try {
            window.localStorage.setItem(ADMIN_STORAGE_KEY, data.token);
          } catch {
            // ignore
          }
        }
        router.replace(resolvePostLoginDest(data.user?.role));
        router.refresh();
      })
      .catch(() => {
        if (active) setRestoring(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!email.trim()) {
      errs.email = "Vui lòng nhập tài khoản email.";
    } else if (!isValidEmail(email)) {
      errs.email = "Định dạng email không hợp lệ.";
    }
    if (!password) {
      errs.password = "Vui lòng nhập mật khẩu.";
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setError("");
      return;
    }

    setFieldErrors({});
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
      if (data.token) {
        try {
          window.localStorage.setItem(ADMIN_STORAGE_KEY, data.token);
        } catch {
          // ignore storage errors
        }
      }
      router.replace(resolvePostLoginDest(data.user?.role));
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  if (restoring) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background engineering-grid px-4 py-12">
        <div className="flex w-full max-w-md flex-col items-center border border-card-border bg-card p-10 text-center">
          <FixedLogo size="md" />
          <Loader2 className="mt-6 h-5 w-5 animate-spin text-muted" />
          <p className="mt-3 text-sm text-muted">
            Đang tự động đăng nhập...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background engineering-grid px-4 py-12">
      <div className="w-full max-w-md border border-card-border bg-card p-8 sm:p-10">
        <div className="mb-7 flex flex-col items-center text-center">
          <FixedLogo size="md" />
          <span className="mt-3 border border-card-border bg-stage px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            HỆ THỐNG QUẢN TRỊ FIXED
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Đăng nhập quản trị
          </h1>
        </div>

        <form onSubmit={handleLogin} noValidate className="space-y-4">
          <div>
            <label className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Tài khoản Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError("email");
              }}
              placeholder="Nhập email đăng nhập..."
              className={`h-10 w-full border bg-background px-3 text-sm text-foreground focus:outline-none ${fieldBorderClass(fieldErrors.email)}`}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Mật khẩu
            </label>
            <div className={`flex items-center border bg-background ${fieldBorderClass(fieldErrors.password)}`}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError("password");
                }}
                placeholder="Nhập mật khẩu quản trị..."
                className="h-10 w-full bg-transparent px-3 text-sm text-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                className="flex h-10 w-10 shrink-0 items-center justify-center text-muted transition-colors hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {fieldErrors.password}
              </p>
            )}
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
            Đăng nhập bảo mật
          </span>
        </div>
      </div>
    </div>
  );
}
