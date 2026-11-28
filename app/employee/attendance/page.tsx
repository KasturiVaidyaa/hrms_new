import React from "react";
import AttendanceContent from "@/components/employee/attendance-content";

export const metadata = {
  title: "Attendance — Employee — HRMS",
  description: "Your attendance calendar, weekly summary and daily details.",
};

export default function EmployeeAttendancePage() {
  return <AttendanceContent />;
}
