export type PayrollStatus =
  | "paid"
  | "pending"
  | "ready"
  | "hold"
  | "failed"
  | "missing-bank"
  | "calculated"
  | "scheduled"
  | "initiated"
  // Employee portal statuses
  | "present"
  | "absent"
  | "holiday"
  | "leave"
  | "approved"
  | "rejected"
  | "submitted"
  | "viewed";

export interface BankAccount {
  bankName: string;
  /** Last four digits of the account number — full numbers are never stored. */
  last4: string;
}

/** An employee in the pool for a payroll run (Steps 2–5). */
export interface RunEmployee {
  id: string;
  name: string;
  department: string;
  branch: string;
  designation: string;
  /** Monthly gross salary. */
  salary: number;
  bank: BankAccount | null;
  /** PF / ESI / PT / TDS for the month. */
  statutory: number;
  /** Loan recovery and other deductions. */
  otherDeductions: number;
  employerContribution: number;
  baseLopDays: number;
  baseOvertimeHours: number;
  /** Signed adjustment carried from the previous month: + credit, - recovery. */
  prevMonthAdj: number;
  onNotice: boolean;
  inOtherRun: boolean;
  initiallyHeld: boolean;
  /** Set when a previous bank payment attempt failed, e.g. "Invalid IFSC code". */
  bankIssue?: string;
}

/** A row on the dashboard table (company-wide, current month). */
export interface DashboardEmployee {
  id: string;
  name: string;
  department: string;
  salary: number;
  status: "paid" | "pending" | "hold";
}

export interface DashboardStats {
  totalEmployeesPaid: number;
  pendingPayrolls: number;
  totalSalaryProcessed: number;
}

export interface FileCardData {
  key: "payslips" | "esic" | "bank" | "epf";
  title: string;
  description: string;
  badge: { text: string; tone: "green" | "amber" | "purple" | "gray" };
  amount: string;
  amountSuffix: string;
  detail: string;
  format: string;
  action: string;
}

export type PaymentStatus = "pending" | "initiated" | "paid" | "failed" | "hold";

export interface PaymentRecord {
  status: PaymentStatus;
  failReason?: string;
}

export interface RunSetup {
  runName: string;
  payPeriodMonth: string;
  /** ISO yyyy-mm-dd */
  payDate: string;
  branchScope: "all" | "selected";
  branches: string[];
}

export interface Adjustment {
  lopDays: number;
  overtimeHours: number;
}
