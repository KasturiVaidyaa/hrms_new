"use client";

import React from "react";
import { switchRole, type Role } from "@/lib/role";

interface RoleToggleProps {
  /** The view currently shown. */
  role: Role;
}

const OPTIONS: { value: Role; label: string }[] = [
  { value: "admin", label: "Admin" },
  { value: "employee", label: "Employee" },
];

/**
 * Top-bar "Admin | Employee" toggle for local testing (there is no real login yet).
 * Sets the hrms_role cookie and reloads into the other view. TODO: remove once real auth exists.
 */
export default function RoleToggle({ role }: RoleToggleProps) {
  return (
    <div
      role="group"
      aria-label="View as (mock role switch for local testing)"
      title="Mock role switch for local testing — there is no real login yet"
      className="inline-flex items-center p-0.5 mr-3 rounded-lg bg-gray-100 border border-gray-200"
    >
      {OPTIONS.map((o) => {
        const active = role === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => {
              if (!active) switchRole(o.value);
            }}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
              active ? "bg-brand-600 text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
