import type React from "react";
import {
  DashboardIcon,
  EmployeesIcon,
  AttendanceIcon,
  LeaveIcon,
  RequestsIcon,
  PayrollIcon,
  DocumentsIcon,
  AnnouncementIcon,
  ActivityLogsIcon,
  SettingsIcon,
} from "../icons";

export interface NavItem {
  label: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  href: string;
}

export const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", icon: DashboardIcon, href: "/dashboard" },
  { label: "Employees", icon: EmployeesIcon, href: "/employees" },
  { label: "Attendance", icon: AttendanceIcon, href: "/attendance" },
  { label: "Leave", icon: LeaveIcon, href: "/leave" },
  { label: "Requests", icon: RequestsIcon, href: "/requests" },
  { label: "Payroll", icon: PayrollIcon, href: "/payroll" },
  { label: "Documents", icon: DocumentsIcon, href: "/documents" },
  { label: "Announcement", icon: AnnouncementIcon, href: "/announcement" },
  { label: "Activity logs", icon: ActivityLogsIcon, href: "/activity-logs" },
  { label: "Settings", icon: SettingsIcon, href: "/settings" },
];

export const EMPLOYEE_NAV: NavItem[] = [
  { label: "Dashboard", icon: DashboardIcon, href: "/employee/dashboard" },
  { label: "Attendance", icon: AttendanceIcon, href: "/employee/attendance" },
  { label: "My Team", icon: EmployeesIcon, href: "/employee/team" },
  { label: "Leave", icon: LeaveIcon, href: "/employee/leave" },
  { label: "My Requests", icon: RequestsIcon, href: "/employee/requests" },
  { label: "Payroll", icon: PayrollIcon, href: "/employee/payroll" },
  { label: "Documents", icon: DocumentsIcon, href: "/employee/documents" },
  { label: "Announcement", icon: AnnouncementIcon, href: "/employee/announcements" },
];
