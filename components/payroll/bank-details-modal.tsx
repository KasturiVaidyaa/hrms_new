"use client";

import React, { useEffect, useState } from "react";
import Modal from "@/components/organisation/modal";
import type { BankAccount, RunEmployee } from "./payroll.types";

const BANKS = ["HDFC", "ICICI", "SBI", "Axis", "Kotak"];

interface BankDetailsModalProps {
  employee: RunEmployee | null;
  onClose: () => void;
  onSave: (employee: RunEmployee, bank: BankAccount) => void;
}

const inputClass =
  "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400";

/** Collects bank details for an employee. Only the last four digits are kept. */
export default function BankDetailsModal({ employee, onClose, onSave }: BankDetailsModalProps) {
  const [form, setForm] = useState({ bankName: BANKS[0], account: "", ifsc: "" });
  const [errors, setErrors] = useState<{ account?: string; ifsc?: string }>({});

  // Start from a clean form every time the modal opens for an employee.
  useEffect(() => {
    if (employee) {
      setForm({ bankName: BANKS[0], account: "", ifsc: "" });
      setErrors({});
    }
  }, [employee]);

  const save = () => {
    const errs: { account?: string; ifsc?: string } = {};
    if (!/^\d{9,18}$/.test(form.account)) errs.account = "Enter a 9–18 digit account number";
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifsc.toUpperCase())) errs.ifsc = "Enter a valid IFSC, e.g. HDFC0001234";
    setErrors(errs);
    if (Object.keys(errs).length || !employee) return;
    onSave(employee, { bankName: form.bankName, last4: form.account.slice(-4) });
  };

  return (
    <Modal
      open={employee !== null}
      onClose={onClose}
      title={employee ? `Fix bank details — ${employee.name}` : "Fix bank details"}
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
            Cancel
          </button>
          <button type="button" onClick={save} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
            Save bank details
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Bank</label>
          <select value={form.bankName} onChange={(e) => setForm((p) => ({ ...p, bankName: e.target.value }))} className={inputClass}>
            {BANKS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Account number</label>
          <input
            type="text"
            inputMode="numeric"
            value={form.account}
            onChange={(e) => setForm((p) => ({ ...p, account: e.target.value.replace(/\D/g, "") }))}
            className={inputClass}
          />
          {errors.account && <p role="alert" className="text-xs text-red-600 mt-1">{errors.account}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">IFSC code</label>
          <input
            type="text"
            value={form.ifsc}
            onChange={(e) => setForm((p) => ({ ...p, ifsc: e.target.value.toUpperCase() }))}
            maxLength={11}
            className={inputClass}
          />
          {errors.ifsc && <p role="alert" className="text-xs text-red-600 mt-1">{errors.ifsc}</p>}
        </div>
        <p className="text-xs text-gray-400">Only the last four digits of the account number are kept in the run.</p>
      </div>
    </Modal>
  );
}
