"use client";

import React from "react";
import { CalendarIcon, ClockIcon } from "@/components/payroll/payroll-icons";
import { formatDDMMYYYY, formatTime12 } from "@/lib/format";

const base =
  "w-full px-3 py-2.5 text-[13px] text-gray-800 placeholder-gray-400 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 disabled:bg-gray-50 disabled:text-gray-400";

const chevron =
  "bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%239ca3af%22%20stroke-width%3D%222%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_0.6rem_center]";

const borderFor = (error?: string) => (error ? "border-red-300" : "border-gray-200");

interface FieldShellProps {
  label: string;
  error?: string;
  hint?: React.ReactNode;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Label + control + error text, used by every employee form field. */
export function Field({ label, error, hint, optional, className = "", children }: FieldShellProps) {
  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-[12px] font-medium text-gray-700">
          {label}
          {optional && <span className="text-gray-400 font-normal"> (optional)</span>}
        </label>
        {hint}
      </div>
      {children}
      {error && (
        <p role="alert" className="text-xs text-red-600 mt-1">
          {error}
        </p>
      )}
    </div>
  );
}

interface TextInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  optional?: boolean;
  type?: "text" | "number" | "password" | "email" | "tel";
  min?: number;
  max?: number;
  step?: number;
  className?: string;
}

export function TextInput({ label, value, onChange, placeholder, error, optional, type = "text", min, max, step, className }: TextInputProps) {
  return (
    <Field label={label} error={error} optional={optional} className={className}>
      <input
        type={type}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        aria-invalid={!!error}
        className={`${base} ${borderFor(error)}`}
      />
    </Field>
  );
}

interface SelectInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: (string | { value: string; label: string })[];
  placeholder?: string;
  error?: string;
  hint?: React.ReactNode;
  optional?: boolean;
  className?: string;
}

export function SelectInput({ label, value, onChange, options, placeholder = "Select", error, hint, optional, className }: SelectInputProps) {
  const opts = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <Field label={label} error={error} hint={hint} optional={optional} className={className}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        aria-invalid={!!error}
        className={`${base} appearance-none pr-9 ${chevron} ${borderFor(error)} ${value ? "" : "text-gray-400"}`}
      >
        <option value="">{placeholder}</option>
        {opts.map((o) => (
          <option key={o.value} value={o.value} className="text-gray-800">
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

interface TextAreaFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  optional?: boolean;
  rows?: number;
  className?: string;
}

export function TextAreaField({ label, value, onChange, placeholder, error, optional, rows = 3, className }: TextAreaFieldProps) {
  return (
    <Field label={label} error={error} optional={optional} className={className}>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        aria-label={label}
        aria-invalid={!!error}
        className={`${base} resize-none ${borderFor(error)}`}
      />
    </Field>
  );
}

interface DateFieldProps {
  label: string;
  /** ISO yyyy-mm-dd */
  value: string;
  onChange: (iso: string) => void;
  min?: string;
  max?: string;
  error?: string;
  optional?: boolean;
  placeholder?: string;
  className?: string;
  /** How the date is displayed. Defaults to DD/MM/YYYY. */
  format?: (iso: string) => string;
}

/**
 * Shows the date as DD/MM/YYYY. A native date input sits invisibly on top so
 * the browser's date picker still opens.
 */
export function DateField({ label, value, onChange, min, max, error, optional, placeholder = "DD/MM/YYYY", className, format = formatDDMMYYYY }: DateFieldProps) {
  return (
    <Field label={label} error={error} optional={optional} className={className}>
      <div
        className={`relative flex items-center justify-between px-3 py-2.5 text-[13px] bg-white border rounded-lg focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-400 ${borderFor(error)}`}
      >
        <span className={value ? "text-gray-800" : "text-gray-400"}>{value ? format(value) : placeholder}</span>
        <CalendarIcon size={14} className="text-gray-400" />
        <input
          type="date"
          value={value}
          min={min}
          max={max}
          onChange={(e) => onChange(e.target.value)}
          onClick={(e) => e.currentTarget.showPicker?.()}
          aria-label={label}
          aria-invalid={!!error}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
    </Field>
  );
}

interface TimeFieldProps {
  label: string;
  /** "HH:MM" 24h */
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  className?: string;
}

/** Shows the time as "09:16 AM" with a native time picker underneath. */
export function TimeField({ label, value, onChange, error, placeholder = "HH:MM AM", className }: TimeFieldProps) {
  const display = value ? formatTime12(Number(value.slice(0, 2)), Number(value.slice(3, 5))) : "";
  return (
    <Field label={label} error={error} className={className}>
      <div
        className={`relative flex items-center justify-between px-3 py-2.5 text-[13px] bg-white border rounded-lg focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-400 ${borderFor(error)}`}
      >
        <span className={display ? "text-gray-800" : "text-gray-400"}>{display || placeholder}</span>
        <ClockIcon size={14} className="text-gray-400" />
        <input
          type="time"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onClick={(e) => e.currentTarget.showPicker?.()}
          aria-label={label}
          aria-invalid={!!error}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
    </Field>
  );
}

interface RadioCardsProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}

/** Bordered radio options such as Full Day / Half Day. */
export function RadioCards<T extends string>({ label, value, onChange, options }: RadioCardsProps<T>) {
  return (
    <fieldset>
      <legend className="block text-[12px] font-medium text-gray-700 mb-1.5">{label}</legend>
      <div className="grid grid-cols-2 gap-3">
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex items-center gap-2.5 px-3 py-2.5 text-[13px] border rounded-lg cursor-pointer transition-colors ${
              value === o.value ? "border-brand-300 bg-brand-50 text-brand-800" : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            <input
              type="radio"
              name={label}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="w-3.5 h-3.5 accent-brand-600"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
