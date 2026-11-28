import React from "react";
import AppShell from "@/components/app-shell";
import SettingsContent from "@/components/settings/settings-content";

export const metadata = {
  title: "Settings — HRMS",
  description: "Manage your organisation, users, payroll setup and templates.",
};

export default function SettingsPage() {
  return (
    <AppShell activePath="/settings">
      <SettingsContent />
    </AppShell>
  );
}

