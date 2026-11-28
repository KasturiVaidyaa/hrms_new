"use client";

import React from "react";
import Link from "next/link";
import {
  DashboardIcon,
  EmployeesIcon,
  AttendanceIcon,
  LeaveIcon,
  RequestsIcon,
  PayrollIcon,
  DocumentsIcon,
  AnnouncementIcon,
  ActivityLogsIcon,
  SettingsIcon,
  CloseIcon,
} from "./icons";

export interface NavItem {
  label: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  href: string;
}

const navItems: NavItem[] = [
  { label: "Dashboard", icon: DashboardIcon, href: "/" },
  { label: "Employees", icon: EmployeesIcon, href: "/employees" },
  { label: "Attendance", icon: AttendanceIcon, href: "/attendance" },
  { label: "Leave", icon: LeaveIcon, href: "/leave" },
  { label: "Requests", icon: RequestsIcon, href: "/requests" },
  { label: "Payroll", icon: PayrollIcon, href: "/payroll" },
  { label: "Documents", icon: DocumentsIcon, href: "/documents" },
  { label: "Announcement", icon: AnnouncementIcon, href: "/announcement" },
  { label: "Activity logs", icon: ActivityLogsIcon, href: "/activity-logs" },
  { label: "Settings", icon: SettingsIcon, href: "/settings" },
];

interface SidebarProps {
  activePath: string;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export default function Sidebar({ activePath, mobileOpen, onMobileClose }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={onMobileClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-full w-60 bg-white border-r border-gray-200
          flex flex-col transition-transform duration-200 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo area */}
        <div className="flex items-center justify-between h-14 px-5 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">HR</span>
            </div>
            <span className="text-sm font-semibold text-gray-800">HRMS</span>
          </div>
          <button
            onClick={onMobileClose}
            className="lg:hidden p-1 rounded hover:bg-gray-100 text-gray-500"
            aria-label="Close sidebar"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-3 px-3 overflow-y-auto">
          <ul className="space-y-0.5">
            {navItems.map((item) => {
              const isActive = activePath === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`
                      flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium
                      transition-colors duration-150
                      ${
                        isActive
                          ? "bg-brand-50 text-brand-700"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      }
                    `}
                  >
                    <Icon
                      size={18}
                      className={isActive ? "text-brand-600" : "text-gray-400"}
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer / user area */}
        <div className="border-t border-gray-100 px-4 py-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
              <span className="text-xs font-semibold text-indigo-700">A</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-800 truncate">Admin</p>
              <p className="text-[11px] text-gray-400 truncate">admin@company.in</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

