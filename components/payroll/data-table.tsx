"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  cell: (row: T, index: number) => React.ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  pageSize?: number;
  /** Shows a checkbox column. */
  selectable?: boolean;
  selectedKeys?: Set<string>;
  onToggleRow?: (key: string, checked: boolean) => void;
  /** Called with every selectable row key when the header checkbox is toggled. */
  onToggleAll?: (keys: string[], checked: boolean) => void;
  isRowSelectable?: (row: T) => boolean;
  /** Singular/plural noun for the "Showing x of y" caption. */
  noun?: string;
  emptyMessage?: string;
  /** Extra text after the "Showing" caption, e.g. "6 selected for processing". */
  summaryExtra?: React.ReactNode;
  /** Change this value to jump back to page 1 (e.g. when filters change). */
  resetKey?: string | number;
  minWidth?: number;
  /** Hide the "Showing x of y" caption and pagination (compact lists). */
  hideFooter?: boolean;
  /** Sentence-case, regular-weight column headers instead of small uppercase ones. */
  plainHeaders?: boolean;
  /** Tighter cell padding for wide tables. */
  compact?: boolean;
}

function pageWindow(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "…")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("…");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push("…");
  pages.push(total);
  return pages;
}

export default function DataTable<T>({
  columns,
  rows,
  rowKey,
  pageSize = 6,
  selectable = false,
  selectedKeys,
  onToggleRow,
  onToggleAll,
  isRowSelectable,
  noun = "records",
  emptyMessage = "No records found.",
  summaryExtra,
  resetKey,
  minWidth = 760,
  hideFooter = false,
  plainHeaders = false,
  compact = false,
}: DataTableProps<T>) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
  }, [resetKey]);

  const start = (currentPage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  const selectableKeys = useMemo(
    () => rows.filter((r) => (isRowSelectable ? isRowSelectable(r) : true)).map(rowKey),
    [rows, isRowSelectable, rowKey]
  );
  const selectedCount = selectableKeys.filter((k) => selectedKeys?.has(k)).length;
  const allSelected = selectableKeys.length > 0 && selectedCount === selectableKeys.length;

  const headerCheckbox = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (headerCheckbox.current) {
      headerCheckbox.current.indeterminate = selectedCount > 0 && !allSelected;
    }
  }, [selectedCount, allSelected]);

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-left" style={{ minWidth }}>
          <thead>
            <tr className="border-b border-gray-200">
              {selectable && (
                <th className="pl-4 pr-2 py-3 w-10">
                  <input
                    ref={headerCheckbox}
                    type="checkbox"
                    checked={allSelected}
                    disabled={selectableKeys.length === 0}
                    onChange={(e) => onToggleAll?.(selectableKeys, e.target.checked)}
                    aria-label="Select all rows"
                    className="w-4 h-4 accent-brand-600 cursor-pointer"
                  />
                </th>
              )}
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={`${compact ? "px-2 leading-tight" : "px-3 whitespace-nowrap"} py-3 ${plainHeaders ? "text-xs font-normal text-gray-500" : "text-[10px] font-semibold text-gray-500 uppercase tracking-wider"} ${c.headerClassName ?? ""}`}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, i) => {
              const key = rowKey(row);
              const canSelect = isRowSelectable ? isRowSelectable(row) : true;
              return (
                <tr key={key} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50/60 transition-colors">
                  {selectable && (
                    <td className="pl-4 pr-2 py-3 w-10">
                      <input
                        type="checkbox"
                        checked={!!selectedKeys?.has(key)}
                        disabled={!canSelect}
                        onChange={(e) => onToggleRow?.(key, e.target.checked)}
                        aria-label={`Select row ${key}`}
                        className="w-4 h-4 accent-brand-600 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      />
                    </td>
                  )}
                  {columns.map((c) => (
                    <td key={c.key} className={`${compact ? "px-2" : "px-3"} py-3 text-[13px] text-gray-700 ${c.cellClassName ?? ""}`}>
                      {c.cell(row, start + i)}
                    </td>
                  ))}
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="px-4 py-12 text-center text-sm text-gray-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!hideFooter && (
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-gray-100">
        <p className="text-xs text-gray-500">
          {rows.length === 0
            ? `Showing 0 of 0 ${noun}`
            : `Showing ${start + 1}–${start + pageRows.length} of ${rows.length} ${noun}`}
          {summaryExtra && <span className="text-brand-600 ml-2">{summaryExtra}</span>}
        </p>
        {totalPages > 1 && (
          <div className="flex items-center gap-1" role="navigation" aria-label="Pagination">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="px-2.5 py-1 text-xs rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {pageWindow(currentPage, totalPages).map((p, i) =>
              p === "…" ? (
                <span key={`gap-${i}`} className="px-1 text-xs text-gray-400">…</span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  aria-current={p === currentPage ? "page" : undefined}
                  className={`min-w-7 px-2 py-1 text-xs rounded-md border transition-colors ${
                    p === currentPage
                      ? "bg-brand-600 border-brand-600 text-white"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              )
            )}
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="px-2.5 py-1 text-xs rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
