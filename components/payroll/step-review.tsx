"use client";

import React, { useState } from "react";
import Avatar from "./avatar";
import DataTable, { type Column } from "./data-table";
import PayrollStatusBadge from "./payroll-status-badge";
import SearchInput from "./search-input";
import WizardShell from "./wizard-shell";
import { usePayroll } from "./payroll-context";
import { formatINR } from "@/lib/format";
import type { CalcRow } from "./payroll.calc";

// Last month's gross for the same scope — mock until the API provides history.
const LAST_MONTH_GROSS_GROWTH_PERCENT = 4.2;

export default function StepReview() {
  const { calcRows, totals } = usePayroll();
  const [search, setSearch] = useState("");

  const q = search.trim().toLowerCase();
  const rows = calcRows.filter(
    (r) => !q || r.employee.name.toLowerCase().includes(q) || r.employee.department.toLowerCase().includes(q)
  );

  const columns: Column<CalcRow>[] = [
    {
      key: "employee",
      header: "Employee",
      cell: (r) => (
        <div className="flex items-center gap-3">
          <Avatar name={r.employee.name} />
          <div className="leading-tight">
            <p className="font-medium text-gray-900">{r.employee.name}</p>
            <p className="text-[11px] text-gray-400">{r.employee.designation}</p>
          </div>
        </div>
      ),
    },
    { key: "dept", header: "Department", cell: (r) => <span className="text-gray-700">{r.employee.department}</span> },
    {
      key: "net",
      header: "Net amount payable",
      cell: (r) => <span className="tabular-nums font-medium text-gray-900">{formatINR(r.net)}</span>,
    },
    { key: "status", header: "Status", cell: () => <PayrollStatusBadge status="calculated" /> },
  ];

  return (
    <WizardShell step={4} nextDisabled={calcRows.length === 0} nextDisabledReason="No employees selected">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-6">
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">Total gross pay</p>
          <p className="text-[28px] leading-tight font-bold text-gray-900 mt-2">{formatINR(totals.gross)}</p>
          <p className="text-xs text-gray-500 mt-1">+{LAST_MONTH_GROSS_GROWTH_PERCENT}% from last month</p>
        </div>
        <div className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-6">
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">Total deductions</p>
          <p className="text-[28px] leading-tight font-bold text-gray-900 mt-2">{formatINR(totals.deductions)}</p>
          <p className="text-xs text-gray-500 mt-1">PF, ESI, PT, TDS</p>
        </div>
        <div className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-6">
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">Net payout</p>
          <p className="text-[28px] leading-tight font-bold text-brand-700 mt-2">{formatINR(totals.net)}</p>
          <p className="text-xs text-gray-500 mt-1">
            Ready for {totals.count} employee{totals.count === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <section className="mt-5 rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-3">
          <h2 className="text-sm font-semibold text-gray-900">Calculated Pay Preview</h2>
          <SearchInput value={search} onChange={setSearch} placeholder="Search employees…" className="w-60" />
        </div>
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(r) => r.employee.id}
          pageSize={5}
          noun="records"
          emptyMessage="No records match your search."
          resetKey={search}
          minWidth={640}
        />
      </section>
    </WizardShell>
  );
}
