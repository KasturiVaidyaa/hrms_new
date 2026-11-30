const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** ₹24,80,000 — Indian digit grouping, no decimals. Negative values render as -₹1,200. */
export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}₹${inr.format(Math.abs(rounded))}`;
}

/** Plain Indian-grouped number (no currency symbol). */
export function formatNumber(n: number): string {
  return inr.format(Math.round(n));
}

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "Nov 30, 2026" from an ISO date (yyyy-mm-dd). */
export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return "";
  return `${MONTH_NAMES[m - 1].slice(0, 3)} ${String(d).padStart(2, "0")}, ${y}`;
}

/** "November 05, 2026" from an ISO date (yyyy-mm-dd). */
export function formatLongDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return "";
  return `${MONTH_NAMES[m - 1]} ${String(d).padStart(2, "0")}, ${y}`;
}

/** Last day of a "November 2026" style month label as ISO date. */
export function lastDayOfMonthLabel(label: string): string {
  const [name, yearStr] = label.split(" ");
  const month = MONTH_NAMES.indexOf(name);
  const year = Number(yearStr);
  if (month < 0 || !year) return "";
  const last = new Date(year, month + 1, 0).getDate();
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
}

/** Days in the month named by a "October 2026" label (defaults to 30). */
export function daysInMonthLabel(label: string): number {
  const iso = lastDayOfMonthLabel(label);
  return iso ? Number(iso.slice(8)) : 30;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// ───────────────────────── Employee portal helpers ─────────────────────────

/** "21/05/2026" from an ISO date (yyyy-mm-dd). */
export function formatDDMMYYYY(iso: string): string {
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return "";
  return `${d}/${m}/${y}`;
}

/** "Oct 22, 2026" from an ISO date (yyyy-mm-dd). */
export function formatMonthDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return "";
  return `${MONTH_NAMES[m - 1].slice(0, 3)} ${String(d).padStart(2, "0")}, ${y}`;
}

/** "09:12 AM" from hours/minutes (24h input). */
export function formatTime12(hours: number, minutes: number): string {
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${String(h12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
}

/** "8h 53m" from minutes. */
export function formatDuration(totalMinutes: number): string {
  const m = Math.max(0, Math.round(totalMinutes));
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

/** "30-Oct-2026 07:30" from an ISO datetime (yyyy-mm-ddThh:mm). */
export function formatStamp(isoDateTime: string): string {
  const [date, time = "00:00"] = isoDateTime.split("T");
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m || !d) return "";
  return `${String(d).padStart(2, "0")}-${MONTH_NAMES[m - 1].slice(0, 3)}-${y} ${time.slice(0, 5)}`;
}

/** Date → ISO yyyy-mm-dd using local time. */
export function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** ISO yyyy-mm-dd → Date at local midnight. */
export function fromIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** "01 Apr 2026" from an ISO date (yyyy-mm-dd). */
export function formatDayMonYear(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return "";
  return `${String(d).padStart(2, "0")} ${MONTH_NAMES[m - 1].slice(0, 3)} ${y}`;
}
