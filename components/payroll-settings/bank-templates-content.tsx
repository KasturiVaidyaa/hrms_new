"use client";

import React, { useState } from "react";
import ConfirmDialog from "@/components/organisation/confirm-dialog";
import Modal from "@/components/organisation/modal";
import Toast from "@/components/organisation/toast";
import DataTable, { type Column } from "@/components/payroll/data-table";
import { PillBadge } from "@/components/payroll/stat-card";
import { useToast } from "@/components/payroll/use-toast";
import { SelectInput, TextInput } from "@/components/employee/form-controls";
import { PencilIcon } from "@/components/employee/employee-icons";
import { usePayrollSettings } from "./payroll-settings-context";
import { BANK_OPTIONS } from "./payroll-settings.mock";
import type { BankFileFormat, BankFileTemplate } from "./payroll-settings.types";
import { ModalFooter, PageHeader, PrimaryButton, TrashIcon } from "./parts";

const FORMATS: BankFileFormat[] = ["CSV", "XLSX", "TXT"];
const formatTone = { CSV: "green", XLSX: "purple", TXT: "gray" } as const;

const emptyForm = { name: "", bank: "", format: "" as BankFileFormat | "", columns: "" };

export default function BankTemplatesContent() {
  const { bankTemplates, setBankTemplates } = usePayrollSettings();
  const { toast, show, close } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BankFileTemplate | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<BankFileTemplate | null>(null);

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (t: BankFileTemplate) => {
    setEditing(t);
    setForm({ name: t.name, bank: t.bank, format: t.format, columns: String(t.columns) });
    setErrors({});
    setModalOpen(true);
  };

  const submit = () => {
    const e: Record<string, string> = {};
    const name = form.name.trim();
    if (!name) e.name = "Template name is required";
    else if (bankTemplates.some((t) => t.id !== editing?.id && t.name.toLowerCase() === name.toLowerCase())) {
      e.name = "A template with this name already exists";
    }
    if (!form.bank) e.bank = "Select a bank";
    if (!form.format) e.format = "Select a format";
    const cols = Number(form.columns);
    if (!form.columns || !Number.isInteger(cols) || cols < 1 || cols > 50) e.columns = "Enter 1–50 columns";
    setErrors(e);
    if (Object.keys(e).length || !form.format) return;

    if (editing) {
      setBankTemplates((prev) =>
        prev.map((t) => (t.id === editing.id ? { ...t, name, bank: form.bank, format: form.format as BankFileFormat, columns: cols } : t))
      );
      show("Template updated");
    } else {
      // The first template becomes the default automatically.
      setBankTemplates((prev) => [
        ...prev,
        { id: `bt-${Date.now()}`, name, bank: form.bank, format: form.format as BankFileFormat, columns: cols, isDefault: prev.length === 0 },
      ]);
      show("Template added");
    }
    setModalOpen(false);
  };

  const setDefault = (id: string) => {
    setBankTemplates((prev) => prev.map((t) => ({ ...t, isDefault: t.id === id })));
    show("Default template updated");
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setBankTemplates((prev) => {
      const rest = prev.filter((t) => t.id !== deleteTarget.id);
      // Deleting the default promotes the first remaining template so there is always one.
      if (deleteTarget.isDefault && rest.length > 0) rest[0] = { ...rest[0], isDefault: true };
      return rest;
    });
    show("Template deleted");
    setDeleteTarget(null);
  };

  const columns: Column<BankFileTemplate>[] = [
    { key: "name", header: "Template name", cell: (t) => <span className="font-medium text-brand-700">{t.name}</span> },
    { key: "bank", header: "Bank", cell: (t) => <span className="text-gray-600">{t.bank}</span> },
    { key: "format", header: "Format", cell: (t) => <PillBadge text={t.format} tone={formatTone[t.format]} /> },
    { key: "columns", header: "Columns", cell: (t) => <span className="text-gray-600">{t.columns} columns</span> },
    {
      key: "default",
      header: "Default",
      headerClassName: "text-center",
      cellClassName: "text-center",
      cell: (t) => (
        <input
          type="radio"
          name="default-template"
          checked={t.isDefault}
          onChange={() => setDefault(t.id)}
          aria-label={`Make ${t.name} the default template`}
          className="w-4 h-4 accent-brand-600 cursor-pointer"
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (t) => (
        <div className="flex items-center justify-end gap-3 text-gray-400">
          <button type="button" aria-label={`Edit ${t.name}`} onClick={() => openEdit(t)} className="hover:text-brand-700">
            <PencilIcon size={15} />
          </button>
          <button type="button" aria-label={`Delete ${t.name}`} onClick={() => setDeleteTarget(t)} className="hover:text-red-600">
            <TrashIcon />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Bank file templates"
        subtitle="Manage bank advice formats and automated disbursement integrations"
        action={<PrimaryButton onClick={openNew}>New template</PrimaryButton>}
      />
      <p className="text-xs text-gray-500 -mt-2 mb-4">Use a template when downloading a bank advice file after a payroll run.</p>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <DataTable
          plainHeaders
          columns={columns}
          rows={bankTemplates}
          rowKey={(t) => t.id}
          pageSize={50}
          hideFooter
          emptyMessage="No templates yet. Add one to download bank advice files."
          minWidth={720}
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit template" : "New template"}
        footer={<ModalFooter onCancel={() => setModalOpen(false)} onSave={submit} saveLabel={editing ? "Save changes" : "Add template"} />}
      >
        <div className="space-y-4">
          <TextInput label="Template name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} placeholder="e.g. HDFC Bulk NEFT" error={errors.name} />
          <SelectInput label="Bank" value={form.bank} onChange={(v) => setForm((f) => ({ ...f, bank: v }))} options={BANK_OPTIONS} error={errors.bank} />
          <div className="grid grid-cols-2 gap-3">
            <SelectInput label="Format" value={form.format} onChange={(v) => setForm((f) => ({ ...f, format: v as BankFileFormat | "" }))} options={FORMATS} error={errors.format} />
            <TextInput label="Columns count" type="number" min={1} max={50} value={form.columns} onChange={(v) => setForm((f) => ({ ...f, columns: v }))} placeholder="e.g. 12" error={errors.columns} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete template"
        message={
          deleteTarget
            ? deleteTarget.isDefault
              ? `Delete "${deleteTarget.name}"? It is the default template; the next one in the list becomes the default.`
              : `Delete "${deleteTarget.name}"? This cannot be undone.`
            : ""
        }
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </div>
  );
}
