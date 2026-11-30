"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import {
  INITIAL_BANK_TEMPLATES,
  INITIAL_CLAIM_CATEGORIES,
  INITIAL_DECLARATION_SECTIONS,
  INITIAL_DECLARATION_WINDOW,
  INITIAL_PAY_SCHEDULE,
  INITIAL_REGISTRATIONS,
  INITIAL_RUN_CONTROLS,
  INITIAL_SALARY_COMPONENTS,
  INITIAL_STATUTORY,
} from "./payroll-settings.mock";
import type {
  BankFileTemplate,
  BranchRegistration,
  ClaimCategory,
  DeclarationSection,
  DeclarationWindow,
  PaySchedule,
  RunControls,
  SalaryComponent,
  StatutoryComponent,
} from "./payroll-settings.types";

type Setter<T> = React.Dispatch<React.SetStateAction<T>>;

interface PayrollSettingsValue {
  paySchedule: PaySchedule;
  setPaySchedule: Setter<PaySchedule>;
  statutory: StatutoryComponent[];
  setStatutory: Setter<StatutoryComponent[]>;
  registrations: BranchRegistration[];
  setRegistrations: Setter<BranchRegistration[]>;
  salaryComponents: SalaryComponent[];
  setSalaryComponents: Setter<SalaryComponent[]>;
  runControls: RunControls;
  setRunControls: Setter<RunControls>;
  claimCategories: ClaimCategory[];
  setClaimCategories: Setter<ClaimCategory[]>;
  declarationWindow: DeclarationWindow;
  setDeclarationWindow: Setter<DeclarationWindow>;
  declarationSections: DeclarationSection[];
  setDeclarationSections: Setter<DeclarationSection[]>;
  bankTemplates: BankFileTemplate[];
  setBankTemplates: Setter<BankFileTemplate[]>;
}

const PayrollSettingsContext = createContext<PayrollSettingsValue | null>(null);

/**
 * Holds every Payroll settings page's saved state in memory so changes survive
 * navigation between sub-pages. Resets on refresh until an API exists.
 */
export function PayrollSettingsProvider({ children }: { children: React.ReactNode }) {
  const [paySchedule, setPaySchedule] = useState(INITIAL_PAY_SCHEDULE);
  const [statutory, setStatutory] = useState(INITIAL_STATUTORY);
  const [registrations, setRegistrations] = useState(INITIAL_REGISTRATIONS);
  const [salaryComponents, setSalaryComponents] = useState(INITIAL_SALARY_COMPONENTS);
  const [runControls, setRunControls] = useState(INITIAL_RUN_CONTROLS);
  const [claimCategories, setClaimCategories] = useState(INITIAL_CLAIM_CATEGORIES);
  const [declarationWindow, setDeclarationWindow] = useState(INITIAL_DECLARATION_WINDOW);
  const [declarationSections, setDeclarationSections] = useState(INITIAL_DECLARATION_SECTIONS);
  const [bankTemplates, setBankTemplates] = useState(INITIAL_BANK_TEMPLATES);

  const value = useMemo(
    () => ({
      paySchedule, setPaySchedule,
      statutory, setStatutory,
      registrations, setRegistrations,
      salaryComponents, setSalaryComponents,
      runControls, setRunControls,
      claimCategories, setClaimCategories,
      declarationWindow, setDeclarationWindow,
      declarationSections, setDeclarationSections,
      bankTemplates, setBankTemplates,
    }),
    [paySchedule, statutory, registrations, salaryComponents, runControls, claimCategories, declarationWindow, declarationSections, bankTemplates]
  );

  return <PayrollSettingsContext.Provider value={value}>{children}</PayrollSettingsContext.Provider>;
}

export function usePayrollSettings(): PayrollSettingsValue {
  const ctx = useContext(PayrollSettingsContext);
  if (!ctx) throw new Error("usePayrollSettings must be used inside <PayrollSettingsProvider>");
  return ctx;
}
