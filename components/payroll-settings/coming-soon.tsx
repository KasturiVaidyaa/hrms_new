import React from "react";
import { PageHeader } from "./parts";

/** Placeholder for Payroll settings pages that have no design yet. Rendered inside the shared Payroll layout. */
export default function PayrollSettingsComingSoon({ title }: { title: string }) {
  return (
    <div>
      <PageHeader title={title} />
      <div className="rounded-xl bg-white border border-gray-200 py-20 text-center">
        <p className="text-base font-semibold text-gray-900">Coming soon</p>
        <p className="text-sm text-gray-500 mt-1">{title} settings will be available here soon.</p>
      </div>
    </div>
  );
}
