"use client";

import React, { useState, useCallback } from "react";
import OrgTabs from "./org-tabs";
import SelectField from "./select-field";
import StatusBadge from "./status-badge";
import Toast from "./toast";
import type { Permission } from "./types";

type PermKey = "view" | "create" | "edit" | "delete" | "approve";

const permKeys: { key: PermKey; label: string }[] = [
  { key: "view", label: "View" },
  { key: "create", label: "Create" },
  { key: "edit", label: "Edit" },
  { key: "delete", label: "Delete" },
  { key: "approve", label: "Approve" },
];

const modules = [
  "Employees",
  "Attendance",
  "Leave",
  "Requests",
  "Payroll",
  "Documents",
  "Announcement",
  "Activity logs",
  "Settings",
];

/** Compact defaults: one "11010"-style string per module, in view/create/edit/delete/approve order. */
const roleDefaults: { name: string; locked: boolean; grants: string[] }[] = [
  { name: "Super Admin", locked: true, grants: modules.map(() => "11111") },
  { name: "Admin", locked: true, grants: modules.map(() => "11111") },
  {
    name: "HR Manager",
    locked: true,
    grants: ["11110", "11101", "11101", "11101", "10000", "11110", "11110", "10000", "00000"],
  },
  {
    name: "Payroll Manager",
    locked: true,
    grants: ["10000", "10000", "10000", "10001", "11111", "11100", "00000", "10000", "00000"],
  },
  {
    name: "Branch Admin",
    locked: false,
    grants: ["11100", "11101", "10001", "10001", "10000", "11000", "10000", "10000", "00000"],
  },
  {
    name: "Team Lead",
    locked: false,
    grants: ["10000", "10000", "10001", "10001", "00000", "00000", "10000", "00000", "00000"],
  },
];

function toPermissions(grants: string[]): Permission[] {
  return modules.map((module, i) => {
    const g = grants[i];
    return {
      module,
      view: g[0] === "1",
      create: g[1] === "1",
      edit: g[2] === "1",
      delete: g[3] === "1",
      approve: g[4] === "1",
    };
  });
}

function buildInitial(): Record<string, Permission[]> {
  return Object.fromEntries(roleDefaults.map((r) => [r.name, toPermissions(r.grants)]));
}

interface PermissionsContentProps {
  initialRole?: string;
}

export default function PermissionsContent({ initialRole }: PermissionsContentProps) {
  const startRole = roleDefaults.some((r) => r.name === initialRole) ? (initialRole as string) : "Branch Admin";

  const [role, setRole] = useState(startRole);
  const [saved, setSaved] = useState<Record<string, Permission[]>>(buildInitial);
  const [draft, setDraft] = useState<Record<string, Permission[]>>(buildInitial);
  const [toast, setToast] = useState({ visible: false, message: "", type: "success" as "success" | "error" });

  const closeToast = useCallback(() => setToast((t) => ({ ...t, visible: false })), []);

  const roleInfo = roleDefaults.find((r) => r.name === role)!;
  const readOnly = roleInfo.locked;
  const rows = draft[role];
  const dirty = JSON.stringify(rows) !== JSON.stringify(saved[role]);

  const update = (module: string, fn: (p: Permission) => Permission) =>
    setDraft((d) => ({ ...d, [role]: d[role].map((p) => (p.module === module ? fn(p) : p)) }));

  const toggle = (module: string, key: PermKey) =>
    update(module, (p) => {
      const next = { ...p, [key]: !p[key] };
      // Anything beyond "view" requires view access; removing view clears the rest.
      if (key === "view" && !next.view) return { ...next, create: false, edit: false, delete: false, approve: false };
      if (key !== "view" && next[key]) next.view = true;
      return next;
    });

  const toggleAll = (module: string, on: boolean) =>
    update(module, (p) => ({ ...p, view: on, create: on, edit: on, delete: on, approve: on }));

  const handleSave = () => {
    setSaved((s) => ({ ...s, [role]: draft[role] }));
    setToast({ visible: true, message: `${role} permissions updated successfully`, type: "success" });
  };

  const handleCancel = () => setDraft((d) => ({ ...d, [role]: saved[role] }));

  return (
    <OrgTabs activeTab="branch-admins" subPage="Permissions">
      {/* Role picker */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div className="w-full sm:w-64">
          <SelectField
            label="Role"
            value={role}
            onChange={setRole}
            options={roleDefaults.map((r) => ({ value: r.name, label: r.name }))}
          />
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={readOnly ? "system" : "custom"} />
          {readOnly && <span className="text-sm text-gray-500">System roles are read-only.</span>}
        </div>
      </div>

      {/* Matrix */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Module</th>
                {permKeys.map((k) => (
                  <th key={k.key} className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-center">
                    {k.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-center">All</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const all = permKeys.every((k) => p[k.key]);
                return (
                  <tr key={p.module} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{p.module}</td>
                    {permKeys.map((k) => (
                      <td key={k.key} className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={p[k.key]}
                          disabled={readOnly}
                          onChange={() => toggle(p.module, k.key)}
                          aria-label={`${k.label} ${p.module}`}
                          className="w-4 h-4 accent-indigo-600 disabled:opacity-50"
                        />
                      </td>
                    ))}
                    <td className="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={all}
                        disabled={readOnly}
                        onChange={(e) => toggleAll(p.module, e.target.checked)}
                        aria-label={`All permissions for ${p.module}`}
                        className="w-4 h-4 accent-indigo-600 disabled:opacity-50"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      {!readOnly && (
        <div className="flex justify-end gap-3 pt-5 pb-4">
          <button
            type="button"
            onClick={handleCancel}
            disabled={!dirty}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!dirty}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-40"
          >
            Save changes
          </button>
        </div>
      )}

      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={closeToast} />
    </OrgTabs>
  );
}
