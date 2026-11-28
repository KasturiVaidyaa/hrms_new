"use client";

import React, { useMemo, useState } from "react";
import WizardShell from "./wizard-shell";
import { usePayroll } from "./payroll-context";
import { BRANCHES, EXISTING_RUN, MONTHS_2026 } from "./payroll.mock";
import { CalendarIcon, ChevronDownIcon, WarningIcon, XIcon } from "./payroll-icons";
import { formatLongDate } from "@/lib/format";

interface Errors {
  runName?: string;
  payPeriodMonth?: string;
  payDate?: string;
  branches?: string;
}

const inputBase =
  "w-full px-3 py-2.5 text-[13px] text-gray-800 placeholder-gray-400 bg-gray-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 focus:bg-white";

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] text-gray-500 mb-1.5">{label}</label>
      {children}
      {error && (
        <p role="alert" className="text-xs text-red-600 mt-1">
          {error}
        </p>
      )}
    </div>
  );
}

export default function StepSetup() {
  const { run, setSetup } = usePayroll();
  const { setup } = run;
  const [submitted, setSubmitted] = useState(false);
  const [branchQuery, setBranchQuery] = useState("");
  const [branchListOpen, setBranchListOpen] = useState(false);

  const errors = useMemo<Errors>(() => {
    const e: Errors = {};
    if (!setup.runName.trim()) e.runName = "Run name is required";
    if (!setup.payPeriodMonth) e.payPeriodMonth = "Select a pay period month";
    if (!setup.payDate) e.payDate = "Pay date is required";
    if (setup.branchScope === "selected" && setup.branches.length === 0) {
      e.branches = "Add at least one branch";
    }
    return e;
  }, [setup]);

  const show = (key: keyof Errors) => (submitted ? errors[key] : undefined);

  const handleNext = () => {
    setSubmitted(true);
    return Object.keys(errors).length === 0;
  };

  const remaining = BRANCHES.filter(
    (b) => !setup.branches.includes(b) && b.toLowerCase().includes(branchQuery.toLowerCase())
  );

  const addBranch = (name: string) => {
    if (!setup.branches.includes(name)) setSetup({ branches: [...setup.branches, name] });
    setBranchQuery("");
    setBranchListOpen(false);
  };

  return (
    <WizardShell step={1} hideTitle onNext={handleNext}>
      <section className="max-w-[600px] mx-auto bg-white rounded-2xl border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-7">
        <h1 className="text-xl font-semibold text-gray-900">Payroll Run Configuration</h1>
        <p className="text-xs text-gray-500 mt-1">Configure the basic parameters for the upcoming payroll cycle.</p>

        <div className="space-y-5 mt-6">
          <Field label="Run name" error={show("runName")}>
            <input
              type="text"
              value={setup.runName}
              onChange={(e) => setSetup({ runName: e.target.value })}
              aria-invalid={!!show("runName")}
              className={`${inputBase} ${show("runName") ? "border-red-300" : "border-gray-100"}`}
            />
          </Field>

          <Field label="Pay period month" error={show("payPeriodMonth")}>
            <div className="relative">
              <select
                value={setup.payPeriodMonth}
                onChange={(e) => setSetup({ payPeriodMonth: e.target.value })}
                className={`${inputBase} appearance-none pr-9 ${show("payPeriodMonth") ? "border-red-300" : "border-gray-100"}`}
              >
                {MONTHS_2026.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <ChevronDownIcon size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </Field>

          <Field label="Pay date" error={show("payDate")}>
            {/* The native date input sits invisibly on top so the browser's date picker opens,
                while the visible text uses the design's "November 05, 2026" format. */}
            <div
              className={`relative flex items-center justify-between px-3 py-2.5 text-[13px] bg-gray-50 border rounded-lg focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-400 ${
                show("payDate") ? "border-red-300" : "border-gray-100"
              }`}
            >
              <span className={setup.payDate ? "text-gray-800" : "text-gray-400"}>
                {setup.payDate ? formatLongDate(setup.payDate) : "Select a date"}
              </span>
              <CalendarIcon size={14} className="text-gray-500" />
              <input
                type="date"
                value={setup.payDate}
                min="2026-01-01"
                max="2026-12-31"
                onChange={(e) => setSetup({ payDate: e.target.value })}
                onClick={(e) => e.currentTarget.showPicker?.()}
                aria-label="Pay date"
                aria-invalid={!!show("payDate")}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </Field>

          <fieldset>
            <legend className="block text-[11px] text-gray-500 mb-2">Branch scope</legend>
            <div className="space-y-2">
              {(
                [
                  ["all", "All branches"],
                  ["selected", "Select branches"],
                ] as const
              ).map(([value, label]) => (
                <label key={value} className="flex items-center gap-2 text-[13px] text-gray-700 cursor-pointer">
                  <input
                    type="radio"
                    name="branchScope"
                    checked={setup.branchScope === value}
                    onChange={() => setSetup({ branchScope: value })}
                    className="w-3.5 h-3.5 accent-brand-600"
                  />
                  {label}
                </label>
              ))}
            </div>

            {setup.branchScope === "selected" && (
              <div className="mt-3">
                <div
                  className={`relative flex flex-wrap items-center gap-2 px-3 py-2 bg-gray-50 border rounded-lg ${
                    show("branches") ? "border-red-300" : "border-gray-100"
                  }`}
                >
                  {setup.branches.map((b) => (
                    <span
                      key={b}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] text-gray-700 bg-white border border-gray-200 rounded-md"
                    >
                      {b}
                      <button
                        type="button"
                        onClick={() => setSetup({ branches: setup.branches.filter((x) => x !== b) })}
                        aria-label={`Remove ${b}`}
                        className="text-gray-400 hover:text-gray-700"
                      >
                        <XIcon size={11} />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={branchQuery}
                    onChange={(e) => {
                      setBranchQuery(e.target.value);
                      setBranchListOpen(true);
                    }}
                    onFocus={() => setBranchListOpen(true)}
                    onBlur={() => setTimeout(() => setBranchListOpen(false), 120)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (remaining[0]) addBranch(remaining[0]);
                      }
                    }}
                    placeholder="Add branch…"
                    aria-label="Add branch"
                    className="flex-1 min-w-24 bg-transparent text-[12px] text-gray-700 placeholder-gray-400 focus:outline-none"
                  />
                  {branchListOpen && remaining.length > 0 && (
                    <ul className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-20">
                      {remaining.map((b) => (
                        <li key={b}>
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => addBranch(b)}
                            className="w-full text-left px-3 py-2 text-[13px] text-gray-700 hover:bg-gray-50"
                          >
                            {b}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {show("branches") && (
                  <p role="alert" className="text-xs text-red-600 mt-1">
                    {errors.branches}
                  </p>
                )}
              </div>
            )}
          </fieldset>

          <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-100 px-3 py-2.5 text-[12px] text-amber-800">
            <WarningIcon size={14} className="mt-0.5 shrink-0 text-amber-500" />
            <p>
              {EXISTING_RUN.name} already covers {EXISTING_RUN.employees} employees. They will be flagged here to
              avoid double payment.
            </p>
          </div>
        </div>
      </section>
    </WizardShell>
  );
}
