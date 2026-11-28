"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Toast from "@/components/organisation/toast";
import DataTable, { type Column } from "@/components/payroll/data-table";
import PayrollStatusBadge from "@/components/payroll/payroll-status-badge";
import PayslipModal from "@/components/payroll/payslip-modal";
import StatCard from "@/components/payroll/stat-card";
import { buildPayslip, type PayslipData } from "@/components/payroll/payroll.reports";
import { CalendarIcon, CheckCircleIcon, FileIcon, UsersIcon } from "@/components/payroll/payroll-icons";
import { useToast } from "@/components/payroll/use-toast";
import EmployeeShell from "./employee-shell";
import PolicyModal from "./policy-modal";
import { useEmployee } from "./employee-context";
import { useNow } from "./use-now";
import { EXPECTED_DAY_MINUTES, LAST_SALARY } from "./employee.mock";
import { addDays, eachDate, isWeekend } from "./employee.utils";
import { ExternalLinkIcon, LoginIcon, LogoutIcon, PlaneIcon, TimerIcon, UserCheckIcon } from "./employee-icons";
import { formatDuration, formatMonthDay, formatNumber, formatShortDate, formatTime12, fromIsoDate } from "@/lib/format";
import type { AttendanceRecord } from "./employee.types";

const activityIcon = {
  leave: <CalendarIcon size={14} />,
  attendance: <CheckCircleIcon size={14} />,
  payslip: <FileIcon size={14} />,
};
const activityTone = {
  leave: "bg-brand-50 text-brand-600",
  attendance: "bg-green-50 text-green-600",
  payslip: "bg-brand-50 text-brand-600",
};

export default function DashboardContent() {
  const { today, profile, clock, clockIn, clockOut, workedMinutes, attendanceFor, leaveTypes, announcements, activity } =
    useEmployee();
  const now = useNow();
  const { toast, show, close } = useToast();
  const [policyOpen, setPolicyOpen] = useState(false);
  const [payslip, setPayslip] = useState<PayslipData | null>(null);

  const firstName = profile.fullName.split(" ")[0];
  const worked = workedMinutes(now);
  const longToday = fromIsoDate(today).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  const clockInLabel = clock.firstIn
    ? formatTime12(new Date(clock.firstIn).getHours(), new Date(clock.firstIn).getMinutes())
    : "00:00";
  const statusText = clock.status === "in" ? "Clocked in" : clock.status === "out" ? "Clocked out" : "Not clocked in";
  const statusDot = clock.status === "in" ? "bg-green-500" : clock.status === "out" ? "bg-amber-500" : "bg-gray-300";

  // Attendance rate for the month so far: present / (present + absent).
  const rate = useMemo(() => {
    const monthStart = `${today.slice(0, 8)}01`;
    let present = 0;
    let absent = 0;
    eachDate(monthStart, today).forEach((d) => {
      const r = attendanceFor(d);
      if (r?.status === "present") present += 1;
      if (r?.status === "absent") absent += 1;
    });
    const total = present + absent;
    return total === 0 ? 100 : Math.round((present / total) * 100);
  }, [attendanceFor, today]);

  // Most recent 7 working days that have a record.
  const history = useMemo(() => {
    const rows: AttendanceRecord[] = [];
    let cursor = today;
    for (let i = 0; i < 40 && rows.length < 7; i++) {
      if (!isWeekend(cursor)) {
        const r = attendanceFor(cursor);
        if (r) rows.push(r);
      }
      cursor = addDays(cursor, -1);
    }
    return rows;
  }, [attendanceFor, today]);

  const leaveBalance = leaveTypes.reduce((sum, t) => sum + t.remaining, 0);
  const latest = announcements[0];

  const columns: Column<AttendanceRecord>[] = [
    { key: "date", header: "Date", cell: (r) => <span className="font-medium text-gray-800">{formatMonthDay(r.date)}</span> },
    { key: "in", header: "Check in", cell: (r) => r.checkIn ?? "--:--" },
    { key: "out", header: "Check out", cell: (r) => r.checkOut ?? "--:--" },
    { key: "total", header: "Total hours", cell: (r) => formatDuration(r.totalMinutes) },
    { key: "status", header: "Status", cell: (r) => <PayrollStatusBadge status={r.status} /> },
  ];

  return (
    <EmployeeShell activePath="/employee/dashboard" search={{ placeholder: "Search for documents, leaves or policies..." }}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold text-gray-900">Welcome Back, {firstName}</h1>
          <p className="text-xs text-gray-500 mt-1">{longToday} • Workspace is ready for you</p>
        </div>
        <Link
          href="/employee/leave"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors"
        >
          <CalendarIcon size={15} />
          Apply Leave
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5 mt-5">
        <div className="min-w-0 space-y-4">
          {/* Clock-in card */}
          <section className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5 flex flex-wrap items-center gap-x-10 gap-y-4">
            <div className="w-14 h-14 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <TimerIcon size={26} />
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">Current status</p>
              <p className="flex items-center gap-2 text-base font-semibold text-gray-800 mt-1">
                <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
                {statusText}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">Clock in time</p>
              <p className="text-base font-semibold text-gray-800 mt-1">{clockInLabel}</p>
              <p className="text-[10px] text-gray-400">{formatShortDate(today)}</p>
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">Total worked</p>
              <p className="text-base font-semibold text-gray-800 mt-1">{formatDuration(worked)}</p>
              <p className="text-[10px] text-gray-400">of {formatDuration(EXPECTED_DAY_MINUTES)}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (clock.status === "in") {
                  clockOut();
                  show("Clocked out. Attendance recorded for today.");
                } else {
                  clockIn();
                  show("Clocked in. Have a productive day!");
                }
              }}
              aria-label={clock.status === "in" ? "Clock out" : "Clock in"}
              className="ml-auto w-[72px] h-[72px] rounded-full bg-brand-600 text-white flex flex-col items-center justify-center gap-0.5 hover:bg-brand-700 transition-colors shadow-[0_6px_16px_rgba(91,37,214,0.35)]"
            >
              {clock.status === "in" ? <LogoutIcon size={22} /> : <LoginIcon size={22} />}
              <span className="text-[10px] font-medium">{clock.status === "in" ? "Clock out" : "Clock in"}</span>
            </button>
          </section>

          {/* Stat cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard
              label="Attendance Rate"
              value={`${rate}%`}
              icon={<UserCheckIcon size={18} />}
              badge={{ text: rate >= 90 ? "On Track" : "Needs attention", tone: rate >= 90 ? "green" : "amber" }}
              subtext={
                <span className="block h-1.5 rounded-full bg-gray-100 mt-1.5">
                  <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${rate}%` }} />
                </span>
              }
            />
            <StatCard
              label="Leave Balance"
              value={formatNumber(leaveBalance)}
              icon={<PlaneIcon size={18} />}
              iconTone="blue"
              badge={{ text: "Quarterly Basis", tone: "purple" }}
              subtext={
                <button type="button" onClick={() => setPolicyOpen(true)} className="text-xs font-medium text-brand-600 hover:text-brand-800 mt-1">
                  View Policy
                </button>
              }
            />
            <StatCard
              label="Last Salary"
              value={
                <button
                  type="button"
                  onClick={() =>
                    setPayslip(
                      buildPayslip({
                        employeeName: profile.fullName,
                        employeeId: profile.id,
                        department: profile.department,
                        period: LAST_SALARY.month,
                        gross: LAST_SALARY.gross,
                        totalDeductions: LAST_SALARY.deductions,
                      })
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-base text-brand-700 hover:text-brand-800"
                >
                  View Payslip
                  <ExternalLinkIcon size={14} />
                </button>
              }
              icon={<UsersIcon size={18} />}
              iconTone="purple"
              subtext={`Generated on ${formatShortDate(LAST_SALARY.generatedOn).slice(0, 6)}`}
            />
          </div>

          {/* Attendance history */}
          <section className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <h2 className="text-sm font-semibold text-gray-900">Attendance History</h2>
              <Link href="/employee/attendance" className="text-xs font-medium text-brand-700 hover:text-brand-800">
                View Report
              </Link>
            </div>
            <DataTable
              columns={columns}
              rows={history}
              rowKey={(r) => r.date}
              pageSize={7}
              hideFooter
              noun="days"
              emptyMessage="No attendance records yet."
              minWidth={560}
            />
          </section>
        </div>

        {/* Right column */}
        <aside className="min-w-0 space-y-4">
          <section className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Recent Activity</h2>
            <ol className="space-y-4">
              {activity.slice(0, 6).map((a) => (
                <li key={a.id} className="flex gap-3">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${activityTone[a.kind]}`}>
                    {activityIcon[a.kind]}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-gray-800">{a.title}</p>
                    <p className="text-[11px] text-gray-500">{a.description}</p>
                    <p className="text-[10px] uppercase tracking-wide text-gray-400 mt-0.5">{a.timeLabel}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-4">
            <div className="flex gap-3">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-brand-200 to-sky-200 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <Link href="/employee/announcements" className="text-xs font-semibold text-brand-700 hover:text-brand-800">
                  Announcement
                </Link>
                <p className="text-[13px] font-semibold text-gray-800">{latest.title}</p>
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2 line-clamp-4">{latest.message}</p>
          </section>
        </aside>
      </div>

      <PolicyModal kind={policyOpen ? "leave" : null} onClose={() => setPolicyOpen(false)} />
      <PayslipModal payslip={payslip} onClose={() => setPayslip(null)} />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </EmployeeShell>
  );
}
