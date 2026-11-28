/**
 * Mock data for the Employee portal. Everything here stands in for API
 * responses — replace these exports with real fetches when a backend exists.
 * (TODO: API integration)
 *
 * "Today" is fixed so all pages agree: Friday, 23 Oct 2026.
 */
import type {
  ActivityItem,
  Announcement,
  AttendanceRecord,
  CompOffRequest,
  EmployeeDocument,
  EmployeeProfile,
  Holiday,
  LeaveRequest,
  LeaveTypeInfo,
  RegularizationRequest,
  SharedFolder,
  WfhRequest,
} from "./employee.types";

export const MOCK_TODAY = "2026-10-23";

/** Expected working hours per day, in minutes (9h 00m). */
export const EXPECTED_DAY_MINUTES = 9 * 60;

export const EMPLOYEE_PROFILE: EmployeeProfile = {
  id: "EMP-00882",
  fullName: "John Doe",
  email: "john.doe@company.in",
  phone: "+91 98450 12345",
  address: "123 Tech Lane, Indiranagar, Bengaluru, Karnataka 560038, India",
  location: "Bengaluru, Karnataka",
  department: "Product Design",
  jobTitle: "Senior Product Designer",
  joiningDate: "2022-10-15",
  experience: "2.4 Years",
  reportingTo: "Sarah Johnson",
  accountRole: "Employee",
  passwordUpdated: "2 months ago",
};

export const HOLIDAYS: Holiday[] = [
  { date: "2026-01-26", name: "Republic Day" },
  { date: "2026-03-04", name: "Holi" },
  { date: "2026-08-15", name: "Independence Day" },
  { date: "2026-10-02", name: "Gandhi Jayanti" },
  { date: "2026-10-21", name: "Diwali Holiday" },
  { date: "2026-12-25", name: "Christmas" },
];

// ───────────────────────── Attendance ─────────────────────────

function minutesBetween(inH: number, inM: number, outH: number, outM: number): number {
  return outH * 60 + outM - (inH * 60 + inM);
}

function t12(h: number, m: number): string {
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

function present(date: string, inH: number, inM: number, outH: number, outM: number): AttendanceRecord {
  return {
    date,
    checkIn: t12(inH, inM),
    checkOut: t12(outH, outM),
    totalMinutes: minutesBetween(inH, inM, outH, outM),
    status: "present",
  };
}

/** Explicit records for the current month. Other days are derived (see employee.utils). */
export const SEED_ATTENDANCE: AttendanceRecord[] = [
  present("2026-10-01", 9, 5, 18, 2),
  present("2026-10-05", 9, 10, 18, 0),
  present("2026-10-06", 9, 0, 17, 55),
  present("2026-10-07", 9, 15, 18, 10),
  present("2026-10-08", 8, 58, 17, 50),
  present("2026-10-09", 9, 20, 18, 5),
  present("2026-10-13", 9, 8, 18, 1),
  present("2026-10-14", 9, 2, 17, 59),
  present("2026-10-15", 9, 12, 18, 4),
  present("2026-10-16", 9, 7, 17, 57),
  present("2026-10-19", 9, 2, 17, 58),
  { date: "2026-10-20", checkIn: null, checkOut: null, totalMinutes: 0, status: "absent" },
  present("2026-10-22", 9, 12, 18, 5),
];

// ───────────────────────── Leave ─────────────────────────

export const LEAVE_TYPES: LeaveTypeInfo[] = [
  { key: "casual", label: "Casual Leave", remaining: 8 },
  { key: "sick", label: "Sick Leave", remaining: 6 },
  { key: "paid", label: "Paid Leave", remaining: 10 },
];

function leave(
  id: string,
  type: LeaveRequest["type"],
  startDate: string,
  endDate: string,
  days: number,
  appliedOn: string,
  status: LeaveRequest["status"]
): LeaveRequest {
  return { id, type, startDate, endDate, days, duration: "full", reason: "", appliedOn, status };
}

export const SEED_LEAVES: LeaveRequest[] = [
  leave("lv-1", "casual", "2026-10-26", "2026-10-27", 2, "2026-10-23", "pending"),
  leave("lv-2", "sick", "2026-10-12", "2026-10-12", 1, "2026-10-10", "approved"),
  leave("lv-3", "paid", "2026-09-07", "2026-09-11", 5, "2026-08-28", "rejected"),
  leave("lv-4", "sick", "2026-08-20", "2026-08-20", 1, "2026-08-19", "approved"),
  leave("lv-5", "casual", "2026-07-14", "2026-07-15", 2, "2026-07-08", "approved"),
  leave("lv-6", "paid", "2026-06-22", "2026-06-26", 5, "2026-06-10", "approved"),
  leave("lv-7", "sick", "2026-05-05", "2026-05-05", 1, "2026-05-05", "approved"),
];

export const LEAVE_POLICY_NOTE =
  "Please submit leave requests at least 48 hours in advance for approval processing.";

// ───────────────────────── Requests ─────────────────────────

export const WFH_AVAILABILITY = ["Full Working Hours", "Limited Availability", "Flexible Schedule"];
export const COMMITMENT_OPTIONS = ["Yes", "No", "Limited"];
export const REGULARIZATION_ISSUES = [
  "Missed clock-in",
  "Missed clock-out",
  "Wrong time recorded",
  "Forgot to punch",
  "Technical issue",
];

export const SEED_WFH: WfhRequest[] = [
  { id: "wfh-1", startDate: "2026-10-25", endDate: "2026-10-27", availability: "Limited Availability", reason: "Internet installation at home", meetings: "Yes", calls: "Limited", coreHours: "Yes", notes: "", appliedOn: "2026-10-22", status: "pending" },
  { id: "wfh-2", startDate: "2026-10-12", endDate: "2026-10-13", availability: "Full Working Hours", reason: "Plumbing work at home", meetings: "Yes", calls: "Yes", coreHours: "Yes", notes: "", appliedOn: "2026-10-09", status: "approved" },
  { id: "wfh-3", startDate: "2026-09-01", endDate: "2026-09-05", availability: "Flexible Schedule", reason: "Relocating to a new apartment", meetings: "Limited", calls: "Limited", coreHours: "No", notes: "", appliedOn: "2026-08-29", status: "rejected" },
  { id: "wfh-4", startDate: "2026-08-25", endDate: "2026-08-25", availability: "Limited Availability", reason: "Family function", meetings: "No", calls: "Yes", coreHours: "Limited", notes: "", appliedOn: "2026-08-22", status: "approved" },
  { id: "wfh-5", startDate: "2026-08-20", endDate: "2026-08-20", availability: "Flexible Schedule", reason: "Doctor appointment", meetings: "Yes", calls: "Yes", coreHours: "Limited", notes: "", appliedOn: "2026-08-16", status: "approved" },
];

export const SEED_REGULARIZATION: RegularizationRequest[] = [
  { id: "reg-1", date: "2026-10-20", issueType: "Missed clock-in", requestedTime: "09:15 AM", reason: "Biometric device was down", notes: "", appliedOn: "2026-10-22", status: "pending" },
  { id: "reg-2", date: "2026-10-09", issueType: "Missed clock-out", requestedTime: "06:10 PM", reason: "Forgot to punch out", notes: "", appliedOn: "2026-10-12", status: "approved" },
  { id: "reg-3", date: "2026-09-18", issueType: "Wrong time recorded", requestedTime: "09:00 AM", reason: "System recorded a late punch", notes: "", appliedOn: "2026-09-21", status: "rejected" },
  { id: "reg-4", date: "2026-08-22", issueType: "Forgot to punch", requestedTime: "09:05 AM", reason: "Was in an offsite meeting", notes: "", appliedOn: "2026-08-24", status: "approved" },
  { id: "reg-5", date: "2026-08-14", issueType: "Technical issue", requestedTime: "06:00 PM", reason: "Mobile app crashed", notes: "", appliedOn: "2026-08-16", status: "approved" },
];

export const SEED_COMPOFF: CompOffRequest[] = [
  { id: "co-1", workedDate: "2026-10-17", hours: 6, leaveDuration: "half", creditDate: "2026-10-30", reason: "Production release on Saturday", project: "Customer Portal", task: "Release verification", notes: "", appliedOn: "2026-10-19", status: "pending" },
  { id: "co-2", workedDate: "2026-09-26", hours: 8, leaveDuration: "full", creditDate: "2026-10-05", reason: "Weekend deployment support", project: "Billing Revamp", task: "Deployment support", notes: "", appliedOn: "2026-09-28", status: "approved" },
  { id: "co-3", workedDate: "2026-09-06", hours: 4, leaveDuration: "half", creditDate: null, reason: "Client demo preparation", project: "Mobile App", task: "Demo preparation", notes: "", appliedOn: "2026-09-08", status: "rejected" },
  { id: "co-4", workedDate: "2026-08-15", hours: 8, leaveDuration: "full", creditDate: "2026-08-24", reason: "Holiday work for incident response", project: "Platform", task: "Incident response", notes: "", appliedOn: "2026-08-17", status: "approved" },
  { id: "co-5", workedDate: "2026-07-11", hours: 5, leaveDuration: "half", creditDate: "2026-07-20", reason: "Sprint spillover", project: "Design System", task: "Component audit", notes: "", appliedOn: "2026-07-13", status: "approved" },
];

// ───────────────────────── Documents ─────────────────────────

const pdf = (name: string, size: number) => ({ name, type: "application/pdf", size });

export const SEED_DOCUMENTS: EmployeeDocument[] = [
  { id: "doc-1", name: "Aadhaar Card", category: "personal", uploadDate: null, status: null, file: null },
  { id: "doc-2", name: "Passport", category: "personal", uploadDate: null, status: null, file: null },
  { id: "doc-3", name: "PAN Card", category: "personal", uploadDate: "2026-10-12", status: "submitted", file: pdf("PAN_Card.pdf", 245_000) },
  { id: "doc-4", name: "Resume", category: "personal", uploadDate: "2026-10-12", status: "viewed", file: pdf("John_Doe_Resume.pdf", 512_000) },
  { id: "doc-5", name: "Offer Letter", category: "company", uploadDate: "2026-10-12", status: "pending", file: pdf("Offer_Letter.pdf", 389_000) },
  { id: "doc-6", name: "Driving Licence", category: "personal", uploadDate: "2026-10-12", status: "approved", file: { name: "Driving_Licence.jpg", type: "image/jpeg", size: 1_120_000 } },
  { id: "doc-7", name: "Appointment Letter", category: "company", uploadDate: "2026-10-12", status: "approved", file: pdf("Appointment_Letter.pdf", 301_000) },
  { id: "doc-8", name: "Employee ID Card", category: "company", uploadDate: "2026-10-14", status: "approved", file: { name: "ID_Card.png", type: "image/png", size: 640_000 } },
  { id: "doc-9", name: "Code of Conduct", category: "policy", uploadDate: "2026-10-12", status: "submitted", file: pdf("Code_of_Conduct_Signed.pdf", 220_000) },
  { id: "doc-10", name: "Leave Policy Acknowledgement", category: "policy", uploadDate: "2026-10-13", status: "viewed", file: pdf("Leave_Policy_Ack.pdf", 140_000) },
  { id: "doc-11", name: "IT Usage Policy", category: "policy", uploadDate: null, status: null, file: null },
];

export const SHARED_FOLDERS: SharedFolder[] = [
  {
    id: "fd-1",
    name: "Company Policies 2026",
    sharedWith: "Shared with all",
    files: [
      { name: "Code_of_Conduct.pdf", size: 220_000 },
      { name: "Leave_Policy.pdf", size: 180_000 },
      { name: "Attendance_Policy.pdf", size: 150_000 },
      { name: "IT_Usage_Policy.pdf", size: 205_000 },
    ],
  },
  {
    id: "fd-2",
    name: "Benefits & Insurance",
    sharedWith: "Personal only",
    files: [
      { name: "Health_Insurance_Card.pdf", size: 310_000 },
      { name: "Benefits_Guide.pdf", size: 640_000 },
    ],
  },
  {
    id: "fd-3",
    name: "Onboarding Kit",
    sharedWith: "Shared with team",
    files: [
      { name: "Welcome_Handbook.pdf", size: 1_200_000 },
      { name: "Team_Directory.pdf", size: 260_000 },
      { name: "Tools_Setup_Guide.pdf", size: 410_000 },
    ],
  },
];

export const FOLDER_FILE_COUNTS: Record<string, number> = { "fd-1": 12, "fd-2": 8, "fd-3": 15 };

// ───────────────────────── Announcements & activity ─────────────────────────

export const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "an-1",
    title: "Diwali Holiday",
    author: "Divya Sharma",
    postedAt: "2026-10-14T10:30",
    message:
      "We are pleased to inform you that the office will remain closed on 21st October 2026 on the occasion of Diwali. Emergency support staff will follow the rotation schedule shared by managers. We wish everyone a bright and prosperous festival.",
  },
  {
    id: "an-2",
    title: "Payslips available",
    author: "Emma Doe",
    postedAt: "2026-10-01T09:00",
    message: "September 2026 payslips are now available. You can view and download them from the Payroll section.",
  },
  {
    id: "an-3",
    title: "Quarterly town hall",
    author: "Divya Sharma",
    postedAt: "2026-09-18T16:45",
    message:
      "The Q3 town hall will be held on 25th September at 4:00 PM in the main auditorium. Remote colleagues can join through the meeting link shared by email.",
  },
  {
    id: "an-4",
    title: "Independence Day",
    author: "Emma Doe",
    postedAt: "2026-08-12T11:00",
    message: "The office will remain closed on 15th August 2026 for Independence Day. Wishing everyone a happy holiday.",
  },
  {
    id: "an-5",
    title: "Leave policy update",
    author: "Divya Sharma",
    postedAt: "2026-08-03T09:15",
    message:
      "Effective this month, leave requests must be submitted at least 48 hours in advance for approval processing. Please plan your time off accordingly.",
  },
  {
    id: "an-6",
    title: "Annual appraisal cycle",
    author: "Emma Doe",
    postedAt: "2026-03-26T14:20",
    message:
      "The annual appraisal cycle begins on 1st April. Please complete your self-assessment in the portal before the deadline communicated by your manager.",
  },
];

export const SEED_ACTIVITY: ActivityItem[] = [
  { id: "ac-1", kind: "leave", title: "Leave applied", description: "Applied for Casual Leave (2 days)", timeLabel: "2 hours ago" },
  { id: "ac-2", kind: "attendance", title: "Attendance marked", description: "Successfully clocked out for Oct 22", timeLabel: "Yesterday, 06:05 PM" },
  { id: "ac-3", kind: "attendance", title: "Attendance marked", description: "Successfully clocked out for Oct 19", timeLabel: "Oct 19, 05:58 PM" },
  { id: "ac-4", kind: "leave", title: "Leave applied", description: "Applied for Sick Leave (1 day)", timeLabel: "Oct 10, 2026" },
  { id: "ac-5", kind: "payslip", title: "Payslip generated", description: "September 2026 payslip is now available", timeLabel: "Oct 01, 2026" },
  { id: "ac-6", kind: "attendance", title: "Attendance marked", description: "Successfully clocked out for Sep 30", timeLabel: "Sep 30, 06:02 PM" },
];

export const LAST_SALARY = {
  month: "September 2026",
  generatedOn: "2026-10-01",
  gross: 124500,
  deductions: 19400,
};

// ───────────────────────── Policies ─────────────────────────

export const LEAVE_POLICY = [
  "Leave balances are credited quarterly: Casual 8, Sick 6 and Paid 10 days remain this quarter.",
  "Submit leave requests at least 48 hours in advance for approval processing.",
  "Half-day leave counts as 0.5 day and can be taken in the first or second half.",
  "Weekends and company holidays inside a leave range are not counted.",
  "Pending requests can be cancelled before they are approved.",
];

export const ATTENDANCE_POLICY = [
  "Standard working hours are 9 hours per day, including a one-hour break.",
  "Clock in by 9:30 AM; late arrivals beyond three times a month are marked as half-day.",
  "Missed punches must be regularized within 7 days from My Requests.",
  "Work from home needs prior approval from your reporting manager.",
  "Comp off can be claimed for work on weekends or company holidays within 30 days.",
];

// ───────────────────────── Payslips ─────────────────────────

export interface PayslipSummary {
  id: string;
  month: string;
  generatedOn: string;
  gross: number;
  deductions: number;
}

/** Most recent first. Stand-in for the payslips API. */
export const PAYSLIPS: PayslipSummary[] = [
  { id: "ps-2026-09", month: "September 2026", generatedOn: "2026-10-01", gross: LAST_SALARY.gross, deductions: LAST_SALARY.deductions },
  { id: "ps-2026-08", month: "August 2026", generatedOn: "2026-09-01", gross: 124500, deductions: 19650 },
  { id: "ps-2026-07", month: "July 2026", generatedOn: "2026-08-01", gross: 124500, deductions: 19400 },
  { id: "ps-2026-06", month: "June 2026", generatedOn: "2026-07-01", gross: 122000, deductions: 18900 },
  { id: "ps-2026-05", month: "May 2026", generatedOn: "2026-06-01", gross: 122000, deductions: 18900 },
  { id: "ps-2026-04", month: "April 2026", generatedOn: "2026-05-01", gross: 122000, deductions: 20350 },
];
