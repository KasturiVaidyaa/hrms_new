import React from "react";
import { PayrollProvider } from "@/components/payroll/payroll-context";

// The provider lives at the layout level so wizard data survives Back/Next
// navigation between /payroll and /payroll/run/* without being reset.
export default function PayrollLayout({ children }: { children: React.ReactNode }) {
  return <PayrollProvider>{children}</PayrollProvider>;
}
