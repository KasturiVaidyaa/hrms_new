"use client";

import React, { useState } from "react";
import Toast from "@/components/organisation/toast";
import Toggle from "@/components/ui/toggle";
import { useToast } from "@/components/payroll/use-toast";
import { Field, SelectInput, TextInput } from "@/components/employee/form-controls";
import { formatDayMonYear } from "@/lib/format";
import { usePayrollSettings } from "./payroll-settings-context";
import { DAYS_IN_MONTH_OPTIONS, NEXT_PAY_DATE, PAY_DATE_OPTIONS } from "./payroll-settings.mock";
import { PageHeader, SaveBar, SectionCard, SettingRow } from "./parts";

export default function PayScheduleContent() {
  const { paySchedule, setPaySchedule } = usePayrollSettings();
  const { toast, show, close } = useToast();
  const [draft, setDraft] = useState(paySchedule);
  const [cutoff, setCutoff] = useState(String(paySchedule.cutoffDay));
  const [error, setError] = useState("");

  const reset = () => {
    setDraft(paySchedule);
    setCutoff(String(paySchedule.cutoffDay));
    setError("");
  };

  const save = () => {
    const n = Number(cutoff);
    if (!cutoff || !Number.isInteger(n) || n < 1 || n > 31) {
      setError("Enter a day between 1 and 31");
      return;
    }
    setError("");
    const next = { ...draft, cutoffDay: n };
    setPaySchedule(next);
    setDraft(next);
    show("Pay schedule saved");
  };

  const rules: { key: "prorateJoinersExits" | "roundNetPay" | "payOnPreviousWorkingDay"; label: string; description: string }[] = [
    {
      key: "prorateJoinersExits",
      label: "Prorate salary for joiners and exits",
      description: "Pay only for the days worked in the month an employee joins or leaves.",
    },
    {
      key: "roundNetPay",
      label: "Round net pay to the nearest rupee",
      description: "Net pay is rounded so employees receive whole-rupee amounts.",
    },
    {
      key: "payOnPreviousWorkingDay",
      label: "Pay on the previous working day when the pay date is a holiday",
      description: "If the pay date falls on a weekend or holiday, salary is paid on the working day before.",
    },
  ];

  return (
    <div>
      <PageHeader title="Pay schedule" subtitle="Set when employees are paid and how salary is calculated." />

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-5 items-start">
        <div className="space-y-5">
          <SectionCard title="Schedule">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Pay frequency">
                <input
                  type="text"
                  value={draft.payFrequency}
                  disabled
                  readOnly
                  aria-label="Pay frequency"
                  className="w-full px-3 py-2.5 text-[13px] text-gray-500 bg-gray-50 border border-gray-200 rounded-lg"
                />
              </Field>
              <SelectInput
                label="Pay date"
                value={draft.payDate}
                onChange={(v) => setDraft((d) => ({ ...d, payDate: v }))}
                options={PAY_DATE_OPTIONS}
              />
              <TextInput
                label="Payroll cut-off day"
                type="number"
                min={1}
                max={31}
                value={cutoff}
                onChange={setCutoff}
                error={error}
              />
              <SelectInput
                label="Days in a month for salary"
                value={draft.daysInMonth}
                onChange={(v) => setDraft((d) => ({ ...d, daysInMonth: v }))}
                options={DAYS_IN_MONTH_OPTIONS}
              />
            </div>
          </SectionCard>

          <SectionCard title="Rules">
            {rules.map((r) => (
              <SettingRow key={r.key} label={r.label} description={r.description}>
                <Toggle label={r.label} checked={draft[r.key]} onChange={(v) => setDraft((d) => ({ ...d, [r.key]: v }))} />
              </SettingRow>
            ))}
          </SectionCard>
        </div>

        <aside className="space-y-3">
          <div className="rounded-xl bg-brand-50 border border-brand-100 p-5">
            <p className="text-[10px] font-medium uppercase tracking-wider text-brand-700/80">Next pay date</p>
            <p className="text-2xl font-bold text-brand-800 mt-1">{formatDayMonYear(NEXT_PAY_DATE)}</p>
            <p className="text-xs text-gray-500 mt-1">
              {paySchedule.payDate} · cut-off on day {paySchedule.cutoffDay}
            </p>
          </div>
          <p className="text-xs text-gray-500">Changes apply from the next run. Executed runs are not affected.</p>
        </aside>
      </div>

      <SaveBar onCancel={reset} onSave={save} />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </div>
  );
}
