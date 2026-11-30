import React, { Suspense } from "react";
import ClaimsContent from "@/components/payroll-settings/claims-content";

export const metadata = { title: "Claims and declarations — Payroll settings — HRMS" };

export default function Page() {
  // useSearchParams (the ?tab= selection) needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <ClaimsContent />
    </Suspense>
  );
}
