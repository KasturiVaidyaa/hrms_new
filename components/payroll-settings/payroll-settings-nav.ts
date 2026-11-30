export interface PayrollSettingsNavItem {
  label: string;
  slug: string;
  /** Has a built page. Others open a "Coming soon" page inside the same layout. */
  built: boolean;
}

export interface PayrollSettingsNavGroup {
  title: string;
  items: PayrollSettingsNavItem[];
}

export const PAYROLL_SETTINGS_BASE = "/settings/payroll";

export const PAYROLL_SETTINGS_NAV: PayrollSettingsNavGroup[] = [
  {
    title: "Tax and statutory",
    items: [
      { label: "Tax details", slug: "tax-details", built: false },
      { label: "Statutory components", slug: "statutory-components", built: true },
    ],
  },
  {
    title: "Pay setup",
    items: [
      { label: "Pay schedule", slug: "pay-schedule", built: true },
      { label: "Salary components", slug: "salary-components", built: true },
      { label: "Salary templates", slug: "salary-templates", built: false },
      { label: "Reporting tags", slug: "reporting-tags", built: false },
    ],
  },
  {
    title: "Controls and policies",
    items: [
      { label: "Run controls", slug: "run-controls", built: true },
      { label: "Claims and declarations", slug: "claims-and-declarations", built: true },
      { label: "Loans and advances", slug: "loans-and-advances", built: false },
    ],
  },
  {
    title: "Payments",
    items: [{ label: "Bank file templates", slug: "bank-file-templates", built: true }],
  },
];

export const COMING_SOON_ITEMS = PAYROLL_SETTINGS_NAV.flatMap((g) => g.items).filter((i) => !i.built);
