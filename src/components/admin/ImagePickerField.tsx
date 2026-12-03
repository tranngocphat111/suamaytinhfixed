"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Upload,
  Image as ImageIcon,
  X,
  Plus,
  Link2,
  Loader2,
  Check,
  Trash2,
  FolderOpen,
} from "lucide-react";
import type { MediaAssetItem } from "@/lib/types";

async function uploadToServer(
  file: File
): Promise<{ url: string; provider: string }> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: form,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Tải ảnh lên thất bại.");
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
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [dragging, setDragging] = useState(false);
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

  const processFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP).");
      return;
    }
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
      setUploadNote("Đã tải ảnh lên thành công");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải ảnh.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await processFile(file);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processFile(file);
  };

  return (
    <div className="space-y-2">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2">
        <label className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
          {label}
        </label>
        <span className="font-mono text-[11px] text-muted">
          JPG, PNG, WebP · Tối đa 8MB
        </span>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />

      {/* Unified Dropzone / Preview Card */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`border transition-colors ${
          dragging
            ? "border-foreground bg-stage"
            : "border-card-border bg-background"
        }`}
      >
        {value ? (
          /* Filled State — Clean Horizontal Card */
          <div className="flex flex-col gap-4 p-3.5 sm:flex-row sm:items-center">
            <div className="group relative aspect-[4/3] w-full shrink-0 overflow-hidden border border-card-border bg-stage sm:w-44">
              <img
                src={value}
                alt={label}
                className="h-full w-full object-cover"
              />
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-white">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex h-8 items-center gap-1.5 bg-primary-solid px-3.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary-solid-text transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Đang tải...
                    </>
                  ) : (
                    <>
                      <Upload className="h-3.5 w-3.5" />
                      Đổi ảnh
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowGallery((v) => !v)}
                  className={`inline-flex h-8 items-center gap-1.5 border px-3 font-mono text-[11px] font-medium transition-colors ${
                    showGallery
                      ? "border-foreground bg-stage text-foreground"
                      : "border-card-border bg-card text-foreground hover:border-foreground"
                  }`}
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Thư viện
                </button>

                <button
                  type="button"
                  onClick={() => setShowUrlInput((v) => !v)}
                  className={`inline-flex h-8 items-center gap-1.5 border px-3 font-mono text-[11px] font-medium transition-colors ${
                    showUrlInput
                      ? "border-foreground bg-stage text-foreground"
                      : "border-card-border bg-card text-muted hover:border-foreground hover:text-foreground"
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Đường dẫn
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setUploadNote("");
                    setError("");
                  }}
                  className="inline-flex h-8 items-center gap-1.5 border border-card-border bg-card px-3 font-mono text-[11px] font-medium text-muted transition-colors hover:border-rose-500 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa
                </button>
              </div>

              {showUrlInput ? (
                <div className="flex items-center border border-card-border bg-card px-2.5 focus-within:border-foreground">
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-muted" />
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Dán đường dẫn hình ảnh (https://...)"
                    className="h-8 w-full bg-transparent px-2 font-mono text-xs text-foreground placeholder:text-muted focus:outline-none"
                  />
                </div>
              ) : (
                <p className="truncate font-mono text-[11px] text-muted">
                  {value}
                </p>
              )}

              {error && (
                <p className="text-xs font-medium text-rose-600">{error}</p>
              )}
              {uploadNote && !error && (
                <p className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <Check className="h-3.5 w-3.5" /> {uploadNote}
                </p>
              )}
            </div>
          </div>
        ) : (
          /* Empty State — Clean Drag & Drop Box */
          <div className="p-5">
            <div className="flex flex-col items-center justify-center border border-dashed border-card-border bg-card/50 px-4 py-6 text-center">
              <div className="flex h-10 w-10 items-center justify-center border border-card-border bg-background text-muted">
                {uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-foreground" />
                ) : (
                  <ImageIcon className="h-5 w-5" />
                )}
              </div>

              <p className="mt-3 text-sm font-semibold text-foreground">
                {uploading
                  ? "Đang tải ảnh lên hệ thống..."
                  : dragging
                    ? "Thả ảnh vào đây để tải lên"
                    : "Kéo thả ảnh vào đây hoặc chọn ảnh"}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Tự động tối ưu dung lượng để hiển thị sắc nét trên web
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex h-9 items-center gap-1.5 bg-primary-solid px-4 font-mono text-xs font-semibold uppercase tracking-wider text-primary-solid-text transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Tải ảnh từ máy
                </button>

                <button
                  type="button"
                  onClick={() => setShowGallery((v) => !v)}
                  className={`inline-flex h-9 items-center gap-1.5 border px-3.5 font-mono text-xs font-medium transition-colors ${
                    showGallery
                      ? "border-foreground bg-stage text-foreground"
                      : "border-card-border bg-background text-foreground hover:border-foreground"
                  }`}
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Thư viện ảnh
                </button>

                <button
                  type="button"
                  onClick={() => setShowUrlInput((v) => !v)}
                  className={`inline-flex h-9 items-center gap-1.5 border px-3 font-mono text-xs font-medium transition-colors ${
                    showUrlInput
                      ? "border-foreground bg-stage text-foreground"
                      : "border-card-border bg-background text-muted hover:border-foreground hover:text-foreground"
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Dán link
                </button>
              </div>

              {showUrlInput && (
                <div className="mt-3.5 flex w-full max-w-md items-center border border-card-border bg-background px-2.5 focus-within:border-foreground">
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-muted" />
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Dán đường dẫn ảnh (https://...)"
                    className="h-9 w-full bg-transparent px-2 font-mono text-xs text-foreground placeholder:text-muted focus:outline-none"
                  />
                </div>
              )}

              {error && (
                <p className="mt-2.5 text-xs font-medium text-rose-600">
                  {error}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Inline Studio Media Library Drawer */}
        {showGallery && (
          <div className="border-t border-card-border bg-card p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                Thư viện ảnh đã tải lên{" "}
                {library.length > 0 ? `(${library.length})` : ""}
              </span>
              <button
                type="button"
                onClick={() => setShowGallery(false)}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" /> Đóng
              </button>
            </div>

            {loadingLib ? (
              <div className="flex items-center justify-center gap-2 py-8 font-mono text-xs text-muted">
                <Loader2 className="h-4 w-4 animate-spin" /> Đang tải thư viện
                ảnh...
              </div>
            ) : library.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">
                Chưa có ảnh nào trong thư viện. Hãy tải ảnh mới từ máy lên.
              </p>
            ) : (
              <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-5 md:grid-cols-6">
                {library.map((img) => {
                  const isCurrent = value === img.url;
                  return (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => {
                        onChange(img.url);
                        setShowGallery(false);
                        setUploadNote("");
                        setError("");
                      }}
                      className={`group relative aspect-[4/3] overflow-hidden border text-left transition-colors ${
                        isCurrent
                          ? "border-2 border-foreground"
                          : "border-card-border hover:border-foreground"
                      }`}
                      title={img.label}
                    >
                      <img
                        src={img.url}
                        alt={img.label}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      {isCurrent && (
                        <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center bg-primary-solid text-primary-solid-text">
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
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
  const [dragging, setDragging] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [library, setLibrary] = useState<MediaAssetItem[]>([]);
  const [loadingLib, setLoadingLib] = useState(false);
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

  const processFiles = async (files: File[]) => {
    const validFiles = files.filter((f) => f.type.startsWith("image/"));
    if (validFiles.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const uploadedUrls: string[] = [];
      for (const file of validFiles) {
        const res = await uploadToServer(file);
        uploadedUrls.push(res.url);
      }
      onChange([...images, ...uploadedUrls]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể tải ảnh vào album."
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleAddFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await processFiles(Array.from(e.target.files ?? []));
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    await processFiles(Array.from(e.dataTransfer.files ?? []));
  };

  const toggleFromLibrary = (url: string) => {
    if (images.includes(url)) {
      onChange(images.filter((item) => item !== url));
    } else {
      onChange([...images, url]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
          Album ảnh chi tiết ({images.length} ảnh)
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGallery((v) => !v)}
            className={`inline-flex h-8 items-center gap-1.5 border px-3 font-mono text-[11px] font-medium transition-colors ${
              showGallery
                ? "border-foreground bg-stage text-foreground"
                : "border-card-border bg-background text-foreground hover:border-foreground"
            }`}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Thư viện
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-8 items-center gap-1.5 bg-primary-solid px-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary-solid-text hover:opacity-90 disabled:opacity-50"
          >
            {uploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Đang tải...
              </>
            ) : (
              <>
                <Upload className="h-3.5 w-3.5" /> Tải nhiều ảnh
              </>
            )}
          </button>
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleAddFiles}
        className="hidden"
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`border p-3.5 transition-colors ${
          dragging
            ? "border-foreground bg-stage"
            : "border-card-border bg-background"
        }`}
      >
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
          {images.map((url, idx) => (
            <div
              key={`${url.slice(0, 32)}-${idx}`}
              className="group relative aspect-[4/3] overflow-hidden border border-card-border bg-stage"
            >
              <img
                src={url}
                alt={`Ảnh ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-1 left-1 bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                #{idx + 1}
              </span>
              <button
                type="button"
                title="Xóa ảnh khỏi album"
                onClick={() => onChange(images.filter((_, i) => i !== idx))}
                className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center bg-black/75 text-white transition-colors hover:bg-rose-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="flex aspect-[4/3] flex-col items-center justify-center border border-dashed border-card-border bg-card/60 text-muted transition-colors hover:border-foreground hover:text-foreground disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span className="mt-1 font-mono text-[10px] font-medium">
              {uploading ? "Đang tải..." : "Thêm ảnh"}
            </span>
          </button>
        </div>

        {error && (
          <p className="mt-2.5 text-xs font-medium text-rose-600">{error}</p>
        )}

        {showGallery && (
          <div className="mt-3.5 border-t border-card-border pt-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                Bấm vào ảnh để thêm / bỏ khỏi album
              </span>
              <button
                type="button"
                onClick={() => setShowGallery(false)}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" /> Đóng
              </button>
            </div>

            {loadingLib ? (
              <div className="flex items-center justify-center gap-2 py-6 font-mono text-xs text-muted">
                <Loader2 className="h-4 w-4 animate-spin" /> Đang tải thư viện
                ảnh...
              </div>
            ) : (
              <div className="grid max-h-48 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-6">
                {library.map((img) => {
                  const picked = images.includes(img.url);
                  return (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => toggleFromLibrary(img.url)}
                      className={`relative aspect-[4/3] overflow-hidden border transition-colors ${
                        picked
                          ? "border-2 border-foreground"
                          : "border-card-border hover:border-foreground"
                      }`}
                      title={img.label}
                    >
                      <img
                        src={img.url}
                        alt={img.label}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      {picked && (
                        <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center bg-primary-solid text-primary-solid-text">
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
