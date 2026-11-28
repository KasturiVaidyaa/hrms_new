// Icons used by Step 5, re-exported from the shared payroll icon set where one exists.
import React from "react";
import {
  BankIcon,
  CheckIcon,
  DownloadIcon,
  FileIcon,
  GlobeIcon,
  MailIcon,
} from "./payroll-icons";

interface IconProps {
  className?: string;
  size?: number;
}

function Svg({ className = "", size = 16, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}

export const BranchIcon = (p: IconProps) => (
  <Svg {...p}><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></Svg>
);
export const LandmarkIcon = (p: IconProps) => (
  <Svg {...p}><path d="M3 21h18" /><path d="M5 21V10" /><path d="M19 21V10" /><path d="M9 21v-8" /><path d="M15 21v-8" /><path d="M2 10l10-7 10 7" /></Svg>
);
export const ReceiptIcon = (p: IconProps) => (
  <Svg {...p}><path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 1 1V2z" /><line x1="8" y1="8" x2="16" y2="8" /><line x1="8" y1="12" x2="16" y2="12" /></Svg>
);

export { BankIcon, CheckIcon, DownloadIcon, FileIcon, GlobeIcon, MailIcon };
