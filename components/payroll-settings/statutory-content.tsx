"use client";

import React, { useState } from "react";
import Modal from "@/components/organisation/modal";
import StatusBadge from "@/components/organisation/status-badge";
import Toast from "@/components/organisation/toast";
import DataTable, { type Column } from "@/components/payroll/data-table";
import Toggle from "@/components/ui/toggle";
import { useToast } from "@/components/payroll/use-toast";
import { SelectInput, TextInput } from "@/components/employee/form-controls";
import { usePayrollSettings } from "./payroll-settings-context";
import { STATES, STATUTORY_FIELDS } from "./payroll-settings.mock";
import type { BranchRegistration, StatutoryComponent } from "./payroll-settings.types";
import { ModalFooter, PageHeader, SectionCard, SettingRow } from "./parts";

function NotSet() {
  return <span className="text-red-500 text-[13px]">Not set</span>;
}

const isComplete = (r: BranchRegistration) => !!(r.pfCode.trim() && r.esicCode.trim() && r.ptState && r.lwfState);

export default function StatutoryContent() {
  const { statutory, setStatutory, registrations, setRegistrations } = usePayrollSettings();
  const { toast, show, close } = useToast();

  // Configure modal
  const [configKey, setConfigKey] = useState<StatutoryComponent["key"] | null>(null);
  const [configValues, setConfigValues] = useState<Record<string, string>>({});
  const [configErrors, setConfigErrors] = useState<Record<string, string>>({});
  const configTarget = statutory.find((s) => s.key === configKey) ?? null;

  // Edit registration modal
  const [editReg, setEditReg] = useState<BranchRegistration | null>(null);
  const [regForm, setRegForm] = useState({ pfCode: "", esicCode: "", ptState: "", lwfState: "" });

  const openConfigure = (c: StatutoryComponent) => {
    setConfigKey(c.key);
    setConfigValues({ ...c.settings });
    setConfigErrors({});
  };

  const saveConfigure = () => {
    if (!configTarget) return;
    const errs: Record<string, string> = {};
    STATUTORY_FIELDS[configTarget.key].forEach((f) => {
      const v = configValues[f.id] ?? "";
      if (f.type === "number" && (v === "" || !Number.isFinite(Number(v)) || Number(v) < 0)) errs[f.id] = "Enter a valid number";
      if (f.type === "select" && !v) errs[f.id] = "Select an option";
    });
    setConfigErrors(errs);
    if (Object.keys(errs).length) return;
    setStatutory((prev) => prev.map((s) => (s.key === configTarget.key ? { ...s, settings: { ...configValues } } : s)));
    show(`${configTarget.name} settings saved`);
    setConfigKey(null);
  };

  const openEditReg = (r: BranchRegistration) => {
    setEditReg(r);
    setRegForm({ pfCode: r.pfCode, esicCode: r.esicCode, ptState: r.ptState, lwfState: r.lwfState });
  };

  const saveReg = () => {
    if (!editReg) return;
    setRegistrations((prev) =>
      prev.map((r) =>
        r.id === editReg.id
          ? { ...r, pfCode: regForm.pfCode.trim(), esicCode: regForm.esicCode.trim(), ptState: regForm.ptState, lwfState: regForm.lwfState }
          : r
      )
    );
    show(`${editReg.branch} registration updated`);
    setEditReg(null);
  };

  const columns: Column<BranchRegistration>[] = [
    { key: "branch", header: "Branch", cell: (r) => <span className="font-medium text-gray-800">{r.branch}</span> },
    { key: "pf", header: "PF code", cell: (r) => (r.pfCode ? <span className="font-mono text-[12px] text-gray-600">{r.pfCode}</span> : <NotSet />) },
    { key: "esic", header: "ESIC code", cell: (r) => (r.esicCode ? <span className="font-mono text-[12px] text-gray-600">{r.esicCode}</span> : <NotSet />) },
    { key: "pt", header: "PT state", cell: (r) => (r.ptState ? <span className="text-gray-600">{r.ptState}</span> : <NotSet />) },
    { key: "lwf", header: "LWF state", cell: (r) => (r.lwfState ? <span className="text-gray-600">{r.lwfState}</span> : <NotSet />) },
    {
      key: "status",
      header: "Status",
      cell: (r) =>
        isComplete(r) ? <StatusBadge status="active" label="Complete" /> : <StatusBadge status="pending" label="Incomplete" />,
    },
    {
      key: "edit",
      header: "",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (r) => (
        <button type="button" onClick={() => openEditReg(r)} className="text-[13px] font-medium text-brand-600 hover:text-brand-800">
          Edit
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Statutory components" subtitle="Turn statutory deductions on or off and keep branch registrations up to date." />

      <SectionCard>
        {statutory.map((c) => (
          <SettingRow key={c.key} label={c.name} description={c.description}>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => openConfigure(c)}
                className="px-3 py-1.5 text-[13px] font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Configure
              </button>
              <Toggle
                label={`Enable ${c.name}`}
                checked={c.enabled}
                onChange={(v) => setStatutory((prev) => prev.map((s) => (s.key === c.key ? { ...s, enabled: v } : s)))}
              />
            </div>
          </SettingRow>
        ))}
      </SectionCard>

      <h3 className="text-sm font-semibold text-gray-800 mt-7 mb-3">Branch registrations</h3>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <DataTable plainHeaders columns={columns} rows={registrations} rowKey={(r) => r.id} pageSize={20} hideFooter minWidth={640}
        compact />
      </div>

      {/* Configure */}
      <Modal
        open={configTarget !== null}
        onClose={() => setConfigKey(null)}
        title={configTarget ? `Configure ${configTarget.name}` : "Configure"}
        footer={<ModalFooter onCancel={() => setConfigKey(null)} onSave={saveConfigure} saveLabel="Save settings" />}
      >
        {configTarget && (
          <div className="space-y-4">
            {STATUTORY_FIELDS[configTarget.key].map((f) =>
              f.type === "select" ? (
                <SelectInput
                  key={f.id}
                  label={f.label}
                  value={configValues[f.id] ?? ""}
                  onChange={(v) => setConfigValues((p) => ({ ...p, [f.id]: v }))}
                  options={f.options ?? []}
                  error={configErrors[f.id]}
                />
              ) : (
                <TextInput
                  key={f.id}
                  label={f.label}
                  type="number"
                  step={0.01}
                  value={configValues[f.id] ?? ""}
                  onChange={(v) => setConfigValues((p) => ({ ...p, [f.id]: v }))}
                  error={configErrors[f.id]}
                />
              )
            )}
          </div>
        )}
      </Modal>

      {/* Edit registration */}
      <Modal
        open={editReg !== null}
        onClose={() => setEditReg(null)}
        title={editReg ? `Edit registration — ${editReg.branch}` : "Edit registration"}
        footer={<ModalFooter onCancel={() => setEditReg(null)} onSave={saveReg} saveLabel="Save changes" />}
      >
        <div className="space-y-4">
          <TextInput label="PF code" value={regForm.pfCode} onChange={(v) => setRegForm((f) => ({ ...f, pfCode: v }))} placeholder="e.g. KN/BLR/0012345/000" optional />
          <TextInput label="ESIC code" value={regForm.esicCode} onChange={(v) => setRegForm((f) => ({ ...f, esicCode: v }))} placeholder="17-digit ESIC number" optional />
          <SelectInput label="PT state" value={regForm.ptState} onChange={(v) => setRegForm((f) => ({ ...f, ptState: v }))} options={STATES} placeholder="Not set" optional />
          <SelectInput label="LWF state" value={regForm.lwfState} onChange={(v) => setRegForm((f) => ({ ...f, lwfState: v }))} options={STATES} placeholder="Not set" optional />
          <p className="text-xs text-gray-400">A branch is Complete once all four registrations are set.</p>
        </div>
      </Modal>

      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </div>
  );
}
