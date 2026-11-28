import React from "react";
import ComingSoon from "@/components/employee/coming-soon";

export const metadata = { title: "Payroll — HRMS" };

// TODO: reuse the Payroll module's "My Payroll" view once it exists (it is a placeholder today).
export default function EmployeePayrollPage() {
  return <ComingSoon activePath="/employee/payroll" title="Payroll" message="Your payslips and salary details will appear here." />;
}
