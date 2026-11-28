"use client";

import React from "react";
import EmployeeShell from "./employee-shell";

interface ComingSoonProps {
  activePath: string;
  title: string;
  message: string;
}

/** Placeholder for pages that have no design yet (My Team, Payroll). */
export default function ComingSoon({ activePath, title, message }: ComingSoonProps) {
  return (
    <EmployeeShell activePath={activePath} title={title}>
      <div className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] py-24 text-center">
        <p className="text-lg font-semibold text-gray-900">Coming soon</p>
        <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">{message}</p>
      </div>
    </EmployeeShell>
  );
}
