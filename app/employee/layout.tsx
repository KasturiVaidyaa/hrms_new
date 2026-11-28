import React from "react";
import { EmployeeProvider } from "@/components/employee/employee-context";

// The provider lives at the layout level so clock, leave, request and document
// state survive navigation between employee pages.
export default function EmployeeLayout({ children }: { children: React.ReactNode }) {
  return <EmployeeProvider>{children}</EmployeeProvider>;
}
