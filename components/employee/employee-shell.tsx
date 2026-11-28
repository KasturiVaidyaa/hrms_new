"use client";

import React, { useMemo } from "react";
import AppShell from "@/components/app-shell";
import { useEmployee } from "./employee-context";
import type { TopBarProps } from "@/components/layout/top-bar";

interface EmployeeShellProps {
  /**
   * Sidebar item to highlight (its href), or "" for none — My Profile
   * highlights nothing because it is opened from the top-right avatar.
   */
  activePath: string;
  /** Page title shown in the top bar instead of the search box. */
  title?: string;
  search?: TopBarProps["search"];
  children: React.ReactNode;
  /** Set false for full-bleed pages. */
  padded?: boolean;
}

/** Common frame for every employee page: employee sidebar + top bar + content padding. */
export default function EmployeeShell({ activePath, title, search, children, padded = true }: EmployeeShellProps) {
  const { profile, activity } = useEmployee();

  const topBar = useMemo<TopBarProps>(
    () => ({
      title,
      search,
      user: {
        name: profile.fullName,
        role: profile.jobTitle,
        initials: profile.fullName
          .split(" ")
          .map((p) => p[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),
        href: "/employee/profile",
      },
      settingsHref: "/employee/profile",
      notifications: activity.slice(0, 4).map((a) => ({ id: a.id, title: `${a.title}: ${a.description}`, time: a.timeLabel })),
      helpText: "Reach HR at hr@company.in or call extension 204 (Mon–Fri, 9 AM–6 PM).",
    }),
    [title, search, profile, activity]
  );

  return (
    <AppShell variant="employee" activePath={activePath} topBar={topBar}>
      {padded ? <div className="font-sans px-8 py-6 max-w-[1280px] mx-auto">{children}</div> : children}
    </AppShell>
  );
}
