import { OVERTIME_MULTIPLIER } from "./payroll.mock";
import type { Adjustment, RunEmployee } from "./payroll.types";

/**
 * Payroll calculation rules (mock — TODO: replace with the payroll engine API).
 *
 *  - `salary` is the monthly gross and already includes the employee's standard overtime.
 *    Changing overtime hours adds/removes pay only for the difference from the baseline.
 *  - Deductions = statutory + other deductions + LOP deduction − previous-month credit.
 *  - Net = gross − deductions.
 */

export type AttendanceComment =
  | "Good"
  | "Low Attendance"
  | "Very Low Attendance"
  | "Adjusted";

export interface CalcRow {
  employee: RunEmployee;
  monthDays: number;
  workingDays: number;
  payableDays: number;
  lopDays: number;
  overtimeHours: number;
  overtimePay: number;
  prevMonthAdj: number;
  gross: number;
  deductions: number;
  net: number;
  employerContribution: number;
  adjusted: boolean;
  comment: AttendanceComment;
}

export function workingDaysFor(monthDays: number): number {
  return monthDays - 5; // approx. weekends
}

function hourlyRate(salary: number, workingDays: number): number {
  return salary / (workingDays * 8);
}

export function overtimePayFor(salary: number, hours: number, workingDays: number): number {
  return Math.round(hours * hourlyRate(salary, workingDays) * OVERTIME_MULTIPLIER);
}

export function lopDeductionFor(salary: number, lopDays: number, monthDays: number): number {
  return Math.round((lopDays * salary) / monthDays);
}

export function calcEmployee(
  employee: RunEmployee,
  adjustment: Adjustment | undefined,
  monthDays: number
): CalcRow {
  const workingDays = workingDaysFor(monthDays);
  const lopDays = adjustment?.lopDays ?? employee.baseLopDays;
  const overtimeHours = adjustment?.overtimeHours ?? employee.baseOvertimeHours;

  const overtimePay = overtimePayFor(employee.salary, overtimeHours, workingDays);
  const baseOvertimePay = overtimePayFor(employee.salary, employee.baseOvertimeHours, workingDays);

  const gross = employee.salary + (overtimePay - baseOvertimePay);
  const lopDeduction = lopDeductionFor(employee.salary, lopDays, monthDays);
  const deductions =
    employee.statutory + employee.otherDeductions + lopDeduction - employee.prevMonthAdj;

  const adjusted =
    !!adjustment &&
    (adjustment.lopDays !== employee.baseLopDays ||
      adjustment.overtimeHours !== employee.baseOvertimeHours);

  let comment: AttendanceComment = "Good";
  if (adjusted) comment = "Adjusted";
  else if (lopDays >= 6) comment = "Very Low Attendance";
  else if (lopDays >= 3) comment = "Low Attendance";

  return {
    employee,
    monthDays,
    workingDays,
    payableDays: Math.max(0, workingDays - lopDays),
    lopDays,
    overtimeHours,
    overtimePay,
    prevMonthAdj: employee.prevMonthAdj,
    gross,
    deductions,
    net: gross - deductions,
    employerContribution: employee.employerContribution,
    adjusted,
    comment,
  };
}

export interface Totals {
  count: number;
  gross: number;
  deductions: number;
  net: number;
  employerContribution: number;
  totalCost: number;
}

export function sumRows(rows: CalcRow[]): Totals {
  const t = rows.reduce(
    (acc, r) => {
      acc.gross += r.gross;
      acc.deductions += r.deductions;
      acc.net += r.net;
      acc.employerContribution += r.employerContribution;
      return acc;
    },
    { gross: 0, deductions: 0, net: 0, employerContribution: 0 }
  );
  return { count: rows.length, ...t, totalCost: t.gross + t.employerContribution };
}
