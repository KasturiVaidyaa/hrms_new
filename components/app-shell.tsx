"use client";

import React, { useState } from "react";
import Sidebar, { type SidebarVariant } from "./sidebar";
import { MenuIcon } from "./icons";
import TopBar, { type TopBarProps } from "./layout/top-bar";

interface AppShellProps {
  activePath: string;
  children: React.ReactNode;
  /** Which sidebar to show. Defaults to the admin sidebar. */
  variant?: SidebarVariant;
  /** Optional top bar customisation (page title / search / user). */
  topBar?: TopBarProps;
}

export default function AppShell({ activePath, children, variant = "admin", topBar }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50/80">
      <Sidebar
        activePath={activePath}
        variant={variant}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header bar */}
        <div className="lg:hidden flex items-center h-14 px-4 bg-white border-b border-gray-200 shrink-0">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
            aria-label="Open sidebar"
          >
            <MenuIcon size={22} />
          </button>
          <div className="flex items-center gap-2 ml-3">
            <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center">
              <span className="text-white text-[10px] font-bold">HR</span>
            </div>
            <span className="text-sm font-semibold text-gray-800">HRMS</span>
          </div>
        </div>

        {/* Desktop top bar */}
        <TopBar role={variant} {...topBar} />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
