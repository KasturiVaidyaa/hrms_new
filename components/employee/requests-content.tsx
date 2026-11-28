"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Toast from "@/components/organisation/toast";
import DataTable, { type Column } from "@/components/payroll/data-table";
import FilterSelect from "@/components/payroll/filter-select";
import PayrollStatusBadge from "@/components/payroll/payroll-status-badge";
import { ClockIcon } from "@/components/payroll/payroll-icons";
import { useToast } from "@/components/payroll/use-toast";
import EmployeeShell from "./employee-shell";
import { DateField, RadioCards, SelectInput, TextAreaField, TextInput, TimeField } from "./form-controls";
import { useEmployee } from "./employee-context";
import { HomeIcon } from "./employee-icons";
import { COMMITMENT_OPTIONS, REGULARIZATION_ISSUES, WFH_AVAILABILITY } from "./employee.mock";
import { formatDateRange } from "./employee.utils";
import { formatMonthDay, formatTime12 } from "@/lib/format";
import type {
  ApprovalStatus,
  CompOffRequest,
  RegularizationRequest,
  WfhRequest,
} from "./employee.types";

type TabKey = "wfh" | "regularization" | "compoff";

const TABS: { key: TabKey; label: string; searchPlaceholder: string }[] = [
  { key: "wfh", label: "WFH Request", searchPlaceholder: "Search WFH history..." },
  { key: "regularization", label: "Regularization Request", searchPlaceholder: "Search Regularization history..." },
  { key: "compoff", label: "Comp Off Request", searchPlaceholder: "Search Comp Off history..." },
];

function parseTab(value: string | null): TabKey {
  return value === "regularization" || value === "compoff" ? value : "wfh";
}

/** "HH:MM" (24h) → "09:16 AM". */
function timeLabel(value: string): string {
  return formatTime12(Number(value.slice(0, 2)), Number(value.slice(3, 5)));
}

// ───────────────────────── shared pieces ─────────────────────────

function FormCard({ icon, title, subtitle, children }: { icon: React.ReactNode; title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5">
      <div className="flex items-center gap-3 mb-5">
        <span className="w-9 h-9 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">{icon}</span>
        <div>
          <h2 className="text-base font-semibold text-brand-800">{title}</h2>
          <p className="text-[11px] text-gray-500">{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-[13px] font-semibold text-brand-700 mb-3">{children}</h3>;
}

function FormActions({ onCancel, onSubmit }: { onCancel: () => void; onSubmit: () => void }) {
  return (
    <div className="flex justify-end gap-3 pt-2">
      <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
        Cancel
      </button>
      <button type="button" onClick={onSubmit} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
        Submit Request
      </button>
    </div>
  );
}

interface HistoryProps<T> {
  title: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  statusOf: (row: T) => ApprovalStatus;
  searching: boolean;
}

function History<T>({ title, columns, rows, rowKey, statusOf, searching }: HistoryProps<T>) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const filtered = rows.filter((r) => statusFilter === "all" || statusOf(r) === statusFilter);

  return (
    <section className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] min-w-0 self-start">
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        <FilterSelect
          ariaLabel="Filter by status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: "all", label: "Filter: All" },
            { value: "pending", label: "Filter: Pending" },
            { value: "approved", label: "Filter: Approved" },
            { value: "rejected", label: "Filter: Rejected" },
          ]}
          className="w-40"
        />
      </div>
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={rowKey}
        pageSize={showAll ? 100 : 5}
        hideFooter
        emptyMessage={searching ? "No history matches your search." : "No requests yet."}
        minWidth={560}
      />
      {filtered.length > 5 && (
        <div className="border-t border-gray-100 py-3 text-center">
          <button type="button" onClick={() => setShowAll((v) => !v)} className="text-[13px] font-medium text-brand-700 hover:text-brand-800">
            {showAll ? "Show Less" : "View All History"}
          </button>
        </div>
      )}
    </section>
  );
}

const cellMuted = "text-[12px] text-gray-600";

// ───────────────────────── WFH ─────────────────────────

function WfhTab({ query, today, onSubmitted }: { query: string; today: string; onSubmitted: (msg: string) => void }) {
  const { wfh, addWfh } = useEmployee();
  const empty = { startDate: "", endDate: "", availability: "", reason: "", meetings: "", calls: "", coreHours: "", notes: "" };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = <K extends keyof typeof empty>(key: K) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.startDate) e.startDate = "Start date is required";
    else if (form.startDate < today) e.startDate = "Start date can't be in the past";
    if (!form.endDate) e.endDate = "End date is required";
    else if (form.startDate && form.endDate < form.startDate) e.endDate = "End date must be on or after the start date";
    if (!form.availability) e.availability = "Select your availability";
    if (form.reason.trim().length < 5) e.reason = "Please describe the reason (at least 5 characters)";
    if (!form.meetings) e.meetings = "Required";
    if (!form.calls) e.calls = "Required";
    if (!form.coreHours) e.coreHours = "Required";
    setErrors(e);
    if (Object.keys(e).length) return;
    addWfh({ ...form, reason: form.reason.trim(), notes: form.notes.trim() });
    setForm(empty);
    onSubmitted("WFH request submitted and is pending approval");
  };

  const q = query.trim().toLowerCase();
  const rows = wfh.filter(
    (r) => !q || `${formatDateRange(r.startDate, r.endDate)} ${r.availability} ${r.status} ${r.reason}`.toLowerCase().includes(q)
  );

  const columns: Column<WfhRequest>[] = [
    { key: "period", header: "WFH period", cell: (r) => <span className="font-medium text-gray-800 text-[12px]">{formatDateRange(r.startDate, r.endDate)}</span> },
    { key: "availability", header: "Availability", cell: (r) => <span className={cellMuted}>{r.availability}</span> },
    { key: "applied", header: "Applied on", cell: (r) => <span className="font-medium text-gray-800 text-[12px]">{formatMonthDay(r.appliedOn)}</span> },
    { key: "status", header: "Status", cell: (r) => <PayrollStatusBadge status={r.status} /> },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[440px_1fr] gap-5">
      <FormCard icon={<HomeIcon size={18} />} title="WFH Request" subtitle="Fill in the details to request Work From Home">
        <div className="space-y-5">
          <div>
            <SectionTitle>1. WFH Period</SectionTitle>
            <div className="grid grid-cols-2 gap-3">
              <DateField label="Start Date" value={form.startDate} onChange={set("startDate")} min={today} error={errors.startDate} />
              <DateField label="End Date" value={form.endDate} onChange={set("endDate")} min={form.startDate || today} error={errors.endDate} />
            </div>
            <SelectInput className="mt-3" label="Availability" value={form.availability} onChange={set("availability")} options={WFH_AVAILABILITY} error={errors.availability} />
          </div>
          <div>
            <SectionTitle>2. Reason for Work from Home</SectionTitle>
            <TextInput label="Reason" value={form.reason} onChange={set("reason")} placeholder="Briefly describe the reason for requesting WFH" error={errors.reason} />
          </div>
          <div>
            <SectionTitle>3. Work Commitment</SectionTitle>
            <div className="grid grid-cols-3 gap-3 items-end">
              <SelectInput label="Available for meetings" value={form.meetings} onChange={set("meetings")} options={COMMITMENT_OPTIONS} error={errors.meetings} />
              <SelectInput label="Available for calls" value={form.calls} onChange={set("calls")} options={COMMITMENT_OPTIONS} error={errors.calls} />
              <SelectInput label="Core working hours" value={form.coreHours} onChange={set("coreHours")} options={COMMITMENT_OPTIONS} error={errors.coreHours} />
            </div>
          </div>
          <div>
            <SectionTitle>4. Additional Information (Optional)</SectionTitle>
            <TextInput label="Reason" value={form.notes} onChange={set("notes")} placeholder="Add any additional information..." optional />
          </div>
          <FormActions
            onCancel={() => {
              setForm(empty);
              setErrors({});
            }}
            onSubmit={submit}
          />
        </div>
      </FormCard>
      <History title="WFH History" columns={columns} rows={rows} rowKey={(r) => r.id} statusOf={(r) => r.status} searching={!!q} />
    </div>
  );
}

// ───────────────────────── Regularization ─────────────────────────

function RegularizationTab({ query, today, onSubmitted }: { query: string; today: string; onSubmitted: (msg: string) => void }) {
  const { regularization, addRegularization } = useEmployee();
  const empty = { issueType: "", requestedTime: "", date: "", reason: "", notes: "" };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = <K extends keyof typeof empty>(key: K) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.issueType) e.issueType = "Select an issue type";
    if (!form.requestedTime) e.requestedTime = "Requested time is required";
    if (!form.date) e.date = "Date is required";
    else if (form.date > today) e.date = "Date can't be in the future";
    if (form.reason.trim().length < 5) e.reason = "Please describe the reason (at least 5 characters)";
    setErrors(e);
    if (Object.keys(e).length) return;
    addRegularization({
      issueType: form.issueType,
      requestedTime: timeLabel(form.requestedTime),
      date: form.date,
      reason: form.reason.trim(),
      notes: form.notes.trim(),
    });
    setForm(empty);
    onSubmitted("Regularization request submitted and is pending approval");
  };

  const q = query.trim().toLowerCase();
  const rows = regularization.filter(
    (r) => !q || `${formatMonthDay(r.date)} ${r.issueType} ${r.requestedTime} ${r.status} ${r.reason}`.toLowerCase().includes(q)
  );

  const columns: Column<RegularizationRequest>[] = [
    { key: "date", header: "Date", cell: (r) => <span className="font-medium text-gray-800 text-[12px]">{formatMonthDay(r.date)}</span> },
    { key: "issue", header: "Issue type", cell: (r) => <span className={cellMuted}>{r.issueType}</span> },
    { key: "time", header: "Requested time", cell: (r) => <span className={cellMuted}>{r.requestedTime}</span> },
    { key: "applied", header: "Applied on", cell: (r) => <span className="font-medium text-gray-800 text-[12px]">{formatMonthDay(r.appliedOn)}</span> },
    { key: "status", header: "Status", cell: (r) => <PayrollStatusBadge status={r.status} /> },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[440px_1fr] gap-5">
      <FormCard icon={<ClockIcon size={18} />} title="Regularization Request" subtitle="Fill in the details to request Regularization">
        <div className="space-y-5">
          <div>
            <SectionTitle>1. Request Details</SectionTitle>
            <SelectInput label="Issue type" value={form.issueType} onChange={set("issueType")} options={REGULARIZATION_ISSUES} error={errors.issueType} />
            <div className="grid grid-cols-2 gap-3 mt-3">
              <TimeField label="Requested time" value={form.requestedTime} onChange={set("requestedTime")} error={errors.requestedTime} />
              <DateField label="Date" value={form.date} onChange={set("date")} max={today} error={errors.date} />
            </div>
          </div>
          <div>
            <SectionTitle>2. Reason for Regularization</SectionTitle>
            <TextInput label="Reason" value={form.reason} onChange={set("reason")} placeholder="Briefly describe the reason for requesting Regularization" error={errors.reason} />
          </div>
          <div>
            <SectionTitle>3. Additional Information (Optional)</SectionTitle>
            <TextInput label="Reason" value={form.notes} onChange={set("notes")} placeholder="Add any additional information..." optional />
          </div>
          <FormActions
            onCancel={() => {
              setForm(empty);
              setErrors({});
            }}
            onSubmit={submit}
          />
        </div>
      </FormCard>
      <History title="Regularization History" columns={columns} rows={rows} rowKey={(r) => r.id} statusOf={(r) => r.status} searching={!!q} />
    </div>
  );
}

// ───────────────────────── Comp off ─────────────────────────

function CompOffTab({ query, today, onSubmitted }: { query: string; today: string; onSubmitted: (msg: string) => void }) {
  const { compOff, addCompOff } = useEmployee();
  const empty = { workedDate: "", hours: "", leaveDuration: "full" as "full" | "half", creditDate: "", reason: "", project: "", task: "", notes: "" };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = <K extends keyof typeof empty>(key: K) => (value: (typeof empty)[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.workedDate) e.workedDate = "Worked date is required";
    else if (form.workedDate > today) e.workedDate = "Worked date can't be in the future";
    const hours = Number(form.hours);
    if (!form.hours) e.hours = "Hours worked is required";
    else if (!Number.isFinite(hours) || hours <= 0 || hours > 24) e.hours = "Enter hours between 1 and 24";
    if (form.creditDate && form.workedDate && form.creditDate < form.workedDate) e.creditDate = "Credit date must be on or after the worked date";
    if (form.reason.trim().length < 5) e.reason = "Please describe the reason (at least 5 characters)";
    setErrors(e);
    if (Object.keys(e).length) return;
    addCompOff({
      workedDate: form.workedDate,
      hours,
      leaveDuration: form.leaveDuration,
      creditDate: form.creditDate || null,
      reason: form.reason.trim(),
      project: form.project.trim(),
      task: form.task.trim(),
      notes: form.notes.trim(),
    });
    setForm(empty);
    onSubmitted("Comp off request submitted and is pending approval");
  };

  const q = query.trim().toLowerCase();
  const rows = compOff.filter(
    (r) =>
      !q ||
      `${formatMonthDay(r.workedDate)} ${r.hours} ${r.creditDate ? formatMonthDay(r.creditDate) : ""} ${r.status} ${r.reason} ${r.project}`
        .toLowerCase()
        .includes(q)
  );

  const columns: Column<CompOffRequest>[] = [
    { key: "worked", header: "Worked date", cell: (r) => <span className="font-medium text-gray-800 text-[12px]">{formatMonthDay(r.workedDate)}</span> },
    { key: "hours", header: "Hours", cell: (r) => <span className={cellMuted}>{r.hours} hrs</span> },
    { key: "credit", header: "Credit date", cell: (r) => <span className={cellMuted}>{r.creditDate ? formatMonthDay(r.creditDate) : "—"}</span> },
    { key: "applied", header: "Applied on", cell: (r) => <span className="font-medium text-gray-800 text-[12px]">{formatMonthDay(r.appliedOn)}</span> },
    { key: "status", header: "Status", cell: (r) => <PayrollStatusBadge status={r.status} /> },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[440px_1fr] gap-5">
      <FormCard icon={<ClockIcon size={18} />} title="Comp Off Request" subtitle="Fill in the details to request Comp Off">
        <div className="space-y-5">
          <div>
            <SectionTitle>1. Comp Off Details</SectionTitle>
            <div className="grid grid-cols-2 gap-3">
              <DateField label="Worked date" value={form.workedDate} onChange={set("workedDate")} max={today} error={errors.workedDate} />
              <TextInput label="Hours worked" type="number" min={1} max={24} step={0.5} value={form.hours} onChange={set("hours")} placeholder="e.g. 8" error={errors.hours} />
            </div>
            <div className="mt-3">
              <RadioCards
                label="Leave Duration"
                value={form.leaveDuration}
                onChange={set("leaveDuration")}
                options={[
                  { value: "full", label: "Full Day" },
                  { value: "half", label: "Half Day" },
                ]}
              />
            </div>
            <DateField className="mt-3" label="Requested Credit Date" optional value={form.creditDate} onChange={set("creditDate")} min={form.workedDate || undefined} error={errors.creditDate} placeholder="Select" />
          </div>
          <div>
            <SectionTitle>2. Reason for Comp Off</SectionTitle>
            <TextInput label="Reason" value={form.reason} onChange={set("reason")} placeholder="Briefly describe the reason for requesting Comp Off" error={errors.reason} />
          </div>
          <div>
            <SectionTitle>3. Additional Information (Optional)</SectionTitle>
            <div className="grid grid-cols-2 gap-3">
              <TextInput label="Project Name" value={form.project} onChange={set("project")} placeholder="e.g. Customer Portal" optional />
              <TextInput label="Task / Work Description" value={form.task} onChange={set("task")} placeholder="e.g. Release verification" optional />
            </div>
            <TextAreaField className="mt-3" label="Additional Notes" value={form.notes} onChange={set("notes")} placeholder="Add any additional information..." rows={2} optional />
          </div>
          <FormActions
            onCancel={() => {
              setForm(empty);
              setErrors({});
            }}
            onSubmit={submit}
          />
        </div>
      </FormCard>
      <History title="Comp Off History" columns={columns} rows={rows} rowKey={(r) => r.id} statusOf={(r) => r.status} searching={!!q} />
    </div>
  );
}

// ───────────────────────── page ─────────────────────────

export default function RequestsContent() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = parseTab(params.get("tab"));
  const { today } = useEmployee();
  const { toast, show, close } = useToast();
  const [query, setQuery] = useState("");

  const current = TABS.find((t) => t.key === tab)!;

  const goTab = (key: TabKey) => {
    setQuery("");
    router.push(`/employee/requests?tab=${key}`, { scroll: false });
  };

  return (
    <EmployeeShell
      activePath="/employee/requests"
      search={{ placeholder: current.searchPlaceholder, value: query, onChange: setQuery }}
    >
      <div className="rounded-xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] px-4 mb-5" role="tablist" aria-label="Request type">
        <div className="flex gap-6">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              id={`tab-${t.key}`}
              aria-selected={tab === t.key}
              aria-controls={`panel-${t.key}`}
              onClick={() => goTab(t.key)}
              className={`py-3 text-[13px] font-medium border-b-2 -mb-px transition-colors ${
                tab === t.key ? "text-brand-700 border-brand-600" : "text-gray-500 border-transparent hover:text-gray-800"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* All three stay mounted so a half-filled form isn't lost when switching tabs. */}
      <div id="panel-wfh" role="tabpanel" aria-labelledby="tab-wfh" hidden={tab !== "wfh"}>
        <WfhTab query={tab === "wfh" ? query : ""} today={today} onSubmitted={show} />
      </div>
      <div id="panel-regularization" role="tabpanel" aria-labelledby="tab-regularization" hidden={tab !== "regularization"}>
        <RegularizationTab query={tab === "regularization" ? query : ""} today={today} onSubmitted={show} />
      </div>
      <div id="panel-compoff" role="tabpanel" aria-labelledby="tab-compoff" hidden={tab !== "compoff"}>
        <CompOffTab query={tab === "compoff" ? query : ""} today={today} onSubmitted={show} />
      </div>

      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </EmployeeShell>
  );
}
