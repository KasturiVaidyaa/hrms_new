"use client";

import React, { useState, useMemo } from "react";
import SettingsHeader from "./settings-header";
import SettingsCard from "./settings-card";
import { settingsSections } from "./settings-data";
import type { SettingsCardData } from "./types";

function filterSections(sections: SettingsCardData[], query: string): SettingsCardData[] {
  const q = query.toLowerCase().trim();
  if (!q) return sections;

  return sections
    .map((section) => {
      const titleMatches = section.title.toLowerCase().includes(q);
      const filteredRows = section.rows.filter(
        (row) =>
          row.label.toLowerCase().includes(q) ||
          row.info.toLowerCase().includes(q)
      );

      // If the title matches, show all rows; otherwise show matching rows only
      if (titleMatches) return section;
      if (filteredRows.length > 0) {
        return { ...section, rows: filteredRows };
      }
      return null;
    })
    .filter((s): s is SettingsCardData => s !== null);
}

export default function SettingsContent() {
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(
    () => filterSections(settingsSections, searchQuery),
    [searchQuery]
  );

  // Map sections by title for grid placement
  const organisation = filtered.find((s) => s.title === "Organisation");
  const myEmployees = filtered.find((s) => s.title === "My Employees");
  const paymentConfigs = filtered.find((s) => s.title === "Payment configs");
  const customisations = filtered.find((s) => s.title === "Customisations");
  const subscription = filtered.find((s) => s.title === "Subscription");

  const hasResults = filtered.length > 0;

  return (
    <div className="px-6 py-6 lg:px-10 lg:py-8 max-w-6xl">
      <SettingsHeader searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {!hasResults && (
        <div className="text-center py-16">
          <p className="text-sm text-gray-400">No settings match your search.</p>
        </div>
      )}

      {hasResults && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Row 1: Organisation + My Employees */}
          {organisation && (
            <div className="lg:col-span-1">
              <SettingsCard card={organisation} />
            </div>
          )}
          {myEmployees && (
            <div className="lg:col-span-1">
              <SettingsCard card={myEmployees} />
            </div>
          )}

          {/* Row 2: Payment configs (left) + Customisations & Subscription stacked (right) */}
          {paymentConfigs && (
            <div className="lg:col-span-1">
              <SettingsCard card={paymentConfigs} />
            </div>
          )}
          {(customisations || subscription) && (
            <div className="lg:col-span-1 flex flex-col gap-5">
              {customisations && <SettingsCard card={customisations} />}
              {subscription && <SettingsCard card={subscription} />}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

