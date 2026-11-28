import React, { Suspense } from "react";
import RequestsContent from "@/components/employee/requests-content";

export const metadata = {
  title: "My Requests — Employee — HRMS",
  description: "Request work from home, attendance regularization or comp off.",
};

export default function EmployeeRequestsPage() {
  // useSearchParams (tab selection) needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <RequestsContent />
    </Suspense>
  );
}
