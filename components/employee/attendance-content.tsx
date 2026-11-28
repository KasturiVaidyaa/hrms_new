"use client";

import React, { useMemo, useState } from "react";
import Toast from "@/components/organisation/toast";
import PayrollStatusBadge from "@/components/payroll/payroll-status-badge";
import { CalendarIcon, ChevronDownIcon, DownloadIcon, InfoIcon } from "@/components/payroll/payroll-icons";
import { useToast } from "@/components/payroll/use-toast";
import EmployeeShell from "./employee-shell";
import PolicyModal from "./policy-modal";
import { useEmployee } from "./employee-context";
import { useNow } from "./use-now";
import { EXPECTED_DAY_MINUTES } from "./employee.mock";
import { eachDate, holidayOn, isWeekend, monthCells, workWeekOf } from "./employee.utils";
import { LoginIcon, LogoutIcon } from "./employee-icons";
import { downloadCsv } from "@/lib/download";
import { MONTH_NAMES, formatDuration, formatMonthDay, formatTime12, fromIsoDate } from "@/lib/format";
import type { AttendanceRecord, AttendanceStatus } from "./employee.types";

const dotColor: Record<AttendanceStatus, string> = {
  present: "bg-emerald-500",
  absent: "bg-red-500",
  leave: "bg-amber-400",
  holiday: "bg-gray-400",
};

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

export default function AttendanceContent() {
  const { today, clock, workedMinutes, attendanceFor } = useEmployee();
  const now = useNow();
  const { toast, show, close } = useToast();

  const [view, setView] = useState(() => {
    const d = fromIsoDate(today);
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [selected, setSelected] = useState(() => {
    // Default to the most recent working day before today.
    const d = fromIsoDate(today);
    do {
      d.setDate(d.getDate() - 1);
    } while (d.getDay() === 0 || d.getDay() === 6);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const [policyOpen, setPolicyOpen] = useState(false);

  const weeks = useMemo(() => monthCells(view.year, view.month), [view]);

  const goMonth = (delta: number) =>
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  // ── Today's overview ──
  const todayLabel = fromIsoDate(today).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const statusText = clock.status === "in" ? "Clocked In" : clock.status === "out" ? "Clocked Out" : "Not Clocked In";
  const statusClass =
    clock.status === "in" ? "text-emerald-600" : clock.status === "out" ? "text-amber-600" : "text-red-600";

  // ── Weekly summary (Mon–Fri containing today, holidays excluded from the target) ──
  const week = useMemo(() => {
    const days = workWeekOf(today).filter((d) => !holidayOn(d));
    let presentDays = 0;
    let minutes = 0;
    days.forEach((d) => {
      const r = attendanceFor(d);
      if (r?.status === "present") {
        presentDays += 1;
        minutes += r.totalMinutes;
      }
    });
    const todayRunning = clock.status === "in" ? workedMinutes(now) : 0;
    return { total: days.length, presentDays, minutes: minutes + todayRunning, target: days.length * EXPECTED_DAY_MINUTES };
  }, [attendanceFor, today, clock.status, workedMinutes, now]);
  const weekPct = week.target === 0 ? 0 : Math.min(100, Math.round((week.minutes / week.target) * 100));

  // ── Selected-day details ──
  const record = attendanceFor(selected);
  const selectedHoliday = holidayOn(selected);
  const selectedLong = fromIsoDate(selected).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  const details = (() => {
    if (record) return { kind: "record" as const, record };
    if (selected === today && clock.status === "in" && clock.firstIn) {
      const first = new Date(clock.firstIn);
      return {
        kind: "record" as const,
        record: {
          date: selected,
          checkIn: formatTime12(first.getHours(), first.getMinutes()),
          checkOut: null,
          totalMinutes: workedMinutes(now),
          status: "present",
        } as AttendanceRecord,
      };
    }
    if (isWeekend(selected)) return { kind: "empty" as const, text: "Weekend — no attendance expected." };
    if (selectedHoliday) return { kind: "empty" as const, text: selectedHoliday.name };
    if (selected === today) return { kind: "empty" as const, text: "You haven't clocked in yet today." };
    if (selected > today) return { kind: "empty" as const, text: "Upcoming date — no record yet." };
    return { kind: "empty" as const, text: "No attendance record for this date." };
  })();

  // ── Export ──
  const exportReport = () => {
    const monthStart = `${view.year}-${String(view.month + 1).padStart(2, "0")}-01`;
    const last = new Date(view.year, view.month + 1, 0).getDate();
    const monthEnd = `${view.year}-${String(view.month + 1).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
    const rows = eachDate(monthStart, monthEnd).map((d) => {
      const r = attendanceFor(d);
      const dayName = fromIsoDate(d).toLocaleDateString("en-US", { weekday: "short" });
      return [d, dayName, r?.status ?? (isWeekend(d) ? "weekend" : ""), r?.checkIn ?? "", r?.checkOut ?? "", r ? formatDuration(r.totalMinutes) : ""];
    });
    downloadCsv(`Attendance_${MONTH_NAMES[view.month]}_${view.year}.csv`, [
      ["Date", "Day", "Status", "Check in", "Check out", "Total hours"],
      ...rows,
    ]);
    show(`Attendance report for ${MONTH_NAMES[view.month]} ${view.year} downloaded`);
  };

  const legend: [string, string][] = [
    ["Present", "bg-emerald-500"],
    ["Absent", "bg-red-500"],
    ["Leave", "bg-amber-400"],
    ["Holiday", "bg-gray-400"],
  ];

  return (
    <EmployeeShell activePath="/employee/attendance" title="Attendance">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Today&apos;s Overview</h2>
            <CalendarIcon size={16} className="text-brand-600" />
          </div>
          <dl className="space-y-3 text-[13px]">
            <div className="flex justify-between"><dt className="text-gray-500">Date</dt><dd className="font-medium text-gray-800">{todayLabel}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Status</dt><dd className={`font-medium ${statusClass}`}>{statusText}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Expected Hours</dt><dd className="font-medium text-gray-800">{formatDuration(EXPECTED_DAY_MINUTES).replace(/(\d+)m/, (_, m) => `${m.padStart(2, "0")}m`)}</dd></div>
          </dl>
        </section>

        <section className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Weekly Summary</h2>
          <div className="flex items-end justify-between text-[11px] text-gray-500">
            <span>Total Days Present</span>
            <span>Total Hours</span>
          </div>
          <div className="flex items-end justify-between mt-0.5">
            <span className="text-base font-semibold text-gray-900">{week.presentDays}/{week.total} Days</span>
            <span className="text-xl font-bold text-sky-700">{formatDuration(week.minutes)}</span>
          </div>
          <div className="h-1.5 rounded-full bg-gray-100 mt-3">
            <div className="h-full rounded-full bg-sky-700" style={{ width: `${weekPct}%` }} />
          </div>
          <p className="text-[10px] text-gray-400 mt-1.5">Target: {formatDuration(week.target)}</p>
        </section>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-4 mt-4">
        {/* Calendar */}
        <section className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-gray-900">
                {MONTH_NAMES[view.month]} {view.year}
              </h2>
              <button type="button" onClick={() => goMonth(-1)} aria-label="Previous month" className="p-1 rounded text-gray-500 hover:bg-gray-100">
                <ChevronDownIcon size={14} className="rotate-90" />
              </button>
              <button type="button" onClick={() => goMonth(1)} aria-label="Next month" className="p-1 rounded text-gray-500 hover:bg-gray-100">
                <ChevronDownIcon size={14} className="-rotate-90" />
              </button>
            </div>
            <ul className="flex items-center gap-4 text-[11px] text-gray-500">
              {legend.map(([label, color]) => (
                <li key={label} className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${color}`} />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-2">
            {WEEKDAYS.map((d) => (
              <div key={d} className="text-center text-[10px] font-medium tracking-wider text-gray-400">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2" role="grid" aria-label={`${MONTH_NAMES[view.month]} ${view.year}`}>
            {weeks.flat().map((cell) => {
              const weekend = isWeekend(cell.iso);
              const r = cell.inMonth ? attendanceFor(cell.iso) : null;
              const isToday = cell.iso === today;
              const isSelected = cell.iso === selected;
              const dayNum = Number(cell.iso.slice(8));
              return (
                <button
                  key={cell.iso}
                  type="button"
                  role="gridcell"
                  disabled={!cell.inMonth}
                  onClick={() => setSelected(cell.iso)}
                  aria-label={`${formatMonthDay(cell.iso)}${r ? `, ${r.status}` : ""}`}
                  aria-selected={isSelected}
                  className={`h-[62px] rounded-xl border flex flex-col items-center justify-center gap-1 text-[13px] font-medium transition-colors ${
                    !cell.inMonth
                      ? "border-transparent bg-gray-50/60 text-gray-300 cursor-default"
                      : isSelected
                        ? "border-brand-400 bg-brand-50 text-brand-800 shadow-[0_0_0_3px_rgba(91,37,214,0.08)]"
                        : isToday
                          ? "border-sky-300 bg-sky-50 text-sky-800"
                          : weekend
                            ? "border-transparent bg-gray-50 text-gray-400 hover:bg-gray-100"
                            : "border-gray-100 bg-white text-gray-800 hover:bg-gray-50"
                  }`}
                >
                  <span>{dayNum}</span>
                  {isToday && cell.inMonth ? (
                    <span className="text-[9px] font-medium text-sky-600">Today</span>
                  ) : r ? (
                    <span className={`w-1.5 h-1.5 rounded-full ${dotColor[r.status]}`} />
                  ) : (
                    <span className="h-1.5" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Details panel */}
        <aside className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden self-start">
          <div className="bg-sky-50/70 px-5 py-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-600">Details for</p>
            <p className="text-base font-semibold text-gray-900 mt-1">{selectedLong}</p>
          </div>
          {details.kind === "empty" ? (
            <p className="px-5 py-8 text-sm text-gray-500">{details.text}</p>
          ) : (
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-gray-100 px-3 py-2.5">
                <span className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center"><LoginIcon size={16} /></span>
                <div>
                  <p className="text-[10px] text-gray-400">Clock In</p>
                  <p className="text-sm font-semibold text-gray-800">{details.record.checkIn ?? "--:--"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-gray-100 px-3 py-2.5">
                <span className="w-9 h-9 rounded-lg bg-red-50 text-red-500 flex items-center justify-center"><LogoutIcon size={16} /></span>
                <div>
                  <p className="text-[10px] text-gray-400">Clock Out</p>
                  <p className="text-sm font-semibold text-gray-800">{details.record.checkOut ?? "--:--"}</p>
                </div>
              </div>
              <div className="flex items-end justify-between border-t border-gray-100 pt-4">
                <div>
                  <p className="text-[10px] text-gray-400">Total Duration</p>
                  <p className="text-sm font-semibold text-gray-800">{formatDuration(details.record.totalMinutes)}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-400 mb-1">Status</p>
                  <PayrollStatusBadge status={details.record.status} />
                </div>
              </div>
              {details.record.note && <p className="text-xs text-gray-500">{details.record.note}</p>}
            </div>
          )}
        </aside>
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-4">
        <button
          type="button"
          onClick={exportReport}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          <DownloadIcon size={14} />
          Export Attendance Report
        </button>
        <button
          type="button"
          onClick={() => setPolicyOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          <InfoIcon size={14} />
          Attendance Policy
        </button>
      </div>

      <PolicyModal kind={policyOpen ? "attendance" : null} onClose={() => setPolicyOpen(false)} />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </EmployeeShell>
  );
}
