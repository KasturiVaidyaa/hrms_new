// ── Pay schedule ──
export interface PaySchedule {
  payFrequency: "Monthly";
  payDate: string;
  /** Day of the month, 1–31. */
  cutoffDay: number;
  daysInMonth: string;
  prorateJoinersExits: boolean;
  roundNetPay: boolean;
  payOnPreviousWorkingDay: boolean;
}

// ── Statutory ──
export type StatutoryKey = "pf" | "esic" | "pt" | "lwf";

export interface StatutoryComponent {
  key: StatutoryKey;
  name: string;
  description: string;
  enabled: boolean;
  /** Field values, keyed by the field ids in STATUTORY_FIELDS. */
  settings: Record<string, string>;
}

export interface StatutoryField {
  id: string;
  label: string;
  type: "number" | "select";
  options?: string[];
}

export interface BranchRegistration {
  id: string;
  branch: string;
  pfCode: string;
  esicCode: string;
  ptState: string;
  lwfState: string;
}

// ── Salary components ──
export type SalaryComponentType = "Earning" | "Deduction" | "Reimbursement";

export interface SalaryComponent {
  id: string;
  name: string;
  type: SalaryComponentType;
  /** Human-readable rule, e.g. "40% of CTC". */
  calculation: string;
  taxable: boolean;
  prorated: boolean;
  shownOnPayslip: boolean;
  /** System components can't be deleted. */
  system: boolean;
}

// ── Run controls ──
export interface RunControls {
  executor: "branch-admin" | "super-admin";
  attendanceLocked: boolean;
  bankDetailsPresent: boolean;
  noNegativeNetPay: boolean;
  /** Percent change in net pay that triggers a warning. */
  netPayChangePct: number;
  lockInputsAfterExecution: boolean;
  allowOffCycleRuns: boolean;
  autoSendPayslips: boolean;
  requireHoldReason: boolean;
}

// ── Claims & declarations ──
export interface ClaimCategory {
  id: string;
  name: string;
  /** null = no limit */
  monthlyLimit: number | null;
  yearlyLimit: number | null;
  receipt: "always" | "above" | "never";
  /** Receipt threshold in ₹, used when receipt === "above". */
  receiptAbove: number;
  taxable: boolean;
  paidWith: "Payroll" | "Reimbursement";
}

export interface DeclarationWindow {
  /** ISO yyyy-mm-dd */
  opensOn: string;
  closesOn: string;
  proofClosesOn: string;
  reminderDays: number[];
  oldRegimeOnly: boolean;
}

export interface DeclarationSection {
  id: string;
  section: string;
  limitType: "amount" | "none" | "policy";
  limit: number | null;
  proofNeeded: boolean;
}

// ── Bank file templates ──
export type BankFileFormat = "CSV" | "XLSX" | "TXT";

export interface BankFileTemplate {
  id: string;
  name: string;
  bank: string;
  format: BankFileFormat;
  columns: number;
  isDefault: boolean;
}

// ── Tax details ──
export type DeductorType = "Company" | "Government" | "Individual" | "Firm";

export interface TaxDetails {
  pan: string;
  tan: string;
  tanCircle: string;
  deductorType: DeductorType;
  personName: string;
  personDesignation: string;
  fatherName: string;
  defaultRegime: "new" | "old";
  employeesCanChoose: boolean;
}

// ── Salary templates ──
export interface SalaryTemplate {
  id: string;
  name: string;
  /** Annual CTC in ₹. */
  annualCtc: number;
  /** Ids of the salary components in this template. */
  componentIds: string[];
  employeesUsing: number;
}

// ── Loans and advances ──
export interface LoanType {
  id: string;
  name: string;
  maxAmount: number;
  maxInstallments: number;
  interest: "none" | "flat";
  /** Flat interest rate in %, used when interest === "flat". */
  interestRate: number;
  minServiceMonths: number;
}

export interface WageAdvanceRules {
  /** % of salary earned so far. */
  maxAdvancePct: number;
  activeAdvancesPerEmployee: number;
  recoveryStarts: string;
  /** Deductions can't take net pay below this % of gross. */
  minNetPayPct: number;
  allowDuringNotice: boolean;
}
