import React from "react";
import PayrollContent from "@/components/employee/payroll-content";

export const metadata = {
  title: "Payroll — Employee — HRMS",
  description: "View and download your payslips.",
};

export default function EmployeePayrollPage() {
  return <PayrollContent />;
}
