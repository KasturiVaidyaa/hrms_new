"use client";

import React, { useMemo, useState } from "react";
import ActionMenu from "@/components/organisation/action-menu";
import ConfirmDialog from "@/components/organisation/confirm-dialog";
import Modal from "@/components/organisation/modal";
import StatusBadge from "@/components/organisation/status-badge";
import Toast from "@/components/organisation/toast";
import DataTable, { type Column } from "@/components/payroll/data-table";
import FilterSelect from "@/components/payroll/filter-select";
import SearchInput from "@/components/payroll/search-input";
import Toggle from "@/components/ui/toggle";
import { useToast } from "@/components/payroll/use-toast";
import { RadioCards, SelectInput, TextInput } from "@/components/employee/form-controls";
import { usePayrollSettings } from "./payroll-settings-context";
import { SALARY_COMPONENT_TYPES } from "./payroll-settings.mock";
import type { SalaryComponent, SalaryComponentType } from "./payroll-settings.types";
import { ModalFooter, PageHeader, PrimaryButton } from "./parts";

const emptyForm = {
  name: "",
  type: "" as SalaryComponentType | "",
  calculation: "",
  taxable: "yes" as "yes" | "no",
  prorated: false,
  shownOnPayslip: true,
};

export default function SalaryComponentsContent() {
  const { salaryComponents, setSalaryComponents } = usePayrollSettings();
  const { toast, show, close } = useToast();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SalaryComponent | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<SalaryComponent | null>(null);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return salaryComponents.filter(
      (c) => (typeFilter === "all" || c.type === typeFilter) && (!q || c.name.toLowerCase().includes(q))
    );
  }, [salaryComponents, search, typeFilter]);

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (c: SalaryComponent) => {
    setEditing(c);
    setForm({
      name: c.name,
      type: c.type,
      calculation: c.calculation,
      taxable: c.taxable ? "yes" : "no",
      prorated: c.prorated,
      shownOnPayslip: c.shownOnPayslip,
    });
    setErrors({});
    setModalOpen(true);
  };

  const submit = () => {
    const e: Record<string, string> = {};
    const name = form.name.trim();
    if (!name) e.name = "Name is required";
    else if (salaryComponents.some((c) => c.id !== editing?.id && c.name.toLowerCase() === name.toLowerCase())) {
      e.name = "A component with this name already exists";
    }
    if (!form.type) e.type = "Select a type";
    if (!form.calculation.trim()) e.calculation = "Describe how it is calculated";
    setErrors(e);
    if (Object.keys(e).length || !form.type) return;

    const values = {
      name,
      type: form.type,
      calculation: form.calculation.trim(),
      taxable: form.taxable === "yes",
      prorated: form.prorated,
      shownOnPayslip: form.shownOnPayslip,
    };
    if (editing) {
      setSalaryComponents((prev) => prev.map((c) => (c.id === editing.id ? { ...c, ...values } : c)));
      show("Component updated");
    } else {
      setSalaryComponents((prev) => [...prev, { id: `sc-${Date.now()}`, system: false, ...values }]);
      show("Component added");
    }
    setModalOpen(false);
  };

  const patch = (id: string, change: Partial<SalaryComponent>) =>
    setSalaryComponents((prev) => prev.map((c) => (c.id === id ? { ...c, ...change } : c)));

  const columns: Column<SalaryComponent>[] = [
    {
      key: "name",
      header: "Name",
      cell: (c) => (
        <span className="inline-flex items-center gap-2 font-medium text-gray-800">
          {c.name}
          {c.system && <StatusBadge status="system" />}
        </span>
      ),
    },
    { key: "type", header: "Type", cell: (c) => <span className="text-gray-600">{c.type}</span> },
    { key: "calc", header: "Calculation", cell: (c) => <span className="text-gray-600">{c.calculation}</span> },
    { key: "taxable", header: "Taxable", cell: (c) => <span className="text-gray-600">{c.taxable ? "Yes" : "No"}</span> },
    {
      key: "prorated",
      header: "Prorated",
      cell: (c) => <Toggle label={`Prorate ${c.name}`} checked={c.prorated} onChange={(v) => patch(c.id, { prorated: v })} />,
    },
    {
      key: "payslip",
      header: "Shown on payslip",
      cell: (c) => <Toggle label={`Show ${c.name} on payslip`} checked={c.shownOnPayslip} onChange={(v) => patch(c.id, { shownOnPayslip: v })} />,
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (c) => (
        <div className="inline-block text-left">
          <ActionMenu
            horizontal
            items={[
              { label: "Edit", onClick: () => openEdit(c) },
              { label: c.system ? "Delete (system)" : "Delete", onClick: () => setDeleteTarget(c), variant: "danger", disabled: c.system },
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Salary components" subtitle="Earnings, deductions and reimbursements used to build salary structures." />

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search components…" className="w-64" />
        <FilterSelect
          ariaLabel="Filter by type"
          value={typeFilter}
          onChange={setTypeFilter}
          options={[{ value: "all", label: "All types" }, ...SALARY_COMPONENT_TYPES.map((t) => ({ value: t, label: t }))]}
          className="w-44"
        />
        <div className="ml-auto">
          <PrimaryButton onClick={openNew}>New component</PrimaryButton>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <DataTable
          plainHeaders
          columns={columns}
          rows={rows}
          rowKey={(c) => c.id}
          pageSize={8}
          noun="components"
          emptyMessage="No components match your search."
          resetKey={`${search}|${typeFilter}`}
          minWidth={640}
          compact
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit component" : "New component"}
        footer={<ModalFooter onCancel={() => setModalOpen(false)} onSave={submit} saveLabel={editing ? "Save changes" : "Add component"} />}
      >
        <div className="space-y-4">
          <TextInput label="Name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} placeholder="e.g. Shift allowance" error={errors.name} />
          <SelectInput
            label="Type"
            value={form.type}
            onChange={(v) => setForm((f) => ({ ...f, type: v as SalaryComponentType | "" }))}
            options={[...SALARY_COMPONENT_TYPES]}
            error={errors.type}
          />
          <TextInput label="Calculation" value={form.calculation} onChange={(v) => setForm((f) => ({ ...f, calculation: v }))} placeholder="e.g. 10% of Basic or Fixed ₹2,000" error={errors.calculation} />
          <RadioCards
            label="Taxable"
            value={form.taxable}
            onChange={(v) => setForm((f) => ({ ...f, taxable: v }))}
            options={[
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ]}
          />
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">Prorated for partial months</span>
            <Toggle label="Prorated" checked={form.prorated} onChange={(v) => setForm((f) => ({ ...f, prorated: v }))} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">Shown on payslip</span>
            <Toggle label="Shown on payslip" checked={form.shownOnPayslip} onChange={(v) => setForm((f) => ({ ...f, shownOnPayslip: v }))} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete component"
        message={deleteTarget ? `Delete "${deleteTarget.name}"? This cannot be undone.` : ""}
        onConfirm={() => {
          if (deleteTarget && !deleteTarget.system) {
            setSalaryComponents((prev) => prev.filter((c) => c.id !== deleteTarget.id));
            show("Component deleted");
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </div>
  );
}
