"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Toast from "@/components/organisation/toast";
import Avatar from "./avatar";
import BankDetailsModal from "./bank-details-modal";
import DataTable, { type Column } from "./data-table";
import FilterSelect from "./filter-select";
import PayrollStatusBadge from "./payroll-status-badge";
import SearchInput from "./search-input";
import StatCard from "./stat-card";
import WizardShell from "./wizard-shell";
import { usePayroll } from "./payroll-context";
import { useToast } from "./use-toast";
import { BranchIcon, FileIcon, GlobeIcon, MailIcon, BankIcon, DownloadIcon, CheckIcon, LandmarkIcon, ReceiptIcon } from "./execute-icons";
import { COMPANY_BANK, SUMMARY_PDF } from "./payroll.mock";
import {
  applicableReports,
  downloadBankAdvice,
  downloadEpfEcr,
  downloadEsic,
  downloadProfessionalTax,
  downloadRunSummaryPdf,
  downloadTdsSummary,
} from "./payroll.reports";
import { PAYROLL_HOME } from "./routes";
import { formatINR } from "@/lib/format";
import type { CalcRow } from "./payroll.calc";
import type { PaymentStatus, RunEmployee } from "./payroll.types";

type Tab = "all" | "pending" | "failed" | "hold";

const BATCH_SIZE = 6;
const BATCH_DELAY_MS = 450;

function reportsLabel(r: CalcRow): string {
  const l = applicableReports(r);
  return l.length <= 2 ? l.join(", ") : `${l[0]}, ${l[1]} and ${l.length - 2} other${l.length - 2 === 1 ? "" : "s"}`;
}

function utrFor(id: string): string {
  const n = id.replace(/\D/g, "");
  return `HDFCR52026${n.padStart(8, "0")}`;
}

export default function StepExecute() {
  const router = useRouter();
  const {
    run, hydrated, calcRows, totals, employees, initPayments, setPaymentStatus, setPayslips, fixBank, finishRun,
  } = usePayroll();
  const { toast, show, close } = useToast();

  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("all");
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [fixTarget, setFixTarget] = useState<RunEmployee | null>(null);
  const [paying, setPaying] = useState(false);

  const timers = useRef<number[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  useEffect(() => {
    if (hydrated) initPayments();
  }, [hydrated, initPayments]);

  const periodShort = `${run.setup.payPeriodMonth.slice(0, 3)} ${run.setup.payPeriodMonth.split(" ")[1] ?? ""}`.trim();

  const statusOf = (id: string): PaymentStatus => run.payments[id]?.status ?? "pending";

  /** Mark employees as initiated, then paid in small batches (simulated bank API). */
  const processIds = (ids: string[], onDone?: () => void) => {
    if (ids.length === 0) return;
    setPaymentStatus(ids, "initiated");
    const batches = Math.ceil(ids.length / BATCH_SIZE);
    for (let i = 0; i < batches; i++) {
      const chunk = ids.slice(i * BATCH_SIZE, (i + 1) * BATCH_SIZE);
      const t = window.setTimeout(() => {
        setPaymentStatus(chunk, "paid");
        if (i === batches - 1) onDone?.();
      }, BATCH_DELAY_MS * (i + 1));
      timers.current.push(t);
    }
  };

  // Resume any payment left "initiated" if the user navigated away mid-run.
  const resumed = useRef(false);
  useEffect(() => {
    if (!hydrated || resumed.current) return;
    const stuck = Object.entries(run.payments).filter(([, p]) => p.status === "initiated").map(([id]) => id);
    resumed.current = true;
    if (stuck.length) processIds(stuck);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const counts = useMemo(() => {
    const c = { all: calcRows.length, pending: 0, failed: 0, hold: 0, paid: 0 };
    calcRows.forEach((r) => {
      const s = run.payments[r.employee.id]?.status ?? "pending";
      if (s === "pending" || s === "initiated") c.pending += 1;
      else if (s === "failed") c.failed += 1;
      else if (s === "hold") c.hold += 1;
      else if (s === "paid") c.paid += 1;
    });
    return c;
  }, [calcRows, run.payments]);

  const percent = counts.all === 0 ? 0 : Math.round((counts.paid / counts.all) * 100);
  const payablePending = calcRows.filter((r) => (run.payments[r.employee.id]?.status ?? "pending") === "pending").length;

  const branches = useMemo(() => [...new Set(calcRows.map((r) => r.employee.branch))], [calcRows]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return calcRows.filter((r) => {
      const s = run.payments[r.employee.id]?.status ?? "pending";
      if (tab === "pending" && !(s === "pending" || s === "initiated")) return false;
      if (tab === "failed" && s !== "failed") return false;
      if (tab === "hold" && s !== "hold") return false;
      if (branchFilter !== "all" && r.employee.branch !== branchFilter) return false;
      if (q && !r.employee.name.toLowerCase().includes(q) && !r.employee.id.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [calcRows, run.payments, tab, branchFilter, search]);

  const employeeById = (id: string) => employees.find((e) => e.id === id)!;

  // ── actions ──
  const payViaBank = () => {
    const ids = calcRows.filter((r) => statusOf(r.employee.id) === "pending").map((r) => r.employee.id);
    if (ids.length === 0) return;
    setPaying(true);
    // TODO: call the bank payout API.
    processIds(ids, () => {
      setPaying(false);
      const failed = calcRows.filter((r) => statusOf(r.employee.id) === "failed").length;
      show(failed ? `Paid ${ids.length} employees. ${failed} failed payment${failed === 1 ? " needs" : "s need"} attention.` : `Paid ${ids.length} employees`);
    });
  };

  const retry = (r: CalcRow) => {
    const emp = employeeById(r.employee.id);
    if (emp.bankIssue) {
      show(`Retry failed: ${emp.bankIssue}. Fix bank details first.`, "error");
      return;
    }
    processIds([r.employee.id], () => show(`Payment retried for ${r.employee.name}`));
  };

  const track = (r: CalcRow) => show(`${r.employee.name}: ${statusOf(r.employee.id)} · UTR ${utrFor(r.employee.id)}`);

  const holdSelected = () => {
    const ids = [...checked].filter((id) => statusOf(id) === "pending");
    if (ids.length) setPaymentStatus(ids, "hold");
    setChecked(new Set());
    show(ids.length ? `${ids.length} payment${ids.length === 1 ? "" : "s"} put on hold` : "Only pending payments can be held", ids.length ? "success" : "error");
  };

  const finish = () => {
    finishRun();
    router.push(PAYROLL_HOME);
    return false;
  };

  // ── statutory downloads ──
  const withReport = (name: string) => calcRows.filter((r) => applicableReports(r).includes(name));
  const reports = [
    { key: "epf", label: "EPF ECR", rows: withReport("EPF"), run: () => downloadEpfEcr(withReport("EPF"), periodShort) },
    { key: "esic", label: "ESIC contribution", rows: withReport("ESIC"), run: () => downloadEsic(withReport("ESIC"), periodShort) },
    { key: "pt", label: "Professional tax", rows: withReport("PT"), run: () => downloadProfessionalTax(withReport("PT"), periodShort) },
    { key: "tds", label: "TDS summary", rows: withReport("TDS"), run: () => downloadTdsSummary(withReport("TDS"), periodShort) },
  ];

  const columns: Column<CalcRow>[] = [
    { key: "id", header: "Employee ID", cell: (r) => <span className="text-gray-500 text-[12px]">{r.employee.id}</span> },
    {
      key: "name",
      header: "Employee name",
      cell: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.employee.name} size="sm" />
          <span className="font-medium text-gray-800">{r.employee.name}</span>
        </div>
      ),
    },
    { key: "branch", header: "Branch", cell: (r) => <span className="text-gray-600">{r.employee.branch}</span> },
    {
      key: "bank",
      header: "Bank and account",
      cell: (r) => {
        const b = employeeById(r.employee.id).bank;
        return <span className="text-gray-600 text-[12px]">{b ? `${b.bankName} ••${b.last4}` : "—"}</span>;
      },
    },
    {
      key: "net",
      header: "Net amount",
      cell: (r) => (
        <span className={`tabular-nums font-medium ${r.net < 0 ? "text-red-600" : "text-gray-900"}`}>{formatINR(r.net)}</span>
      ),
    },
    {
      key: "status",
      header: "Payment status",
      cell: (r) => {
        const rec = run.payments[r.employee.id];
        const s = rec?.status ?? "pending";
        return (
          <div>
            <PayrollStatusBadge status={s} />
            {s === "failed" && rec?.failReason && <p className="text-[10px] text-red-500 mt-0.5">{rec.failReason}</p>}
          </div>
        );
      },
    },
    { key: "reports", header: "Reports applicable", cell: (r) => <span className="text-[12px] text-gray-500">{reportsLabel(r)}</span> },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (r) => {
        const s = statusOf(r.employee.id);
        const link = "text-xs font-medium text-brand-600 hover:text-brand-800";
        return (
          <div className="flex items-center justify-end gap-3">
            {s === "pending" && (
              <button type="button" className={link} onClick={() => setPaymentStatus([r.employee.id], "hold")}>
                Hold
              </button>
            )}
            {s === "hold" && (
              <button type="button" className={link} onClick={() => setPaymentStatus([r.employee.id], "pending")}>
                Release
              </button>
            )}
            {s === "failed" && (
              <>
                <button type="button" className={link} onClick={() => retry(r)}>
                  Retry
                </button>
                <button type="button" className={link} onClick={() => setFixTarget(employeeById(r.employee.id))}>
                  Fix bank details
                </button>
              </>
            )}
            {(s === "initiated" || s === "paid") && (
              <button type="button" className={link} onClick={() => track(r)}>
                Track
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const tabs: [Tab, string, number][] = [
    ["all", "All", counts.all],
    ["pending", "Pending", counts.pending],
    ["failed", "Failed", counts.failed],
    ["hold", "Hold", counts.hold],
  ];

  const cardClass = "rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5";
  const iconTile = "w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center";

  return (
    <WizardShell step={5} nextLabel="Finish" onNext={finish}>
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <StatCard variant="plain" label="Employees" value={totals.count} />
        <StatCard variant="plain" label="Gross" value={formatINR(totals.gross)} />
        <StatCard variant="plain" label="Deductions" value={formatINR(totals.deductions)} />
        <StatCard variant="plain" label="Net pay" value={formatINR(totals.net)} valueClassName="!text-brand-700" />
        <StatCard variant="plain" label="Total cost" value={formatINR(totals.totalCost)} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mt-4">
        {/* Payslips */}
        <section className={cardClass}>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Payslips</h2>
              <p className="text-[11px] text-gray-500 mt-0.5">{totals.count} payslips generated</p>
            </div>
            <span className={iconTile}><ReceiptIcon size={16} /></span>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] text-gray-600 mb-1.5">
              <span className="inline-flex items-center gap-1.5"><CheckIcon size={12} className="text-green-600" /> Generation complete</span>
              <span className="text-gray-400">{totals.count} / {totals.count} ready</span>
            </div>
            <div className="h-1.5 rounded-full bg-gray-100"><div className="h-full w-full rounded-full bg-green-500" /></div>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <button
              type="button"
              disabled={run.payslipsPublished}
              onClick={() => {
                setPayslips({ published: true });
                show("Payslips published to the employee portal");
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:text-green-700 disabled:bg-green-50 disabled:border-green-100"
            >
              {run.payslipsPublished ? <CheckIcon size={12} /> : <GlobeIcon size={12} />}
              {run.payslipsPublished ? "Published to employee portal" : "Publish to employee portal"}
            </button>
            <button
              type="button"
              disabled={run.payslipsEmailed}
              onClick={() => {
                setPayslips({ emailed: true });
                show(`Payslips emailed to ${totals.count} employees`);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:text-green-700 disabled:bg-green-50 disabled:border-green-100"
            >
              {run.payslipsEmailed ? <CheckIcon size={12} /> : <MailIcon size={12} />}
              {run.payslipsEmailed ? "Emailed to employees" : "Email to employees"}
            </button>
          </div>
          <p className="text-[10px] text-gray-400 mt-4">Published payslips become visible to employees immediately.</p>
        </section>

        {/* Statutory reports */}
        <section className={cardClass}>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Statutory reports</h2>
              <p className="text-[11px] text-gray-500 mt-0.5">Monthly compliance and tax reports</p>
            </div>
            <span className={iconTile}><LandmarkIcon size={16} /></span>
          </div>
          <ul className="mt-3 divide-y divide-gray-100">
            {reports.map((rep) => (
              <li key={rep.key} className="flex items-center justify-between py-2.5 text-[12px]">
                <span className="inline-flex items-center gap-2 text-gray-800 font-medium">
                  {rep.label}
                  <span className="px-1.5 py-0.5 rounded-full bg-brand-600 text-white text-[10px] font-semibold">{rep.rows.length}</span>
                </span>
                <span className="inline-flex items-center gap-4">
                  <span className="text-gray-400">{periodShort}</span>
                  <button
                    type="button"
                    disabled={rep.rows.length === 0}
                    onClick={() => {
                      rep.run();
                      show(`${rep.label} downloaded`);
                    }}
                    className="inline-flex items-center gap-1 font-medium text-brand-600 hover:text-brand-800 disabled:text-gray-300 disabled:cursor-not-allowed"
                  >
                    <DownloadIcon size={12} />
                    Download
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Summary PDF */}
        <section className={cardClass}>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Summary PDF</h2>
              <p className="text-[11px] text-gray-500 mt-0.5">Run summary with totals by department and branch.</p>
            </div>
            <span className={iconTile}><FileIcon size={16} /></span>
          </div>
          <div className="flex items-center justify-between gap-3 mt-4 rounded-lg border border-gray-100 bg-gray-50/60 px-3 py-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-8 h-8 rounded-md bg-white border border-gray-200 flex items-center justify-center text-gray-400"><FileIcon size={15} /></span>
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-gray-800 truncate">{SUMMARY_PDF.fileName}</p>
                <p className="text-[10px] text-gray-400">{SUMMARY_PDF.meta}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                downloadRunSummaryPdf(SUMMARY_PDF.fileName, run.setup.runName, run.setup.payPeriodMonth, totals);
                show("Summary PDF downloaded");
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 shrink-0"
            >
              <DownloadIcon size={12} />
              Download PDF
            </button>
          </div>
          <p className="text-[10px] text-gray-400 mt-4">{SUMMARY_PDF.generatedOn}</p>
        </section>

        {/* Pay employees */}
        <section className={cardClass}>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Pay employees</h2>
              <p className="text-[11px] text-gray-500 mt-0.5">Pay net salary to employees via bank</p>
            </div>
            <span className={iconTile}><BankIcon size={16} /></span>
          </div>
          <div className="flex flex-wrap items-center gap-4 mt-4">
            <button
              type="button"
              onClick={payViaBank}
              disabled={paying || payablePending === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <BranchIcon size={14} />
              {paying ? "Processing…" : "Pay via bank"}
            </button>
            <button
              type="button"
              onClick={() => {
                downloadBankAdvice(calcRows, periodShort);
                show("Bank advice file downloaded");
              }}
              className="text-[12px] font-medium text-brand-600 hover:text-brand-800"
            >
              Download bank advice file
            </button>
          </div>
          <div className="mt-4">
            <div className="h-1.5 rounded-full bg-gray-100">
              <div className="h-full rounded-full bg-brand-600 transition-all duration-300" style={{ width: `${percent}%` }} />
            </div>
            <div className="flex justify-between text-[10px] text-gray-500 mt-1.5">
              <span>{counts.paid} of {counts.all} paid</span>
              <span>{percent}% completed</span>
            </div>
          </div>
          <p className="text-[10px] text-gray-400 mt-3">Bank API connected: {COMPANY_BANK}</p>
        </section>
      </div>

      {/* Payments table */}
      <section className="mt-4 rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-3">
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-gray-50 border border-gray-100" role="tablist">
            {tabs.map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors ${
                  tab === key ? "bg-brand-100 text-brand-700" : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {label} ({count})
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <SearchInput value={search} onChange={setSearch} placeholder="Search employee or ID…" className="w-56" />
            <FilterSelect
              ariaLabel="Branch"
              value={branchFilter}
              onChange={setBranchFilter}
              options={[
                { value: "all", label: `All Branches (${branches.length})` },
                ...branches.map((b) => ({ value: b, label: b })),
              ]}
              className="w-48"
            />
          </div>
        </div>

        {checked.size > 0 && (
          <div className="flex items-center gap-4 mx-4 mt-3 px-3 py-2 rounded-lg bg-brand-50 text-[12px] text-brand-800">
            <span>{checked.size} selected</span>
            <button type="button" onClick={holdSelected} className="font-medium hover:underline">Hold selected</button>
            <button type="button" onClick={() => setChecked(new Set())} className="text-gray-500 hover:underline">Clear</button>
          </div>
        )}

        <div className="mt-3">
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(r) => r.employee.id}
            pageSize={8}
            selectable
            selectedKeys={checked}
            onToggleRow={(id, on) =>
              setChecked((prev) => {
                const next = new Set(prev);
                if (on) next.add(id);
                else next.delete(id);
                return next;
              })
            }
            onToggleAll={(ids, on) =>
              setChecked((prev) => {
                const next = new Set(prev);
                ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
                return next;
              })
            }
            noun="employees"
            emptyMessage="No payments in this view."
            resetKey={`${tab}|${search}|${branchFilter}`}
            minWidth={1000}
          />
        </div>
      </section>

      <BankDetailsModal
        employee={fixTarget}
        onClose={() => setFixTarget(null)}
        onSave={(emp, bank) => {
          fixBank(emp.id, bank);
          setFixTarget(null);
          show(`Bank details saved for ${emp.name}. You can retry the payment.`);
        }}
      />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </WizardShell>
  );
}
