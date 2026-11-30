import { SettingsCardData } from "./types";

const rawSections: SettingsCardData[] = [
  {
    title: "Organisation",
    rows: [
      { label: "Profile", info: "Name, email, timezone, address", href: "/settings/organisation/profile" },
      { label: "Branding", info: "Logo and colours", href: "/settings/organisation/branding" },
      { label: "Work locations", info: "4 locations", href: "/settings/organisation/work-locations" },
      { label: "AI integrations", info: "Incomplete", incomplete: true },
      { label: "Branches and shifts", info: "4 branches", href: "/settings/organisation/branches" },
      { label: "Branch admins", info: "4 admins", href: "/settings/organisation/branch-admins" },
      { label: "Roles", info: "6 roles", href: "/settings/organisation/roles" },
      { label: "Users", info: "12 users", href: "/settings/organisation/users" },
    ],
  },
  {
    title: "My Employees",
    rows: [
      { label: "Onboarding preferences", info: "3 fields" },
      { label: "Designations", info: "14 designations" },
      { label: "Departments", info: "8 departments" },
    ],
  },
  {
    title: "Payment configs",
    rows: [
      { label: "Pay schedule", info: "Monthly, last working day", href: "/settings/payroll/pay-schedule" },
      { label: "Statutory components", info: "PF, ESI, PT", href: "/settings/payroll/statutory-components" },
      { label: "Salary components", info: "14 components", href: "/settings/payroll/salary-components" },
      { label: "Run controls", info: "3 components", href: "/settings/payroll/run-controls" },
      { label: "Claims and declarations", info: "6 types", href: "/settings/payroll/claims-and-declarations" },
      { label: "Bank accounts", info: "1 account" },
      { label: "Bank file templates", info: "3 templates", href: "/settings/payroll/bank-file-templates" },
    ],
  },
  {
    title: "Customisations",
    rows: [
      { label: "Email templates", info: "9 templates" },
      { label: "Sender email preferences", info: "hr@company.in" },
      { label: "Salary templates", info: "3 templates" },
      { label: "PDF templates", info: "4 templates" },
      { label: "Reporting tags", info: "6 tags" },
    ],
  },
  {
    title: "Subscription",
    rows: [
      { label: "Plan and usage", info: "Business, 48 of 100 employees" },
      { label: "Billing history", info: "Invoices until Oct 2026" },
    ],
  },
];


/** "Pay schedule" -> "pay-schedule" */
export function settingSlug(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/**
 * Every row links somewhere. Rows without a built page point at /settings/<slug>,
 * a "Coming soon" placeholder, so no click ever 404s.
 */
export const settingsSections: SettingsCardData[] = rawSections.map((section) => ({
  ...section,
  rows: section.rows.map((row) =>
    row.href ? row : { ...row, href: `/settings/${settingSlug(row.label)}`, comingSoon: true }
  ),
}));

/** Rows that are placeholders, for the /settings/[slug] page. */
export const comingSoonRows = settingsSections.flatMap((s) =>
  s.rows.filter((r) => r.comingSoon).map((r) => ({ ...r, section: s.title, slug: settingSlug(r.label) }))
);
