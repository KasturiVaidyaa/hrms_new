"use client";

import React from "react";
import Link from "next/link";
import AppShell from "@/components/app-shell";
import type { OrganisationTab } from "./types";

const tabs: { key: OrganisationTab; label: string; href: string }[] = [
  { key: "profile", label: "Profile", href: "/settings/organisation/profile" },
  { key: "branding", label: "Branding", href: "/settings/organisation/branding" },
  { key: "branches", label: "Branches", href: "/settings/organisation/branches" },
  { key: "branch-admins", label: "Branch admins", href: "/settings/organisation/branch-admins" },
  { key: "work-locations", label: "Work locations", href: "/settings/organisation/work-locations" },
  { key: "users", label: "Users", href: "/settings/organisation/users" },
  { key: "roles", label: "Roles", href: "/settings/organisation/roles" },
];

interface OrgTabsProps {
  activeTab: OrganisationTab;
  /** Optional extra breadcrumb for sub-pages (e.g. "Permissions"). */
  subPage?: string;
  children: React.ReactNode;
}

export default function OrgTabs({ activeTab, subPage, children }: OrgTabsProps) {
  const activeTabData = tabs.find((t) => t.key === activeTab);
  const activeLabel = activeTabData?.label ?? "";

  return (
    <AppShell activePath="/settings">
      <div className="px-6 py-6 lg:px-10 lg:py-8 max-w-6xl">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-4">
          <Link href="/settings" className="hover:text-gray-600 transition-colors">
            Settings
          </Link>
          <ChevronSep />
          <span className="text-gray-500">Organisation</span>
          <ChevronSep />
          {subPage ? (
            <>
              <Link href={activeTabData?.href ?? "/settings"} className="hover:text-gray-600 transition-colors">
                {activeLabel}
              </Link>
              <ChevronSep />
              <span className="text-gray-700 font-medium">{subPage}</span>
            </>
          ) : (
            <span className="text-gray-700 font-medium">{activeLabel}</span>
          )}
        </nav>

        {/* Heading */}
        <h1 className="text-xl font-semibold text-gray-900 mb-5">Organisation</h1>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6 -mx-1 overflow-x-auto">
          <div className="flex gap-0 min-w-max px-1">
            {tabs.map((tab) => {
              const isActive = tab.key === activeTab;
              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  className={`
                    px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors
                    ${
                      isActive
                        ? "text-indigo-600 border-indigo-600"
                        : "text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300"
                    }
                  `}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>

        {children}
      </div>
    </AppShell>
  );
}

function ChevronSep() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
