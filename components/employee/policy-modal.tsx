"use client";

import React from "react";
import Modal from "@/components/organisation/modal";
import { ATTENDANCE_POLICY, LEAVE_POLICY } from "./employee.mock";

interface PolicyModalProps {
  kind: "leave" | "attendance" | null;
  onClose: () => void;
}

export default function PolicyModal({ kind, onClose }: PolicyModalProps) {
  const lines = kind === "leave" ? LEAVE_POLICY : ATTENDANCE_POLICY;
  return (
    <Modal
      open={kind !== null}
      onClose={onClose}
      title={kind === "leave" ? "Leave Policy" : "Attendance Policy"}
      footer={
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
          Got it
        </button>
      }
    >
      <ul className="space-y-2.5 list-disc pl-5 text-sm text-gray-700">
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </Modal>
  );
}
