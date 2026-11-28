"use client";

import React, { useState, useCallback } from "react";
import OrgTabs from "./org-tabs";
import ActionMenu from "./action-menu";
import Modal from "./modal";
import FormField from "./form-field";
import SelectField from "./select-field";
import Toast from "./toast";
import ConfirmDialog from "./confirm-dialog";
import { branchNames } from "./mock-data";
import type { WorkLocation } from "./types";

const initialLocations: WorkLocation[] = [
  { id: "1", name: "Bangalore - Main Office", branch: "Bangalore HQ", address: "42, MG Road, Indiranagar, Bangalore", geoFenceRadius: 200, employees: 24 },
  { id: "2", name: "Bangalore - Annex", branch: "Bangalore HQ", address: "15, Koramangala 4th Block, Bangalore", geoFenceRadius: 150, employees: 8 },
  { id: "3", name: "Mumbai - BKC Office", branch: "Mumbai Office", address: "One BKC, Bandra Kurla Complex, Mumbai", geoFenceRadius: 300, employees: 18 },
  { id: "4", name: "Delhi - Connaught Place", branch: "Delhi Office", address: "Block A, Connaught Place, New Delhi", geoFenceRadius: 250, employees: 12 },
];

const emptyLoc = { name: "", branch: "", address: "", geoFenceRadius: 200, employees: 0 };
const branchOpts = [
  { value: "", label: "Select branch" },
  ...branchNames.map((b) => ({ value: b, label: b })),
];

export default function WorkLocationsContent() {
  const [locations, setLocations] = useState<WorkLocation[]>(initialLocations);
  const [modalOpen, setModalOpen] = useState(false);
  const [editLoc, setEditLoc] = useState<WorkLocation | null>(null);
  const [form, setForm] = useState(emptyLoc);
  const [toast, setToast] = useState({ visible: false, message: "", type: "success" as "success" | "error" });
  const [deleteTarget, setDeleteTarget] = useState<WorkLocation | null>(null);

  const closeToast = useCallback(() => setToast((t) => ({ ...t, visible: false })), []);
  const set = (key: keyof typeof form) => (val: string) =>
    setForm((p) => ({
      ...p,
      [key]: key === "geoFenceRadius" || key === "employees" ? parseInt(val) || 0 : val,
    }));

  const openAdd = () => { setEditLoc(null); setForm(emptyLoc); setModalOpen(true); };
  const openEdit = (loc: WorkLocation) => {
    setEditLoc(loc);
    setForm({ name: loc.name, branch: loc.branch, address: loc.address, geoFenceRadius: loc.geoFenceRadius, employees: loc.employees });
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    if (editLoc) {
      setLocations((p) => p.map((l) => (l.id === editLoc.id ? { ...l, ...form } : l)));
      setToast({ visible: true, message: "Location updated successfully", type: "success" });
    } else {
      setLocations((p) => [...p, { ...form, id: Date.now().toString() }]);
      setToast({ visible: true, message: "Location added successfully", type: "success" });
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setLocations((p) => p.filter((l) => l.id !== deleteTarget.id));
    setDeleteTarget(null);
    setToast({ visible: true, message: "Location deleted", type: "success" });
  };

  return (
    <OrgTabs activeTab="work-locations">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div />
        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors inline-flex items-center gap-2"
        >
          <PlusIcon />
          New location
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {["Name", "Branch", "Address", "Geo-fence radius", "Employees", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {locations.map((loc) => (
                <tr key={loc.id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-gray-800">{loc.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{loc.branch}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">{loc.address}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{loc.geoFenceRadius}m</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{loc.employees}</td>
                  <td className="px-4 py-3">
                    <ActionMenu
                      items={[
                        { label: "Edit", onClick: () => openEdit(loc) },
                        { label: "Delete", onClick: () => setDeleteTarget(loc), variant: "danger" },
                      ]}
                    />
                  </td>
                </tr>
              ))}
              {locations.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">
                    No work locations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-3">
        Showing {locations.length} location{locations.length !== 1 ? "s" : ""}
      </p>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editLoc ? "Edit work location" : "Add work location"}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="button" onClick={handleSubmit} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
              {editLoc ? "Save changes" : "Add location"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Location name" value={form.name} onChange={set("name")} placeholder="e.g. Main Office" />
          <SelectField label="Branch" value={form.branch} onChange={set("branch")} options={branchOpts} />
          <FormField label="Address" value={form.address} onChange={set("address")} placeholder="Full address" />
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Geo-fence radius (meters)" value={String(form.geoFenceRadius)} onChange={set("geoFenceRadius")} type="number" />
            <FormField label="Employees" value={String(form.employees)} onChange={set("employees")} type="number" />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete work location"
        message={deleteTarget ? `Delete "${deleteTarget.name}"? This cannot be undone.` : ""}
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
