"use client";

import React, { useEffect, useRef, useState } from "react";
import { Upload, Image as ImageIcon, X, Plus, Link2, Loader2 } from "lucide-react";
import type { MediaAssetItem } from "@/lib/types";

async function uploadToServer(file: File): Promise<{ url: string; provider: string }> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: form,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Upload ảnh thất bại.");
  }
  return data;
}

interface ImagePickerFieldProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
}

export function ImagePickerField({
  label = "Ảnh đại diện",
  value,
  onChange,
}: ImagePickerFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [showGallery, setShowGallery] = useState(false);
  const [library, setLibrary] = useState<MediaAssetItem[]>([]);
  const [loadingLib, setLoadingLib] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadNote, setUploadNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!showGallery || library.length > 0) return;
    let active = true;
    setLoadingLib(true);
    fetch("/api/admin/media", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: MediaAssetItem[]) => {
        if (active && Array.isArray(data)) setLibrary(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingLib(false);
      });
    return () => {
      active = false;
    };
  }, [showGallery, library.length]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    setUploadNote("");
    try {
      const result = await uploadToServer(file);
      onChange(result.url);
      setLibrary((prev) => [
        {
          id: `up-${Date.now()}`,
          label: file.name,
          url: result.url,
          provider: result.provider,
        },
        ...prev.filter((i) => i.url !== result.url),
      ]);
      setUploadNote(
        result.provider === "cloudinary"
          ? "Đã tải lên Cloudinary (tự tối ưu WebP)"
          : "Đã lưu vào thư mục /uploads trên server"
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải ảnh.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
          {label}
        </label>
        <button
          type="button"
          onClick={() => setShowGallery((v) => !v)}
          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-foreground hover:underline"
        >
          <ImageIcon className="h-3.5 w-3.5" />
          {showGallery ? "Đóng thư viện ảnh" : "Chọn từ thư viện có sẵn"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        {/* Live Preview */}
        <div className="relative aspect-[4/3] overflow-hidden border border-card-border bg-stage sm:col-span-4">
          {value ? (
            <>
              <img
                src={value}
                alt={label}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onChange("")}
                title="Xóa ảnh"
                className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center bg-black/75 text-white hover:bg-black"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-muted">
              <ImageIcon className="h-6 w-6 opacity-50" />
              <span className="mt-1 font-mono text-[10px]">Chưa có ảnh</span>
            </div>
          )}
        </div>

        {/* Upload + URL Input */}
        <div className="flex flex-col justify-between gap-2.5 sm:col-span-8">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 border border-foreground bg-primary-solid px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-primary-solid-text hover:opacity-90 disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Đang tải lên...
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  Tải ảnh lên Cloud
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowGallery((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-card-border bg-background px-3.5 py-2 font-mono text-xs font-medium text-foreground hover:border-foreground"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Thư viện Cloud{library.length > 0 ? ` (${library.length})` : ""}
            </button>
          </div>

          <div className="flex items-center border border-card-border bg-background px-3 focus-within:border-foreground">
            <Link2 className="h-3.5 w-3.5 shrink-0 text-muted" />
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Hoặc dán đường dẫn ảnh (https://res.cloudinary.com/...)"
              className="h-9 w-full bg-transparent px-2 font-mono text-xs text-foreground placeholder:text-muted focus:outline-none"
            />
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
          {uploadNote && (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              ✓ {uploadNote}
            </p>
          )}
          {!error && !uploadNote && (
            <p className="text-[11px] text-muted">
              Hỗ trợ JPG, PNG, WebP tối đa 8MB. Tự động đẩy lên Cloudinary CDN.
            </p>
          )}
        </div>
      </div>

      {/* Quick Studio Gallery */}
      {showGallery && (
        <div className="border border-card-border bg-background p-3">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted">
            Chọn nhanh ảnh trong kho Cloudinary của Fixed:
          </p>
          {loadingLib ? (
            <div className="flex items-center gap-2 py-6 font-mono text-xs text-muted">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Đang tải thư viện ảnh Cloudinary...
            </div>
          ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {library.map((img) => (
              <button
                key={img.url}
                type="button"
                onClick={() => {
                  onChange(img.url);
                  setShowGallery(false);
                }}
                className={`group relative aspect-[4/3] overflow-hidden border text-left ${
                  value === img.url
                    ? "border-2 border-foreground"
                    : "border-card-border hover:border-foreground"
                }`}
                title={img.label}
              >
                <img
                  src={img.url}
                  alt={img.label}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
          )}
        </div>
      )}
    </div>
  );
}

interface MultiImageGalleryFieldProps {
  images: string[];
  onChange: (images: string[]) => void;
}

export function MultiImageGalleryField({
  images,
  onChange,
}: MultiImageGalleryFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleAddFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const res = await uploadToServer(file);
        uploadedUrls.push(res.url);
      }
      onChange([...images, ...uploadedUrls]);
    } catch (err) {
      console.error("Gallery upload error:", err);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
          Album ảnh chi tiết ({images.length} ảnh)
        </label>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleAddFiles}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1 border border-card-border bg-background px-3 py-1 font-mono text-[11px] font-semibold text-foreground hover:border-foreground disabled:opacity-50"
        >
          {uploading ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" /> Đang tải...
            </>
          ) : (
            <>
              <Plus className="h-3 w-3" /> Thêm ảnh từ máy
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
        {images.map((url, idx) => (
          <div
            key={`${url.slice(0, 32)}-${idx}`}
            className="relative aspect-[4/3] overflow-hidden border border-card-border bg-stage"
          >
            <img src={url} alt={`Ảnh ${idx + 1}`} className="h-full w-full object-cover" />
            <span className="absolute bottom-1 left-1 bg-black/70 px-1.5 py-0.5 font-mono text-[9px] text-white">
              #{idx + 1}
            </span>
            <button
              type="button"
              onClick={() => onChange(images.filter((_, i) => i !== idx))}
              className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center bg-black/75 text-white hover:bg-red-600"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="flex aspect-[4/3] flex-col items-center justify-center border border-dashed border-card-border bg-background text-muted hover:border-foreground hover:text-foreground disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          <span className="mt-1 font-mono text-[10px]">
            {uploading ? "Đang tải" : "Thêm ảnh"}
          </span>
        </button>
      </div>
    </div>
  );
}
