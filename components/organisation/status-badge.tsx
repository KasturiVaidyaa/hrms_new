"use client";

import React from "react";

interface StatusBadgeProps {
  status: "active" | "inactive" | "pending" | "system" | "custom";
  label?: string;
}

const styles: Record<StatusBadgeProps["status"], string> = {
  active: "bg-green-50 text-green-700 border border-green-200",
  inactive: "bg-gray-50 text-gray-500 border border-gray-200",
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  system: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  custom: "bg-purple-50 text-purple-700 border border-purple-200",
};

const defaultLabels: Record<StatusBadgeProps["status"], string> = {
  active: "Active",
  inactive: "Inactive",
  pending: "Pending",
  system: "System",
  custom: "Custom",
};

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium inline-flex items-center ${styles[status]}`}
    >
      {label ?? defaultLabels[status]}
    </span>
  );
}
