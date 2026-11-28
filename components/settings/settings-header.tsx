"use client";

import React from "react";
import { SearchIcon } from "../icons";

interface SettingsHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export default function SettingsHeader({ searchQuery, onSearchChange }: SettingsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Manage your organisation, users, payroll setup and templates.
        </p>
      </div>
      <div className="relative w-full sm:w-64 shrink-0">
        <SearchIcon
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />
        <input
          type="text"
          placeholder="Search settings…"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="
            w-full pl-9 pr-3 py-2 text-sm
            border border-gray-200 rounded-lg
            bg-white placeholder-gray-400 text-gray-800
            focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400
            transition-shadow duration-150
          "
        />
      </div>
    </div>
  );
}

