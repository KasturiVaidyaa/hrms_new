"use client";

import React from "react";
import SettingRowItem from "./setting-row-item";
import type { SettingsCardData } from "./types";

interface SettingsCardProps {
  card: SettingsCardData;
}

export default function SettingsCard({ card }: SettingsCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100">
        <h3 className="text-[13px] font-semibold text-gray-500 uppercase tracking-wider">
          {card.title}
        </h3>
      </div>
      <div>
        {card.rows.map((row) => (
          <SettingRowItem key={row.label} row={row} />
        ))}
      </div>
    </div>
  );
}

