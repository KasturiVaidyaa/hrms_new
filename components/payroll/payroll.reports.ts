/**
 * Client-side report/file builders. These generate real, but mock, files from
 * the calculated run data until the backend can produce them.
 * (TODO: API integration — replace with server-generated statutory files.)
 */
import { INITIAL_SELECTED_IDS, RUN_EMPLOYEES } from "./payroll.mock";
import { calcEmployee, type CalcRow } from "./payroll.calc";
import { downloadCsv, downloadPdf, downloadText } from "@/lib/download";
import { formatINR } from "@/lib/format";

/** Calculated rows for the default run (used by dashboard file downloads). */
export function defaultCalcRows(monthDays = 31): CalcRow[] {
  const ids = new Set(INITIAL_SELECTED_IDS);
  return RUN_EMPLOYEES.filter((e) => ids.has(e.id)).map((e) => calcEmployee(e, undefined, monthDays));
}

const epfWage = (r: CalcRow) => Math.min(Math.round(r.gross * 0.4), 15000);
const epfShare = (r: CalcRow) => Math.round(epfWage(r) * 0.12);

export function downloadEpfEcr(rows: CalcRow[], period: string) {
  const head = ["Employee ID", "Name", "EPF wages", "Employee share (12%)", "Employer share (EPF/EPS)"];
  downloadCsv(
    `EPF_ECR_${period.replace(/\s+/g, "_")}.csv`,
    [head, ...rows.map((r) => [r.employee.id, r.employee.name, epfWage(r), epfShare(r), epfShare(r)])]
  );
}

export function downloadEsic(rows: CalcRow[], period: string) {
  const head = ["Employee ID", "Name", "Gross wages", "Employee (0.75%)", "Employer (3.25%)"];
  downloadCsv(
    `ESIC_${period.replace(/\s+/g, "_")}.csv`,
    [head, ...rows.map((r) => [r.employee.id, r.employee.name, r.gross, Math.round(r.gross * 0.0075), Math.round(r.gross * 0.0325)])]
  );
}

export function downloadProfessionalTax(rows: CalcRow[], period: string) {
  const head = ["Employee ID", "Name", "Branch", "Gross", "Professional tax"];
  downloadCsv(
    `Professional_Tax_${period.replace(/\s+/g, "_")}.csv`,
    [head, ...rows.map((r) => [r.employee.id, r.employee.name, r.employee.branch, r.gross, r.gross > 15000 ? 200 : 0])]
  );
}

export function downloadTdsSummary(rows: CalcRow[], period: string) {
  const head = ["Employee ID", "Name", "Gross", "TDS deducted"];
  downloadCsv(
    `TDS_Summary_${period.replace(/\s+/g, "_")}.csv`,
    [head, ...rows.map((r) => [r.employee.id, r.employee.name, r.gross, Math.round(r.employee.statutory * 0.2)])]
  );
}

export function downloadBankAdvice(rows: CalcRow[], period: string) {
  const head = ["Employee ID", "Name", "Bank", "Account (masked)", "Net amount (INR)"];
  downloadCsv(
    `Bank_Advice_${period.replace(/\s+/g, "_")}.csv`,
    [head, ...rows.map((r) => [r.employee.id, r.employee.name, r.employee.bank?.bankName ?? "", r.employee.bank ? `XXXX${r.employee.bank.last4}` : "", Math.max(0, r.net)])]
  );
}

export function downloadBankTransferFile(rows: CalcRow[], period: string) {
  const lines = rows.map(
    (r) => `${r.employee.id}|${r.employee.name}|${r.employee.bank?.bankName ?? ""}|XXXX${r.employee.bank?.last4 ?? ""}|${Math.max(0, r.net)}`
  );
  downloadText(`Bank_Transfer_${period.replace(/\s+/g, "_")}.txt`, lines.join("\n"));
}

export function downloadRunSummaryPdf(
  fileName: string,
  runName: string,
  period: string,
  totals: { count: number; gross: number; deductions: number; net: number; employerContribution: number; totalCost: number }
) {
  downloadPdf(fileName, `Payroll Run Summary - ${period}`, [
    `Run: ${runName}`,
    `Employees: ${totals.count}`,
    `Gross pay: ${formatINR(totals.gross)}`,
    `Deductions: ${formatINR(totals.deductions)}`,
    `Net pay: ${formatINR(totals.net)}`,
    `Employer contribution: ${formatINR(totals.employerContribution)}`,
    `Total cost: ${formatINR(totals.totalCost)}`,
  ]);
}

/** Statutory reports that apply to an employee (mock eligibility rules). */
export function applicableReports(r: CalcRow): string[] {
  const reports = ["EPF"];
  if (r.gross <= 40000) reports.push("ESIC");
  reports.push("PT");
  if (r.gross > 50000) reports.push("TDS");
  return reports;
}

// ───────────────────────── Payslip ─────────────────────────

export interface PayslipData {
  employeeName: string;
  employeeId: string;
  department: string;
  period: string;
  earnings: { label: string; amount: number }[];
  deductions: { label: string; amount: number }[];
  gross: number;
  totalDeductions: number;
  net: number;
}

/** Split a gross/deduction total into typical payslip lines. */
export function buildPayslip(input: {
  employeeName: string;
  employeeId: string;
  department: string;
  period: string;
  gross: number;
  totalDeductions: number;
}): PayslipData {
  const { gross, totalDeductions } = input;
  const basic = Math.round(gross * 0.5);
  const hra = Math.round(gross * 0.2);
  const special = gross - basic - hra;

  const pf = Math.min(Math.round(basic * 0.12), Math.max(0, totalDeductions));
  const pt = Math.min(200, Math.max(0, totalDeductions - pf));
  const other = totalDeductions - pf - pt;

  return {
    employeeName: input.employeeName,
    employeeId: input.employeeId,
    department: input.department,
    period: input.period,
    earnings: [
      { label: "Basic salary", amount: basic },
      { label: "House rent allowance", amount: hra },
      { label: "Special allowance", amount: special },
    ],
    deductions: [
      { label: "Provident fund", amount: pf },
      { label: "Professional tax", amount: pt },
      { label: "Income tax, LOP & other", amount: other },
    ],
    gross,
    totalDeductions,
    net: gross - totalDeductions,
  };
}

export function downloadPayslipPdf(p: PayslipData) {
  downloadPdf(`Payslip_${p.employeeId}_${p.period.replace(/\s+/g, "_")}.pdf`, `Payslip - ${p.period}`, [
    `${p.employeeName} (${p.employeeId}) - ${p.department}`,
    "",
    "Earnings",
    ...p.earnings.map((e) => `  ${e.label}: ${formatINR(e.amount)}`),
    `  Gross: ${formatINR(p.gross)}`,
    "",
    "Deductions",
    ...p.deductions.map((d) => `  ${d.label}: ${formatINR(d.amount)}`),
    `  Total deductions: ${formatINR(p.totalDeductions)}`,
    "",
    `Net pay: ${formatINR(p.net)}`,
  ]);
}
