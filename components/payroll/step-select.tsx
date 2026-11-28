"use client";

import React, { useMemo, useState } from "react";
import Toast from "@/components/organisation/toast";
import Avatar from "./avatar";
import BankDetailsModal from "./bank-details-modal";
import DataTable, { type Column } from "./data-table";
import FilterSelect from "./filter-select";
import PayslipModal from "./payslip-modal";
import SearchInput from "./search-input";
import PayrollStatusBadge from "./payroll-status-badge";
import WizardShell from "./wizard-shell";
import { usePayroll } from "./payroll-context";
import { useToast } from "./use-toast";
import { FilterIcon, InfoIcon } from "./payroll-icons";
import { BRANCHES, DEPARTMENTS, MONTHS_2026 } from "./payroll.mock";
import { calcEmployee } from "./payroll.calc";
import { buildPayslip, type PayslipData } from "./payroll.reports";
import { formatINR } from "@/lib/format";
import type { BankAccount, RunEmployee } from "./payroll.types";

type FlagFilter = "none" | "lop" | "missing-bank" | "notice" | "other-run";
type Tab = "included" | "hold";

export default function StepSelect() {
  const {
    run, inScope, included, heldEmployees, selectedEmployees, totals, monthDays,
    setSetup, toggleSelected, holdEmployee, releaseEmployee, fixBank,
  } = usePayroll();
  const { toast, show, close } = useToast();

  const [tab, setTab] = useState<Tab>("included");
  const [branchFilter, setBranchFilter] = useState("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [flagFilter, setFlagFilter] = useState<FlagFilter>("none");
  const [search, setSearch] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);
  const [minSalary, setMinSalary] = useState("");
  const [maxSalary, setMaxSalary] = useState("");
  const [payslip, setPayslip] = useState<PayslipData | null>(null);
  const [fixTarget, setFixTarget] = useState<RunEmployee | null>(null);

  const lopOf = (e: RunEmployee) => run.adjustments[e.id]?.lopDays ?? e.baseLopDays;

  // Warning chip counts reflect everyone in scope (included and held).
  const counts = useMemo(
    () => ({
      lop: inScope.filter((e) => lopOf(e) > 3).length,
      missing: inScope.filter((e) => e.bank === null).length,
      notice: inScope.filter((e) => e.onNotice).length,
      otherRun: inScope.filter((e) => e.inOtherRun).length,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [inScope, run.adjustments]
  );

  const scopeBranches = run.setup.branchScope === "all" ? BRANCHES : run.setup.branches;

  const matches = (e: RunEmployee) => {
    if (branchFilter !== "all" && e.branch !== branchFilter) return false;
    if (deptFilter !== "all" && e.department !== deptFilter) return false;
    if (statusFilter === "ready" && e.bank === null) return false;
    if (statusFilter === "missing-bank" && e.bank !== null) return false;
    if (flagFilter === "lop" && !(lopOf(e) > 3)) return false;
    if (flagFilter === "missing-bank" && e.bank !== null) return false;
    if (flagFilter === "notice" && !e.onNotice) return false;
    if (flagFilter === "other-run" && !e.inOtherRun) return false;
    if (minSalary && e.salary < Number(minSalary)) return false;
    if (maxSalary && e.salary > Number(maxSalary)) return false;
    const q = search.trim().toLowerCase();
    if (q && !e.name.toLowerCase().includes(q) && !e.id.toLowerCase().includes(q)) return false;
    return true;
  };

  const rows = useMemo(
    () => (tab === "included" ? included : heldEmployees).filter(matches),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tab, included, heldEmployees, branchFilter, deptFilter, statusFilter, flagFilter, search, minSalary, maxSalary, run.adjustments]
  );

  const selectedSet = useMemo(() => new Set(run.selected), [run.selected]);

  const openPayslip = (e: RunEmployee) => {
    const c = calcEmployee(e, run.adjustments[e.id], monthDays);
    setPayslip(
      buildPayslip({
        employeeName: e.name,
        employeeId: e.id,
        department: e.department,
        period: run.setup.payPeriodMonth,
        gross: c.gross,
        totalDeductions: c.deductions,
      })
    );
  };

  const openFix = (e: RunEmployee) => setFixTarget(e);

  const saveBank = (e: RunEmployee, bank: BankAccount) => {
    fixBank(e.id, bank);
    show(`Bank details saved for ${e.name}`);
    setFixTarget(null);
  };

  const columns: Column<RunEmployee>[] = [
    { key: "id", header: "Employee ID", cell: (e) => <span className="text-gray-500">{e.id}</span> },
    {
      key: "name",
      header: "Name",
      cell: (e) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={e.name} />
          <span className="font-medium text-gray-800">{e.name}</span>
        </div>
      ),
    },
    { key: "dept", header: "Department", cell: (e) => <span className="text-gray-500">{e.department}</span> },
    { key: "branch", header: "Branch", cell: (e) => <span className="text-gray-500">{e.branch}</span> },
    {
      key: "salary",
      header: "Salary amount",
      cell: (e) => (
        <span className="inline-flex items-center gap-1.5 tabular-nums font-medium text-gray-800">
          {formatINR(e.salary)}
          <InfoIcon size={12} className="text-gray-300" />
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (e) =>
        tab === "hold" ? (
          <PayrollStatusBadge status="hold" />
        ) : e.bank === null ? (
          <PayrollStatusBadge status="missing-bank" />
        ) : (
          <PayrollStatusBadge status="ready" />
        ),
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (e) => (
        <div className="flex items-center justify-end gap-4 text-xs font-medium">
          {tab === "included" && e.bank === null ? (
            <button type="button" onClick={() => openFix(e)} className="text-brand-600 hover:text-brand-800">
              Fix →
            </button>
          ) : (
            <>
              <button type="button" onClick={() => openPayslip(e)} className="text-brand-600 hover:text-brand-800">
                View payslip
              </button>
              {tab === "included" ? (
                <button
                  type="button"
                  onClick={() => {
                    holdEmployee(e.id);
                    show(`${e.name} moved to Hold`);
                  }}
                  className="text-gray-500 hover:text-gray-800"
                >
                  Hold payment
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    releaseEmployee(e.id);
                    show(`${e.name} released to Included`);
                  }}
                  className="text-brand-600 hover:text-brand-800"
                >
                  Release payment
                </button>
              )}
            </>
          )}
        </div>
      ),
    },
  ];

  const chips: { key: FlagFilter; dot: string; text: string; count: number }[] = [
    { key: "lop", dot: "bg-orange-400", text: "have LOP above 3 days", count: counts.lop },
    { key: "missing-bank", dot: "bg-red-500", text: "missing bank details", count: counts.missing },
    { key: "notice", dot: "bg-sky-500", text: "on notice period", count: counts.notice },
    { key: "other-run", dot: "bg-brand-500", text: "already in Run #1", count: counts.otherRun },
  ];

  const resetKey = `${tab}|${branchFilter}|${deptFilter}|${statusFilter}|${flagFilter}|${search}|${minSalary}|${maxSalary}`;

  return (
    <WizardShell
      step={2}
      nextDisabled={selectedEmployees.length === 0}
      nextDisabledReason="Select at least one employee to continue"
      footerSummary={
        <span className="inline-flex items-baseline gap-4">
          <span className="font-semibold text-gray-900">
            {selectedEmployees.length} employee{selectedEmployees.length === 1 ? "" : "s"}
          </span>
          <span>
            Gross <span className="font-semibold text-gray-900">{formatINR(totals.gross)}</span>
          </span>
        </span>
      }
    >
      {/* Filters */}
      <div className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <FilterSelect
            ariaLabel="Pay period month"
            value={run.setup.payPeriodMonth}
            onChange={(v) => setSetup({ payPeriodMonth: v })}
            options={MONTHS_2026}
            className="w-40"
          />
          <FilterSelect
            ariaLabel="Branch"
            value={branchFilter}
            onChange={setBranchFilter}
            options={[
              { value: "all", label: `All Branches (${scopeBranches.length})` },
              ...scopeBranches.map((b) => ({ value: b, label: b })),
            ]}
            className="w-44"
          />
          <FilterSelect
            ariaLabel="Department"
            value={deptFilter}
            onChange={setDeptFilter}
            options={[{ value: "all", label: "All Departments" }, ...DEPARTMENTS.map((d) => ({ value: d, label: d }))]}
            className="w-48"
          />
          <FilterSelect
            ariaLabel="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All Statuses" },
              { value: "ready", label: "Ready" },
              { value: "missing-bank", label: "Missing bank details" },
            ]}
            className="w-44"
          />
          <button
            type="button"
            onClick={() => setMoreOpen((o) => !o)}
            aria-expanded={moreOpen}
            className={`inline-flex items-center gap-2 px-3 py-2 text-[13px] font-medium border rounded-lg transition-colors ${
              moreOpen || minSalary || maxSalary
                ? "bg-brand-50 border-brand-200 text-brand-700"
                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <FilterIcon size={14} />
            More filters
          </button>
        </div>
        {moreOpen && (
          <div className="flex flex-wrap items-end gap-4 mt-3">
            <label className="text-[11px] text-gray-500">
              Min salary (₹)
              <input
                type="number"
                min={0}
                value={minSalary}
                onChange={(e) => setMinSalary(e.target.value)}
                className="mt-1 block w-36 px-3 py-2 text-[13px] text-gray-800 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
              />
            </label>
            <label className="text-[11px] text-gray-500">
              Max salary (₹)
              <input
                type="number"
                min={0}
                value={maxSalary}
                onChange={(e) => setMaxSalary(e.target.value)}
                className="mt-1 block w-36 px-3 py-2 text-[13px] text-gray-800 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setMinSalary("");
                setMaxSalary("");
                setBranchFilter("all");
                setDeptFilter("all");
                setStatusFilter("all");
                setFlagFilter("none");
                setSearch("");
              }}
              className="px-3 py-2 text-[13px] font-medium text-gray-600 hover:text-gray-900"
            >
              Clear all
            </button>
          </div>
        )}
        <SearchInput value={search} onChange={setSearch} placeholder="Search employees…" className="w-60 mt-3" />
      </div>

      {/* Warning chips */}
      <div className="flex flex-wrap gap-2 mt-4">
        {chips.map((c) => {
          const active = flagFilter === c.key;
          return (
            <button
              key={c.key}
              type="button"
              aria-pressed={active}
              onClick={() => setFlagFilter(active ? "none" : c.key)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 text-[11px] rounded-full border transition-colors ${
                active
                  ? "bg-brand-50 border-brand-300 text-brand-800"
                  : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
              {c.count} {c.text}
            </button>
          );
        })}
      </div>

      {/* Tabs + table */}
      <div className="mt-4 rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
        <div className="flex gap-6 px-4 border-b border-gray-100" role="tablist">
          {(
            [
              ["included", "Included", included.length],
              ["hold", "Hold", heldEmployees.length],
            ] as const
          ).map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`py-3 text-[13px] font-medium border-b-2 -mb-px transition-colors ${
                tab === key ? "text-brand-700 border-brand-600" : "text-gray-500 border-transparent hover:text-gray-700"
              }`}
            >
              {label}{" "}
              <span className={`ml-1 px-1.5 py-0.5 rounded-md text-[10px] ${tab === key ? "bg-brand-100 text-brand-700" : "bg-gray-100 text-gray-500"}`}>
                {count}
              </span>
            </button>
          ))}
        </div>
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(e) => e.id}
          pageSize={8}
          selectable={tab === "included"}
          selectedKeys={selectedSet}
          isRowSelectable={(e) => e.bank !== null}
          onToggleRow={(id, checked) => toggleSelected([id], checked)}
          onToggleAll={(ids, checked) => toggleSelected(ids, checked)}
          noun="employees"
          emptyMessage={tab === "hold" ? "No employees on hold." : "No employees match these filters."}
          resetKey={resetKey}
          minWidth={900}
        />
      </div>

      <PayslipModal payslip={payslip} onClose={() => setPayslip(null)} />

      <BankDetailsModal employee={fixTarget} onClose={() => setFixTarget(null)} onSave={saveBank} />

      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </WizardShell>
  );
}
