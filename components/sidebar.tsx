"use client";

import React from "react";
import Link from "next/link";
import { CloseIcon } from "./icons";
import { ADMIN_NAV, EMPLOYEE_NAV, type NavItem } from "./layout/nav-config";
import RoleSwitch from "./layout/role-switch";

export type { NavItem };

export type SidebarVariant = "admin" | "employee";

interface SidebarProps {
  activePath: string;
  mobileOpen: boolean;
  onMobileClose: () => void;
  variant?: SidebarVariant;
}

// TODO: replace with the signed-in user once auth exists.
const footerUsers = {
  admin: { initial: "A", name: "Admin", email: "admin@company.in", tone: "bg-indigo-100 text-indigo-700" },
  employee: { initial: "JD", name: "John Doe", email: "john.doe@company.in", tone: "bg-brand-100 text-brand-700" },
};

export default function Sidebar({ activePath, mobileOpen, onMobileClose, variant = "admin" }: SidebarProps) {
  const navItems = variant === "employee" ? EMPLOYEE_NAV : ADMIN_NAV;
  const user = footerUsers[variant];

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
        <nav className="flex-1 py-3 px-3 overflow-y-auto" aria-label="Main navigation">
          <ul className="space-y-0.5">
            {navItems.map((item) => {
              const isActive = activePath === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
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
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${user.tone}`}>
              <span className="text-xs font-semibold">{user.initial}</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-800 truncate">{user.name}</p>
              <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
            </div>
          </div>
          <RoleSwitch target={variant === "employee" ? "admin" : "employee"} />
        </div>
      </aside>
    </>
  );
}
