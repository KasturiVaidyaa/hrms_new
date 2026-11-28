"use client";

import React from "react";
import { switchRole, type Role } from "@/lib/role";

interface RoleSwitchProps {
  /** The role to switch to. */
  target: Role;
}

/** Mock role switch (no real auth yet). TODO: remove once login/roles exist. */
export default function RoleSwitch({ target }: RoleSwitchProps) {
  return (
    <button
      type="button"
      onClick={() => switchRole(target)}
      title="Mock role switch — there is no real login yet"
      className="mt-3 w-full text-left text-[11px] font-medium text-gray-500 hover:text-brand-700 transition-colors"
    >
      ⇄ Switch to {target} view
    </button>
  );
}
