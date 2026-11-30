"use client";

import React, { useState } from "react";
import ActionMenu from "@/components/organisation/action-menu";
import ConfirmDialog from "@/components/organisation/confirm-dialog";
import Modal from "@/components/organisation/modal";
import Toast from "@/components/organisation/toast";
import DataTable, { type Column } from "@/components/payroll/data-table";
import { XIcon } from "@/components/payroll/payroll-icons";
import Toggle from "@/components/ui/toggle";
import { useToast } from "@/components/payroll/use-toast";
import { DateField, RadioCards, SelectInput, TextInput } from "@/components/employee/form-controls";
import { formatDayMonYear, formatINR } from "@/lib/format";
import { usePayrollSettings } from "./payroll-settings-context";
import type { DeclarationSection } from "./payroll-settings.types";
import { ModalFooter, SaveBar, SectionCard, SettingRow } from "./parts";

const LIMIT_TYPES = [
  { value: "amount", label: "Fixed amount" },
  { value: "none", label: "No limit" },
  { value: "policy", label: "As per policy" },
];

function limitCell(s: DeclarationSection) {
  if (s.limitType === "none") return <span className="text-gray-400">No limit</span>;
  if (s.limitType === "policy") return <span className="text-gray-600">As per policy</span>;
  return <span className="tabular-nums">{formatINR(s.limit ?? 0)}</span>;
}

export default function DeclarationsTab() {
  const { declarationWindow, setDeclarationWindow, declarationSections, setDeclarationSections } = usePayrollSettings();
  const { toast, show, close } = useToast();

  // Window card (Save / Cancel)
  const [draft, setDraft] = useState(declarationWindow);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reminderInput, setReminderInput] = useState("");
  const [reminderError, setReminderError] = useState("");

  // Sections table
  const [editing, setEditing] = useState<DeclarationSection | null>(null);
  const [form, setForm] = useState({ section: "", limitType: "amount", limit: "", proof: "yes" as "yes" | "no" });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<DeclarationSection | null>(null);

  const reset = () => {
    setDraft(declarationWindow);
    setErrors({});
    setReminderInput("");
    setReminderError("");
  };

  const save = () => {
    const e: Record<string, string> = {};
    if (!draft.opensOn) e.opensOn = "Required";
    if (!draft.closesOn) e.closesOn = "Required";
    else if (draft.opensOn && draft.closesOn < draft.opensOn) e.closesOn = "Must be on or after the opening date";
    if (!draft.proofClosesOn) e.proofClosesOn = "Required";
    else if (draft.closesOn && draft.proofClosesOn < draft.closesOn) e.proofClosesOn = "Must be on or after the closing date";
    setErrors(e);
    if (Object.keys(e).length) return;
    setDeclarationWindow(draft);
    show("Declaration settings saved");
  };

  const addReminder = () => {
    const n = Number(reminderInput);
    if (!reminderInput || !Number.isInteger(n) || n < 1 || n > 90) {
      setReminderError("Enter 1–90 days");
      return;
    }
    if (draft.reminderDays.includes(n)) {
      setReminderError("Already added");
      return;
    }
    setReminderError("");
    setReminderInput("");
    setDraft((d) => ({ ...d, reminderDays: [...d.reminderDays, n].sort((a, b) => b - a) }));
  };

  const openEdit = (s: DeclarationSection) => {
    setEditing(s);
    setForm({ section: s.section, limitType: s.limitType, limit: s.limit === null ? "" : String(s.limit), proof: s.proofNeeded ? "yes" : "no" });
    setFormErrors({});
  };

  const saveSection = () => {
    if (!editing) return;
    const e: Record<string, string> = {};
    const name = form.section.trim();
    if (!name) e.section = "Section is required";
    else if (declarationSections.some((s) => s.id !== editing.id && s.section.toLowerCase() === name.toLowerCase())) e.section = "This section already exists";
    const amount = Number(form.limit);
    if (form.limitType === "amount" && (!form.limit || !Number.isFinite(amount) || amount < 0)) e.limit = "Enter an amount";
    setFormErrors(e);
    if (Object.keys(e).length) return;
    setDeclarationSections((prev) =>
      prev.map((s) =>
        s.id === editing.id
          ? {
              ...s,
              section: name,
              limitType: form.limitType as DeclarationSection["limitType"],
              limit: form.limitType === "amount" ? amount : null,
              proofNeeded: form.proof === "yes",
            }
          : s
      )
    );
    show("Section updated");
    setEditing(null);
  };

  const columns: Column<DeclarationSection>[] = [
    { key: "section", header: "Section", cell: (s) => <span className="font-medium text-gray-800">{s.section}</span> },
    { key: "limit", header: "Maximum limit", cell: limitCell },
    { key: "proof", header: "Proof needed", cell: (s) => <span className="text-gray-600">{s.proofNeeded ? "Yes" : "No"}</span> },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (s) => (
        <div className="inline-block text-left">
          <ActionMenu
            horizontal
            items={[
              { label: "Edit", onClick: () => openEdit(s) },
              { label: "Delete", onClick: () => setDeleteTarget(s), variant: "danger" },
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <SectionCard title="Declaration window" description="When employees can declare investments and submit proofs.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <DateField label="Opens on" value={draft.opensOn} onChange={(v) => setDraft((d) => ({ ...d, opensOn: v }))} format={formatDayMonYear} placeholder="DD Mon YYYY" error={errors.opensOn} />
          <DateField label="Closes on" value={draft.closesOn} onChange={(v) => setDraft((d) => ({ ...d, closesOn: v }))} min={draft.opensOn || undefined} format={formatDayMonYear} placeholder="DD Mon YYYY" error={errors.closesOn} />
          <DateField label="Proof submission closes on" value={draft.proofClosesOn} onChange={(v) => setDraft((d) => ({ ...d, proofClosesOn: v }))} min={draft.closesOn || undefined} format={formatDayMonYear} placeholder="DD Mon YYYY" error={errors.proofClosesOn} />
        </div>

        <div className="mt-5">
          <p className="text-[12px] font-medium text-gray-700 mb-2">Reminder days before closing</p>
          <div className="flex flex-wrap items-center gap-2">
            {draft.reminderDays.map((d) => (
              <span key={d} className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 text-[12px] font-medium text-brand-700 bg-brand-50 border border-brand-100 rounded-full">
                {d} {d === 1 ? "day" : "days"}
                <button
                  type="button"
                  aria-label={`Remove ${d} day reminder`}
                  onClick={() => setDraft((x) => ({ ...x, reminderDays: x.reminderDays.filter((r) => r !== d) }))}
                  className="text-brand-400 hover:text-brand-800"
                >
                  <XIcon size={11} />
                </button>
              </span>
            ))}
            <form
              className="inline-flex items-center gap-1.5"
              onSubmit={(ev) => {
                ev.preventDefault();
                addReminder();
              }}
            >
              <input
                type="number"
                min={1}
                max={90}
                value={reminderInput}
                onChange={(ev) => setReminderInput(ev.target.value)}
                placeholder="Add days"
                aria-label="Add reminder days"
                className="w-24 px-3 py-1 text-[12px] border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
              />
              <button type="submit" className="px-3 py-1 text-[12px] font-medium text-gray-700 bg-white border border-gray-200 rounded-full hover:bg-gray-50">
                Add
              </button>
            </form>
          </div>
          {reminderError && (
            <p role="alert" className="text-xs text-red-600 mt-1.5">
              {reminderError}
            </p>
          )}
        </div>

        <div className="mt-3 border-t border-gray-100">
          <SettingRow label="Only for employees on the old regime" description="Employees on the new tax regime won't see the declaration form.">
            <Toggle label="Only for employees on the old regime" checked={draft.oldRegimeOnly} onChange={(v) => setDraft((d) => ({ ...d, oldRegimeOnly: v }))} />
          </SettingRow>
        </div>
      </SectionCard>

      <div>
        <h3 className="text-sm font-semibold text-gray-800 mb-3">Declaration sections</h3>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <DataTable plainHeaders columns={columns} rows={declarationSections} rowKey={(s) => s.id} pageSize={50} hideFooter emptyMessage="No declaration sections." minWidth={520}
 compact />
        </div>
      </div>

      <SaveBar onCancel={reset} onSave={save} />

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing ? `Edit section — ${editing.section}` : "Edit section"}
        footer={<ModalFooter onCancel={() => setEditing(null)} onSave={saveSection} saveLabel="Save changes" />}
      >
        <div className="space-y-4">
          <TextInput label="Section" value={form.section} onChange={(v) => setForm((f) => ({ ...f, section: v }))} error={formErrors.section} />
          <SelectInput label="Maximum limit" value={form.limitType} onChange={(v) => setForm((f) => ({ ...f, limitType: v || "amount" }))} options={LIMIT_TYPES} placeholder="Select" />
          {form.limitType === "amount" && (
            <TextInput label="Amount (₹)" type="number" min={0} value={form.limit} onChange={(v) => setForm((f) => ({ ...f, limit: v }))} error={formErrors.limit} />
          )}
          <RadioCards
            label="Proof needed"
            value={form.proof}
            onChange={(v) => setForm((f) => ({ ...f, proof: v }))}
            options={[
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ]}
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete section"
        message={deleteTarget ? `Delete the "${deleteTarget.section}" declaration section? This cannot be undone.` : ""}
        onConfirm={() => {
          if (deleteTarget) {
            setDeclarationSections((prev) => prev.filter((s) => s.id !== deleteTarget.id));
            show("Section deleted");
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </div>
  );
}
