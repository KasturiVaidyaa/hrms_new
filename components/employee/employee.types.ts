export type AttendanceStatus = "present" | "absent" | "leave" | "holiday";

export interface AttendanceRecord {
  /** ISO yyyy-mm-dd */
  date: string;
  /** "09:12 AM" or null when there was no punch */
  checkIn: string | null;
  checkOut: string | null;
  totalMinutes: number;
  status: AttendanceStatus;
  note?: string;
}

export interface Holiday {
  date: string;
  name: string;
}

export type ApprovalStatus = "pending" | "approved" | "rejected";

// ── Leave ──
export type LeaveTypeKey = "casual" | "sick" | "paid";

export interface LeaveTypeInfo {
  key: LeaveTypeKey;
  label: string;
  /** Days left to apply for (already net of pending requests). */
  remaining: number;
}

export type LeaveDuration = "full" | "half" | "custom";

export interface LeaveDaySegment {
  date: string;
  length: "full" | "half";
  half?: "first" | "second";
}

export interface LeaveRequest {
  id: string;
  type: LeaveTypeKey;
  startDate: string;
  endDate: string;
  days: number;
  duration: LeaveDuration;
  reason: string;
  appliedOn: string;
  status: ApprovalStatus;
  segments?: LeaveDaySegment[];
}

// ── Requests ──
export interface WfhRequest {
  id: string;
  startDate: string;
  endDate: string;
  availability: string;
  reason: string;
  meetings: string;
  calls: string;
  coreHours: string;
  notes: string;
  appliedOn: string;
  status: ApprovalStatus;
}

export interface RegularizationRequest {
  id: string;
  date: string;
  issueType: string;
  /** "09:16 AM" */
  requestedTime: string;
  reason: string;
  notes: string;
  appliedOn: string;
  status: ApprovalStatus;
}

export interface CompOffRequest {
  id: string;
  workedDate: string;
  hours: number;
  leaveDuration: "full" | "half";
  creditDate: string | null;
  reason: string;
  project: string;
  task: string;
  notes: string;
  appliedOn: string;
  status: ApprovalStatus;
}

// ── Documents ──
export type DocumentCategory = "personal" | "company" | "policy";
export type DocumentStatus = "submitted" | "viewed" | "pending" | "approved";

export interface DocumentFile {
  name: string;
  type: string;
  size: number;
  /** Object URL for files uploaded in this session; mock files have none. */
  url?: string;
}

export interface EmployeeDocument {
  id: string;
  name: string;
  category: DocumentCategory;
  uploadDate: string | null;
  status: DocumentStatus | null;
  file: DocumentFile | null;
}

export interface SharedFolder {
  id: string;
  name: string;
  sharedWith: string;
  files: { name: string; size: number }[];
}

// ── Announcements / activity ──
export interface Announcement {
  id: string;
  title: string;
  author: string;
  /** ISO yyyy-mm-ddThh:mm */
  postedAt: string;
  message: string;
}

export interface ActivityItem {
  id: string;
  kind: "leave" | "attendance" | "payslip";
  title: string;
  description: string;
  timeLabel: string;
}

// ── Profile ──
export interface EmployeeProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  location: string;
  department: string;
  jobTitle: string;
  joiningDate: string;
  experience: string;
  reportingTo: string;
  accountRole: string;
  passwordUpdated: string;
}
