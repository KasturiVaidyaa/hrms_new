"use client";

import React from "react";
import { switchRole, type Role } from "@/lib/role";

interface RoleSwitchProps {
  /** The role to switch to. */
  target: Role;
}

/**
 * Mock role switch (there is no real login yet). It sets the hrms_role cookie and
 * reloads into the other view. TODO: remove once real auth/roles exist.
 */
export default function RoleSwitch({ target }: RoleSwitchProps) {
  return (
    <button
      type="button"
      onClick={() => switchRole(target)}
      title="Mock role switch — there is no real login yet"
      className="mt-3 w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-brand-700 bg-brand-50 border border-brand-200 rounded-lg hover:bg-brand-100 transition-colors"
    >
      <span aria-hidden="true">⇄</span>
      Switch to {target} view
    </button>
  );
}
