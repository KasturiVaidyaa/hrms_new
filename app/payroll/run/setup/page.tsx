import React from "react";
import StepSetup from "@/components/payroll/step-setup";

export const metadata = {
  title: "Payroll Run — Setup — HRMS",
  description: "Configure the payroll run: name, pay period, pay date and branch scope.",
};

export default function SetupPage() {
  return <StepSetup />;
}
