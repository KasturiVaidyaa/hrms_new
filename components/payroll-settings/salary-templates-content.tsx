"use client";

import React, { useState } from "react";
import ActionMenu from "@/components/organisation/action-menu";
import ConfirmDialog from "@/components/organisation/confirm-dialog";
import Modal from "@/components/organisation/modal";
import Toast from "@/components/organisation/toast";
import DataTable, { type Column } from "@/components/payroll/data-table";
import { useToast } from "@/components/payroll/use-toast";
import { TextInput } from "@/components/employee/form-controls";
import { formatINR } from "@/lib/format";
import { usePayrollSettings } from "./payroll-settings-context";
import type { SalaryTemplate } from "./payroll-settings.types";
import { ModalFooter, PageHeader, PrimaryButton } from "./parts";

const emptyForm = { name: "", ctc: "", componentIds: [] as string[] };

export default function SalaryTemplatesContent() {
  const { salaryTemplates, setSalaryTemplates, salaryComponents } = usePayrollSettings();
  const { toast, show, close } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SalaryTemplate | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<SalaryTemplate | null>(null);

  // Components that were since deleted from Salary components no longer count.
  const knownIds = new Set(salaryComponents.map((c) => c.id));
  const countOf = (t: SalaryTemplate) => t.componentIds.filter((id) => knownIds.has(id)).length;

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (t: SalaryTemplate) => {
    setEditing(t);
    setForm({ name: t.name, ctc: String(t.annualCtc), componentIds: t.componentIds.filter((id) => knownIds.has(id)) });
    setErrors({});
    setModalOpen(true);
  };

  const toggleComponent = (id: string) =>
    setForm((f) => ({
      ...f,
      componentIds: f.componentIds.includes(id) ? f.componentIds.filter((c) => c !== id) : [...f.componentIds, id],
    }));

  const submit = () => {
    const e: Record<string, string> = {};
    const name = form.name.trim();
    if (!name) e.name = "Template name is required";
    else if (salaryTemplates.some((t) => t.id !== editing?.id && t.name.toLowerCase() === name.toLowerCase())) {
      e.name = "A template with this name already exists";
    }
    const ctc = Number(form.ctc);
    if (!form.ctc || !Number.isFinite(ctc) || ctc <= 0) e.ctc = "Enter an annual CTC greater than 0";
    if (form.componentIds.length === 0) e.components = "Select at least one component";
    setErrors(e);
    if (Object.keys(e).length) return;

    if (editing) {
      setSalaryTemplates((prev) => prev.map((t) => (t.id === editing.id ? { ...t, name, annualCtc: ctc, componentIds: form.componentIds } : t)));
      show("Template updated");
    } else {
      setSalaryTemplates((prev) => [...prev, { id: `st-${Date.now()}`, name, annualCtc: ctc, componentIds: form.componentIds, employeesUsing: 0 }]);
      show("Template added");
    }
    setModalOpen(false);
  };

  const duplicate = (t: SalaryTemplate) => {
    let name = `${t.name} (copy)`;
    let n = 2;
    while (salaryTemplates.some((x) => x.name.toLowerCase() === name.toLowerCase())) name = `${t.name} (copy ${n++})`;
    setSalaryTemplates((prev) => [...prev, { ...t, id: `st-${Date.now()}`, name, employeesUsing: 0 }]);
    show(`Duplicated as "${name}"`);
  };

  const requestDelete = (t: SalaryTemplate) => {
    if (t.employeesUsing > 0) {
      show(`Can't delete "${t.name}": ${t.employeesUsing} ${t.employeesUsing === 1 ? "employee is" : "employees are"} using it.`, "error");
      return;
    }
    setDeleteTarget(t);
  };

  const columns: Column<SalaryTemplate>[] = [
    { key: "name", header: "Name", cell: (t) => <span className="font-medium text-gray-800">{t.name}</span> },
    { key: "ctc", header: "Annual CTC", cell: (t) => <span className="tabular-nums">{formatINR(t.annualCtc)}</span> },
    { key: "components", header: "Components", cell: (t) => countOf(t) },
    { key: "using", header: "Employees using", cell: (t) => t.employeesUsing },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (t) => (
        <div className="inline-block text-left">
          <ActionMenu
            horizontal
            items={[
              { label: "Edit", onClick: () => openEdit(t) },
              { label: "Duplicate", onClick: () => duplicate(t) },
              { label: "Delete", onClick: () => requestDelete(t), variant: "danger" },
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Salary templates"
        subtitle="Ready-made salary structures you can assign to employees."
        action={<PrimaryButton onClick={openNew}>New template</PrimaryButton>}
      />

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <DataTable
          plainHeaders
          columns={columns}
          rows={salaryTemplates}
          rowKey={(t) => t.id}
          pageSize={50}
          hideFooter
          emptyMessage="No templates yet. Add one to get started."
          minWidth={560}
          compact
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit template" : "New template"}
        footer={<ModalFooter onCancel={() => setModalOpen(false)} onSave={submit} saveLabel={editing ? "Save changes" : "Add template"} />}
      >
        <div className="space-y-4">
          <TextInput label="Template name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} placeholder="e.g. Standard staff" error={errors.name} />
          <TextInput label="Annual CTC (₹)" type="number" min={0} value={form.ctc} onChange={(v) => setForm((f) => ({ ...f, ctc: v }))} placeholder="e.g. 600000" error={errors.ctc} />
          <fieldset>
            <legend className="text-[12px] font-medium text-gray-700 mb-1.5">
              Components <span className="text-gray-400 font-normal">({form.componentIds.length} selected)</span>
            </legend>
            <ul className="rounded-lg border border-gray-200 divide-y divide-gray-100 max-h-56 overflow-y-auto">
              {salaryComponents.map((c) => (
                <li key={c.id}>
                  <label className="flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={form.componentIds.includes(c.id)}
                      onChange={() => toggleComponent(c.id)}
                      className="w-4 h-4 accent-brand-600"
                    />
                    <span className="text-sm text-gray-800">{c.name}</span>
                    <span className="ml-auto text-xs text-gray-400">{c.type}</span>
                  </label>
                </li>
              ))}
            </ul>
            {errors.components && (
              <p role="alert" className="text-xs text-red-600 mt-1">
                {errors.components}
              </p>
            )}
          </fieldset>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete template"
        message={deleteTarget ? `Delete the "${deleteTarget.name}" template? This cannot be undone.` : ""}
        onConfirm={() => {
          if (deleteTarget) {
            setSalaryTemplates((prev) => prev.filter((t) => t.id !== deleteTarget.id));
            show("Template deleted");
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </div>
  );
}
