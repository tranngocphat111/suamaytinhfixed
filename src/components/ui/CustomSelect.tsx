"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Plus, Search } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  meta?: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: (SelectOption | string)[];
  placeholder?: string;
  searchable?: boolean;
  allowCreate?: boolean;
  createPlaceholder?: string;
  createLabel?: string;
  direction?: "down" | "up";
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Chọn một mục...",
  searchable = false,
  allowCreate = false,
  createPlaceholder = "Tìm hoặc nhập mục mới...",
  createLabel = "Thêm mới",
  direction = "down",
  size = "md",
  disabled = false,
  className = "",
  triggerClassName = "",
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const normalized: SelectOption[] = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === "string" ? { value: opt, label: opt } : opt
      ),
    [options]
  );

  const selected = normalized.find((o) => o.value === value);
  const showSearchBox = allowCreate || (searchable && normalized.length > 6);

  const trimmedSearch = search.trim();
  const canCreateNew =
    allowCreate &&
    trimmedSearch.length > 0 &&
    !normalized.some(
      (o) =>
        o.label.toLowerCase() === trimmedSearch.toLowerCase() ||
        o.value.toLowerCase() === trimmedSearch.toLowerCase()
    );

  const handleCreateNew = () => {
    if (!canCreateNew) return;
    onChange(trimmedSearch);
    setOpen(false);
    setSearch("");
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return normalized;
    return normalized.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.meta && o.meta.toLowerCase().includes(q))
    );
  }, [normalized, search]);

  const updatePosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const estimatedHeight = Math.min(300, normalized.length * 36 + (searchable ? 42 : 12));
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp =
      direction === "up" || (spaceBelow < estimatedHeight && spaceAbove > spaceBelow);

    const minWidth = Math.max(rect.width, 160);
    const maxLeft = window.innerWidth - minWidth - 8;
    const left = Math.max(8, Math.min(rect.left, maxLeft));

    setMenuStyle(
      openUp
        ? {
            position: "fixed",
            left,
            bottom: window.innerHeight - rect.top + 4,
            minWidth,
            maxWidth: Math.min(360, window.innerWidth - 16),
          }
        : {
            position: "fixed",
            left,
            top: rect.bottom + 4,
            minWidth,
            maxWidth: Math.min(360, window.innerWidth - 16),
          }
    );
  }, [direction, normalized.length, searchable]);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
      setSearch("");
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setSearch("");
      }
    };
    const onScrollOrResize = (e: Event) => {
      // Allow scrolling inside the dropdown list itself
      if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) {
        return;
      }
      updatePosition();
    };

    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, true);
    if (showSearchBox) {
      setTimeout(() => searchRef.current?.focus(), 20);
    }
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize, true);
    };
  }, [open, showSearchBox, updatePosition]);

  const heightClass = size === "sm" ? "h-9 px-3 text-xs" : "h-10 px-3 text-sm";

  const dropdownMenu =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={menuStyle}
            className="z-[120] border border-foreground/25 bg-card text-foreground shadow-xl"
          >
            {showSearchBox && (
              <div className="flex items-center border-b border-card-border bg-background px-2.5">
                <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && canCreateNew) {
                      e.preventDefault();
                      handleCreateNew();
                    }
                  }}
                  placeholder={allowCreate ? createPlaceholder : "Tìm nhanh..."}
                  className="h-9 w-full bg-transparent px-2 text-xs text-foreground placeholder:text-muted focus:outline-none"
                />
              </div>
            )}

            <div className="max-h-64 overflow-y-auto py-1">
              {canCreateNew && (
                <button
                  type="button"
                  onClick={handleCreateNew}
                  className="flex w-full items-center gap-2 border-b border-card-border bg-stage/60 px-3 py-2 text-left text-xs font-semibold text-foreground transition-colors hover:bg-primary-solid hover:text-primary-solid-text"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {createLabel}: &ldquo;{trimmedSearch}&rdquo;
                  </span>
                </button>
              )}

              {filtered.length === 0 && !canCreateNew ? (
                <div className="px-3 py-4 text-center text-xs text-muted">
                  Không tìm thấy mục phù hợp
                </div>
              ) : (
                filtered.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        setSearch("");
                      }}
                      className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs transition-colors ${
                        isSelected
                          ? "bg-primary-solid font-semibold text-primary-solid-text"
                          : "text-foreground hover:bg-stage"
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      <span className="flex shrink-0 items-center gap-1.5">
                        {opt.meta && (
                          <span
                            className={`font-mono text-[10px] ${
                              isSelected ? "opacity-75" : "text-muted"
                            }`}
                          >
                            {opt.meta}
                          </span>
                        )}
                        {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex w-full items-center justify-between gap-2 border bg-background text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${heightClass} ${
          open
            ? "border-foreground text-foreground"
            : "border-card-border text-foreground hover:border-foreground/50"
        } ${triggerClassName}`}
      >
        <span className="truncate font-medium">
          {selected ? (
            selected.label
          ) : value ? (
            value
          ) : (
            <span className="text-muted">{placeholder}</span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-200 ${
            open ? "rotate-180 text-foreground" : ""
          }`}
        />
      </button>

      {dropdownMenu}
    </div>
  );
}
