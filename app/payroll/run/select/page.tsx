import React from "react";
import StepSelect from "@/components/payroll/step-select";

export const metadata = {
  title: "Payroll Run — Select Employees — HRMS",
  description: "Choose which employees are included in this payroll run.",
};

export default function SelectPage() {
  return <StepSelect />;
}
