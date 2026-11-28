import React from "react";
import StepExecute from "@/components/payroll/step-execute";

export const metadata = {
  title: "Payroll Run — Execute — HRMS",
  description: "Publish payslips, download statutory reports and pay employees.",
};

export default function ExecutePage() {
  return <StepExecute />;
}
