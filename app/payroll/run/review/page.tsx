import React from "react";
import StepReview from "@/components/payroll/step-review";

export const metadata = {
  title: "Payroll Run — Review — HRMS",
  description: "Review the calculated pay before executing the run.",
};

export default function ReviewPage() {
  return <StepReview />;
}
