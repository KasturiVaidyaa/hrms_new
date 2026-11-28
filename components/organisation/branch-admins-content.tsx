"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import OrgTabs from "./org-tabs";
import ActionMenu from "./action-menu";
import Modal from "./modal";
import ConfirmDialog from "./confirm-dialog";
import SelectField from "./select-field";
import Toast from "./toast";
import { branchNames, adminCandidates } from "./mock-data";
import type { BranchAdmin } from "./types";

const initialAdmins: BranchAdmin[] = [
  { id: "1", branch: "Bangalore HQ", admin: "Rahul Sharma", payrollRunsThisMonth: 2, openDrafts: 1 },
  { id: "2", branch: "Mumbai Office", admin: "Priya Patel", payrollRunsThisMonth: 1, openDrafts: 0 },
  { id: "3", branch: "Delhi Office", admin: "Amit Singh", payrollRunsThisMonth: 1, openDrafts: 2 },
  { id: "4", branch: "Chennai Branch", admin: "Deepa Nair", payrollRunsThisMonth: 0, openDrafts: 0 },
];

export default function BranchAdminsContent() {
  const router = useRouter();
  const [admins, setAdmins] = useState<BranchAdmin[]>(initialAdmins);
  const [modalOpen, setModalOpen] = useState(false);
  const [editAdmin, setEditAdmin] = useState<BranchAdmin | null>(null);
  const [form, setForm] = useState({ branch: "", admin: "" });
  const [removeTarget, setRemoveTarget] = useState<BranchAdmin | null>(null);
  const [toast, setToast] = useState({ visible: false, message: "", type: "success" as "success" | "error" });

  const closeToast = useCallback(() => setToast((t) => ({ ...t, visible: false })), []);

  const unassignedBranches = branchNames.filter((b) => !admins.some((a) => a.branch === b));

  const openAssign = () => {
    setEditAdmin(null);
    setForm({ branch: unassignedBranches[0] ?? "", admin: "" });
    setModalOpen(true);
  };

  const openChange = (a: BranchAdmin) => {
    setEditAdmin(a);
    setForm({ branch: a.branch, admin: a.admin });
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!form.branch || !form.admin) {
      setToast({ visible: true, message: "Select a branch and an admin", type: "error" });
      return;
    }
    if (editAdmin) {
      setAdmins((p) => p.map((a) => (a.id === editAdmin.id ? { ...a, admin: form.admin } : a)));
      setToast({ visible: true, message: "Branch admin updated successfully", type: "success" });
    } else {
      setAdmins((p) => [
        ...p,
        { id: Date.now().toString(), branch: form.branch, admin: form.admin, payrollRunsThisMonth: 0, openDrafts: 0 },
      ]);
      setToast({ visible: true, message: "Branch admin assigned successfully", type: "success" });
    }
    setModalOpen(false);
  };

  const confirmRemove = () => {
    if (!removeTarget) return;
    setAdmins((p) => p.filter((a) => a.id !== removeTarget.id));
    setRemoveTarget(null);
    setToast({ visible: true, message: "Branch admin removed", type: "success" });
  };

  const branchOptions = editAdmin
    ? [{ value: editAdmin.branch, label: editAdmin.branch }]
    : unassignedBranches.map((b) => ({ value: b, label: b }));

  return (
    <OrgTabs activeTab="branch-admins">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-500">
          Each branch can have one admin who manages its employees, attendance and payroll drafts.
        </p>
        <button
          type="button"
          onClick={openAssign}
          disabled={unassignedBranches.length === 0}
          title={unassignedBranches.length === 0 ? "Every branch already has an admin" : undefined}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors inline-flex items-center gap-2 shrink-0 ml-4 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <PlusIcon />
          Assign admin
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {["Branch", "Admin", "Payroll runs this month", "Open drafts", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => (
                <tr key={a.id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-gray-800">{a.branch}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                        <span className="text-xs font-semibold text-indigo-700">
                          {a.admin.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </span>
                      </div>
                      <span className="text-sm text-gray-700">{a.admin}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{a.payrollRunsThisMonth}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={a.openDrafts > 0 ? "text-amber-600 font-medium" : "text-gray-600"}>
                      {a.openDrafts}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <ActionMenu
                      items={[
                        { label: "Change admin", onClick: () => openChange(a) },
                        {
                          label: "View permissions",
                          onClick: () =>
                            router.push("/settings/organisation/branch-admins/permissions?role=Branch%20Admin"),
                        },
                        { label: "Remove admin", onClick: () => setRemoveTarget(a), variant: "danger" },
                      ]}
                    />
                  </td>
                </tr>
              ))}
              {admins.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">
                    No branch admins assigned.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-3">
        {admins.length} of {branchNames.length} branches have an admin
      </p>

      {/* Assign / change modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editAdmin ? "Change branch admin" : "Assign branch admin"}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="button" onClick={handleSubmit} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
              {editAdmin ? "Save changes" : "Assign admin"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <SelectField
            label="Branch"
            value={form.branch}
            onChange={(v) => setForm((p) => ({ ...p, branch: v }))}
            options={branchOptions}
            disabled={!!editAdmin}
          />
          <SelectField
            label="Admin"
            value={form.admin}
            onChange={(v) => setForm((p) => ({ ...p, admin: v }))}
            options={[
              { value: "", label: "Select admin" },
              ...adminCandidates.map((n) => ({ value: n, label: n })),
            ]}
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={removeTarget !== null}
        title="Remove branch admin"
        message={
          removeTarget
            ? `Remove ${removeTarget.admin} as admin of ${removeTarget.branch}? The branch will have no admin until you assign one.`
            : ""
        }
        confirmLabel="Remove"
        onConfirm={confirmRemove}
        onCancel={() => setRemoveTarget(null)}
      />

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
