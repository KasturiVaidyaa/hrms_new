"use client";

import React, { useState } from "react";
import Toast from "@/components/organisation/toast";
import Toggle from "@/components/ui/toggle";
import { useToast } from "@/components/payroll/use-toast";
import { SelectInput, TextInput } from "@/components/employee/form-controls";
import { usePayrollSettings } from "./payroll-settings-context";
import { DEDUCTOR_TYPES } from "./payroll-settings.mock";
import type { DeductorType, TaxDetails } from "./payroll-settings.types";
import { PageHeader, SaveBar, SectionCard, SettingRow } from "./parts";

const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const TAN_RE = /^[A-Z]{4}[0-9]{5}[A-Z]$/;

const regimes: { value: TaxDetails["defaultRegime"]; label: string; description: string }[] = [
  { value: "new", label: "New regime", description: "Lower slab rates, most deductions not allowed." },
  { value: "old", label: "Old regime", description: "Higher slab rates, deductions like 80C and HRA allowed." },
];

export default function TaxDetailsContent() {
  const { taxDetails, setTaxDetails } = usePayrollSettings();
  const { toast, show, close } = useToast();
  const [draft, setDraft] = useState(taxDetails);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = <K extends keyof TaxDetails>(key: K) => (value: TaxDetails[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const text = (key: "tanCircle" | "personName" | "personDesignation" | "fatherName") => (v: string) => set(key)(v);

  const reset = () => {
    setDraft(taxDetails);
    setErrors({});
  };

  const save = () => {
    const e: Record<string, string> = {};
    if (!PAN_RE.test(draft.pan)) e.pan = "PAN must be 5 letters, 4 digits, then 1 letter (e.g. ABCDE1234F)";
    if (!TAN_RE.test(draft.tan)) e.tan = "TAN must be 4 letters, 5 digits, then 1 letter (e.g. MUMA12345B)";
    if (!draft.tanCircle.trim()) e.tanCircle = "TAN circle or AO code is required";
    if (!draft.personName.trim()) e.personName = "Name is required";
    if (!draft.personDesignation.trim()) e.personDesignation = "Designation is required";
    if (!draft.fatherName.trim()) e.fatherName = "Father's name is required";
    setErrors(e);
    if (Object.keys(e).length) return;
    const next = {
      ...draft,
      tanCircle: draft.tanCircle.trim(),
      personName: draft.personName.trim(),
      personDesignation: draft.personDesignation.trim(),
      fatherName: draft.fatherName.trim(),
    };
    setTaxDetails(next);
    setDraft(next);
    show("Tax details saved");
  };

  return (
    <div>
      <PageHeader title="Tax details" subtitle="Used for TDS, payslips and tax filings." />

      <div className="space-y-5">
        <SectionCard title="Deductor details">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
            <TextInput label="PAN" value={draft.pan} onChange={(v) => set("pan")(v.toUpperCase())} placeholder="ABCDE1234F" error={errors.pan} />
            <TextInput label="TAN" value={draft.tan} onChange={(v) => set("tan")(v.toUpperCase())} placeholder="MUMA12345B" error={errors.tan} />
            <TextInput label="TAN circle or AO code" value={draft.tanCircle} onChange={text("tanCircle")} error={errors.tanCircle} />
            <SelectInput
              label="Deductor type"
              value={draft.deductorType}
              onChange={(v) => set("deductorType")((v || "Company") as DeductorType)}
              options={DEDUCTOR_TYPES}
              placeholder="Select"
            />
            <TextInput label="Responsible person name" value={draft.personName} onChange={text("personName")} error={errors.personName} />
            <TextInput label="Responsible person designation" value={draft.personDesignation} onChange={text("personDesignation")} error={errors.personDesignation} />
            <TextInput label="Father's name of responsible person" value={draft.fatherName} onChange={text("fatherName")} error={errors.fatherName} />
          </div>
        </SectionCard>

        <SectionCard title="Default tax regime">
          <div role="radiogroup" aria-label="Default tax regime" className="space-y-3">
            {regimes.map((r) => (
              <label key={r.value} className="flex items-start gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="regime"
                  checked={draft.defaultRegime === r.value}
                  onChange={() => set("defaultRegime")(r.value)}
                  className="mt-1 w-4 h-4 accent-brand-600"
                />
                <span>
                  <span className="block text-sm font-medium text-gray-800">{r.label}</span>
                  <span className="block text-xs text-gray-500 mt-0.5">{r.description}</span>
                </span>
              </label>
            ))}
          </div>
          <div className="mt-4 border-t border-gray-100">
            <SettingRow label="Employees can choose their own regime">
              <Toggle label="Employees can choose their own regime" checked={draft.employeesCanChoose} onChange={set("employeesCanChoose")} />
            </SettingRow>
          </div>
        </SectionCard>
      </div>

      <SaveBar onCancel={reset} onSave={save} />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </div>
  );
}
