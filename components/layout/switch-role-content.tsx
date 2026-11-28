"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { switchRole, safeNextPath, type Role } from "@/lib/role";

/**
 * Shown when a page belongs to the other view (e.g. an admin opens /employee/leave).
 * Instead of silently bouncing, it explains why and offers a one-click switch.
 * Mock role mechanism: TODO remove once real auth exists.
 */
export default function SwitchRoleContent() {
  const params = useSearchParams();
  const to: Role = params.get("to") === "admin" ? "admin" : "employee";
  const next = safeNextPath(params.get("next"));
  const current: Role = to === "employee" ? "admin" : "employee";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6">
      <div className="w-full max-w-md rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-8 text-center">
        <p className="text-sm font-semibold text-brand-700">Different view</p>
        <h1 className="text-xl font-semibold text-gray-900 mt-2">This page is part of the {to} view</h1>
        <p className="text-sm text-gray-500 mt-2">
          You are currently viewing the app as <span className="font-medium text-gray-700">{current}</span>
          {next ? (
            <>
              {" "}
              and opened <code className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 text-xs">{next}</code>
            </>
          ) : null}
          . There is no real login yet, so you can switch views for local testing.
        </p>
        <button
          type="button"
          onClick={() => switchRole(to, next)}
          className="mt-6 w-full px-4 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors"
        >
          Switch to {to} view{next ? " and continue" : ""}
        </button>
        <Link href="/" className="inline-block mt-3 text-sm font-medium text-gray-500 hover:text-gray-800">
          Stay in the {current} view
        </Link>
      </div>
    </div>
  );
}
