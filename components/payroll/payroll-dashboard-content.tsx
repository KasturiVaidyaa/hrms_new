"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/app-shell";
import ConfirmDialog from "@/components/organisation/confirm-dialog";
import Toast from "@/components/organisation/toast";
import Avatar from "./avatar";
import DataTable, { type Column } from "./data-table";
import FileCard from "./file-card";
import FilterSelect from "./filter-select";
import MonthPicker from "./month-picker";
import PayrollStatusBadge from "./payroll-status-badge";
import PayslipModal from "./payslip-modal";
import StatCard from "./stat-card";
import { usePayroll } from "./payroll-context";
import { useToast } from "./use-toast";
import {
  BanIcon,
  CalendarIcon,
  CheckSquareIcon,
  ClockIcon,
  FileIcon,
  FilterIcon,
  InfoIcon,
  UsersIcon,
  WalletIcon,
} from "./payroll-icons";
import {
  DASHBOARD_DEPARTMENTS,
  DASHBOARD_EMPLOYEES,
  DASHBOARD_STATS,
  FILE_CARDS,
  MONTHS_2026,
  QUICK_NOTE,
} from "./payroll.mock";
import {
  buildPayslip,
  defaultCalcRows,
  downloadBankTransferFile,
  downloadEpfEcr,
  downloadEsic,
  type PayslipData,
} from "./payroll.reports";
import { STEP_PATHS } from "./routes";
import { formatINR, formatNumber, formatShortDate, lastDayOfMonthLabel } from "@/lib/format";
import type { DashboardEmployee, FileCardData } from "./payroll.types";

type Tab = "employee" | "my";
type RowStatus = DashboardEmployee["status"];

const REPORT_PERIOD = "Oct 2026";

export default function PayrollDashboardContent() {
  const router = useRouter();
  const { dashboard, setDashboardMonth, setFrozen, setDashboardStatus, startNewRun, flash, setFlash } =
    usePayroll();
  const { toast, show, close } = useToast();

  const [tab, setTab] = useState<Tab>("employee");
  const [showFiles, setShowFiles] = useState(false);
  const [department, setDepartment] = useState("All Departments");
  const [statusFilter, setStatusFilter] = useState("Any Status");
  const [moreOpen, setMoreOpen] = useState(false);
  const [minSalary, setMinSalary] = useState("");
  const [maxSalary, setMaxSalary] = useState("");
  const [freezeOpen, setFreezeOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<DashboardEmployee | null>(null);
  const [payslip, setPayslip] = useState<PayslipData | null>(null);

  // Show the toast set by the wizard's Finish button.
  useEffect(() => {
    if (flash) {
      show(flash.message, flash.type);
      setFlash(null);
    }
  }, [flash, setFlash, show]);

  const { frozen, month, statusOverrides } = dashboard;

  const rows = useMemo(
    () =>
      DASHBOARD_EMPLOYEES.map((r) => ({ ...r, status: (statusOverrides[r.id] ?? r.status) as RowStatus })),
    [statusOverrides]
  );

  // Stat cards react to approvals/rejections made in the table.
  const stats = useMemo(() => {
    let paid = DASHBOARD_STATS.totalEmployeesPaid;
    let pending = DASHBOARD_STATS.pendingPayrolls;
    let processed = DASHBOARD_STATS.totalSalaryProcessed;
    DASHBOARD_EMPLOYEES.forEach((base) => {
      const now = statusOverrides[base.id] ?? base.status;
      if (base.status === "pending" && now !== "pending") pending -= 1;
      if (base.status !== "paid" && now === "paid") {
        paid += 1;
        processed += base.salary;
      }
    });
    return { paid, pending, processed };
  }, [statusOverrides]);

  const filtered = useMemo(() => {
    const min = minSalary ? Number(minSalary) : null;
    const max = maxSalary ? Number(maxSalary) : null;
    return rows.filter((r) => {
      if (department !== "All Departments" && r.department !== department) return false;
      if (statusFilter !== "Any Status" && r.status !== statusFilter.toLowerCase()) return false;
      if (min !== null && r.salary < min) return false;
      if (max !== null && r.salary > max) return false;
      return true;
    });
  }, [rows, department, statusFilter, minSalary, maxSalary]);

  const moreFiltersActive = !!(minSalary || maxSalary);

  const openPayslip = (r: DashboardEmployee) =>
    setPayslip(
      buildPayslip({
        employeeName: r.name,
        employeeId: r.id,
        department: r.department,
        period: month,
        gross: r.salary,
        totalDeductions: Math.round(r.salary * 0.139),
      })
    );

  const startNewPayroll = () => {
    startNewRun();
    router.push(STEP_PATHS[0]);
  };

  const handleFileAction = (card: FileCardData) => {
    const rowsForFile = defaultCalcRows();
    switch (card.key) {
      case "esic":
        downloadEsic(rowsForFile, REPORT_PERIOD);
        show("ESIC report downloaded");
        break;
      case "epf":
        downloadEpfEcr(rowsForFile, REPORT_PERIOD);
        show("EPF report downloaded");
        break;
      case "bank":
        downloadBankTransferFile(rowsForFile, REPORT_PERIOD);
        show("Bank transfer file downloaded");
        break;
      case "payslips":
        // TODO: call the payslip generation API.
        show(`Payslips generated for ${formatNumber(stats.paid)} employees`);
        break;
    }
  };

  const columns: Column<DashboardEmployee>[] = [
    {
      key: "name",
      header: "Employee name",
      cell: (r) => (
        <div className="flex items-center gap-3">
          <Avatar name={r.name} />
          <span className="font-medium text-gray-800">{r.name}</span>
        </div>
      ),
    },
    { key: "id", header: "Employee ID", cell: (r) => <span className="font-medium text-gray-800">{r.id}</span> },
    { key: "dept", header: "Department", cell: (r) => r.department },
    {
      key: "salary",
      header: "Salary amount",
      cell: (r) => (
        <span className="inline-flex items-center gap-1.5 tabular-nums text-gray-700">
          {formatINR(r.salary)}
          <InfoIcon size={12} className="text-gray-300" />
        </span>
      ),
    },
    { key: "status", header: "Status", cell: (r) => <PayrollStatusBadge status={r.status} /> },
    {
      key: "actions",
      header: "Actions",
      cell: (r) =>
        r.status === "paid" ? (
          <button
            type="button"
            onClick={() => openPayslip(r)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-800"
          >
            <FileIcon size={13} />
            View Payslip
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={frozen}
              onClick={() => {
                setDashboardStatus(r.id, "paid");
                show(`Payroll approved for ${r.name}`);
              }}
              aria-label={`Approve payroll for ${r.name}`}
              className="text-brand-600 hover:text-brand-800 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <CheckSquareIcon size={18} />
            </button>
            {r.status === "pending" && (
              <button
                type="button"
                disabled={frozen}
                onClick={() => setRejectTarget(r)}
                aria-label={`Reject payroll for ${r.name}`}
                className="text-red-500 hover:text-red-700 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <BanIcon size={17} />
              </button>
            )}
          </div>
        ),
    },
  ];

  return (
    <AppShell activePath="/payroll">
      <div className="font-sans px-8 py-6 max-w-[1280px] mx-auto">
        {/* Top row: tabs + actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 bg-white rounded-xl border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)]" role="tablist">
            {([
              ["employee", "Employee Payroll"],
              ["my", "My Payroll"],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`px-3.5 py-1.5 text-[13px] font-medium rounded-lg transition-colors ${
                  tab === key ? "bg-brand-600 text-white" : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (frozen ? setFrozen(false) : setFreezeOpen(true))}
              className="px-4 py-2 text-sm font-medium text-brand-700 bg-white border border-brand-600 rounded-lg hover:bg-brand-50 transition-colors"
            >
              {frozen ? "Unfreeze" : "Freeze"}
            </button>
            <button
              type="button"
              onClick={startNewPayroll}
              disabled={frozen}
              title={frozen ? "Unfreeze payroll to start a new run" : undefined}
              className="px-4 py-2 text-sm font-medium text-white bg-brand-600 border border-brand-600 rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Start New Payroll
            </button>
          </div>
        </div>

        {tab === "my" ? (
          <div className="mt-6 rounded-2xl bg-white border border-gray-100 py-20 text-center">
            <p className="text-base font-semibold text-gray-800">My Payroll</p>
            <p className="text-sm text-gray-500 mt-1">
              Your own payslips and tax declarations will appear here. Coming soon.
            </p>
          </div>
        ) : (
          <>
            {/* Second row: Files toggle + month */}
            <div className="flex items-center gap-3 mt-4">
              <button
                type="button"
                aria-pressed={showFiles}
                onClick={() => setShowFiles((v) => !v)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors ${
                  showFiles
                    ? "bg-brand-600 border-brand-600 text-white hover:bg-brand-700"
                    : "bg-white border-gray-200 text-gray-800 hover:bg-gray-50"
                }`}
              >
                <FileIcon size={15} />
                Files
              </button>
              <MonthPicker value={month} options={MONTHS_2026} onChange={setDashboardMonth} />
            </div>

            {frozen && (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
                Payroll for {month} is frozen. Approvals and new payroll runs are disabled until you unfreeze it.
              </div>
            )}

            {/* Stat cards */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mt-5">
              <StatCard
                label="Total Employees Paid"
                value={formatNumber(stats.paid)}
                icon={<UsersIcon size={18} />}
              />
              <StatCard
                label="Pending Payrolls"
                value={stats.pending}
                icon={<ClockIcon size={18} />}
                iconTone="amber"
                badge={{ text: "High Priority", tone: "amber" }}
              />
              <StatCard
                label="Total Salary Processed"
                value={formatINR(stats.processed)}
                icon={<WalletIcon size={18} />}
                iconTone="blue"
              />
              <StatCard
                variant="brand"
                label="Upcoming Payroll Date"
                value={formatShortDate(lastDayOfMonthLabel(month))}
                icon={<CalendarIcon size={18} />}
                valueClassName="text-2xl"
              />
            </div>

            {showFiles ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mt-6">
                {FILE_CARDS.map((card) => (
                  <FileCard key={card.key} card={card} onAction={() => handleFileAction(card)} />
                ))}
              </div>
            ) : (
              <>
                {/* Filters */}
                <div className="flex flex-wrap items-end gap-4 mt-6">
                  <FilterSelect
                    label="Department"
                    value={department}
                    onChange={setDepartment}
                    options={["All Departments", ...DASHBOARD_DEPARTMENTS]}
                    className="w-56"
                  />
                  <FilterSelect
                    label="Payroll status"
                    value={statusFilter}
                    onChange={setStatusFilter}
                    options={["Any Status", "Paid", "Pending", "Hold"]}
                    className="w-56"
                  />
                  <button
                    type="button"
                    onClick={() => setMoreOpen((o) => !o)}
                    aria-expanded={moreOpen}
                    className={`inline-flex items-center justify-center gap-2 w-56 px-3 py-2 text-[13px] font-medium border rounded-lg transition-colors ${
                      moreOpen || moreFiltersActive
                        ? "bg-brand-50 border-brand-200 text-brand-700"
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <FilterIcon size={14} />
                    More Filters{moreFiltersActive ? " (1)" : ""}
                  </button>
                </div>

                {moreOpen && (
                  <div className="mt-3 flex flex-wrap items-end gap-4 rounded-xl bg-white border border-gray-100 px-4 py-3">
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
                        setDepartment("All Departments");
                        setStatusFilter("Any Status");
                      }}
                      className="px-3 py-2 text-[13px] font-medium text-gray-600 hover:text-gray-900"
                    >
                      Clear all
                    </button>
                  </div>
                )}

                {/* Table */}
                <div className="mt-4 rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
                  <DataTable
                    columns={columns}
                    rows={filtered}
                    rowKey={(r) => r.id}
                    pageSize={6}
                    noun="employees"
                    emptyMessage="No employees match these filters."
                    resetKey={`${department}|${statusFilter}|${minSalary}|${maxSalary}`}
                  />
                </div>
              </>
            )}
          </>
        )}

        {/* Quick notes */}
        <div className="mt-6 rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            <InfoIcon size={15} className="text-brand-600" />
            Quick Notes
          </h3>
          <p className="text-xs text-gray-500 mt-2">{QUICK_NOTE}</p>
          <button
            type="button"
            onClick={() => show("Deadlines calendar is coming soon")}
            className="text-xs font-medium text-brand-700 hover:text-brand-800 mt-3"
          >
            View Deadlines →
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={freezeOpen}
        title="Freeze payroll"
        message={`Freeze payroll for ${month}? Approvals and new payroll runs will be disabled until you unfreeze it.`}
        confirmLabel="Freeze"
        onConfirm={() => {
          setFrozen(true);
          setFreezeOpen(false);
          show(`Payroll for ${month} frozen`);
        }}
        onCancel={() => setFreezeOpen(false)}
      />
      <ConfirmDialog
        open={rejectTarget !== null}
        title="Reject payroll"
        message={
          rejectTarget
            ? `Reject payroll for ${rejectTarget.name}? Their payment will be put on hold.`
            : ""
        }
        confirmLabel="Reject"
        onConfirm={() => {
          if (rejectTarget) {
            setDashboardStatus(rejectTarget.id, "hold");
            show(`Payroll for ${rejectTarget.name} put on hold`);
          }
          setRejectTarget(null);
        }}
        onCancel={() => setRejectTarget(null)}
      />
      <PayslipModal payslip={payslip} onClose={() => setPayslip(null)} />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </AppShell>
  );
}
