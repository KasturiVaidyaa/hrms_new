"use client";

import React, { useMemo, useState } from "react";
import Modal from "@/components/organisation/modal";
import Toast from "@/components/organisation/toast";
import DataTable, { type Column } from "./data-table";
import FilterSelect from "./filter-select";
import SearchInput from "./search-input";
import StatCard from "./stat-card";
import WizardShell from "./wizard-shell";
import { usePayroll } from "./payroll-context";
import { useToast } from "./use-toast";
import { calcEmployee, lopDeductionFor, type CalcRow } from "./payroll.calc";
import { PENDING_LEAVE_REQUESTS, DEPARTMENTS } from "./payroll.mock";
import { downloadCsv } from "@/lib/download";
import { formatINR } from "@/lib/format";
import {
  CheckCircleIcon,
  CheckIcon,
  EditIcon,
  EyeIcon,
  RefreshIcon,
  SendIcon,
  WarningIcon,
} from "./payroll-icons";
import Avatar from "./avatar";

type View = "unified" | "attendance" | "salary";
type StatusFilter = "all" | "issues" | "adjusted" | "negative";
type SortKey = "id" | "name" | "net-desc" | "net-asc" | "lop-desc";

const commentStyles: Record<CalcRow["comment"], string> = {
  Good: "bg-green-50 text-green-700",
  "Low Attendance": "bg-amber-50 text-amber-700",
  "Very Low Attendance": "bg-red-50 text-red-600",
  Adjusted: "bg-sky-50 text-sky-700",
};

export default function StepCalculate() {
  const {
    run, calcRows, totals, monthDays, negativeNetRows, hasUnacknowledgedWarnings,
    setAdjustment, acknowledgeNegativeNet,
  } = usePayroll();
  const { toast, show, close } = useToast();

  const [view, setView] = useState<View>("unified");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("id");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [checked, setChecked] = useState<Set<string>>(() => new Set(calcRows.map((r) => r.employee.id)));
  const [recalculating, setRecalculating] = useState(false);

  const [editTarget, setEditTarget] = useState<CalcRow | null>(null);
  const [editForm, setEditForm] = useState({ lop: "0", ot: "0" });
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkForm, setBulkForm] = useState({ lop: "", ot: "" });

  const tab = view === "salary" ? "salary" : "attendance";

  const issueCount = calcRows.filter((r) => r.lopDays > 3).length;
  const alertCount = calcRows.filter((r) => r.lopDays >= 6).length;

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = calcRows.filter((r) => {
      const e = r.employee;
      if (q && !e.name.toLowerCase().includes(q) && !e.id.toLowerCase().includes(q) && !e.department.toLowerCase().includes(q)) return false;
      if (deptFilter !== "all" && e.department !== deptFilter) return false;
      if (statusFilter === "issues" && !(r.lopDays > 3 || r.net < 0)) return false;
      if (statusFilter === "adjusted" && !r.adjusted) return false;
      if (statusFilter === "negative" && r.net >= 0) return false;
      return true;
    });
    const sorters: Record<SortKey, (a: CalcRow, b: CalcRow) => number> = {
      id: (a, b) => a.employee.id.localeCompare(b.employee.id),
      name: (a, b) => a.employee.name.localeCompare(b.employee.name),
      "net-desc": (a, b) => b.net - a.net,
      "net-asc": (a, b) => a.net - b.net,
      "lop-desc": (a, b) => b.lopDays - a.lopDays,
    };
    return [...list].sort(sorters[sortKey]);
  }, [calcRows, search, deptFilter, statusFilter, sortKey]);

  const breakdown = useMemo(() => {
    const emp = calcRows.map((r) => r.employee);
    return {
      statutory: emp.reduce((a, e) => a + e.statutory, 0),
      lop: calcRows.reduce((a, r) => a + lopDeductionFor(r.employee.salary, r.lopDays, monthDays), 0),
      other: emp.reduce((a, e) => a + e.otherDeductions, 0),
      overtime: calcRows.reduce((a, r) => a + r.overtimePay, 0),
    };
  }, [calcRows, monthDays]);

  // ── edit modal ──
  const openEdit = (r: CalcRow) => {
    setEditTarget(r);
    setEditForm({ lop: String(r.lopDays), ot: String(r.overtimeHours) });
  };

  const editPreview = useMemo(() => {
    if (!editTarget) return null;
    return calcEmployee(
      editTarget.employee,
      { lopDays: clampNum(editForm.lop, 0, monthDays), overtimeHours: clampNum(editForm.ot, 0, 200) },
      monthDays
    );
  }, [editTarget, editForm, monthDays]);

  const saveEdit = () => {
    if (!editTarget || !editPreview) return;
    setAdjustment(editTarget.employee.id, { lopDays: editPreview.lopDays, overtimeHours: editPreview.overtimeHours });
    show(`Recalculated ${editTarget.employee.name}`);
    setEditTarget(null);
  };

  const resetEdit = () => {
    if (!editTarget) return;
    setEditForm({ lop: String(editTarget.employee.baseLopDays), ot: String(editTarget.employee.baseOvertimeHours) });
  };

  // ── bulk adjust ──
  const applyBulk = () => {
    const ids = [...checked].filter((id) => calcRows.some((r) => r.employee.id === id));
    if (ids.length === 0) return;
    ids.forEach((id) => {
      const r = calcRows.find((x) => x.employee.id === id)!;
      setAdjustment(id, {
        lopDays: bulkForm.lop === "" ? r.lopDays : clampNum(bulkForm.lop, 0, monthDays),
        overtimeHours: bulkForm.ot === "" ? r.overtimeHours : clampNum(bulkForm.ot, 0, 200),
      });
    });
    show(`Adjusted ${ids.length} employee${ids.length === 1 ? "" : "s"}`);
    setBulkOpen(false);
    setBulkForm({ lop: "", ot: "" });
  };

  const recalc = () => {
    setRecalculating(true);
    // Calculations are derived live; this simulates the batch job the API will run.
    setTimeout(() => {
      setRecalculating(false);
      show(`Batch recalculated for ${calcRows.length} employees`);
    }, 700);
  };

  const exportCsv = () => {
    downloadCsv(`Payroll_Calculation_${run.setup.payPeriodMonth.replace(/\s+/g, "_")}.csv`, [
      ["Employee ID", "Name", "Designation", "Month days", "Working days", "Payable days", "LOP days", "Prev month adj", "Overtime hrs", "Overtime pay", "Gross", "Deductions", "Net pay", "Comment"],
      ...rows.map((r) => [
        r.employee.id, r.employee.name, r.employee.designation, r.monthDays, r.workingDays, r.payableDays,
        r.lopDays, r.prevMonthAdj, r.overtimeHours, r.overtimePay, r.gross, r.deductions, r.net, r.comment,
      ]),
    ]);
    show(`Exported ${rows.length} rows`);
  };

  const showAttendance = view !== "salary";
  const showSalary = view !== "attendance";

  const columns: Column<CalcRow>[] = [
    {
      key: "employee",
      header: "Employee",
      cell: (r) => (
        <div className="flex items-center gap-2.5 min-w-40">
          <Avatar name={r.employee.name} />
          <div className="leading-tight">
            <p className="font-medium text-gray-900 text-[13px]">{r.employee.name}</p>
            <p className="text-[10px] text-gray-400">
              {r.employee.id} · {r.employee.designation}
            </p>
          </div>
        </div>
      ),
    },
    ...(showAttendance
      ? ([
          { key: "monthDays", header: "Month days", headerClassName: "text-center", cellClassName: "text-center", cell: (r) => r.monthDays },
          { key: "workingDays", header: "Working days", headerClassName: "text-center", cellClassName: "text-center", cell: (r) => r.workingDays },
          { key: "payableDays", header: "Payable days", headerClassName: "text-center", cellClassName: "text-center font-medium text-green-700", cell: (r) => r.payableDays },
          {
            key: "lop",
            header: "LOP leaves",
            headerClassName: "text-center",
            cellClassName: "text-center",
            cell: (r) =>
              r.lopDays > 0 ? (
                <span className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
                  {r.lopDays}
                </span>
              ) : (
                <span className="text-[11px] text-gray-400">0 days</span>
              ),
          },
        ] as Column<CalcRow>[])
      : []),
    ...(showSalary
      ? ([
          {
            key: "prev",
            header: "Prev month",
            headerClassName: "text-right",
            cellClassName: "text-right tabular-nums",
            cell: (r) =>
              r.prevMonthAdj === 0 ? (
                <span className="text-gray-300">—</span>
              ) : (
                <span className={r.prevMonthAdj > 0 ? "text-green-600" : "text-red-500"}>
                  {r.prevMonthAdj > 0 ? "+" : ""}
                  {formatINR(r.prevMonthAdj)}
                </span>
              ),
          },
        ] as Column<CalcRow>[])
      : []),
    {
      key: "overtime",
      header: "Overtime",
      headerClassName: "text-right",
      cellClassName: "text-right text-[12px] text-gray-600 whitespace-nowrap",
      cell: (r) =>
        r.overtimeHours > 0 ? (
          <span className="tabular-nums">
            {r.overtimeHours} hrs <span className="text-gray-400">({formatINR(r.overtimePay)})</span>
          </span>
        ) : (
          <span className="text-gray-300">0</span>
        ),
    },
    ...(showSalary
      ? ([
          { key: "gross", header: "Gross salary", headerClassName: "text-right", cellClassName: "text-right tabular-nums font-medium text-gray-800", cell: (r) => formatINR(r.gross) },
          { key: "ded", header: "Deductions", headerClassName: "text-right", cellClassName: "text-right tabular-nums font-medium text-red-500", cell: (r) => formatINR(-r.deductions) },
          {
            key: "net",
            header: "Net pay",
            headerClassName: "text-right",
            cellClassName: "text-right tabular-nums font-bold",
            cell: (r) => <span className={r.net < 0 ? "text-red-600" : "text-brand-700"}>{formatINR(r.net)}</span>,
          },
        ] as Column<CalcRow>[])
      : []),
    {
      key: "comments",
      header: "Comments",
      headerClassName: "text-center",
      cellClassName: "text-center",
      cell: (r) => (
        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${commentStyles[r.comment]}`}>
          {r.comment}
        </span>
      ),
    },
    {
      key: "action",
      header: "Action",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (r) => (
        <button
          type="button"
          onClick={() => openEdit(r)}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-brand-700 border border-brand-200 bg-brand-50 rounded-md hover:bg-brand-100"
        >
          <EditIcon size={11} />
          Edit / Adjust
        </button>
      ),
    },
  ];

  const toggleOne = (id: string, on: boolean) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  const toggleMany = (ids: string[], on: boolean) =>
    setChecked((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });

  const selectedCount = calcRows.filter((r) => checked.has(r.employee.id)).length;
  const bankOk = calcRows.every((r) => r.employee.bank !== null);
  const negativeAcknowledged = negativeNetRows.length > 0 && !hasUnacknowledgedWarnings;
  const t = totals;

  return (
    <WizardShell
      step={3}
      nextDisabled={hasUnacknowledgedWarnings || calcRows.length === 0}
      nextDisabledReason={
        calcRows.length === 0 ? "No employees selected" : "Acknowledge the pre-flight warnings to continue"
      }
    >
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard variant="plain" label="Employees" value={t.count} />
        <StatCard variant="plain" label="Gross" value={formatINR(t.gross)} />
        <StatCard variant="plain" label="Deductions" value={formatINR(t.deductions)} />
        <StatCard variant="plain" label="Net pay" value={formatINR(t.net)} valueClassName="!text-brand-700" />
        <StatCard variant="plain" label="Employer cont." value={formatINR(t.employerContribution)} />
        <StatCard variant="plain" label="Total cost" value={formatINR(t.totalCost)} />
      </div>

      {/* Insights */}
      <div className="flex flex-wrap items-center gap-2 mt-4 rounded-xl bg-white border border-gray-100 px-4 py-2.5">
        <span className="text-[11px] text-gray-500 mr-1">Insights:</span>
        <button
          type="button"
          onClick={() => {
            setStatusFilter("issues");
            setSortKey("lop-desc");
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] rounded-full bg-orange-50 text-orange-800 hover:bg-orange-100"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
          {issueCount} Attendance Issues (High LOP / Absenteeism)
        </button>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] rounded-full bg-sky-50 text-sky-800">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
          {PENDING_LEAVE_REQUESTS} Pending Leaves
        </span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] rounded-full bg-green-50 text-green-800">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
          All Selected Employees Synced
        </span>
        <button
          type="button"
          onClick={() => show(`Attendance alert sent to ${alertCount} employee${alertCount === 1 ? "" : "s"}`)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] rounded-full bg-brand-50 text-brand-700 hover:bg-brand-100"
        >
          <SendIcon size={11} />
          Send Attendance Alert ({alertCount})
        </button>
      </div>

      {/* Table panel */}
      <div className="mt-4 rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-wrap items-center gap-3 px-4 pt-4">
          <div className="inline-flex p-0.5 bg-gray-50 border border-gray-200 rounded-lg" role="tablist">
            {(
              [
                ["attendance", "Attendance Tracker & LOP"],
                ["salary", "Salary Calculation & Gross/Net"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setView(key)}
                className={`px-3 py-1.5 text-[11px] font-medium rounded-md transition-colors ${
                  tab === key ? "bg-white text-brand-700 shadow-sm border border-brand-100" : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="inline-flex p-0.5 bg-gray-50 border border-gray-200 rounded-lg" role="group" aria-label="Column view">
            {(
              [
                ["unified", "Unified Master View"],
                ["attendance", "Attendance Only"],
                ["salary", "Salary Only"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={view === key}
                onClick={() => setView(key)}
                className={`px-3 py-1.5 text-[11px] font-medium rounded-md transition-colors ${
                  view === key ? "bg-white text-gray-900 shadow-sm border border-gray-200" : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPreviewOpen((o) => !o)}
            aria-pressed={previewOpen}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium rounded-lg border transition-colors ${
              previewOpen ? "bg-brand-600 border-brand-600 text-white" : "bg-brand-50 border-brand-200 text-brand-700 hover:bg-brand-100"
            }`}
          >
            <EyeIcon size={12} />
            Quick Breakdown Preview
          </button>
        </div>

        {previewOpen && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-4 pt-4">
            {[
              ["Statutory (PF/ESI/PT/TDS)", breakdown.statutory],
              ["LOP deductions", breakdown.lop],
              ["Other deductions", breakdown.other],
              ["Overtime pay", breakdown.overtime],
            ].map(([label, value]) => (
              <div key={label as string} className="rounded-lg bg-brand-50/60 border border-brand-100 px-3 py-2.5">
                <p className="text-[10px] uppercase tracking-wider text-brand-700/80">{label}</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{formatINR(value as number)}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 px-4 py-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name, employee ID, department"
            className="w-72"
          />
          <FilterSelect
            ariaLabel="Status"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as StatusFilter)}
            options={[
              { value: "all", label: "Status: All" },
              { value: "issues", label: `Status: Issues Only (${issueCount})` },
              { value: "adjusted", label: "Status: Adjusted" },
              { value: "negative", label: "Status: Negative net pay" },
            ]}
            className="w-52"
          />
          <FilterSelect
            ariaLabel="Department"
            value={deptFilter}
            onChange={setDeptFilter}
            options={[{ value: "all", label: "Department: All Departments" }, ...DEPARTMENTS.map((d) => ({ value: d, label: d }))]}
            className="w-60"
          />
          <FilterSelect
            ariaLabel="Sort"
            value={sortKey}
            onChange={(v) => setSortKey(v as SortKey)}
            options={[
              { value: "id", label: "Sort: Employee ID (Asc)" },
              { value: "name", label: "Sort: Name (A–Z)" },
              { value: "net-desc", label: "Sort: Net pay (High–Low)" },
              { value: "net-asc", label: "Sort: Net pay (Low–High)" },
              { value: "lop-desc", label: "Sort: LOP days (High–Low)" },
            ]}
            className="w-56"
          />
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={recalc}
              disabled={recalculating}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-60"
            >
              <RefreshIcon size={13} className={recalculating ? "animate-spin" : ""} />
              {recalculating ? "Recalculating…" : "Recalculate Batch"}
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="px-3 py-2 text-[12px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => setBulkOpen(true)}
              disabled={selectedCount === 0}
              className="px-3 py-2 text-[12px] font-medium text-brand-700 bg-brand-50 border border-brand-200 rounded-lg hover:bg-brand-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Adjust Selected
            </button>
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(r) => r.employee.id}
          pageSize={6}
          selectable
          selectedKeys={checked}
          onToggleRow={toggleOne}
          onToggleAll={toggleMany}
          noun="employees"
          summaryExtra={`${selectedCount} selected`}
          emptyMessage="No employees match these filters."
          resetKey={`${search}|${statusFilter}|${deptFilter}|${sortKey}`}
          minWidth={view === "unified" ? 1100 : 820}
          compact
        />
      </div>

      {/* Pre-flight checks */}
      <section className="mt-5 rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-900">Pre-flight checks</h2>
          <CheckCircleIcon size={18} className={hasUnacknowledgedWarnings ? "text-gray-300" : "text-brand-600"} />
        </div>
        <ul className="space-y-2">
          <PreflightRow ok label="Attendance locked" status="Done" />
          <PreflightRow ok={bankOk} label="Bank details present" status={bankOk ? "Done" : "Warning"} />
          <li className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 px-4 py-2.5">
            <div className="flex items-start gap-2.5">
              {negativeNetRows.length === 0 || negativeAcknowledged ? (
                <CheckCircleIcon size={15} className="text-green-600 mt-0.5" />
              ) : (
                <WarningIcon size={15} className="text-amber-500 mt-0.5" />
              )}
              <div>
                <p className="text-[13px] text-gray-800">No negative net pay</p>
                {negativeNetRows.length > 0 && (
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {negativeNetRows.map((r) => `${r.employee.name} (${formatINR(r.net)})`).join(", ")} — adjust LOP or
                    deductions, or acknowledge.
                  </p>
                )}
              </div>
            </div>
            {negativeNetRows.length === 0 ? (
              <span className="px-2 py-0.5 text-[11px] rounded-md bg-white border border-gray-200 text-gray-600">Done</span>
            ) : negativeAcknowledged ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded-md bg-green-50 text-green-700">
                <CheckIcon size={11} />
                Acknowledged
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[11px] rounded-md bg-amber-50 text-amber-700">Warning</span>
                <button
                  type="button"
                  onClick={() => {
                    acknowledgeNegativeNet();
                    show("Warning acknowledged");
                  }}
                  className="px-3 py-1 text-[11px] font-medium text-white bg-brand-600 rounded-md hover:bg-brand-700"
                >
                  Acknowledge
                </button>
              </div>
            )}
          </li>
        </ul>
        <p className="text-[11px] text-gray-500 mt-3">
          {hasUnacknowledgedWarnings
            ? "Resolve remaining warnings before executing payroll disbursement."
            : "All checks passed. You can continue to review."}
        </p>
      </section>

      {/* Edit / adjust modal */}
      <Modal
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
        title={editTarget ? `Adjust — ${editTarget.employee.name}` : "Adjust"}
        footer={
          <>
            <button type="button" onClick={resetEdit} className="mr-auto text-sm font-medium text-gray-500 hover:text-gray-800">
              Reset to original
            </button>
            <button type="button" onClick={() => setEditTarget(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="button" onClick={saveEdit} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
              Save & recalculate
            </button>
          </>
        }
      >
        {editTarget && editPreview && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <label className="text-sm font-medium text-gray-700">
                LOP days
                <input
                  type="number"
                  min={0}
                  max={monthDays}
                  value={editForm.lop}
                  onChange={(e) => setEditForm((p) => ({ ...p, lop: e.target.value }))}
                  className="mt-1.5 w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
                />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Overtime hours
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={editForm.ot}
                  onChange={(e) => setEditForm((p) => ({ ...p, ot: e.target.value }))}
                  className="mt-1.5 w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
                />
              </label>
            </div>
            <dl className="rounded-lg bg-gray-50 px-4 py-3 space-y-1.5 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">Payable days</dt><dd>{editPreview.payableDays} of {editPreview.workingDays}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Gross</dt><dd className="tabular-nums">{formatINR(editPreview.gross)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Deductions</dt><dd className="tabular-nums text-red-500">{formatINR(-editPreview.deductions)}</dd></div>
              <div className="flex justify-between font-semibold border-t border-gray-200 pt-1.5">
                <dt>Net pay</dt>
                <dd className={`tabular-nums ${editPreview.net < 0 ? "text-red-600" : "text-brand-700"}`}>{formatINR(editPreview.net)}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Bulk adjust modal */}
      <Modal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title={`Adjust ${selectedCount} selected employee${selectedCount === 1 ? "" : "s"}`}
        footer={
          <>
            <button type="button" onClick={() => setBulkOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="button" onClick={applyBulk} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
              Apply
            </button>
          </>
        }
      >
        <p className="text-sm text-gray-500 mb-4">Leave a field empty to keep each employee&apos;s current value.</p>
        <div className="grid grid-cols-2 gap-4">
          <label className="text-sm font-medium text-gray-700">
            Set LOP days to
            <input
              type="number"
              min={0}
              max={monthDays}
              value={bulkForm.lop}
              onChange={(e) => setBulkForm((p) => ({ ...p, lop: e.target.value }))}
              className="mt-1.5 w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
            />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Set overtime hours to
            <input
              type="number"
              min={0}
              max={200}
              value={bulkForm.ot}
              onChange={(e) => setBulkForm((p) => ({ ...p, ot: e.target.value }))}
              className="mt-1.5 w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
            />
          </label>
        </div>
      </Modal>

      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </WizardShell>
  );
}

function PreflightRow({ ok, label, status }: { ok: boolean; label: string; status: string }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 px-4 py-2.5">
      <div className="flex items-center gap-2.5">
        {ok ? <CheckCircleIcon size={15} className="text-green-600" /> : <WarningIcon size={15} className="text-amber-500" />}
        <span className="text-[13px] text-gray-800">{label}</span>
      </div>
      <span className="px-2 py-0.5 text-[11px] rounded-md bg-white border border-gray-200 text-gray-600">{status}</span>
    </li>
  );
}

function clampNum(raw: string, min: number, max: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.round(n)));
}
