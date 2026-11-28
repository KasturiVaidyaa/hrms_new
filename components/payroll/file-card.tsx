import React from "react";
import { PillBadge } from "./stat-card";
import { BankIcon, DownloadIcon, FileIcon, ShieldIcon, WalletIcon } from "./payroll-icons";
import type { FileCardData } from "./payroll.types";

const icons: Record<FileCardData["key"], React.ReactNode> = {
  payslips: <FileIcon size={18} />,
  esic: <ShieldIcon size={18} />,
  bank: <BankIcon size={18} />,
  epf: <WalletIcon size={18} />,
};

const iconTones: Record<FileCardData["key"], string> = {
  payslips: "bg-brand-50 text-brand-600",
  esic: "bg-green-50 text-green-600",
  bank: "bg-sky-50 text-sky-600",
  epf: "bg-brand-50 text-brand-600",
};

interface FileCardProps {
  card: FileCardData;
  onAction: () => void;
  disabled?: boolean;
}

export default function FileCard({ card, onAction, disabled }: FileCardProps) {
  return (
    <div className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-6 flex flex-col">
      <div className="flex items-start justify-between">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconTones[card.key]}`}>
          {icons[card.key]}
        </div>
        <PillBadge text={card.badge.text} tone={card.badge.tone} />
      </div>
      <h3 className="text-base font-semibold text-gray-900 mt-4">{card.title}</h3>
      <p className="text-xs text-gray-500 mt-0.5">{card.description}</p>
      <p className="mt-5">
        <span className="text-[28px] leading-none font-bold text-gray-900">{card.amount}</span>
        <span className="text-xs text-gray-500 ml-1.5">{card.amountSuffix}</span>
      </p>
      <p className="text-[11px] text-gray-400 mt-1.5">{card.detail}</p>
      <div className="flex items-center justify-between gap-3 mt-6 pt-1">
        <p className="text-[11px] text-gray-500">{card.format}</p>
        <button
          type="button"
          onClick={onAction}
          disabled={disabled}
          className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors inline-flex items-center gap-2 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <DownloadIcon size={15} />
          {card.action}
        </button>
      </div>
    </div>
  );
}
