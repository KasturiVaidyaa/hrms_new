"use client";

import React, { useState, useCallback } from "react";
import OrgTabs from "./org-tabs";
import StatusBadge from "./status-badge";
import ActionMenu from "./action-menu";
import Modal from "./modal";
import FormField from "./form-field";
import Toast from "./toast";
import ConfirmDialog from "./confirm-dialog";
import { useRouter } from "next/navigation";
import type { Role } from "./types";

const initialRoles: Role[] = [
  { id: "1", name: "Super Admin", type: "system", users: 1, description: "Full access to all modules and settings", locked: true },
  { id: "2", name: "Admin", type: "system", users: 2, description: "Access to all modules except billing", locked: true },
  { id: "3", name: "HR Manager", type: "system", users: 3, description: "Manage employees, attendance, leave and documents", locked: true },
  { id: "4", name: "Payroll Manager", type: "system", users: 2, description: "Manage payroll runs, salary components and declarations", locked: true },
  { id: "5", name: "Branch Admin", type: "custom", users: 2, description: "Manage branch-level employees and attendance", locked: false },
  { id: "6", name: "Team Lead", type: "custom", users: 4, description: "View team attendance and approve leave requests", locked: false },
];

const permissionsHref = (role: Role) =>
  `/settings/organisation/branch-admins/permissions?role=${encodeURIComponent(role.name)}`;

export default function RolesContent() {
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);
  const [roles, setRoles] = useState<Role[]>(initialRoles);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRole, setEditRole] = useState<Role | null>(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [toast, setToast] = useState({ visible: false, message: "", type: "success" as "success" | "error" });

  const closeToast = useCallback(() => setToast((t) => ({ ...t, visible: false })), []);

  const openAdd = () => { setEditRole(null); setForm({ name: "", description: "" }); setModalOpen(true); };
  const openEdit = (r: Role) => {
    setEditRole(r);
    setForm({ name: r.name, description: r.description });
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    if (editRole) {
      setRoles((p) => p.map((r) => (r.id === editRole.id ? { ...r, name: form.name, description: form.description } : r)));
      setToast({ visible: true, message: "Role updated successfully", type: "success" });
    } else {
      setRoles((p) => [...p, { id: Date.now().toString(), name: form.name, description: form.description, type: "custom", users: 0, locked: false }]);
      setToast({ visible: true, message: "Role created successfully", type: "success" });
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setRoles((p) => p.filter((r) => r.id !== deleteTarget.id));
    setDeleteTarget(null);
    setToast({ visible: true, message: "Role deleted", type: "success" });
  };

  return (
    <OrgTabs activeTab="roles">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div />
        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors inline-flex items-center gap-2"
        >
          <PlusIcon />
          New role
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {["Role name", "Type", "Users", "Description", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roles.map((r) => (
                <tr key={r.id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-gray-800">
                    <div className="flex items-center gap-2">
                      {r.name}
                      {r.locked && (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={r.type} /></td>
                  <td className="px-4 py-3 text-sm text-gray-600">{r.users}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 max-w-xs truncate">{r.description}</td>
                  <td className="px-4 py-3">
                    <ActionMenu
                      items={
                        r.locked
                          ? [{ label: "View permissions", onClick: () => router.push(permissionsHref(r)) }]
                          : [
                              { label: "Edit", onClick: () => openEdit(r) },
                              { label: "Manage permissions", onClick: () => router.push(permissionsHref(r)) },
                              { label: "Delete", onClick: () => setDeleteTarget(r), variant: "danger" },
                            ]
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-3">
        Showing {roles.length} role{roles.length !== 1 ? "s" : ""}
      </p>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editRole ? "Edit role" : "Create new role"}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="button" onClick={handleSubmit} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
              {editRole ? "Save changes" : "Create role"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Role name" value={form.name} onChange={(v) => setForm((p) => ({ ...p, name: v }))} placeholder="e.g. Team Lead" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              rows={3}
              placeholder="Describe what this role can do"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 resize-none"
            />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete role"
        message={
          deleteTarget
            ? deleteTarget.users > 0
              ? `Delete "${deleteTarget.name}"? ${deleteTarget.users} user(s) currently have this role. This cannot be undone.`
              : `Delete "${deleteTarget.name}"? This cannot be undone.`
            : ""
        }
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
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
