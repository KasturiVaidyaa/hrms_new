import React from "react";
import { PayrollSettingsProvider } from "@/components/payroll-settings/payroll-settings-context";
import PayrollSettingsFrame from "@/components/payroll-settings/payroll-settings-frame";

// Breadcrumb, title and sub-menu are shared by every Settings → Payroll page, and the
// provider keeps unsaved-to-API changes alive while you move between them.
export default function PayrollSettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <PayrollSettingsProvider>
      <PayrollSettingsFrame>{children}</PayrollSettingsFrame>
    </PayrollSettingsProvider>
  );
}
