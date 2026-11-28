"use client";

import React, { useState, useMemo, useCallback } from "react";
import OrgTabs from "./org-tabs";
import StatusBadge from "./status-badge";
import ActionMenu from "./action-menu";
import Modal from "./modal";
import FormField from "./form-field";
import SelectField from "./select-field";
import Toast from "./toast";
import { branchNames } from "./mock-data";
import type { User } from "./types";

const initialUsers: User[] = [
  { id: "1", name: "Rahul Sharma", email: "rahul@acmecorp.in", role: "Admin", branchAccess: "All branches", lastActive: "2 hours ago", status: "active" },
  { id: "2", name: "Priya Patel", email: "priya@acmecorp.in", role: "HR Manager", branchAccess: "Bangalore HQ", lastActive: "1 hour ago", status: "active" },
  { id: "3", name: "Amit Singh", email: "amit@acmecorp.in", role: "Branch Admin", branchAccess: "Delhi Office", lastActive: "Yesterday", status: "active" },
  { id: "4", name: "Deepa Nair", email: "deepa@acmecorp.in", role: "Payroll Manager", branchAccess: "All branches", lastActive: "3 days ago", status: "active" },
  { id: "5", name: "Kiran Kumar", email: "kiran@acmecorp.in", role: "HR Manager", branchAccess: "Mumbai Office", lastActive: "5 hours ago", status: "active" },
  { id: "6", name: "Sneha Reddy", email: "sneha@acmecorp.in", role: "Employee", branchAccess: "Bangalore HQ", lastActive: "1 week ago", status: "inactive" },
  { id: "7", name: "Vikram Joshi", email: "vikram@acmecorp.in", role: "Branch Admin", branchAccess: "Chennai Branch", lastActive: "Never", status: "pending" },
  { id: "8", name: "Anjali Mehta", email: "anjali@acmecorp.in", role: "Employee", branchAccess: "Mumbai Office", lastActive: "Never", status: "pending" },
  { id: "9", name: "Suresh Iyer", email: "suresh@acmecorp.in", role: "HR Manager", branchAccess: "Chennai Branch", lastActive: "4 hours ago", status: "active" },
  { id: "10", name: "Meera Krishnan", email: "meera@acmecorp.in", role: "Employee", branchAccess: "Bangalore HQ", lastActive: "Today", status: "active" },
  { id: "11", name: "Arjun Rao", email: "arjun@acmecorp.in", role: "Employee", branchAccess: "Delhi Office", lastActive: "2 days ago", status: "active" },
  { id: "12", name: "Lakshmi Venkat", email: "lakshmi@acmecorp.in", role: "Payroll Manager", branchAccess: "Mumbai Office", lastActive: "Yesterday", status: "active" },
];

const roleOpts = ["All", "Admin", "HR Manager", "Payroll Manager", "Branch Admin", "Employee"];
const branchOpts = ["All", ...branchNames];
const statusOpts = ["All", "Active", "Inactive", "Pending"];

export default function UsersContent() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [branchFilter, setBranchFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({ name: "", email: "", role: "Employee", branchAccess: "Bangalore HQ" });
  const [toast, setToast] = useState({ visible: false, message: "", type: "success" as "success" | "error" });
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ name: "", role: "Employee", branchAccess: "All branches" });

  const closeToast = useCallback(() => setToast((t) => ({ ...t, visible: false })), []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const q = search.toLowerCase();
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false;
      if (roleFilter !== "All" && u.role !== roleFilter) return false;
      if (branchFilter !== "All" && u.branchAccess !== branchFilter) return false;
      if (statusFilter !== "All" && u.status !== statusFilter.toLowerCase()) return false;
      return true;
    });
  }, [users, search, roleFilter, branchFilter, statusFilter]);

  const handleInvite = () => {
    if (!inviteForm.name.trim() || !inviteForm.email.trim()) return;
    setUsers((p) => [
      ...p,
      { id: Date.now().toString(), ...inviteForm, lastActive: "Never", status: "pending" as const },
    ]);
    setInviteOpen(false);
    setInviteForm({ name: "", email: "", role: "Employee", branchAccess: "Bangalore HQ" });
    setToast({ visible: true, message: "Invite sent successfully", type: "success" });
  };

  const toggleStatus = (id: string) => {
    setUsers((p) =>
      p.map((u) => {
        if (u.id !== id) return u;
        const next = u.status === "active" ? "inactive" : "active";
        return { ...u, status: next as User["status"] };
      })
    );
    setToast({ visible: true, message: "User status updated", type: "success" });
  };

  const resendInvite = (id: string) => {
    const user = users.find((u) => u.id === id);
    setToast({
      visible: true,
      message: user ? `Invite resent to ${user.email}` : "Invite resent",
      type: "success",
    });
  };

  const openEdit = (u: User) => {
    setEditTarget(u);
    setEditForm({ name: u.name, role: u.role, branchAccess: u.branchAccess });
  };

  const handleEdit = () => {
    if (!editTarget || !editForm.name.trim()) return;
    setUsers((p) => p.map((u) => (u.id === editTarget.id ? { ...u, ...editForm } : u)));
    setEditTarget(null);
    setToast({ visible: true, message: "User updated successfully", type: "success" });
  };

  const cancelInvite = (id: string) => {
    setUsers((p) => p.filter((u) => u.id !== id));
    setToast({ visible: true, message: "Invite cancelled", type: "success" });
  };

  return (
    <OrgTabs activeTab="users">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div />
        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors inline-flex items-center gap-2"
        >
          <PlusIcon />
          Invite user
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
          />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-700">
          {roleOpts.map((r) => <option key={r} value={r}>{r === "All" ? "All roles" : r}</option>)}
        </select>
        <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-700">
          {branchOpts.map((b) => <option key={b} value={b}>{b === "All" ? "All branches" : b}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-700">
          {statusOpts.map((s) => <option key={s} value={s}>{s === "All" ? "All statuses" : s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {["Name", "Role", "Branch access", "Last active", "Status", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                        <span className="text-xs font-semibold text-indigo-700">
                          {u.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{u.name}</p>
                        <p className="text-xs text-gray-400 truncate">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{u.role}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{u.branchAccess}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{u.lastActive}</td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3">
                    <ActionMenu
                      items={
                        u.status === "pending"
                          ? [
                              { label: "Resend invite", onClick: () => resendInvite(u.id) },
                              { label: "Cancel invite", onClick: () => cancelInvite(u.id), variant: "danger" },
                            ]
                          : [
                              { label: "Edit", onClick: () => openEdit(u) },
                              {
                                label: u.status === "active" ? "Deactivate" : "Activate",
                                onClick: () => toggleStatus(u.id),
                                variant: u.status === "active" ? "danger" : "default",
                              },
                            ]
                      }
                    />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-3">
        Showing {filtered.length} of {users.length} users
      </p>

      {/* Invite Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite user"
        footer={
          <>
            <button type="button" onClick={() => setInviteOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="button" onClick={handleInvite} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
              Send invite
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Full name" value={inviteForm.name} onChange={(v) => setInviteForm((p) => ({ ...p, name: v }))} placeholder="e.g. John Doe" />
          <FormField label="Email address" value={inviteForm.email} onChange={(v) => setInviteForm((p) => ({ ...p, email: v }))} type="email" placeholder="e.g. john@acmecorp.in" />
          <SelectField
            label="Role"
            value={inviteForm.role}
            onChange={(v) => setInviteForm((p) => ({ ...p, role: v }))}
            options={roleOpts.filter((r) => r !== "All").map((r) => ({ value: r, label: r }))}
          />
          <SelectField
            label="Branch access"
            value={inviteForm.branchAccess}
            onChange={(v) => setInviteForm((p) => ({ ...p, branchAccess: v }))}
            options={[
              { value: "All branches", label: "All branches" },
              ...branchOpts.filter((b) => b !== "All").map((b) => ({ value: b, label: b })),
            ]}
          />
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
        title="Edit user"
        footer={
          <>
            <button type="button" onClick={() => setEditTarget(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="button" onClick={handleEdit} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
              Save changes
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Full name" value={editForm.name} onChange={(v) => setEditForm((p) => ({ ...p, name: v }))} />
          <FormField label="Email address" value={editTarget?.email ?? ""} onChange={() => {}} type="email" disabled helperText="Email cannot be changed." />
          <SelectField
            label="Role"
            value={editForm.role}
            onChange={(v) => setEditForm((p) => ({ ...p, role: v }))}
            options={roleOpts.filter((r) => r !== "All").map((r) => ({ value: r, label: r }))}
          />
          <SelectField
            label="Branch access"
            value={editForm.branchAccess}
            onChange={(v) => setEditForm((p) => ({ ...p, branchAccess: v }))}
            options={[
              { value: "All branches", label: "All branches" },
              ...branchNames.map((b) => ({ value: b, label: b })),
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
