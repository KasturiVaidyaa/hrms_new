"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ClaimCategoriesTab from "./claim-categories-tab";
import DeclarationsTab from "./declarations-tab";
import { PageHeader } from "./parts";

const TABS = [
  { key: "categories", label: "Claim categories" },
  { key: "declarations", label: "Declarations" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

/** Claims and declarations. The tab lives in the URL (?tab=categories | declarations) so refresh and Back keep it. */
export default function ClaimsContent() {
  const params = useSearchParams();
  const tab: TabKey = params.get("tab") === "declarations" ? "declarations" : "categories";

  return (
    <div>
      <PageHeader title="Claims and declarations" subtitle="Manage employee expense claims and income tax declarations." />

      <div className="flex gap-6 border-b border-gray-200 mb-5" role="tablist" aria-label="Claims and declarations">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/settings/payroll/claims-and-declarations?tab=${t.key}`}
            role="tab"
            aria-selected={tab === t.key}
            replace={false}
            scroll={false}
            className={`py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t.key ? "text-brand-700 border-brand-600" : "text-gray-500 border-transparent hover:text-gray-800"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {tab === "categories" ? <ClaimCategoriesTab /> : <DeclarationsTab />}
    </div>
  );
}
