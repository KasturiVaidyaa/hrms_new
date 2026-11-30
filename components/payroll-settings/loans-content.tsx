"use client";

import React, { useState } from "react";
import ActionMenu from "@/components/organisation/action-menu";
import ConfirmDialog from "@/components/organisation/confirm-dialog";
import Modal from "@/components/organisation/modal";
import Toast from "@/components/organisation/toast";
import DataTable, { type Column } from "@/components/payroll/data-table";
import Toggle from "@/components/ui/toggle";
import { useToast } from "@/components/payroll/use-toast";
import { SelectInput, TextInput } from "@/components/employee/form-controls";
import { formatINR } from "@/lib/format";
import { usePayrollSettings } from "./payroll-settings-context";
import { RECOVERY_OPTIONS } from "./payroll-settings.mock";
import type { LoanType } from "./payroll-settings.types";
import { ModalFooter, PageHeader, PrimaryButton, SaveBar, SectionCard, SettingRow } from "./parts";

const emptyLoan = { name: "", maxAmount: "", maxInstallments: "", interest: "none" as LoanType["interest"], interestRate: "", minService: "" };

const fieldBase =
  "px-3 py-2 text-[13px] text-gray-800 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400";

/** Small uppercase label + input (+ unit text), as in the wage advance rules card. */
function RuleField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400 mb-1.5">{label}</p>
      {children}
      {error && (
        <p role="alert" className="text-xs text-red-600 mt-1">
          {error}
        </p>
      )}
    </div>
  );
}

export default function LoansContent() {
  const { loanTypes, setLoanTypes, wageAdvanceRules, setWageAdvanceRules } = usePayrollSettings();
  const { toast, show, close } = useToast();

  // Loan types
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LoanType | null>(null);
  const [form, setForm] = useState(emptyLoan);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<LoanType | null>(null);

  // Wage advance rules (Save / Cancel)
  const toStrings = (r: typeof wageAdvanceRules) => ({
    maxAdvancePct: String(r.maxAdvancePct),
    active: String(r.activeAdvancesPerEmployee),
    recovery: r.recoveryStarts,
    minNetPct: String(r.minNetPayPct),
    notice: r.allowDuringNotice,
  });
  const [rules, setRules] = useState(toStrings(wageAdvanceRules));
  const [ruleErrors, setRuleErrors] = useState<Record<string, string>>({});

  const openNew = () => {
    setEditing(null);
    setForm(emptyLoan);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (l: LoanType) => {
    setEditing(l);
    setForm({
      name: l.name,
      maxAmount: String(l.maxAmount),
      maxInstallments: String(l.maxInstallments),
      interest: l.interest,
      interestRate: l.interest === "flat" ? String(l.interestRate) : "",
      minService: String(l.minServiceMonths),
    });
    setErrors({});
    setModalOpen(true);
  };

  const submit = () => {
    const e: Record<string, string> = {};
    const name = form.name.trim();
    if (!name) e.name = "Name is required";
    else if (loanTypes.some((l) => l.id !== editing?.id && l.name.toLowerCase() === name.toLowerCase())) e.name = "A loan type with this name already exists";
    const amount = Number(form.maxAmount);
    if (!form.maxAmount || !Number.isFinite(amount) || amount <= 0) e.maxAmount = "Enter an amount greater than 0";
    const inst = Number(form.maxInstallments);
    if (!form.maxInstallments || !Number.isInteger(inst) || inst < 1 || inst > 120) e.maxInstallments = "Enter 1–120 installments";
    const rate = Number(form.interestRate);
    if (form.interest === "flat" && (!form.interestRate || !Number.isFinite(rate) || rate <= 0 || rate > 100)) e.interestRate = "Enter a rate between 0 and 100";
    const svc = Number(form.minService);
    if (form.minService === "" || !Number.isInteger(svc) || svc < 0 || svc > 600) e.minService = "Enter months of service (0 or more)";
    setErrors(e);
    if (Object.keys(e).length) return;

    const values: Omit<LoanType, "id"> = {
      name,
      maxAmount: amount,
      maxInstallments: inst,
      interest: form.interest,
      interestRate: form.interest === "flat" ? rate : 0,
      minServiceMonths: svc,
    };
    if (editing) {
      setLoanTypes((prev) => prev.map((l) => (l.id === editing.id ? { ...l, ...values } : l)));
      show("Loan type updated");
    } else {
      setLoanTypes((prev) => [...prev, { id: `ln-${Date.now()}`, ...values }]);
      show("Loan type added");
    }
    setModalOpen(false);
  };

  const resetRules = () => {
    setRules(toStrings(wageAdvanceRules));
    setRuleErrors({});
  };

  const saveRules = () => {
    const e: Record<string, string> = {};
    const pct = (v: string) => v !== "" && Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) <= 100;
    if (!pct(rules.maxAdvancePct)) e.maxAdvancePct = "Enter a percentage between 0 and 100";
    if (!pct(rules.minNetPct)) e.minNetPct = "Enter a percentage between 0 and 100";
    const active = Number(rules.active);
    if (rules.active === "" || !Number.isInteger(active) || active < 0 || active > 10) e.active = "Enter a whole number from 0 to 10";
    setRuleErrors(e);
    if (Object.keys(e).length) return;
    setWageAdvanceRules({
      maxAdvancePct: Number(rules.maxAdvancePct),
      activeAdvancesPerEmployee: active,
      recoveryStarts: rules.recovery,
      minNetPayPct: Number(rules.minNetPct),
      allowDuringNotice: rules.notice,
    });
    show("Wage advance rules saved");
  };

  const columns: Column<LoanType>[] = [
    { key: "name", header: "Name", cell: (l) => <span className="font-medium text-gray-800">{l.name}</span> },
    { key: "amount", header: "Maximum amount", cell: (l) => <span className="tabular-nums">{formatINR(l.maxAmount)}</span> },
    { key: "inst", header: "Maximum installments", cell: (l) => l.maxInstallments },
    {
      key: "interest",
      header: "Interest",
      cell: (l) => (l.interest === "flat" ? <span>Flat {l.interestRate}%</span> : <span className="text-gray-400">None</span>),
    },
    { key: "service", header: "Minimum service", cell: (l) => `${l.minServiceMonths} months` },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (l) => (
        <div className="inline-block text-left">
          <ActionMenu
            horizontal
            items={[
              { label: "Edit", onClick: () => openEdit(l) },
              { label: "Delete", onClick: () => setDeleteTarget(l), variant: "danger" },
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Loans and advances" subtitle="Rules for loans and wage advances." />

      <div className="space-y-5">
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between px-6 pt-5 pb-4">
            <h3 className="text-sm font-semibold text-gray-800">Loan types</h3>
            <PrimaryButton onClick={openNew}>New loan type</PrimaryButton>
          </div>
          <DataTable
            plainHeaders
            columns={columns}
            rows={loanTypes}
            rowKey={(l) => l.id}
            pageSize={50}
            hideFooter
            emptyMessage="No loan types yet. Add one to get started."
            minWidth={620}
            compact
          />
        </section>

        <SectionCard title="Wage advance rules">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            <RuleField label="Maximum advance" error={ruleErrors.maxAdvancePct}>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={rules.maxAdvancePct}
                  onChange={(e) => setRules((r) => ({ ...r, maxAdvancePct: e.target.value }))}
                  aria-label="Maximum advance"
                  className={`${fieldBase} w-24 ${ruleErrors.maxAdvancePct ? "border-red-300" : "border-gray-200"}`}
                />
                <span className="text-xs text-gray-500">% of salary earned so far</span>
              </div>
            </RuleField>
            <RuleField label="Active advances per employee" error={ruleErrors.active}>
              <input
                type="number"
                min={0}
                max={10}
                value={rules.active}
                onChange={(e) => setRules((r) => ({ ...r, active: e.target.value }))}
                aria-label="Active advances per employee"
                className={`${fieldBase} w-24 ${ruleErrors.active ? "border-red-300" : "border-gray-200"}`}
              />
            </RuleField>
            <RuleField label="Recovery starts">
              <div className="max-w-[220px]">
                <SelectInput
                  label="Recovery starts"
                  value={rules.recovery}
                  onChange={(v) => setRules((r) => ({ ...r, recovery: v || RECOVERY_OPTIONS[0] }))}
                  options={RECOVERY_OPTIONS}
                  placeholder="Select"
                  className="[&>div:first-child]:hidden"
                />
              </div>
            </RuleField>
            <RuleField label="Total deductions cannot take net pay below" error={ruleErrors.minNetPct}>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={rules.minNetPct}
                  onChange={(e) => setRules((r) => ({ ...r, minNetPct: e.target.value }))}
                  aria-label="Minimum net pay percentage"
                  className={`${fieldBase} w-24 ${ruleErrors.minNetPct ? "border-red-300" : "border-gray-200"}`}
                />
                <span className="text-xs text-gray-500">% of gross</span>
              </div>
            </RuleField>
          </div>
          <div className="mt-5 border-t border-gray-100">
            <SettingRow label="Allow advances during notice period">
              <Toggle label="Allow advances during notice period" checked={rules.notice} onChange={(v) => setRules((r) => ({ ...r, notice: v }))} />
            </SettingRow>
          </div>
        </SectionCard>
      </div>

      <SaveBar onCancel={resetRules} onSave={saveRules} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit loan type" : "New loan type"}
        footer={<ModalFooter onCancel={() => setModalOpen(false)} onSave={submit} saveLabel={editing ? "Save changes" : "Add loan type"} />}
      >
        <div className="space-y-4">
          <TextInput label="Name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} placeholder="e.g. Personal loan" error={errors.name} />
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Maximum amount (₹)" type="number" min={0} value={form.maxAmount} onChange={(v) => setForm((f) => ({ ...f, maxAmount: v }))} error={errors.maxAmount} />
            <TextInput label="Maximum installments" type="number" min={1} value={form.maxInstallments} onChange={(v) => setForm((f) => ({ ...f, maxInstallments: v }))} error={errors.maxInstallments} />
          </div>
          <div className={form.interest === "flat" ? "grid grid-cols-2 gap-3" : ""}>
            <SelectInput
              label="Interest"
              value={form.interest}
              onChange={(v) => setForm((f) => ({ ...f, interest: (v || "none") as LoanType["interest"] }))}
              options={[
                { value: "none", label: "None" },
                { value: "flat", label: "Flat %" },
              ]}
              placeholder="Select"
            />
            {form.interest === "flat" && (
              <TextInput label="Interest rate (%)" type="number" min={0} max={100} step={0.1} value={form.interestRate} onChange={(v) => setForm((f) => ({ ...f, interestRate: v }))} error={errors.interestRate} />
            )}
          </div>
          <TextInput label="Minimum service (months)" type="number" min={0} value={form.minService} onChange={(v) => setForm((f) => ({ ...f, minService: v }))} error={errors.minService} />
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete loan type"
        message={deleteTarget ? `Delete the "${deleteTarget.name}" loan type? This cannot be undone.` : ""}
        onConfirm={() => {
          if (deleteTarget) {
            setLoanTypes((prev) => prev.filter((l) => l.id !== deleteTarget.id));
            show("Loan type deleted");
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </div>
  );
}
