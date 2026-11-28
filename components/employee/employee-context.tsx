"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  EMPLOYEE_PROFILE,
  LEAVE_TYPES,
  MOCK_TODAY,
  SEED_ACTIVITY,
  SEED_ANNOUNCEMENTS,
  SEED_COMPOFF,
  SEED_DOCUMENTS,
  SEED_LEAVES,
  SEED_REGULARIZATION,
  SEED_WFH,
} from "./employee.mock";
import { computeLeaveDays, formatDays, getAttendance } from "./employee.utils";
import { formatMonthDay, formatTime12 } from "@/lib/format";
import type {
  ActivityItem,
  Announcement,
  AttendanceRecord,
  CompOffRequest,
  EmployeeDocument,
  EmployeeProfile,
  LeaveDaySegment,
  LeaveDuration,
  LeaveRequest,
  LeaveTypeInfo,
  LeaveTypeKey,
  RegularizationRequest,
  WfhRequest,
} from "./employee.types";

export interface ClockState {
  status: "idle" | "in" | "out";
  /** First clock-in of the day (ms epoch). */
  firstIn: number | null;
  /** Start of the running session (ms epoch). */
  sessionStart: number | null;
  accumulatedMs: number;
  lastOut: number | null;
}

export interface LeaveInput {
  type: LeaveTypeKey;
  startDate: string;
  endDate: string;
  duration: LeaveDuration;
  segments: LeaveDaySegment[];
  reason: string;
}

type NewRequest<T> = Omit<T, "id" | "appliedOn" | "status">;

interface EmployeeContextValue {
  today: string;
  profile: EmployeeProfile;
  updateProfile: (patch: Partial<EmployeeProfile>) => void;
  markPasswordChanged: () => void;

  clock: ClockState;
  clockIn: () => void;
  clockOut: () => void;
  /** Total worked today in minutes at the given moment. */
  workedMinutes: (nowMs: number) => number;

  attendanceFor: (iso: string) => AttendanceRecord | null;

  leaves: LeaveRequest[];
  leaveTypes: LeaveTypeInfo[];
  applyLeave: (input: LeaveInput) => void;
  cancelLeave: (id: string) => void;

  wfh: WfhRequest[];
  regularization: RegularizationRequest[];
  compOff: CompOffRequest[];
  addWfh: (r: NewRequest<WfhRequest>) => void;
  addRegularization: (r: NewRequest<RegularizationRequest>) => void;
  addCompOff: (r: NewRequest<CompOffRequest>) => void;

  documents: EmployeeDocument[];
  uploadDocument: (id: string, file: File) => void;
  removeDocument: (id: string) => void;

  announcements: Announcement[];
  activity: ActivityItem[];
}

const EmployeeContext = createContext<EmployeeContextValue | null>(null);

let idCounter = 0;
const nextId = (prefix: string) => `${prefix}-${Date.now()}-${idCounter++}`;

export function EmployeeProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<EmployeeProfile>(EMPLOYEE_PROFILE);
  const [clock, setClock] = useState<ClockState>({
    status: "idle",
    firstIn: null,
    sessionStart: null,
    accumulatedMs: 0,
    lastOut: null,
  });
  const [extraAttendance, setExtraAttendance] = useState<Record<string, AttendanceRecord>>({});
  const [leaves, setLeaves] = useState<LeaveRequest[]>(SEED_LEAVES);
  const [leaveTypes, setLeaveTypes] = useState<LeaveTypeInfo[]>(LEAVE_TYPES);
  const [wfh, setWfh] = useState<WfhRequest[]>(SEED_WFH);
  const [regularization, setRegularization] = useState<RegularizationRequest[]>(SEED_REGULARIZATION);
  const [compOff, setCompOff] = useState<CompOffRequest[]>(SEED_COMPOFF);
  const [documents, setDocuments] = useState<EmployeeDocument[]>(SEED_DOCUMENTS);
  const [activity, setActivity] = useState<ActivityItem[]>(SEED_ACTIVITY);

  const pushActivity = useCallback(
    (item: Omit<ActivityItem, "id" | "timeLabel">) =>
      setActivity((prev) => [{ ...item, id: nextId("ac"), timeLabel: "Just now" }, ...prev]),
    []
  );

  const updateProfile = useCallback(
    (patch: Partial<EmployeeProfile>) => setProfile((p) => ({ ...p, ...patch })),
    []
  );
  const markPasswordChanged = useCallback(
    () => setProfile((p) => ({ ...p, passwordUpdated: "just now" })),
    []
  );

  // ── clock ──
  const clockIn = useCallback(() => {
    const now = Date.now();
    setClock((c) => ({
      ...c,
      status: "in",
      firstIn: c.firstIn ?? now,
      sessionStart: now,
    }));
  }, []);

  const clockOut = useCallback(() => {
    if (clock.status !== "in" || clock.sessionStart === null || clock.firstIn === null) return;
    const now = Date.now();
    const accumulatedMs = clock.accumulatedMs + (now - clock.sessionStart);
    const first = new Date(clock.firstIn);
    const out = new Date(now);
    const record: AttendanceRecord = {
      date: MOCK_TODAY,
      checkIn: formatTime12(first.getHours(), first.getMinutes()),
      checkOut: formatTime12(out.getHours(), out.getMinutes()),
      totalMinutes: Math.floor(accumulatedMs / 60000),
      status: "present",
    };
    setExtraAttendance((prev) => ({ ...prev, [MOCK_TODAY]: record }));
    setClock({ ...clock, status: "out", sessionStart: null, accumulatedMs, lastOut: now });
    pushActivity({
      kind: "attendance",
      title: "Attendance marked",
      description: `Successfully clocked out for ${formatMonthDay(MOCK_TODAY).slice(0, 6)}`,
    });
  }, [clock, pushActivity]);

  const workedMinutes = useCallback(
    (nowMs: number) => {
      const running = clock.status === "in" && clock.sessionStart !== null ? nowMs - clock.sessionStart : 0;
      return Math.floor((clock.accumulatedMs + Math.max(0, running)) / 60000);
    },
    [clock]
  );

  const attendanceFor = useCallback(
    (iso: string) => getAttendance(iso, { extra: extraAttendance, leaves }),
    [extraAttendance, leaves]
  );

  // ── leave ──
  const applyLeave = useCallback(
    (input: LeaveInput) => {
      const days = computeLeaveDays(input.startDate, input.endDate, input.duration, input.segments);
      const request: LeaveRequest = {
        id: nextId("lv"),
        type: input.type,
        startDate: input.startDate,
        endDate: input.endDate,
        days,
        duration: input.duration,
        segments: input.duration === "custom" ? input.segments : undefined,
        reason: input.reason,
        appliedOn: MOCK_TODAY,
        status: "pending",
      };
      setLeaves((prev) => [request, ...prev]);
      setLeaveTypes((prev) => prev.map((t) => (t.key === input.type ? { ...t, remaining: t.remaining - days } : t)));
      const label = LEAVE_TYPES.find((t) => t.key === input.type)?.label ?? "Leave";
      pushActivity({ kind: "leave", title: "Leave applied", description: `Applied for ${label} (${formatDays(days).toLowerCase()})` });
    },
    [pushActivity]
  );

  const cancelLeave = useCallback(
    (id: string) => {
      const target = leaves.find((l) => l.id === id);
      if (!target || target.status !== "pending") return;
      setLeaves((prev) => prev.filter((l) => l.id !== id));
      setLeaveTypes((types) => types.map((t) => (t.key === target.type ? { ...t, remaining: t.remaining + target.days } : t)));
    },
    [leaves]
  );

  // ── requests ──
  const addWfh = useCallback(
    (r: NewRequest<WfhRequest>) =>
      setWfh((prev) => [{ ...r, id: nextId("wfh"), appliedOn: MOCK_TODAY, status: "pending" }, ...prev]),
    []
  );
  const addRegularization = useCallback(
    (r: NewRequest<RegularizationRequest>) =>
      setRegularization((prev) => [{ ...r, id: nextId("reg"), appliedOn: MOCK_TODAY, status: "pending" }, ...prev]),
    []
  );
  const addCompOff = useCallback(
    (r: NewRequest<CompOffRequest>) =>
      setCompOff((prev) => [{ ...r, id: nextId("co"), appliedOn: MOCK_TODAY, status: "pending" }, ...prev]),
    []
  );

  // ── documents ──
  const uploadDocument = useCallback((id: string, file: File) => {
    setDocuments((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        if (d.file?.url) URL.revokeObjectURL(d.file.url);
        return {
          ...d,
          uploadDate: MOCK_TODAY,
          status: "submitted",
          file: { name: file.name, type: file.type, size: file.size, url: URL.createObjectURL(file) },
        };
      })
    );
  }, []);

  const removeDocument = useCallback((id: string) => {
    setDocuments((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        if (d.file?.url) URL.revokeObjectURL(d.file.url);
        return { ...d, file: null, status: null, uploadDate: null };
      })
    );
  }, []);

  const value = useMemo<EmployeeContextValue>(
    () => ({
      today: MOCK_TODAY,
      profile,
      updateProfile,
      markPasswordChanged,
      clock,
      clockIn,
      clockOut,
      workedMinutes,
      attendanceFor,
      leaves,
      leaveTypes,
      applyLeave,
      cancelLeave,
      wfh,
      regularization,
      compOff,
      addWfh,
      addRegularization,
      addCompOff,
      documents,
      uploadDocument,
      removeDocument,
      announcements: SEED_ANNOUNCEMENTS,
      activity,
    }),
    [
      profile, updateProfile, markPasswordChanged, clock, clockIn, clockOut, workedMinutes, attendanceFor,
      leaves, leaveTypes, applyLeave, cancelLeave, wfh, regularization, compOff, addWfh, addRegularization,
      addCompOff, documents, uploadDocument, removeDocument, activity,
    ]
  );

  return <EmployeeContext.Provider value={value}>{children}</EmployeeContext.Provider>;
}

export function useEmployee(): EmployeeContextValue {
  const ctx = useContext(EmployeeContext);
  if (!ctx) throw new Error("useEmployee must be used inside <EmployeeProvider>");
  return ctx;
}
