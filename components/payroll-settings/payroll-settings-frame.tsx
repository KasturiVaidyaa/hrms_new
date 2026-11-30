"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AppShell from "@/components/app-shell";
import { PAYROLL_SETTINGS_BASE, PAYROLL_SETTINGS_NAV } from "./payroll-settings-nav";

/**
 * Shared frame for every Settings → Payroll page: breadcrumb, title and the
 * grouped sub-menu. Lives in the route layout so it stays mounted while you
 * move between sub-pages.
 */
export default function PayrollSettingsFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <AppShell activePath="/settings">
      <div className="font-sans px-8 py-6 max-w-[1280px] mx-auto">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
          <Link href="/settings" className="hover:text-gray-700 transition-colors">
            Settings
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-gray-500">Payroll</span>
        </nav>
        <h1 className="text-[28px] leading-tight font-semibold text-gray-900 mb-6">Payroll</h1>

        <div className="grid grid-cols-1 lg:grid-cols-[210px_1fr] gap-8 items-start">
          <nav aria-label="Payroll settings" className="space-y-6">
            {PAYROLL_SETTINGS_NAV.map((group) => (
              <div key={group.title}>
                <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400 mb-2 px-3">{group.title}</p>
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const href = `${PAYROLL_SETTINGS_BASE}/${item.slug}`;
                    const active = pathname === href;
                    return (
                      <li key={item.slug}>
                        <Link
                          href={href}
                          aria-current={active ? "page" : undefined}
                          className={`block px-3 py-2 text-[13px] rounded-lg transition-colors ${
                            active ? "bg-brand-50 text-brand-700 font-medium" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                          }`}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </AppShell>
  );
}
