"use client";

import React, { useEffect } from "react";
import { AlertTriangle, X, Loader2 } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "default";
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

/**
 * Custom confirmation modal replacing browser native window.confirm().
 * Crisp architectural design with ZERO backdrop blur.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Xác nhận xóa",
  cancelLabel = "Hủy bỏ",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
      onClick={() => !loading && onCancel()}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md border border-card-border bg-card shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-card-border px-6 py-4">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center border ${
                variant === "danger"
                  ? "border-rose-500/35 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                  : "border-foreground/20 bg-stage text-foreground"
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
            </span>
            <h3 className="font-display text-lg font-extrabold text-foreground">
              {title}
            </h3>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Đóng"
            className="flex h-8 w-8 items-center justify-center border border-card-border text-muted hover:border-foreground hover:text-foreground disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm leading-relaxed text-muted">{description}</p>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-card-border bg-stage/50 px-6 py-3.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="border border-card-border bg-card px-4 py-2 font-mono text-xs font-medium uppercase tracking-wider text-muted hover:border-foreground hover:text-foreground disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`inline-flex items-center gap-2 px-5 py-2 font-mono text-xs font-semibold uppercase tracking-wider transition-opacity hover:opacity-90 disabled:opacity-60 ${
              variant === "danger"
                ? "bg-rose-600 text-white"
                : "bg-primary-solid text-primary-solid-text"
            }`}
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
