"use client";

import React from "react";
import Link from "next/link";
import { SearchIcon, BellIcon, SettingsIcon, HelpIcon } from "../icons";

// TODO: replace with the signed-in user once auth exists.
const currentUser = { name: "Emma Doe", role: "HR" };

export default function TopBar() {
  return (
    <header className="hidden lg:flex items-center justify-between gap-6 h-16 px-8 bg-white/70 border-b border-gray-100 shrink-0">
      <div className="relative w-full max-w-md">
        <SearchIcon
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />
        <input
          type="text"
          placeholder="Search record..."
          aria-label="Search records"
          className="w-full pl-10 pr-3 py-2 text-sm rounded-xl bg-brand-50/60 border border-transparent placeholder-gray-400 text-gray-800 focus:outline-none focus:bg-white focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20 transition"
        />
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button type="button" aria-label="Notifications" className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
          <BellIcon size={18} />
        </button>
        <Link href="/settings" aria-label="Settings" className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
          <SettingsIcon size={18} />
        </Link>
        <button type="button" aria-label="Help" className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
          <HelpIcon size={18} />
        </button>
        <div className="flex items-center gap-2.5 ml-3 pl-3">
          <div className="text-right leading-tight">
            <p className="text-[13px] font-semibold text-gray-800">{currentUser.name}</p>
            <p className="text-[11px] text-gray-400">{currentUser.role}</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-semibold">
            ED
          </div>
        </div>
      </div>
    </header>
  );
}
