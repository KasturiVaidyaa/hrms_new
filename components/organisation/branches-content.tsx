"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import OrgTabs from "./org-tabs";
import StatusBadge from "./status-badge";
import ActionMenu from "./action-menu";
import Modal from "./modal";
import FormField from "./form-field";
import SelectField from "./select-field";
import Toast from "./toast";
import { adminCandidates } from "./mock-data";
import type { Branch } from "./types";

const initialBranches: Branch[] = [
  { id: "1", name: "Bangalore HQ", code: "BLR", city: "Bangalore", branchAdmin: "Rahul Sharma", employees: 32, status: "active" },
  { id: "2", name: "Mumbai Office", code: "MUM", city: "Mumbai", branchAdmin: "Priya Patel", employees: 18, status: "active" },
  { id: "3", name: "Delhi Office", code: "DEL", city: "New Delhi", branchAdmin: "Amit Singh", employees: 12, status: "inactive" },
  { id: "4", name: "Chennai Branch", code: "CHN", city: "Chennai", branchAdmin: "Deepa Nair", employees: 8, status: "active" },
];

const emptyBranch: Omit<Branch, "id"> = {
  name: "", code: "", city: "", branchAdmin: "", employees: 0, status: "active",
};

const adminOptions = adminCandidates.map((n) => ({ value: n, label: n }));

export default function BranchesContent() {
  const router = useRouter();
  const [branches, setBranches] = useState<Branch[]>(initialBranches);
  const [modalOpen, setModalOpen] = useState(false);
  const [editBranch, setEditBranch] = useState<Branch | null>(null);
  const [form, setForm] = useState(emptyBranch);
  const [toast, setToast] = useState({ visible: false, message: "", type: "success" as "success" | "error" });

  const closeToast = useCallback(() => setToast((t) => ({ ...t, visible: false })), []);
  const set = (key: keyof typeof form) => (val: string) =>
    setForm((p) => ({ ...p, [key]: key === "employees" ? parseInt(val) || 0 : val }));

  const openAdd = () => { setEditBranch(null); setForm(emptyBranch); setModalOpen(true); };
  const openEdit = (b: Branch) => {
    setEditBranch(b);
    setForm({ name: b.name, code: b.code, city: b.city, branchAdmin: b.branchAdmin, employees: b.employees, status: b.status });
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    if (editBranch) {
      setBranches((p) => p.map((b) => (b.id === editBranch.id ? { ...b, ...form } : b)));
      setToast({ visible: true, message: "Branch updated successfully", type: "success" });
    } else {
      setBranches((p) => [...p, { ...form, id: Date.now().toString() }]);
      setToast({ visible: true, message: "Branch added successfully", type: "success" });
    }
    setModalOpen(false);
  };

  const toggleStatus = (id: string) => {
    setBranches((p) =>
      p.map((b) =>
        b.id === id ? { ...b, status: b.status === "active" ? "inactive" : "active" } : b
      )
    );
    setToast({ visible: true, message: "Branch status updated", type: "success" });
  };

  return (
    <OrgTabs activeTab="branches">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div />
        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors inline-flex items-center gap-2"
        >
          <PlusIcon />
          New branch
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {["Name", "Code", "City", "Branch admin", "Employees", "Status", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {branches.map((b) => (
                <tr key={b.id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-gray-800">{b.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 font-mono">{b.code}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{b.city}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{b.branchAdmin}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{b.employees}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3">
                    <ActionMenu
                      items={[
                        { label: "Edit", onClick: () => openEdit(b) },
                        { label: "Manage admins", onClick: () => router.push("/settings/organisation/branch-admins") },
                        {
                          label: b.status === "active" ? "Deactivate" : "Activate",
                          onClick: () => toggleStatus(b.id),
                          variant: b.status === "active" ? "danger" : "default",
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))}
              {branches.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-gray-400">
                    No branches found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-3">
        Showing {branches.length} branch{branches.length !== 1 ? "es" : ""}
      </p>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editBranch ? "Edit branch" : "Add new branch"}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="button" onClick={handleSubmit} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
              {editBranch ? "Save changes" : "Add branch"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Branch name" value={form.name} onChange={set("name")} placeholder="e.g. Bangalore HQ" />
          <FormField label="Branch code" value={form.code} onChange={set("code")} placeholder="e.g. BLR" />
          <FormField label="City" value={form.city} onChange={set("city")} placeholder="e.g. Bangalore" />
          <SelectField label="Branch admin" value={form.branchAdmin} onChange={set("branchAdmin")} options={[{ value: "", label: "Select admin" }, ...adminOptions]} />
          <SelectField
            label="Status"
            value={form.status}
            onChange={set("status")}
            options={[
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
          />
        </div>
      </Modal>

      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={closeToast} />
    </OrgTabs>
  );
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
