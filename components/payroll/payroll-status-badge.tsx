import React from "react";
import type { PayrollStatus } from "./payroll.types";

interface PayrollStatusBadgeProps {
  status: PayrollStatus;
  label?: string;
}

const styles: Record<PayrollStatus, { badge: string; dot: string; label: string }> = {
  paid: { badge: "bg-green-50 text-green-700", dot: "bg-green-500", label: "Paid" },
  pending: { badge: "bg-amber-50 text-amber-700", dot: "bg-amber-500", label: "Pending" },
  ready: { badge: "bg-green-50 text-green-700", dot: "bg-green-500", label: "Ready" },
  hold: { badge: "bg-orange-50 text-orange-700", dot: "bg-orange-500", label: "Hold" },
  failed: { badge: "bg-red-50 text-red-600", dot: "bg-red-500", label: "Failed" },
  "missing-bank": { badge: "bg-red-50 text-red-600", dot: "bg-red-500", label: "Missing bank details" },
  calculated: { badge: "bg-brand-50 text-brand-700 border border-brand-100", dot: "bg-brand-500", label: "Calculated" },
  scheduled: { badge: "bg-sky-50 text-sky-700", dot: "bg-sky-500", label: "Scheduled" },
  initiated: { badge: "bg-sky-50 text-sky-700", dot: "bg-sky-500", label: "Initiated" },
  present: { badge: "bg-green-50 text-green-700", dot: "bg-green-500", label: "Present" },
  absent: { badge: "bg-orange-50 text-orange-700", dot: "bg-orange-500", label: "Absent" },
  holiday: { badge: "bg-sky-50 text-sky-700", dot: "bg-sky-500", label: "Holiday" },
  leave: { badge: "bg-yellow-50 text-yellow-700", dot: "bg-yellow-500", label: "Leave" },
  approved: { badge: "bg-green-50 text-green-700", dot: "bg-green-500", label: "Approved" },
  rejected: { badge: "bg-red-50 text-red-600", dot: "bg-red-500", label: "Rejected" },
  submitted: { badge: "bg-gray-100 text-gray-600", dot: "bg-gray-400", label: "Submitted" },
  viewed: { badge: "bg-amber-50 text-amber-700", dot: "bg-amber-500", label: "Viewed" },
};

export default function PayrollStatusBadge({ status, label }: PayrollStatusBadgeProps) {
  const s = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap ${s.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {label ?? s.label}
    </span>
  );
}
