"use client";

import React, { useMemo } from "react";
import Avatar from "@/components/payroll/avatar";
import EmployeeShell from "./employee-shell";
import { useEmployee } from "./employee-context";
import { MONTH_NAMES, formatStamp } from "@/lib/format";
import type { Announcement } from "./employee.types";

/** "26 Mar 2026" separator label from an ISO datetime. */
function dayLabel(postedAt: string): string {
  const [y, m, d] = postedAt.slice(0, 10).split("-").map(Number);
  return `${d} ${MONTH_NAMES[m - 1].slice(0, 3)} ${y}`;
}

export default function AnnouncementsContent() {
  const { announcements } = useEmployee();

  // Newest first, grouped under one separator per day.
  const groups = useMemo(() => {
    const sorted = [...announcements].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
    const out: { day: string; items: Announcement[] }[] = [];
    sorted.forEach((a) => {
      const day = a.postedAt.slice(0, 10);
      const last = out[out.length - 1];
      if (last && last.day === day) last.items.push(a);
      else out.push({ day, items: [a] });
    });
    return out;
  }, [announcements]);

  return (
    <EmployeeShell activePath="/employee/announcements" title="Announcements">
      <div className="max-w-4xl mx-auto space-y-6">
        {groups.map((g) => (
          <section key={g.day} aria-label={dayLabel(g.day)}>
            <div className="flex items-center gap-4 mb-3">
              <span className="flex-1 h-px bg-gray-200" />
              <span className="text-[10px] font-medium text-gray-400">{dayLabel(g.day)}</span>
              <span className="flex-1 h-px bg-gray-200" />
            </div>
            <ul className="space-y-3">
              {g.items.map((a) => (
                <li key={a.id} className="rounded-xl bg-white border border-gray-200 px-5 py-4 flex gap-4">
                  <Avatar name={a.author} />
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-gray-900">{a.author}</p>
                    <p className="text-[11px] text-gray-400">{formatStamp(a.postedAt)}</p>
                    <p className="text-[13px] text-gray-700 mt-3 leading-relaxed">{a.message}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </EmployeeShell>
  );
}
