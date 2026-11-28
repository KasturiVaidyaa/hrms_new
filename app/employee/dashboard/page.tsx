import React from "react";
import DashboardContent from "@/components/employee/dashboard-content";

export const metadata = {
  title: "Dashboard — Employee — HRMS",
  description: "Your attendance, leave balance and recent activity.",
};

export default function EmployeeDashboardPage() {
  return <DashboardContent />;
}
