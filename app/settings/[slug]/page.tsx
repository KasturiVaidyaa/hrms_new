import React from "react";
import { notFound } from "next/navigation";
import ComingSoonPage from "@/components/layout/coming-soon-page";
import { comingSoonRows } from "@/components/settings/settings-data";

// One placeholder page per Settings row that has no design yet.
export function generateStaticParams() {
  return comingSoonRows.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const row = comingSoonRows.find((r) => r.slug === slug);
  return { title: `${row?.label ?? "Settings"} — HRMS` };
}

export default async function SettingPlaceholderPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const row = comingSoonRows.find((r) => r.slug === slug);
  if (!row) notFound();

  return (
    <ComingSoonPage
      activePath="/settings"
      title={row.label}
      message={`${row.label} (${row.section}) will be configurable here soon.`}
      backHref="/settings"
      backLabel="Back to Settings"
    />
  );
}
