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
