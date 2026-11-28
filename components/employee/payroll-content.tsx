"use client";

import React, { useState } from "react";
import Toast from "@/components/organisation/toast";
import DataTable, { type Column } from "@/components/payroll/data-table";
import PayslipModal from "@/components/payroll/payslip-modal";
import StatCard from "@/components/payroll/stat-card";
import { buildPayslip, downloadPayslipPdf, type PayslipData } from "@/components/payroll/payroll.reports";
import { DownloadIcon, FileIcon, WalletIcon } from "@/components/payroll/payroll-icons";
import { useToast } from "@/components/payroll/use-toast";
import { formatINR, formatShortDate } from "@/lib/format";
import EmployeeShell from "./employee-shell";
import { useEmployee } from "./employee-context";
import { PAYSLIPS, type PayslipSummary } from "./employee.mock";

/** Employee "Payroll" page: payslip history. (No design yet; built from the dashboard's payslip data.) */
export default function PayrollContent() {
  const { profile } = useEmployee();
  const { toast, show, close } = useToast();
  const [payslip, setPayslip] = useState<PayslipData | null>(null);

  const toPayslip = (p: PayslipSummary) =>
    buildPayslip({
      employeeName: profile.fullName,
      employeeId: profile.id,
      department: profile.department,
      period: p.month,
      gross: p.gross,
      totalDeductions: p.deductions,
    });

  const latest = PAYSLIPS[0];

  const columns: Column<PayslipSummary>[] = [
    {
      key: "month",
      header: "Month",
      cell: (p) => (
        <span className="inline-flex items-center gap-3 font-medium text-gray-800">
          <span className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
            <FileIcon size={15} />
          </span>
          {p.month}
        </span>
      ),
    },
    { key: "generated", header: "Generated on", cell: (p) => <span className="text-gray-500 text-[12px]">{formatShortDate(p.generatedOn)}</span> },
    { key: "gross", header: "Gross", cell: (p) => <span className="tabular-nums">{formatINR(p.gross)}</span> },
    { key: "ded", header: "Deductions", cell: (p) => <span className="tabular-nums text-red-500">{formatINR(-p.deductions)}</span> },
    { key: "net", header: "Net pay", cell: (p) => <span className="tabular-nums font-semibold text-brand-700">{formatINR(p.gross - p.deductions)}</span> },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      cell: (p) => (
        <div className="flex items-center justify-end gap-4">
          <button type="button" onClick={() => setPayslip(toPayslip(p))} className="text-xs font-medium text-brand-600 hover:text-brand-800">
            View Payslip
          </button>
          <button
            type="button"
            aria-label={`Download ${p.month} payslip`}
            onClick={() => {
              downloadPayslipPdf(toPayslip(p));
              show(`${p.month} payslip downloaded`);
            }}
            className="text-gray-400 hover:text-brand-700"
          >
            <DownloadIcon size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <EmployeeShell activePath="/employee/payroll" title="Payroll">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          variant="inline"
          label="Last net salary"
          value={formatINR(latest.gross - latest.deductions)}
          icon={<WalletIcon size={18} />}
          subtext={`${latest.month} · generated ${formatShortDate(latest.generatedOn)}`}
        />
      </div>

      <section className="mt-5 rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="px-5 pt-5 pb-3">
          <h2 className="text-base font-semibold text-gray-900">Payslips</h2>
          <p className="text-xs text-gray-500 mt-0.5">View or download your monthly payslips.</p>
        </div>
        <DataTable columns={columns} rows={PAYSLIPS} rowKey={(p) => p.id} pageSize={6} noun="payslips" minWidth={640} />
      </section>

      <PayslipModal payslip={payslip} onClose={() => setPayslip(null)} />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </EmployeeShell>
  );
}
