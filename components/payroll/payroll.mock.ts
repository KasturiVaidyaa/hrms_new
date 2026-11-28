/**
 * Mock data for the Payroll module. Everything here is a stand-in for API
 * responses — replace these exports with real fetches when a backend exists.
 * (TODO: API integration)
 *
 * The employee table is tuned so the headline numbers match the Figma designs
 * for the default run (October 2026, all branches): 48 selected employees,
 * gross ₹24,80,000, deductions ₹3,45,000, net ₹21,35,000, employer
 * contribution ₹2,10,000, total cost ₹26,90,000.
 */
import type {
  BankAccount,
  DashboardEmployee,
  DashboardStats,
  FileCardData,
  RunEmployee,
  RunSetup,
} from "./payroll.types";

export const BRANCHES = ["Bangalore HQ", "Mumbai HQ", "Pune Tech Hub", "Delhi Office"];

export const DEPARTMENTS = [
  "Engineering",
  "Product",
  "Design",
  "HR & Operations",
  "Finance",
  "Marketing",
  "Sales",
  "Customer Success",
];

export const MONTHS_2026 = [
  "January 2026", "February 2026", "March 2026", "April 2026", "May 2026", "June 2026",
  "July 2026", "August 2026", "September 2026", "October 2026", "November 2026", "December 2026",
];

export const CURRENT_MONTH = "November 2026";

export const DEFAULT_SETUP: RunSetup = {
  runName: "November 2026 Run #1",
  payPeriodMonth: "October 2026",
  payDate: "2026-11-05",
  branchScope: "all",
  branches: ["Mumbai HQ", "Pune Tech Hub"],
};

/** An earlier run for the same period that overlaps with this one. */
export const EXISTING_RUN = { name: "Run #1", employees: 48 };

export const OVERTIME_MULTIPLIER = 1.5;

function e(
  id: string,
  name: string,
  department: string,
  branch: string,
  designation: string,
  salary: number,
  bank: [string, string] | null,
  statutory: number,
  otherDeductions: number,
  employerContribution: number,
  baseLopDays: number,
  baseOvertimeHours: number,
  prevMonthAdj: number,
  onNotice: 0 | 1,
  inOtherRun: 0 | 1,
  initiallyHeld: 0 | 1,
  bankIssue?: string
): RunEmployee {
  const account: BankAccount | null = bank ? { bankName: bank[0], last4: bank[1] } : null;
  return {
    id, name, department, branch, designation, salary,
    bank: account,
    statutory, otherDeductions, employerContribution,
    baseLopDays, baseOvertimeHours, prevMonthAdj,
    onNotice: !!onNotice, inOtherRun: !!inOtherRun, initiallyHeld: !!initiallyHeld,
    bankIssue,
  };
}

/** 55 employees: 48 ready, 5 with missing bank details, 2 on hold. */
export const RUN_EMPLOYEES: RunEmployee[] = [
  e("EMP-00124", "Ananya Sharma", "Engineering", "Bangalore HQ", "Senior Engineer", 145000, ["HDFC","4821"], 12380, 0, 12280, 0, 2, 0, 0, 0, 0, undefined),
  e("EMP-00125", "Rahul Verma", "Product", "Bangalore HQ", "Product Manager", 98000, ["HDFC","3310"], 8370, 0, 8300, 0, 5, 0, 0, 0, 0, undefined),
  e("EMP-00126", "Vikram Malhotra", "Design", "Mumbai HQ", "Lead Designer", 112000, null, 10080, 0, 9520, 5, 0, 0, 0, 0, 0, undefined),
  e("EMP-00127", "Priya Patel", "HR & Operations", "Delhi Office", "HR Manager", 65000, ["ICICI","6693"], 5550, 0, 5510, 0, 8, 0, 0, 0, 0, undefined),
  e("EMP-00128", "Amit Kumar", "Engineering", "Bangalore HQ", "Tech Lead", 130000, ["SBI","2057"], 11700, 0, 11050, 0, 0, 0, 0, 0, 1, undefined),
  e("EMP-00129", "Neha Deshmukh", "HR & Operations", "Delhi Office", "Operations Associate", 30500, ["Kotak","7559"], 2610, 0, 2580, 5, 11, 2500, 0, 0, 0, undefined),
  e("EMP-00130", "Suresh Joshi", "HR & Operations", "Delhi Office", "HR Executive", 56000, ["Axis","5523"], 4780, 0, 4740, 6, 3, -1200, 0, 0, 0, undefined),
  e("EMP-00131", "Kavita Nair", "Marketing", "Delhi Office", "Marketing Executive", 46000, ["ICICI","4698"], 3930, 0, 3890, 7, 0, 0, 1, 0, 0, undefined),
  e("EMP-00132", "Rohan Kulkarni", "Sales", "Delhi Office", "Account Manager", 63000, ["SBI","2014"], 5380, 0, 5340, 8, 0, 0, 0, 1, 0, undefined),
  e("EMP-00133", "Aarav Mehta", "Design", "Bangalore HQ", "UI Designer", 44500, ["HDFC","6725"], 4010, 0, 3780, 0, 0, 0, 0, 0, 1, undefined),
  e("EMP-00134", "Ishita Rao", "Marketing", "Pune Tech Hub", "Growth Analyst", 58500, ["Axis","7936"], 5000, 0, 4950, 0, 6, 1800, 0, 0, 0, undefined),
  e("EMP-00135", "Karan Bhatia", "Sales", "Pune Tech Hub", "Sales Executive", 32000, ["HDFC","9873"], 2880, 22000, 2710, 12, 0, 0, 0, 0, 0, undefined),
  e("EMP-00136", "Meera Iyer", "Product", "Pune Tech Hub", "Product Manager", 33000, ["SBI","9218"], 2820, 0, 2800, 4, 9, -900, 0, 0, 0, undefined),
  e("EMP-00137", "Arjun Reddy", "Product", "Pune Tech Hub", "Product Analyst", 75000, null, 6750, 0, 6380, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00138", "Sneha Kapoor", "Product", "Mumbai HQ", "Product Analyst", 38000, ["SBI","2097"], 3240, 0, 3220, 5, 0, 0, 0, 0, 0, undefined),
  e("EMP-00139", "Deepak Chauhan", "Sales", "Bangalore HQ", "Business Development", 63000, ["HDFC","5674"], 5380, 0, 5340, 6, 0, 0, 1, 0, 0, undefined),
  e("EMP-00140", "Pooja Menon", "Marketing", "Mumbai HQ", "Content Strategist", 40500, ["SBI","9006"], 3460, 0, 3430, 7, 12, 0, 0, 0, 0, undefined),
  e("EMP-00141", "Nikhil Agarwal", "Product", "Delhi Office", "Business Analyst", 55500, ["Axis","8840"], 4740, 0, 4700, 8, 0, 0, 0, 0, 0, undefined),
  e("EMP-00142", "Divya Pillai", "Customer Success", "Mumbai HQ", "Support Lead", 32000, ["HDFC","8910"], 2730, 0, 2710, 4, 0, 0, 0, 1, 0, undefined),
  e("EMP-00143", "Manish Tiwari", "Design", "Bangalore HQ", "Product Designer", 47500, ["SBI","7156"], 4060, 0, 4020, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00144", "Shreya Banerjee", "Product", "Delhi Office", "Product Manager", 41500, ["Kotak","2503"], 3550, 0, 3520, 0, 4, 3000, 0, 0, 0, undefined),
  e("EMP-00145", "Varun Sethi", "Engineering", "Bangalore HQ", "QA Engineer", 49000, null, 4410, 0, 4170, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00146", "Anjali Gupta", "HR & Operations", "Mumbai HQ", "HR Executive", 35000, ["HDFC","6696"], 2990, 0, 2970, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00147", "Harsh Vardhan", "Customer Success", "Pune Tech Hub", "Support Engineer", 66000, ["ICICI","8816"], 5640, 0, 5590, 1, 0, 0, 0, 0, 0, undefined),
  e("EMP-00148", "Tanvi Shah", "Design", "Delhi Office", "Product Designer", 46000, ["HDFC","8012"], 3930, 0, 3890, 2, 7, 0, 0, 0, 0, undefined),
  e("EMP-00149", "Rajesh Khanna", "Design", "Bangalore HQ", "UX Researcher", 36000, ["HDFC","1423"], 3070, 0, 3050, 0, 0, 0, 1, 0, 0, undefined),
  e("EMP-00150", "Lakshmi Narayan", "Engineering", "Bangalore HQ", "Senior Engineer", 60500, ["HDFC","2855"], 5170, 0, 5120, 1, 0, -1500, 0, 0, 0, undefined),
  e("EMP-00151", "Siddharth Jain", "Marketing", "Delhi Office", "Growth Analyst", 64500, ["HDFC","8702"], 5510, 0, 5460, 2, 0, 0, 0, 0, 0, undefined),
  e("EMP-00152", "Pallavi Kulkarni", "Finance", "Bangalore HQ", "Payroll Executive", 38500, ["HDFC","5395"], 3290, 0, 3260, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00153", "Gaurav Saxena", "HR & Operations", "Bangalore HQ", "Operations Associate", 47500, ["SBI","4191"], 4060, 0, 4020, 0, 0, 0, 0, 0, 0, "Invalid IFSC code"),
  e("EMP-00154", "Ritu Sinha", "Engineering", "Pune Tech Hub", "DevOps Engineer", 64500, ["ICICI","6783"], 5510, 0, 5460, 0, 10, 2200, 0, 0, 0, undefined),
  e("EMP-00155", "Abhishek Das", "Marketing", "Delhi Office", "Content Strategist", 55500, ["HDFC","2236"], 4740, 0, 4700, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00156", "Nandini Krishnan", "Product", "Bangalore HQ", "Product Analyst", 35000, ["HDFC","5909"], 2990, 0, 2970, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00157", "Yash Thakur", "Design", "Delhi Office", "UI Designer", 48500, ["SBI","3330"], 4150, 0, 4100, 0, 2, 0, 0, 0, 0, undefined),
  e("EMP-00158", "Swati Mishra", "Product", "Bangalore HQ", "Product Manager", 82500, null, 7430, 0, 7010, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00159", "Mohit Arora", "Design", "Mumbai HQ", "UI Designer", 42500, ["Kotak","4939"], 3630, 0, 3600, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00160", "Bhavna Desai", "HR & Operations", "Delhi Office", "HR Executive", 53000, ["SBI","2445"], 4530, 0, 4490, 0, 0, -700, 0, 0, 0, undefined),
  e("EMP-00161", "Tarun Bose", "Design", "Delhi Office", "Product Designer", 58000, ["Kotak","1508"], 4950, 0, 4910, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00162", "Kritika Anand", "Marketing", "Delhi Office", "Marketing Executive", 63000, ["SBI","9233"], 5380, 0, 5340, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00163", "Sandeep Pawar", "Finance", "Bangalore HQ", "Finance Analyst", 43000, ["HDFC","3523"], 3670, 0, 3650, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00164", "Aditi Chopra", "Product", "Mumbai HQ", "Business Analyst", 52500, ["SBI","7251"], 4490, 0, 4440, 0, 0, 0, 0, 0, 0, "Account closed"),
  e("EMP-00165", "Ramesh Naidu", "Customer Success", "Pune Tech Hub", "Support Lead", 52500, ["ICICI","3099"], 4490, 0, 4440, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00166", "Simran Kaur", "Marketing", "Mumbai HQ", "Content Strategist", 61500, ["Kotak","8479"], 5260, 0, 5210, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00167", "Vivek Ghosh", "Marketing", "Bangalore HQ", "Marketing Executive", 29000, ["Kotak","7032"], 2480, 0, 2460, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00168", "Jyoti Hegde", "HR & Operations", "Delhi Office", "Operations Associate", 65000, ["SBI","8583"], 5550, 0, 5510, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00169", "Kunal Mukherjee", "Customer Success", "Mumbai HQ", "Customer Success Manager", 39500, ["SBI","5793"], 3380, 0, 3350, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00170", "Radhika Joshi", "Engineering", "Bangalore HQ", "DevOps Engineer", 44000, ["Axis","7316"], 3760, 0, 3720, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00171", "Pranav Kamat", "HR & Operations", "Pune Tech Hub", "Recruiter", 68000, null, 6120, 0, 5780, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00172", "Isha Malhotra", "Product", "Bangalore HQ", "Product Analyst", 59000, ["Kotak","3882"], 5040, 0, 5000, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00173", "Naveen Prasad", "Engineering", "Bangalore HQ", "Software Engineer", 36000, ["ICICI","9806"], 3070, 0, 3050, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00174", "Sakshi Bhatt", "Product", "Bangalore HQ", "Business Analyst", 64500, ["SBI","4482"], 5510, 0, 5460, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00175", "Dev Patel", "Customer Success", "Pune Tech Hub", "Support Lead", 37500, ["ICICI","3936"], 3210, 0, 3180, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00176", "Mansi Trivedi", "Marketing", "Delhi Office", "Content Strategist", 52000, ["ICICI","8392"], 4440, 0, 4400, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00177", "Farhan Sheikh", "Sales", "Mumbai HQ", "Business Development", 34500, ["Kotak","1496"], 2950, 0, 2920, 0, 0, 0, 0, 0, 0, undefined),
  e("EMP-00178", "Leela Menon", "Engineering", "Pune Tech Hub", "Senior Engineer", 50500, ["ICICI","8968"], 4322, 0, 4240, 0, 0, 0, 0, 0, 0, undefined),
];

/** Employees selected by default: everyone who is not held and has bank details. */
export const INITIAL_SELECTED_IDS: string[] = RUN_EMPLOYEES.filter(
  (emp) => !emp.initiallyHeld && emp.bank !== null
).map((emp) => emp.id);

export const INITIAL_HOLD_IDS: string[] = RUN_EMPLOYEES.filter((emp) => emp.initiallyHeld).map(
  (emp) => emp.id
);

/** Mock figure shown on the Step 3 insights row. */
export const PENDING_LEAVE_REQUESTS = 2;

// ───────────────────────── Dashboard ─────────────────────────

export const DASHBOARD_STATS: DashboardStats = {
  totalEmployeesPaid: 1240,
  pendingPayrolls: 14,
  totalSalaryProcessed: 450000,
};

const d = (
  id: string,
  name: string,
  department: string,
  salary: number,
  status: DashboardEmployee["status"]
): DashboardEmployee => ({ id, name, department, salary, status });

export const DASHBOARD_EMPLOYEES: DashboardEmployee[] = [
  d("EMP-1024", "Marcus Rodriguez", "Design", 89450, "paid"),
  d("EMP-1034", "Elena Fischer", "Engineering", 89450, "paid"),
  d("EMP-1014", "David Shin", "Marketing", 89450, "pending"),
  d("EMP-1070", "Olivia Martinez", "Human Resources", 89450, "paid"),
  d("EMP-1095", "Ethan Walker", "Finance", 89450, "pending"),
  d("EMP-1061", "James Carter", "Engineering", 89450, "paid"),
  d("EMP-1102", "Sophia Nguyen", "Design", 76200, "paid"),
  d("EMP-1108", "Liam O'Connor", "Sales", 68500, "pending"),
  d("EMP-1113", "Aisha Khan", "Engineering", 112000, "paid"),
  d("EMP-1120", "Noah Williams", "Marketing", 64300, "paid"),
  d("EMP-1127", "Isabella Rossi", "Finance", 83900, "pending"),
  d("EMP-1131", "Mateo Garcia", "Sales", 59800, "paid"),
  d("EMP-1139", "Chloe Dubois", "Human Resources", 71250, "paid"),
  d("EMP-1144", "Arjun Mehta", "Engineering", 125000, "pending"),
  d("EMP-1152", "Zara Ahmed", "Design", 78400, "paid"),
  d("EMP-1158", "Lucas Bernard", "Marketing", 66700, "paid"),
  d("EMP-1163", "Hannah Schmidt", "Finance", 91500, "pending"),
  d("EMP-1171", "Ravi Shankar", "Sales", 57200, "paid"),
];

export const DASHBOARD_DEPARTMENTS = ["Design", "Engineering", "Marketing", "Human Resources", "Finance", "Sales"];

export const FILE_CARDS: FileCardData[] = [
  {
    key: "payslips",
    title: "Payslips",
    description: "Generate for all employees or by department",
    badge: { text: "Ready for dispatch", tone: "green" },
    amount: "1,240",
    amountSuffix: "employees",
    detail: "Calculated net salary slip records for Oct 2026",
    format: "Format: PDF (Single / Batch Zip)",
    action: "Generate payslips",
  },
  {
    key: "esic",
    title: "ESIC report",
    description: "Statutory filing export",
    badge: { text: "Statutory Filing", tone: "gray" },
    amount: "₹38,420",
    amountSuffix: "total contribution",
    detail: "384 eligible covered employees (0.75% + 3.25%)",
    format: "ESIC Portal Monthly Return Format",
    action: "Download ESIC report",
  },
  {
    key: "bank",
    title: "Bank transfer file",
    description: "Export bulk disbursement file",
    badge: { text: "Action pending", tone: "amber" },
    amount: "₹1,94,062",
    amountSuffix: "total",
    detail: "Disbursement batch ready for Corporate Banking portal",
    format: "Format: Encrypted .txt / .csv",
    action: "Download file",
  },
  {
    key: "epf",
    title: "EPF report",
    description: "Statutory filing export & ECR file",
    badge: { text: "ECR Verified", tone: "purple" },
    amount: "₹86,500",
    amountSuffix: "total contribution",
    detail: "Includes Employee Share (12%) & Employer Share (EPF/EPS)",
    format: "Includes Unified Portal ECR .txt",
    action: "Download EPF report",
  },
];

export const QUICK_NOTE =
  "The next automated payroll cycle for Nov 30 is being prepared. Ensure all overtime claims are approved by Nov 25.";

// ───────────────────────── Step 5 ─────────────────────────

export const STATUTORY_REPORTS = [
  { key: "epf", label: "EPF ECR", count: 12, period: "Oct 2026" },
  { key: "esic", label: "ESIC contribution", count: 12, period: "Oct 2026" },
  { key: "pt", label: "Professional tax", count: 12, period: "Oct 2026" },
  { key: "tds", label: "TDS summary", count: 12, period: "Oct 2026" },
];

export const SUMMARY_PDF = {
  fileName: "Payroll_Run_Summary_Oct2026.pdf",
  meta: "PDF • 2.4 MB",
  generatedOn: "Generated on 31 Oct 2026 • Certified digital signed",
};

export const COMPANY_BANK = "HDFC Current ••6021";
