"use client";

import React from "react";
import Modal from "@/components/organisation/modal";
import { formatINR } from "@/lib/format";
import { downloadPayslipPdf, type PayslipData } from "./payroll.reports";
import { DownloadIcon } from "./payroll-icons";

interface PayslipModalProps {
  payslip: PayslipData | null;
  onClose: () => void;
}

function Lines({ title, lines, total, totalLabel }: { title: string; lines: { label: string; amount: number }[]; total: number; totalLabel: string }) {
  return (
    <div>
      <h3 className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">{title}</h3>
      <dl className="space-y-1.5">
        {lines.map((l) => (
          <div key={l.label} className="flex justify-between text-sm">
            <dt className="text-gray-600">{l.label}</dt>
            <dd className="text-gray-800 tabular-nums">{formatINR(l.amount)}</dd>
          </div>
        ))}
      </dl>
      <div className="flex justify-between text-sm font-semibold border-t border-gray-100 mt-2 pt-2">
        <span className="text-gray-700">{totalLabel}</span>
        <span className="text-gray-900 tabular-nums">{formatINR(total)}</span>
      </div>
    </div>
  );
}

export default function PayslipModal({ payslip, onClose }: PayslipModalProps) {
  return (
    <Modal
      open={payslip !== null}
      onClose={onClose}
      title={payslip ? `Payslip — ${payslip.period}` : "Payslip"}
      footer={
        payslip && (
          <>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => downloadPayslipPdf(payslip)}
              className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 inline-flex items-center gap-2"
            >
              <DownloadIcon size={15} />
              Download PDF
            </button>
          </>
        )
      }
    >
      {payslip && (
        <div className="space-y-5">
          <div>
            <p className="text-base font-semibold text-gray-900">{payslip.employeeName}</p>
            <p className="text-sm text-gray-500">
              {payslip.employeeId} · {payslip.department}
            </p>
          </div>
          <Lines title="Earnings" lines={payslip.earnings} total={payslip.gross} totalLabel="Gross pay" />
          <Lines title="Deductions" lines={payslip.deductions} total={payslip.totalDeductions} totalLabel="Total deductions" />
          <div className="flex justify-between items-center rounded-lg bg-brand-50 px-4 py-3">
            <span className="text-sm font-medium text-brand-700">Net pay</span>
            <span className="text-lg font-bold text-brand-700 tabular-nums">{formatINR(payslip.net)}</span>
          </div>
        </div>
      )}
    </Modal>
  );
}
