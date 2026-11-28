import { HOLIDAYS, MOCK_TODAY, SEED_ATTENDANCE } from "./employee.mock";
import { MONTH_NAMES, formatMonthDay, formatTime12, fromIsoDate, toIsoDate } from "@/lib/format";
import type {
  AttendanceRecord,
  LeaveDaySegment,
  LeaveDuration,
  LeaveRequest,
} from "./employee.types";

export function isWeekend(iso: string): boolean {
  const day = fromIsoDate(iso).getDay();
  return day === 0 || day === 6;
}

export function holidayOn(iso: string) {
  return HOLIDAYS.find((h) => h.date === iso) ?? null;
}

/** Every date from start to end inclusive (ISO strings). */
export function eachDate(startIso: string, endIso: string): string[] {
  const out: string[] = [];
  if (!startIso || !endIso || endIso < startIso) return out;
  const d = fromIsoDate(startIso);
  const end = fromIsoDate(endIso);
  while (d <= end) {
    out.push(toIsoDate(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

/** Dates in range that are neither weekends nor holidays. */
export function workingDaysBetween(startIso: string, endIso: string): string[] {
  return eachDate(startIso, endIso).filter((d) => !isWeekend(d) && !holidayOn(d));
}

export function addDays(iso: string, n: number): string {
  const d = fromIsoDate(iso);
  d.setDate(d.getDate() + n);
  return toIsoDate(d);
}

/** Mon–Fri of the week containing the given date. */
export function workWeekOf(iso: string): string[] {
  const d = fromIsoDate(iso);
  const mondayOffset = (d.getDay() + 6) % 7;
  const monday = addDays(iso, -mondayOffset);
  return Array.from({ length: 5 }, (_, i) => addDays(monday, i));
}

// ───────────────────────── Attendance ─────────────────────────

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

const seedByDate: Record<string, AttendanceRecord> = Object.fromEntries(
  SEED_ATTENDANCE.map((r) => [r.date, r])
);

export interface AttendanceSources {
  /** Records created in this session (e.g. after clocking out today). */
  extra: Record<string, AttendanceRecord>;
  leaves: LeaveRequest[];
}

/**
 * Attendance for a date, or null when there is nothing to show (future days,
 * weekends, or today before clock-out). Mock rules, stand-in for the API.
 */
export function getAttendance(iso: string, src: AttendanceSources): AttendanceRecord | null {
  if (iso > MOCK_TODAY || isWeekend(iso)) return null;
  if (src.extra[iso]) return src.extra[iso];
  if (seedByDate[iso]) return seedByDate[iso];

  const onLeave = src.leaves.some((l) => l.status === "approved" && iso >= l.startDate && iso <= l.endDate);
  if (onLeave && !holidayOn(iso)) {
    return { date: iso, checkIn: null, checkOut: null, totalMinutes: 0, status: "leave" };
  }
  const holiday = holidayOn(iso);
  if (holiday) {
    return { date: iso, checkIn: null, checkOut: null, totalMinutes: 0, status: "holiday", note: holiday.name };
  }
  if (iso === MOCK_TODAY) return null;

  const h = hash(iso);
  if (h % 100 < 6) {
    return { date: iso, checkIn: null, checkOut: null, totalMinutes: 0, status: "absent" };
  }
  const inMin = 8 * 60 + 55 + (h % 30);
  const outMin = 17 * 60 + 50 + ((h >> 3) % 30);
  return {
    date: iso,
    checkIn: formatTime12(Math.floor(inMin / 60), inMin % 60),
    checkOut: formatTime12(Math.floor(outMin / 60), outMin % 60),
    totalMinutes: outMin - inMin,
    status: "present",
  };
}

/** Weeks (Sunday first) of a month; days outside the month are flagged. */
export function monthCells(year: number, month0: number): { iso: string; inMonth: boolean }[][] {
  const first = new Date(year, month0, 1);
  const start = new Date(year, month0, 1 - first.getDay());
  const weeks: { iso: string; inMonth: boolean }[][] = [];
  const cursor = new Date(start);
  for (let w = 0; w < 6; w++) {
    const week: { iso: string; inMonth: boolean }[] = [];
    for (let d = 0; d < 7; d++) {
      week.push({ iso: toIsoDate(cursor), inMonth: cursor.getMonth() === month0 });
      cursor.setDate(cursor.getDate() + 1);
    }
    if (w >= 4 && !week.some((c) => c.inMonth)) break;
    weeks.push(week);
  }
  return weeks;
}

// ───────────────────────── Leave ─────────────────────────

/** Number of leave days for a range, counting only working days. */
export function computeLeaveDays(
  startIso: string,
  endIso: string,
  duration: LeaveDuration,
  segments: LeaveDaySegment[] = []
): number {
  const days = workingDaysBetween(startIso, endIso);
  if (duration === "full") return days.length;
  if (duration === "half") return days.length * 0.5;
  return days.reduce((sum, d) => {
    const seg = segments.find((s) => s.date === d);
    return sum + (seg?.length === "half" ? 0.5 : 1);
  }, 0);
}

export function formatDays(n: number): string {
  return `${n} ${n === 1 ? "Day" : "Days"}`;
}

/** "Oct 26 – Oct 27, 2026", or "Oct 12, 2026" for a single day. */
export function formatDateRange(start: string, end: string): string {
  if (start === end) return formatMonthDay(start);
  const s = fromIsoDate(start);
  const e = fromIsoDate(end);
  const short = (d: Date) => `${MONTH_NAMES[d.getMonth()].slice(0, 3)} ${String(d.getDate()).padStart(2, "0")}`;
  return s.getFullYear() === e.getFullYear()
    ? `${short(s)} – ${short(e)}, ${e.getFullYear()}`
    : `${formatMonthDay(start)} – ${formatMonthDay(end)}`;
}
