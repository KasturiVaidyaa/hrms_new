"use client";

import React, { useState } from "react";
import ActionMenu from "@/components/organisation/action-menu";
import ConfirmDialog from "@/components/organisation/confirm-dialog";
import Modal from "@/components/organisation/modal";
import Toast from "@/components/organisation/toast";
import DataTable, { type Column } from "@/components/payroll/data-table";
import { useToast } from "@/components/payroll/use-toast";
import { RadioCards, SelectInput, TextInput } from "@/components/employee/form-controls";
import { formatINR } from "@/lib/format";
import { usePayrollSettings } from "./payroll-settings-context";
import type { ClaimCategory } from "./payroll-settings.types";
import { ModalFooter, PrimaryButton } from "./parts";

const emptyForm = {
  name: "",
  monthly: "",
  yearly: "",
  receipt: "always" as ClaimCategory["receipt"],
  receiptAbove: "500",
  taxable: "no" as "yes" | "no",
  paidWith: "Payroll" as ClaimCategory["paidWith"],
};

const RECEIPT_OPTIONS = [
  { value: "always", label: "Always" },
  { value: "above", label: "Above ₹ amount" },
  { value: "never", label: "Never" },
];

function limitCell(v: number | null) {
  return v === null ? <span className="text-gray-400">No limit</span> : <span className="tabular-nums">{formatINR(v)}</span>;
}

function receiptLabel(c: ClaimCategory): string {
  if (c.receipt === "always") return "Always";
  if (c.receipt === "never") return "Never";
  return `Above ${formatINR(c.receiptAbove)}`;
}

export default function ClaimCategoriesTab() {
  const { claimCategories, setClaimCategories } = usePayrollSettings();
  const { toast, show, close } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClaimCategory | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<ClaimCategory | null>(null);

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (c: ClaimCategory) => {
    setEditing(c);
    setForm({
      name: c.name,
      monthly: c.monthlyLimit === null ? "" : String(c.monthlyLimit),
      yearly: c.yearlyLimit === null ? "" : String(c.yearlyLimit),
      receipt: c.receipt,
      receiptAbove: String(c.receiptAbove),
      taxable: c.taxable ? "yes" : "no",
      paidWith: c.paidWith,
    });
    setErrors({});
    setModalOpen(true);
  };

  const submit = () => {
    const e: Record<string, string> = {};
    const name = form.name.trim();
    if (!name) e.name = "Category is required";
    else if (claimCategories.some((c) => c.id !== editing?.id && c.name.toLowerCase() === name.toLowerCase())) {
      e.name = "This category already exists";
    }
    const parse = (v: string) => (v.trim() === "" ? null : Number(v));
    const monthly = parse(form.monthly);
    const yearly = parse(form.yearly);
    if (monthly !== null && (!Number.isFinite(monthly) || monthly < 0)) e.monthly = "Enter a valid amount";
    if (yearly !== null && (!Number.isFinite(yearly) || yearly < 0)) e.yearly = "Enter a valid amount";
    if (!e.monthly && !e.yearly && monthly !== null && yearly !== null && monthly > yearly) {
      e.monthly = "Monthly limit can't be more than the yearly limit";
    }
    const above = Number(form.receiptAbove);
    if (form.receipt === "above" && (!form.receiptAbove || !Number.isFinite(above) || above < 0)) {
      e.receiptAbove = "Enter an amount";
    }
    setErrors(e);
    if (Object.keys(e).length) return;

    const values: Omit<ClaimCategory, "id"> = {
      name,
      monthlyLimit: monthly,
      yearlyLimit: yearly,
      receipt: form.receipt,
      receiptAbove: form.receipt === "above" ? above : editing?.receiptAbove ?? 500,
      taxable: form.taxable === "yes",
      paidWith: form.paidWith,
    };
    if (editing) {
      setClaimCategories((prev) => prev.map((c) => (c.id === editing.id ? { ...c, ...values } : c)));
      show("Category updated");
    } else {
      setClaimCategories((prev) => [...prev, { id: `cl-${Date.now()}`, ...values }]);
      show("Category added");
    }
    setModalOpen(false);
  };

  const columns: Column<ClaimCategory>[] = [
    { key: "name", header: "Category", cell: (c) => <span className="font-medium text-gray-800">{c.name}</span> },
    { key: "monthly", header: "Monthly limit", cell: (c) => limitCell(c.monthlyLimit) },
    { key: "yearly", header: "Yearly limit", cell: (c) => limitCell(c.yearlyLimit) },
    { key: "receipt", header: "Receipt needed", cell: (c) => <span className="text-gray-600">{receiptLabel(c)}</span> },
    { key: "taxable", header: "Taxable", cell: (c) => <span className="text-gray-600">{c.taxable ? "Yes" : "No"}</span> },
    { key: "paid", header: "Paid with", cell: (c) => <span className="text-gray-600">{c.paidWith}</span> },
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
              { label: "Delete", onClick: () => setDeleteTarget(c), variant: "danger" },
            ]}
          />
        </div>
      ),
    },
  ];

  const n = claimCategories.length;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-4">
        <p className="text-sm text-gray-500">
          {n} configured {n === 1 ? "category" : "categories"}
        </p>
        <PrimaryButton onClick={openNew}>New category</PrimaryButton>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <DataTable
          plainHeaders
          columns={columns}
          rows={claimCategories}
          rowKey={(c) => c.id}
          pageSize={50}
          hideFooter
          emptyMessage="No claim categories yet. Add one to get started."
          minWidth={640}
          compact
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit category" : "New category"}
        footer={<ModalFooter onCancel={() => setModalOpen(false)} onSave={submit} saveLabel={editing ? "Save changes" : "Add category"} />}
      >
        <div className="space-y-4">
          <TextInput label="Category" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} placeholder="e.g. Travel" error={errors.name} />
          <div className="grid grid-cols-2 gap-3">
            <TextInput label="Monthly limit (₹)" type="number" min={0} value={form.monthly} onChange={(v) => setForm((f) => ({ ...f, monthly: v }))} placeholder="No limit" error={errors.monthly} optional />
            <TextInput label="Yearly limit (₹)" type="number" min={0} value={form.yearly} onChange={(v) => setForm((f) => ({ ...f, yearly: v }))} placeholder="No limit" error={errors.yearly} optional />
          </div>
          <div className={form.receipt === "above" ? "grid grid-cols-2 gap-3" : ""}>
            <SelectInput
              label="Receipt needed"
              value={form.receipt}
              onChange={(v) => setForm((f) => ({ ...f, receipt: (v || "always") as ClaimCategory["receipt"] }))}
              options={RECEIPT_OPTIONS}
              placeholder="Select"
            />
            {form.receipt === "above" && (
              <TextInput label="Above amount (₹)" type="number" min={0} value={form.receiptAbove} onChange={(v) => setForm((f) => ({ ...f, receiptAbove: v }))} error={errors.receiptAbove} />
            )}
          </div>
          <RadioCards
            label="Taxable"
            value={form.taxable}
            onChange={(v) => setForm((f) => ({ ...f, taxable: v }))}
            options={[
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ]}
          />
          <SelectInput
            label="Paid with"
            value={form.paidWith}
            onChange={(v) => setForm((f) => ({ ...f, paidWith: (v || "Payroll") as ClaimCategory["paidWith"] }))}
            options={["Payroll", "Reimbursement"]}
            placeholder="Select"
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete category"
        message={deleteTarget ? `Delete the "${deleteTarget.name}" claim category? This cannot be undone.` : ""}
        onConfirm={() => {
          if (deleteTarget) {
            setClaimCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
            show("Category deleted");
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </div>
  );
}
