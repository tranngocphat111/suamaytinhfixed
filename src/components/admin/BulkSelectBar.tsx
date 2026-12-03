"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Check, Minus, Trash2, X } from "lucide-react";

interface TableCheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  ariaLabel: string;
  onChange: () => void;
}

export function TableCheckbox({
  checked,
  indeterminate = false,
  disabled = false,
  ariaLabel,
  onChange,
}: TableCheckboxProps) {
  const isActive = checked || indeterminate;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onChange();
      }}
      className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 ${
        disabled
          ? "cursor-not-allowed border-card-border bg-stage/60 opacity-40"
          : isActive
            ? "border-foreground bg-primary-solid text-primary-solid-text"
            : "border-foreground/30 bg-background hover:border-foreground"
      }`}
    >
      {checked ? (
        <Check className="h-3 w-3 stroke-[3]" />
      ) : indeterminate ? (
        <Minus className="h-3 w-3 stroke-[3]" />
      ) : null}
    </button>
  );
}

interface BulkActionBarProps {
  selectedCount: number;
  filteredCount: number;
  totalCount: number;
  itemLabel: string;
  onSelectAllFiltered: () => void;
  onClearSelection: () => void;
  onDeleteSelected: () => void;
  onDeleteAll: () => void;
  disabled?: boolean;
}

export function BulkActionBar({
  selectedCount,
  filteredCount,
  totalCount,
  itemLabel,
  onSelectAllFiltered,
  onClearSelection,
  onDeleteSelected,
  onDeleteAll,
  disabled = false,
}: BulkActionBarProps) {
  if (totalCount === 0) return null;

  const hasSelection = selectedCount > 0;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 border-b border-card-border px-4 py-2.5 text-xs transition-colors ${
        hasSelection
          ? "bg-stage"
          : "bg-card"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        {hasSelection ? (
          <>
            <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-foreground">
              <span className="inline-flex h-5 min-w-5 items-center justify-center bg-primary-solid px-1.5 text-[11px] text-primary-solid-text">
                {selectedCount}
              </span>
              Đã chọn {selectedCount} {itemLabel}
            </span>

            {filteredCount > selectedCount && (
              <button
                type="button"
                onClick={onSelectAllFiltered}
                disabled={disabled}
                className="font-mono text-[11px] font-semibold text-foreground underline underline-offset-4 hover:opacity-75 disabled:opacity-50"
              >
                Chọn toàn bộ {filteredCount} {itemLabel} đang lọc
              </button>
            )}

            <button
              type="button"
              onClick={onClearSelection}
              disabled={disabled}
              className="inline-flex items-center gap-1 border border-card-border bg-background px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:border-foreground hover:text-foreground disabled:opacity-50"
            >
              <X className="h-3 w-3" /> Bỏ chọn
            </button>
          </>
        ) : (
          <span className="font-mono text-[11px] text-muted">
            Tổng cộng <strong className="text-foreground">{totalCount}</strong>{" "}
            {itemLabel} · Tick ô vuông để chọn nhiều mục cần xóa
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {hasSelection && (
          <button
            type="button"
            onClick={onDeleteSelected}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 border border-rose-600 bg-rose-600 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Xóa đã chọn ({selectedCount})
          </button>
        )}

        <button
          type="button"
          onClick={onDeleteAll}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 border border-rose-500/40 bg-rose-500/5 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-600 transition-colors hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-50 dark:text-rose-400 dark:hover:text-white"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Xóa tất cả ({totalCount})
        </button>
      </div>
    </div>
  );
}

/**
 * Shared multi-select state helper for paginated admin tables.
 */
export function useTableSelection(
  pageIds: string[],
  selectableAllIds: string[]
) {
  const [selectedSet, setSelectedSet] = useState<Set<string>>(new Set());

  const validIdSet = useMemo(
    () => new Set(selectableAllIds),
    [selectableAllIds]
  );

  const selectedIds = useMemo(
    () => Array.from(selectedSet).filter((id) => validIdSet.has(id)),
    [selectedSet, validIdSet]
  );

  const selectedOnPage = useMemo(
    () => pageIds.filter((id) => selectedSet.has(id) && validIdSet.has(id)),
    [pageIds, selectedSet, validIdSet]
  );

  const allPageSelected =
    pageIds.length > 0 && selectedOnPage.length === pageIds.length;
  const somePageSelected =
    selectedOnPage.length > 0 && selectedOnPage.length < pageIds.length;

  const isSelected = useCallback(
    (id: string) => selectedSet.has(id) && validIdSet.has(id),
    [selectedSet, validIdSet]
  );

  const toggleOne = useCallback((id: string) => {
    setSelectedSet((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const togglePage = useCallback(() => {
    setSelectedSet((prev) => {
      const next = new Set(prev);
      const everySelected =
        pageIds.length > 0 && pageIds.every((id) => next.has(id));
      if (everySelected) {
        pageIds.forEach((id) => next.delete(id));
      } else {
        pageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  }, [pageIds]);

  const selectAllFiltered = useCallback(() => {
    setSelectedSet(new Set(selectableAllIds));
  }, [selectableAllIds]);

  const clearSelection = useCallback(() => {
    setSelectedSet(new Set());
  }, []);

  return {
    selectedIds,
    selectedCount: selectedIds.length,
    allPageSelected,
    somePageSelected,
    isSelected,
    toggleOne,
    togglePage,
    selectAllFiltered,
    clearSelection,
  };
}
