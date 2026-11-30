/**
 * Mock data for Settings → Payroll. Everything here stands in for API
 * responses — replace these exports with real fetches when a backend exists.
 * (TODO: API integration)
 */
import { BRANCHES } from "@/components/payroll/payroll.mock";
import type {
  BankFileTemplate,
  LoanType,
  SalaryTemplate,
  TaxDetails,
  WageAdvanceRules,
  BranchRegistration,
  ClaimCategory,
  DeclarationSection,
  DeclarationWindow,
  PaySchedule,
  RunControls,
  SalaryComponent,
  StatutoryComponent,
  StatutoryField,
  StatutoryKey,
} from "./payroll-settings.types";

// ───────────────────────── Pay schedule ─────────────────────────

export const PAY_DATE_OPTIONS = [
  "Last working day",
  "Last day of the month",
  "1st of the next month",
  "5th of the next month",
];

export const DAYS_IN_MONTH_OPTIONS = [
  "Actual days in month",
  "30 days (fixed)",
  "26 working days (fixed)",
];

export const INITIAL_PAY_SCHEDULE: PaySchedule = {
  payFrequency: "Monthly",
  payDate: "Last working day",
  cutoffDay: 25,
  daysInMonth: "Actual days in month",
  prorateJoinersExits: true,
  roundNetPay: true,
  payOnPreviousWorkingDay: true,
};

/** ISO date of the next pay date shown on the Pay schedule page. */
export const NEXT_PAY_DATE = "2026-10-31";

// ───────────────────────── Statutory ─────────────────────────

export const STATES = ["Karnataka", "Maharashtra", "Delhi", "Tamil Nadu", "Telangana", "Gujarat"];

export const STATUTORY_FIELDS: Record<StatutoryKey, StatutoryField[]> = {
  pf: [
    { id: "employeeRate", label: "Employee contribution (%)", type: "number" },
    { id: "employerRate", label: "Employer contribution (%)", type: "number" },
    { id: "wageCeiling", label: "Wage ceiling (₹)", type: "number" },
    { id: "basis", label: "Contribution basis", type: "select", options: ["Basic + DA", "Basic only"] },
  ],
  esic: [
    { id: "employeeRate", label: "Employee contribution (%)", type: "number" },
    { id: "employerRate", label: "Employer contribution (%)", type: "number" },
    { id: "wageLimit", label: "Gross wage limit (₹)", type: "number" },
  ],
  pt: [
    { id: "state", label: "Default state", type: "select", options: STATES },
    { id: "frequency", label: "Deduction frequency", type: "select", options: ["Monthly", "Half-yearly"] },
  ],
  lwf: [
    { id: "state", label: "Default state", type: "select", options: STATES },
    { id: "frequency", label: "Contribution frequency", type: "select", options: ["Monthly", "Half-yearly", "Yearly"] },
    { id: "employeeAmount", label: "Employee contribution (₹)", type: "number" },
    { id: "employerAmount", label: "Employer contribution (₹)", type: "number" },
  ],
};

export const INITIAL_STATUTORY: StatutoryComponent[] = [
  {
    key: "pf",
    name: "Provident Fund (PF)",
    description: "Employee and employer provident fund contributions.",
    enabled: true,
    settings: { employeeRate: "12", employerRate: "12", wageCeiling: "15000", basis: "Basic + DA" },
  },
  {
    key: "esic",
    name: "Employee State Insurance (ESIC)",
    description: "Medical insurance contributions for employees under the wage limit.",
    enabled: true,
    settings: { employeeRate: "0.75", employerRate: "3.25", wageLimit: "21000" },
  },
  {
    key: "pt",
    name: "Professional Tax (PT)",
    description: "State-wise professional tax deducted from salary.",
    enabled: true,
    settings: { state: "Karnataka", frequency: "Monthly" },
  },
  {
    key: "lwf",
    name: "Labour Welfare Fund (LWF)",
    description: "State labour welfare fund contributions.",
    enabled: false,
    settings: { state: "Maharashtra", frequency: "Half-yearly", employeeAmount: "12", employerAmount: "36" },
  },
];

export const INITIAL_REGISTRATIONS: BranchRegistration[] = [
  { id: "br-1", branch: BRANCHES[0], pfCode: "KN/BLR/0012345/000", esicCode: "53000123450000999", ptState: "Karnataka", lwfState: "Karnataka" },
  { id: "br-2", branch: BRANCHES[1], pfCode: "MH/BAN/0067890/000", esicCode: "", ptState: "Maharashtra", lwfState: "Maharashtra" },
  { id: "br-3", branch: BRANCHES[2], pfCode: "MH/PUN/0054321/000", esicCode: "31000987650000999", ptState: "Maharashtra", lwfState: "" },
  { id: "br-4", branch: BRANCHES[3], pfCode: "DL/CPM/0023456/000", esicCode: "11000234560000999", ptState: "Delhi", lwfState: "Delhi" },
];

// ───────────────────────── Salary components ─────────────────────────

export const INITIAL_SALARY_COMPONENTS: SalaryComponent[] = [
  { id: "sc-1", name: "Basic salary", type: "Earning", calculation: "40% of CTC", taxable: true, prorated: true, shownOnPayslip: true, system: true },
  { id: "sc-2", name: "House rent allowance", type: "Earning", calculation: "50% of Basic", taxable: true, prorated: true, shownOnPayslip: true, system: true },
  { id: "sc-3", name: "Special allowance", type: "Earning", calculation: "Balance of CTC", taxable: true, prorated: true, shownOnPayslip: true, system: false },
  { id: "sc-4", name: "Conveyance allowance", type: "Earning", calculation: "Fixed ₹1,600", taxable: true, prorated: true, shownOnPayslip: true, system: false },
  { id: "sc-5", name: "Performance bonus", type: "Earning", calculation: "Variable, per run", taxable: true, prorated: false, shownOnPayslip: true, system: false },
  { id: "sc-6", name: "Provident fund (employee)", type: "Deduction", calculation: "12% of Basic", taxable: false, prorated: true, shownOnPayslip: true, system: true },
  { id: "sc-7", name: "Professional tax", type: "Deduction", calculation: "As per state slab", taxable: false, prorated: false, shownOnPayslip: true, system: true },
  { id: "sc-8", name: "ESIC (employee)", type: "Deduction", calculation: "0.75% of Gross", taxable: false, prorated: true, shownOnPayslip: true, system: true },
  { id: "sc-9", name: "Income tax (TDS)", type: "Deduction", calculation: "As per tax regime", taxable: false, prorated: false, shownOnPayslip: true, system: true },
  { id: "sc-10", name: "Fuel reimbursement", type: "Reimbursement", calculation: "Actual, up to ₹3,000/month", taxable: false, prorated: false, shownOnPayslip: true, system: false },
  { id: "sc-11", name: "Internet reimbursement", type: "Reimbursement", calculation: "Actual, up to ₹1,000/month", taxable: false, prorated: false, shownOnPayslip: false, system: false },
];

export const SALARY_COMPONENT_TYPES = ["Earning", "Deduction", "Reimbursement"] as const;

// ───────────────────────── Run controls ─────────────────────────

export const INITIAL_RUN_CONTROLS: RunControls = {
  executor: "branch-admin",
  attendanceLocked: true,
  bankDetailsPresent: true,
  noNegativeNetPay: true,
  netPayChangePct: 15,
  lockInputsAfterExecution: true,
  allowOffCycleRuns: true,
  autoSendPayslips: false,
  requireHoldReason: true,
};

// ───────────────────────── Claims & declarations ─────────────────────────

export const INITIAL_CLAIM_CATEGORIES: ClaimCategory[] = [
  { id: "cl-1", name: "Travel", monthlyLimit: 5000, yearlyLimit: 60000, receipt: "above", receiptAbove: 500, taxable: false, paidWith: "Payroll" },
  { id: "cl-2", name: "Internet", monthlyLimit: 1000, yearlyLimit: 12000, receipt: "always", receiptAbove: 500, taxable: false, paidWith: "Payroll" },
  { id: "cl-3", name: "Fuel", monthlyLimit: 3000, yearlyLimit: 36000, receipt: "always", receiptAbove: 500, taxable: false, paidWith: "Payroll" },
  { id: "cl-4", name: "Medical", monthlyLimit: null, yearlyLimit: 15000, receipt: "always", receiptAbove: 500, taxable: false, paidWith: "Payroll" },
  { id: "cl-5", name: "Meals", monthlyLimit: 2200, yearlyLimit: 26400, receipt: "above", receiptAbove: 500, taxable: true, paidWith: "Payroll" },
];

export const INITIAL_DECLARATION_WINDOW: DeclarationWindow = {
  opensOn: "2026-04-01",
  closesOn: "2026-10-31",
  proofClosesOn: "2027-01-15",
  reminderDays: [7, 3, 1],
  oldRegimeOnly: true,
};

export const INITIAL_DECLARATION_SECTIONS: DeclarationSection[] = [
  { id: "ds-1", section: "80C", limitType: "amount", limit: 150000, proofNeeded: true },
  { id: "ds-2", section: "80D", limitType: "amount", limit: 25000, proofNeeded: true },
  { id: "ds-3", section: "HRA rent paid", limitType: "none", limit: null, proofNeeded: true },
  { id: "ds-4", section: "Home loan interest", limitType: "amount", limit: 200000, proofNeeded: true },
  { id: "ds-5", section: "LTA", limitType: "policy", limit: null, proofNeeded: true },
];

// ───────────────────────── Bank file templates ─────────────────────────

export const BANK_OPTIONS = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Kotak Mahindra Bank",
];

export const INITIAL_BANK_TEMPLATES: BankFileTemplate[] = [
  { id: "bt-1", name: "HDFC Bulk NEFT", bank: "HDFC Bank", format: "CSV", columns: 12, isDefault: true },
  { id: "bt-2", name: "ICICI CMS", bank: "ICICI Bank", format: "XLSX", columns: 14, isDefault: false },
  { id: "bt-3", name: "SBI Bulk", bank: "State Bank of India", format: "TXT", columns: 10, isDefault: false },
];

// ───────────────────────── Tax details ─────────────────────────

export const DEDUCTOR_TYPES = ["Company", "Government", "Individual", "Firm"];

export const INITIAL_TAX_DETAILS: TaxDetails = {
  pan: "ABCDE1234F",
  tan: "MUMA12345B",
  tanCircle: "12(3)(1)",
  deductorType: "Company",
  personName: "Priya Nair",
  personDesignation: "Head of Finance",
  fatherName: "Ramanathan Nair",
  defaultRegime: "new",
  employeesCanChoose: true,
};

// ───────────────────────── Salary templates ─────────────────────────

/** componentIds reference INITIAL_SALARY_COMPONENTS (sc-1 Basic, sc-2 HRA, sc-3 Special…). */
export const INITIAL_SALARY_TEMPLATES: SalaryTemplate[] = [
  { id: "st-1", name: "Standard staff", annualCtc: 600000, componentIds: ["sc-1", "sc-2", "sc-3", "sc-6"], employeesUsing: 22 },
  { id: "st-2", name: "Senior staff", annualCtc: 1200000, componentIds: ["sc-1", "sc-2", "sc-3", "sc-4", "sc-6"], employeesUsing: 9 },
  { id: "st-3", name: "Operations", annualCtc: 360000, componentIds: ["sc-1", "sc-2", "sc-6"], employeesUsing: 15 },
  { id: "st-4", name: "Management", annualCtc: 2400000, componentIds: ["sc-1", "sc-2", "sc-3", "sc-5", "sc-6", "sc-9"], employeesUsing: 2 },
];

// ───────────────────────── Loans and advances ─────────────────────────

export const INITIAL_LOAN_TYPES: LoanType[] = [
  { id: "ln-1", name: "Personal loan", maxAmount: 300000, maxInstallments: 24, interest: "flat", interestRate: 8, minServiceMonths: 12 },
  { id: "ln-2", name: "Festival loan", maxAmount: 50000, maxInstallments: 10, interest: "none", interestRate: 0, minServiceMonths: 6 },
];

export const RECOVERY_OPTIONS = ["Next run", "After 1 month", "After 2 months"];

export const INITIAL_WAGE_ADVANCE_RULES: WageAdvanceRules = {
  maxAdvancePct: 50,
  activeAdvancesPerEmployee: 1,
  recoveryStarts: "Next run",
  minNetPayPct: 50,
  allowDuringNotice: false,
};
