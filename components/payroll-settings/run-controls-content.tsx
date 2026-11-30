"use client";

import React, { useState } from "react";
import Toast from "@/components/organisation/toast";
import Toggle from "@/components/ui/toggle";
import { useToast } from "@/components/payroll/use-toast";
import { TextInput } from "@/components/employee/form-controls";
import { usePayrollSettings } from "./payroll-settings-context";
import type { RunControls } from "./payroll-settings.types";
import { PageHeader, SaveBar, SectionCard, SettingRow } from "./parts";

type BoolKey = {
  [K in keyof RunControls]: RunControls[K] extends boolean ? K : never;
}[keyof RunControls];

const executors: { value: RunControls["executor"]; label: string; description: string }[] = [
  {
    value: "branch-admin",
    label: "Branch admin can execute payroll",
    description: "Branch admins prepare and execute payroll for their own branch without further approval.",
  },
  {
    value: "super-admin",
    label: "Super Admin approves before execution",
    description: "Branch admins prepare the run. A Super Admin must approve it before it is executed.",
  },
];

const checks: { key: BoolKey; label: string; description: string }[] = [
  { key: "attendanceLocked", label: "Attendance is locked", description: "Block execution until attendance for the period is locked." },
  { key: "bankDetailsPresent", label: "Bank details are present for every employee", description: "Block execution when any selected employee has no bank account." },
  { key: "noNegativeNetPay", label: "No employee has negative net pay", description: "Block execution when deductions exceed earnings for anyone." },
];

const rules: { key: BoolKey; label: string; description: string }[] = [
  { key: "lockInputsAfterExecution", label: "Lock payroll inputs after a run is executed", description: "Attendance and salary changes no longer affect an executed run." },
  { key: "allowOffCycleRuns", label: "Allow off-cycle runs", description: "Let admins run payroll outside the regular monthly cycle." },
  { key: "autoSendPayslips", label: "Send payslips automatically after execution", description: "Email payslips to employees as soon as a run is executed." },
  { key: "requireHoldReason", label: "Require a reason when holding an employee's payment", description: "Admins must note why a payment is put on hold." },
];

export default function RunControlsContent() {
  const { runControls, setRunControls } = usePayrollSettings();
  const { toast, show, close } = useToast();
  const [draft, setDraft] = useState(runControls);
  const [pct, setPct] = useState(String(runControls.netPayChangePct));
  const [error, setError] = useState("");

  const reset = () => {
    setDraft(runControls);
    setPct(String(runControls.netPayChangePct));
    setError("");
  };

  const save = () => {
    const n = Number(pct);
    if (pct === "" || !Number.isFinite(n) || n < 0 || n > 100) {
      setError("Enter a percentage between 0 and 100");
      return;
    }
    setError("");
    const next = { ...draft, netPayChangePct: n };
    setRunControls(next);
    setDraft(next);
    show("Run controls saved");
  };

  const setBool = (key: BoolKey) => (v: boolean) => setDraft((d) => ({ ...d, [key]: v }));

  return (
    <div>
      <PageHeader title="Run controls" subtitle="Control who can execute payroll and what is checked first." />

      <div className="space-y-5">
        <SectionCard title="Execution">
          <div role="radiogroup" aria-label="Execution" className="space-y-3">
            {executors.map((e) => {
              const active = draft.executor === e.value;
              return (
                <label
                  key={e.value}
                  className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                    active ? "border-brand-300 bg-brand-50/50" : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="executor"
                    checked={active}
                    onChange={() => setDraft((d) => ({ ...d, executor: e.value }))}
                    className="mt-0.5 w-4 h-4 accent-brand-600"
                  />
                  <span>
                    <span className="block text-sm font-medium text-gray-800">{e.label}</span>
                    <span className="block text-xs text-gray-500 mt-0.5">{e.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard title="Checks before execution">
          {checks.map((c) => (
            <SettingRow key={c.key} label={c.label} description={c.description}>
              <Toggle label={c.label} checked={draft[c.key]} onChange={setBool(c.key)} />
            </SettingRow>
          ))}
          <div className="flex items-center justify-between gap-6 py-3.5">
            <div>
              <p className="text-sm font-medium text-gray-800">Warn when an employee&apos;s net pay changes by more than</p>
              <p className="text-xs text-gray-500 mt-0.5">Compared with their net pay in the previous run.</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <TextInput label="Net pay change threshold" type="number" min={0} max={100} value={pct} onChange={setPct} error={error} className="w-24 [&>div:first-child]:hidden" />
              <span className="text-sm text-gray-500 self-start mt-2.5">%</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Run rules">
          {rules.map((r) => (
            <SettingRow key={r.key} label={r.label} description={r.description}>
              <Toggle label={r.label} checked={draft[r.key]} onChange={setBool(r.key)} />
            </SettingRow>
          ))}
        </SectionCard>
      </div>

      <SaveBar onCancel={reset} onSave={save} />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </div>
  );
}
