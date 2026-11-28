"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  CURRENT_MONTH,
  DEFAULT_SETUP,
  INITIAL_HOLD_IDS,
  INITIAL_SELECTED_IDS,
  RUN_EMPLOYEES,
} from "./payroll.mock";
import { calcEmployee, sumRows, type CalcRow, type Totals } from "./payroll.calc";
import { daysInMonthLabel } from "@/lib/format";
import type {
  Adjustment,
  BankAccount,
  PaymentRecord,
  PaymentStatus,
  RunEmployee,
  RunSetup,
} from "./payroll.types";

const DRAFT_KEY = "hrms.payroll.run-draft.v1";

export type DashboardStatus = "paid" | "pending" | "hold";

export interface RunState {
  setup: RunSetup;
  held: string[];
  selected: string[];
  bankFixes: Record<string, BankAccount>;
  adjustments: Record<string, Adjustment>;
  /** Employees whose negative net pay the user has acknowledged in Step 3. */
  acknowledgedIds: string[];
  payments: Record<string, PaymentRecord>;
  payslipsPublished: boolean;
  payslipsEmailed: boolean;
  /** Highest step reached (1–5). Later steps are locked until earlier ones are completed. */
  furthestStep: number;
}

interface DashboardState {
  month: string;
  frozen: boolean;
  statusOverrides: Record<string, DashboardStatus>;
}

export interface Flash {
  message: string;
  type: "success" | "error";
}

function initialRunState(): RunState {
  return {
    setup: { ...DEFAULT_SETUP, branches: [...DEFAULT_SETUP.branches] },
    held: [...INITIAL_HOLD_IDS],
    selected: [...INITIAL_SELECTED_IDS],
    bankFixes: {},
    adjustments: {},
    acknowledgedIds: [],
    payments: {},
    payslipsPublished: false,
    payslipsEmailed: false,
    furthestStep: 1,
  };
}

function readDraft(): RunState | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return { ...initialRunState(), ...(JSON.parse(raw) as Partial<RunState>) };
  } catch {
    return null;
  }
}

interface PayrollContextValue {
  hydrated: boolean;
  run: RunState;

  // derived data
  monthDays: number;
  employees: RunEmployee[];
  inScope: RunEmployee[];
  included: RunEmployee[];
  heldEmployees: RunEmployee[];
  selectedEmployees: RunEmployee[];
  calcRows: CalcRow[];
  totals: Totals;
  negativeNetRows: CalcRow[];
  hasUnacknowledgedWarnings: boolean;

  // actions
  setSetup: (patch: Partial<RunSetup>) => void;
  toggleSelected: (ids: string[], checked: boolean) => void;
  holdEmployee: (id: string) => void;
  releaseEmployee: (id: string) => void;
  fixBank: (id: string, bank: BankAccount) => void;
  setAdjustment: (id: string, adj: Adjustment) => void;
  acknowledgeNegativeNet: () => void;
  initPayments: () => void;
  setPaymentStatus: (ids: string[], status: PaymentStatus, failReason?: string) => void;
  setPayslips: (patch: { published?: boolean; emailed?: boolean }) => void;
  advanceTo: (step: number) => void;

  // draft + lifecycle
  saveDraft: () => void;
  startNewRun: () => void;
  finishRun: () => void;

  // dashboard
  dashboard: DashboardState;
  setDashboardMonth: (month: string) => void;
  setFrozen: (frozen: boolean) => void;
  setDashboardStatus: (id: string, status: DashboardStatus) => void;

  // cross-page toast (e.g. after Finish)
  flash: Flash | null;
  setFlash: (flash: Flash | null) => void;
}

const PayrollContext = createContext<PayrollContextValue | null>(null);

export function PayrollProvider({ children }: { children: React.ReactNode }) {
  const [run, setRun] = useState<RunState>(initialRunState);
  const [hydrated, setHydrated] = useState(false);
  const [dashboard, setDashboard] = useState<DashboardState>({
    month: CURRENT_MONTH,
    frozen: false,
    statusOverrides: {},
  });
  const [flash, setFlash] = useState<Flash | null>(null);

  // Restore a saved draft (localStorage is only available in the browser).
  useEffect(() => {
    const draft = readDraft();
    if (draft) setRun(draft);
    setHydrated(true);
  }, []);

  const monthDays = daysInMonthLabel(run.setup.payPeriodMonth);

  const employees = useMemo<RunEmployee[]>(
    () =>
      RUN_EMPLOYEES.map((emp) => {
        const fix = run.bankFixes[emp.id];
        return fix ? { ...emp, bank: fix, bankIssue: undefined } : emp;
      }),
    [run.bankFixes]
  );

  const inScope = useMemo(
    () =>
      run.setup.branchScope === "all"
        ? employees
        : employees.filter((e) => run.setup.branches.includes(e.branch)),
    [employees, run.setup.branchScope, run.setup.branches]
  );

  const heldSet = useMemo(() => new Set(run.held), [run.held]);
  const selectedSet = useMemo(() => new Set(run.selected), [run.selected]);

  const included = useMemo(() => inScope.filter((e) => !heldSet.has(e.id)), [inScope, heldSet]);
  const heldEmployees = useMemo(() => inScope.filter((e) => heldSet.has(e.id)), [inScope, heldSet]);
  const selectedEmployees = useMemo(
    () => included.filter((e) => selectedSet.has(e.id) && e.bank !== null),
    [included, selectedSet]
  );

  const calcRows = useMemo(
    () => selectedEmployees.map((e) => calcEmployee(e, run.adjustments[e.id], monthDays)),
    [selectedEmployees, run.adjustments, monthDays]
  );
  const totals = useMemo(() => sumRows(calcRows), [calcRows]);

  const negativeNetRows = useMemo(() => calcRows.filter((r) => r.net < 0), [calcRows]);
  const hasUnacknowledgedWarnings = useMemo(
    () => negativeNetRows.some((r) => !run.acknowledgedIds.includes(r.employee.id)),
    [negativeNetRows, run.acknowledgedIds]
  );

  const patchRun = useCallback((fn: (prev: RunState) => RunState) => setRun(fn), []);

  const setSetup = useCallback(
    (patch: Partial<RunSetup>) => patchRun((p) => ({ ...p, setup: { ...p.setup, ...patch } })),
    [patchRun]
  );

  const toggleSelected = useCallback(
    (ids: string[], checked: boolean) =>
      patchRun((p) => {
        const set = new Set(p.selected);
        ids.forEach((id) => {
          const emp = RUN_EMPLOYEES.find((e) => e.id === id);
          const hasBank = !!emp && (emp.bank !== null || !!p.bankFixes[id]);
          if (checked && hasBank) set.add(id);
          else if (!checked) set.delete(id);
        });
        return { ...p, selected: [...set] };
      }),
    [patchRun]
  );

  const holdEmployee = useCallback(
    (id: string) =>
      patchRun((p) => ({
        ...p,
        held: p.held.includes(id) ? p.held : [...p.held, id],
        selected: p.selected.filter((s) => s !== id),
      })),
    [patchRun]
  );

  const releaseEmployee = useCallback(
    (id: string) =>
      patchRun((p) => {
        const emp = RUN_EMPLOYEES.find((e) => e.id === id);
        const hasBank = !!emp && (emp.bank !== null || !!p.bankFixes[id]);
        return {
          ...p,
          held: p.held.filter((h) => h !== id),
          selected: hasBank && !p.selected.includes(id) ? [...p.selected, id] : p.selected,
        };
      }),
    [patchRun]
  );

  const fixBank = useCallback(
    (id: string, bank: BankAccount) =>
      patchRun((p) => ({
        ...p,
        bankFixes: { ...p.bankFixes, [id]: bank },
        selected: p.selected.includes(id) ? p.selected : [...p.selected, id],
        // A fixed account clears a previous failed payment.
        payments: p.payments[id]?.status === "failed" ? { ...p.payments, [id]: { status: "pending" } } : p.payments,
      })),
    [patchRun]
  );

  const setAdjustment = useCallback(
    (id: string, adj: Adjustment) =>
      patchRun((p) => ({ ...p, adjustments: { ...p.adjustments, [id]: adj } })),
    [patchRun]
  );

  const acknowledgeNegativeNet = useCallback(
    () =>
      patchRun((p) => ({
        ...p,
        acknowledgedIds: [...new Set([...p.acknowledgedIds, ...negativeNetRows.map((r) => r.employee.id)])],
      })),
    [patchRun, negativeNetRows]
  );

  /** Create a payment record for every selected employee that does not have one yet. */
  const initPayments = useCallback(
    () =>
      patchRun((p) => {
        const payments = { ...p.payments };
        let changed = false;
        selectedEmployees.forEach((e) => {
          if (!payments[e.id]) {
            payments[e.id] = e.bankIssue
              ? { status: "failed", failReason: e.bankIssue }
              : { status: "pending" };
            changed = true;
          }
        });
        return changed ? { ...p, payments } : p;
      }),
    [patchRun, selectedEmployees]
  );

  const setPaymentStatus = useCallback(
    (ids: string[], status: PaymentStatus, failReason?: string) =>
      patchRun((p) => {
        const payments = { ...p.payments };
        ids.forEach((id) => {
          payments[id] = status === "failed" ? { status, failReason } : { status };
        });
        return { ...p, payments };
      }),
    [patchRun]
  );

  const setPayslips = useCallback(
    (patch: { published?: boolean; emailed?: boolean }) =>
      patchRun((p) => ({
        ...p,
        payslipsPublished: patch.published ?? p.payslipsPublished,
        payslipsEmailed: patch.emailed ?? p.payslipsEmailed,
      })),
    [patchRun]
  );

  const advanceTo = useCallback(
    (step: number) => patchRun((p) => (step > p.furthestStep ? { ...p, furthestStep: step } : p)),
    [patchRun]
  );

  const saveDraft = useCallback(() => {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(run));
    } catch {
      /* storage unavailable — the in-memory state still persists across steps */
    }
  }, [run]);

  const startNewRun = useCallback(() => {
    setRun(readDraft() ?? initialRunState());
  }, []);

  // The in-memory run is reset by the next startNewRun() rather than here, so the
  // wizard's step guard doesn't bounce the user to Step 1 while navigating away.
  const finishRun = useCallback(() => {
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
    setFlash({ message: "Payroll run completed successfully", type: "success" });
  }, []);

  const setDashboardMonth = useCallback(
    (month: string) => setDashboard((d) => ({ ...d, month })),
    []
  );
  const setFrozen = useCallback((frozen: boolean) => setDashboard((d) => ({ ...d, frozen })), []);
  const setDashboardStatus = useCallback(
    (id: string, status: DashboardStatus) =>
      setDashboard((d) => ({ ...d, statusOverrides: { ...d.statusOverrides, [id]: status } })),
    []
  );

  const value: PayrollContextValue = {
    hydrated,
    run,
    monthDays,
    employees,
    inScope,
    included,
    heldEmployees,
    selectedEmployees,
    calcRows,
    totals,
    negativeNetRows,
    hasUnacknowledgedWarnings,
    setSetup,
    toggleSelected,
    holdEmployee,
    releaseEmployee,
    fixBank,
    setAdjustment,
    acknowledgeNegativeNet,
    initPayments,
    setPaymentStatus,
    setPayslips,
    advanceTo,
    saveDraft,
    startNewRun,
    finishRun,
    dashboard,
    setDashboardMonth,
    setFrozen,
    setDashboardStatus,
    flash,
    setFlash,
  };

  return <PayrollContext.Provider value={value}>{children}</PayrollContext.Provider>;
}

export function usePayroll(): PayrollContextValue {
  const ctx = useContext(PayrollContext);
  if (!ctx) throw new Error("usePayroll must be used inside <PayrollProvider>");
  return ctx;
}
