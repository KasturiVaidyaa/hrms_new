import React from "react";
import StepCalculate from "@/components/payroll/step-calculate";

export const metadata = {
  title: "Payroll Run — Calculate — HRMS",
  description: "Review attendance, LOP and salary calculations for the run.",
};

export default function CalculatePage() {
  return <StepCalculate />;
}
