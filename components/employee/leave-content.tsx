"use client";

import React, { useMemo, useState } from "react";
import Toast from "@/components/organisation/toast";
import ConfirmDialog from "@/components/organisation/confirm-dialog";
import DataTable, { type Column } from "@/components/payroll/data-table";
import FilterSelect from "@/components/payroll/filter-select";
import PayrollStatusBadge from "@/components/payroll/payroll-status-badge";
import StatCard from "@/components/payroll/stat-card";
import { CalendarIcon, CheckCircleIcon, ClockIcon, ShieldIcon, WalletIcon, XIcon } from "@/components/payroll/payroll-icons";
import { useToast } from "@/components/payroll/use-toast";
import EmployeeShell from "./employee-shell";
import { DateField, RadioCards, SelectInput, TextAreaField } from "./form-controls";
import { useEmployee } from "./employee-context";
import { PlaneIcon } from "./employee-icons";
import { computeLeaveDays, eachDate, formatDateRange, formatDays, holidayOn, isWeekend } from "./employee.utils";
import { LEAVE_POLICY_NOTE } from "./employee.mock";
import { MONTH_NAMES, fromIsoDate } from "@/lib/format";
import type { LeaveDaySegment, LeaveDuration, LeaveRequest, LeaveTypeKey } from "./employee.types";

const typeIcon: Record<LeaveTypeKey, { icon: React.ReactNode; tone: string }> = {
  casual: { icon: <CalendarIcon size={13} />, tone: "bg-amber-50 text-amber-600" },
  sick: { icon: <ShieldIcon size={13} />, tone: "bg-green-50 text-green-600" },
  paid: { icon: <PlaneIcon size={13} />, tone: "bg-rose-50 text-rose-500" },
};

const typeLabel: Record<LeaveTypeKey, string> = {
  casual: "Casual Leave",
  sick: "Sick Leave",
  paid: "Paid Leave",
};

function rowLabel(iso: string): string {
  const d = fromIsoDate(iso);
  return `${d.getDate()} ${MONTH_NAMES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
}

interface FormErrors {
  type?: string;
  startDate?: string;
  endDate?: string;
  reason?: string;
}

export default function LeaveContent() {
  const { leaves, leaveTypes, applyLeave, cancelLeave } = useEmployee();
  const { toast, show, close } = useToast();

  const [type, setType] = useState<LeaveTypeKey | "">("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [duration, setDuration] = useState<LeaveDuration>("full");
  const [segments, setSegments] = useState<Record<string, Omit<LeaveDaySegment, "date">>>({});
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const [statusFilter, setStatusFilter] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<LeaveRequest | null>(null);

  const selectedType = leaveTypes.find((t) => t.key === type);
  const rangeValid = !!startDate && !!endDate && endDate >= startDate;
  const rangeDates = useMemo(() => (rangeValid ? eachDate(startDate, endDate) : []), [rangeValid, startDate, endDate]);

  const segmentList = (): LeaveDaySegment[] =>
    rangeDates.map((date) => ({ date, length: segments[date]?.length ?? "full", half: segments[date]?.half ?? "first" }));

  const preview = rangeValid ? computeLeaveDays(startDate, endDate, duration, segmentList()) : 0;

  // ── stat cards derived from the history ──
  const totalBalance = leaveTypes.reduce((s, t) => s + t.remaining, 0);
  const pendingDays = leaves.filter((l) => l.status === "pending").reduce((s, l) => s + l.days, 0);
  const approvedDays = leaves.filter((l) => l.status === "approved").reduce((s, l) => s + l.days, 0);

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (!type) e.type = "Select a leave type";
    if (!startDate) e.startDate = "Start date is required";
    if (!endDate) e.endDate = "End date is required";
    if (startDate && endDate && endDate < startDate) e.endDate = "End date must be on or after the start date";
    if (!e.startDate && !e.endDate) {
      const days = computeLeaveDays(startDate, endDate, duration, segmentList());
      if (days === 0) e.endDate = "The selected dates have no working days";
      else if (selectedType && days > selectedType.remaining) {
        e.type = `Only ${selectedType.remaining} ${selectedType.remaining === 1 ? "day" : "days"} remaining for ${selectedType.label}`;
      }
      const overlap = leaves.some(
        (l) => (l.status === "pending" || l.status === "approved") && startDate <= l.endDate && endDate >= l.startDate
      );
      if (overlap && !e.endDate) e.startDate = "You already have leave on some of these dates";
    }
    if (reason.trim().length < 5) e.reason = "Please describe the reason (at least 5 characters)";
    return e;
  };

  const submit = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0 || !type) return;
    applyLeave({ type, startDate, endDate, duration, segments: duration === "custom" ? segmentList() : [], reason: reason.trim() });
    show("Leave request submitted and is pending approval");
    setType("");
    setStartDate("");
    setEndDate("");
    setDuration("full");
    setSegments({});
    setReason("");
    setErrors({});
  };

  const filtered = leaves.filter((l) => statusFilter === "all" || l.status === statusFilter);

  const columns: Column<LeaveRequest>[] = [
    {
      key: "type",
      header: "Leave type",
      cell: (l) => (
        <span className="inline-flex items-center gap-2.5 font-medium text-gray-800">
          <span className={`w-6 h-6 rounded-md flex items-center justify-center ${typeIcon[l.type].tone}`}>{typeIcon[l.type].icon}</span>
          {typeLabel[l.type]}
        </span>
      ),
    },
    { key: "range", header: "Date range", cell: (l) => <span className="text-gray-500 text-[12px]">{formatDateRange(l.startDate, l.endDate)}</span> },
    { key: "duration", header: "Duration", cell: (l) => formatDays(l.days) },
    { key: "status", header: "Status", cell: (l) => <PayrollStatusBadge status={l.status} /> },
    {
      key: "cancel",
      header: "",
      cellClassName: "w-8 text-right",
      cell: (l) =>
        l.status === "pending" ? (
          <button
            type="button"
            onClick={() => setCancelTarget(l)}
            aria-label={`Cancel ${typeLabel[l.type]} request`}
            className="text-red-400 hover:text-red-600"
          >
            <XIcon size={14} />
          </button>
        ) : null,
    },
  ];

  return (
    <EmployeeShell activePath="/employee/leave" title="Leave Management">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          variant="inline"
          label="Total balance"
          value={formatDays(totalBalance)}
          icon={<WalletIcon size={18} />}
          badge={{ text: "Quarterly Basis", tone: "purple" }}
        />
        <StatCard variant="inline" label="Pending approval" value={formatDays(pendingDays)} icon={<ClockIcon size={18} />} iconTone="amber" />
        <StatCard variant="inline" label="Approved" value={formatDays(approvedDays)} icon={<CheckCircleIcon size={18} />} iconTone="blue" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[400px_1fr] gap-5 mt-5 items-start">
        {/* Apply leave */}
        <div className="space-y-4">
          <section className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900">Apply Leave</h2>
              <span className="px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-gray-500 bg-gray-100 rounded">New request</span>
            </div>

            <div className="space-y-4">
              <SelectInput
                label="Leave Type"
                value={type}
                onChange={(v) => setType(v as LeaveTypeKey | "")}
                options={leaveTypes.map((t) => ({ value: t.key, label: t.label }))}
                placeholder="Select leave type"
                error={errors.type}
                hint={
                  selectedType && (
                    <span className="px-2 py-0.5 text-[10px] font-medium text-sky-700 bg-sky-50 rounded">
                      {selectedType.remaining} {selectedType.remaining === 1 ? "Leave" : "Leaves"} remaining
                    </span>
                  )
                }
              />

              <div className="grid grid-cols-2 gap-3">
                <DateField label="Start Date" value={startDate} onChange={setStartDate} error={errors.startDate} />
                <DateField label="End Date" value={endDate} onChange={setEndDate} min={startDate || undefined} error={errors.endDate} />
              </div>

              <div className="space-y-2">
                <RadioCards
                  label="Leave Duration"
                  value={duration === "custom" ? ("" as LeaveDuration) : duration}
                  onChange={(v) => setDuration(v)}
                  options={[
                    { value: "full", label: "Full Day" },
                    { value: "half", label: "Half Day" },
                  ]}
                />
                <label
                  className={`flex items-center gap-2.5 px-3 py-2.5 text-[13px] border rounded-lg cursor-pointer transition-colors ${
                    duration === "custom" ? "border-brand-300 bg-brand-50 text-brand-800" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="Leave Duration"
                    checked={duration === "custom"}
                    onChange={() => setDuration("custom")}
                    className="w-3.5 h-3.5 accent-brand-600"
                  />
                  Custom (Different for specific dates)
                </label>
              </div>

              {duration === "custom" && (
                <div>
                  <p className="text-[12px] font-medium text-gray-700 mb-2">Set duration for each date</p>
                  {rangeDates.length === 0 ? (
                    <p className="text-xs text-gray-400 rounded-lg border border-dashed border-gray-200 px-3 py-4">
                      Pick a valid start and end date to set the duration per day.
                    </p>
                  ) : (
                    <ul className="rounded-lg border border-gray-100 divide-y divide-gray-100 max-h-56 overflow-y-auto">
                      {rangeDates.map((d) => {
                        const off = isWeekend(d) ? "Weekend" : holidayOn(d)?.name;
                        const seg = segments[d] ?? { length: "full" as const, half: "first" as const };
                        return (
                          <li key={d} className="flex items-center gap-3 px-3 py-2">
                            <span className="text-[12px] text-gray-500 w-20 shrink-0">{rowLabel(d)}</span>
                            {off ? (
                              <span className="text-[11px] text-gray-400">{off} — not counted</span>
                            ) : (
                              <>
                                <select
                                  value={seg.length}
                                  aria-label={`Duration for ${rowLabel(d)}`}
                                  onChange={(e) => setSegments((s) => ({ ...s, [d]: { ...seg, length: e.target.value as "full" | "half" } }))}
                                  className={`text-[11px] rounded-md border px-2 py-1 focus:outline-none ${
                                    seg.length === "full" ? "bg-green-50 border-green-200 text-green-700" : "bg-amber-50 border-amber-200 text-amber-700"
                                  }`}
                                >
                                  <option value="full">Full Day</option>
                                  <option value="half">Half Day</option>
                                </select>
                                {seg.length === "half" && (
                                  <select
                                    value={seg.half}
                                    aria-label={`Half for ${rowLabel(d)}`}
                                    onChange={(e) => setSegments((s) => ({ ...s, [d]: { ...seg, half: e.target.value as "first" | "second" } }))}
                                    className="text-[11px] rounded-md border border-gray-200 px-2 py-1 text-gray-700 focus:outline-none"
                                  >
                                    <option value="first">First Half</option>
                                    <option value="second">Second Half</option>
                                  </select>
                                )}
                              </>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}

              {rangeValid && (
                <p className="text-xs text-gray-500">
                  Total: <span className="font-semibold text-gray-800">{formatDays(preview)}</span>
                </p>
              )}

              <TextAreaField
                label="Reason"
                value={reason}
                onChange={setReason}
                placeholder="Briefly describe the reason for your leave..."
                rows={4}
                error={errors.reason}
              />

              <button
                type="button"
                onClick={submit}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors"
              >
                <CalendarIcon size={15} />
                Apply Leave
              </button>
            </div>
          </section>

          <section className="rounded-2xl bg-gradient-to-br from-brand-700 to-brand-500 text-white p-5">
            <p className="text-sm font-semibold">Policy Update</p>
            <p className="text-[11px] text-white/80 mt-1.5 max-w-[260px]">{LEAVE_POLICY_NOTE}</p>
          </section>
        </div>

        {/* History */}
        <section className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] min-w-0">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <h2 className="text-base font-semibold text-gray-900">Leave History</h2>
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
            rowKey={(l) => l.id}
            pageSize={showAll ? 100 : 5}
            hideFooter
            emptyMessage="No leave requests match this filter."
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
      </div>

      <ConfirmDialog
        open={cancelTarget !== null}
        title="Cancel leave request"
        message={
          cancelTarget
            ? `Cancel your ${typeLabel[cancelTarget.type]} request for ${formatDateRange(cancelTarget.startDate, cancelTarget.endDate)}? The days will be returned to your balance.`
            : ""
        }
        confirmLabel="Cancel request"
        onConfirm={() => {
          if (cancelTarget) {
            cancelLeave(cancelTarget.id);
            show("Leave request cancelled");
          }
          setCancelTarget(null);
        }}
        onCancel={() => setCancelTarget(null)}
      />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </EmployeeShell>
  );
}
