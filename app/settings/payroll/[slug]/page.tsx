import React from "react";
import { notFound } from "next/navigation";
import PayrollSettingsComingSoon from "@/components/payroll-settings/coming-soon";
import { COMING_SOON_ITEMS } from "@/components/payroll-settings/payroll-settings-nav";

// Tax details, Salary templates, Reporting tags and Loans and advances have no design yet.
export function generateStaticParams() {
  return COMING_SOON_ITEMS.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = COMING_SOON_ITEMS.find((i) => i.slug === slug);
  return { title: `${item?.label ?? "Payroll"} — Payroll settings — HRMS` };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = COMING_SOON_ITEMS.find((i) => i.slug === slug);
  if (!item) notFound();
  return <PayrollSettingsComingSoon title={item.label} />;
}
