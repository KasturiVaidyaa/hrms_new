"use client";

import React, { useEffect, useRef, useState } from "react";
import { CalendarIcon, ChevronDownIcon } from "./payroll-icons";

interface MonthPickerProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

export default function MonthPicker({ value, options, onChange }: MonthPickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-gray-800 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <CalendarIcon size={15} className="text-gray-500" />
        {value}
        <ChevronDownIcon size={14} className="text-gray-400" />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute left-0 mt-1 w-48 max-h-72 overflow-y-auto bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-30"
        >
          {options.map((o) => (
            <li key={o} role="option" aria-selected={o === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(o);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                  o === value ? "bg-brand-50 text-brand-700 font-medium" : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {o}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
