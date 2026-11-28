import React from "react";
import PayrollDashboardContent from "@/components/payroll/payroll-dashboard-content";

export const metadata = {
  title: "Payroll — HRMS",
  description: "Run payroll, track payments and download statutory files.",
};

export default function PayrollPage() {
  return <PayrollDashboardContent />;
}
