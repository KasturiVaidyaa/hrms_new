"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SearchIcon, BellIcon, SettingsIcon, HelpIcon } from "../icons";
import RoleToggle from "./role-toggle";
import type { Role } from "@/lib/role";

export interface TopBarUser {
  name: string;
  role: string;
  initials: string;
  /** When set, the name/avatar becomes a link (e.g. to the profile page). */
  href?: string;
}

export interface TopBarNotification {
  id: string;
  title: string;
  time: string;
}

export interface TopBarProps {
  /** Shows a page title on the left instead of the search box. */
  title?: string;
  search?: {
    placeholder: string;
    value?: string;
    onChange?: (value: string) => void;
  };
  user?: TopBarUser;
  settingsHref?: string;
  /** When given, the bell opens a popover with these items. */
  notifications?: TopBarNotification[];
  /** When given, the help button opens a popover with this text. */
  helpText?: string;
  /** Current view; shows the mock Admin | Employee toggle for local testing. */
  role?: Role;
}

// TODO: replace with the signed-in user once auth exists.
const defaultUser: TopBarUser = { name: "Emma Doe", role: "HR", initials: "ED", href: "/profile" };

function IconPopover({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
      >
        {icon}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl border border-gray-200 shadow-lg z-40 p-3">
          {children}
        </div>
      )}
    </div>
  );
}

export default function TopBar({
  title,
  search = { placeholder: "Search record..." },
  user = defaultUser,
  settingsHref = "/settings",
  notifications,
  helpText,
  role,
}: TopBarProps) {
  const userBlock = (
    <>
      <div className="text-right leading-tight">
        <p className="text-[13px] font-semibold text-gray-800">{user.name}</p>
        <p className="text-[11px] text-gray-400">{user.role}</p>
      </div>
      <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-semibold">
        {user.initials}
      </div>
    </>
  );

  return (
    <header className="hidden lg:flex items-center justify-between gap-6 h-16 px-8 bg-white/70 border-b border-gray-100 shrink-0">
      {title ? (
        <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
      ) : (
        <div className="relative w-full max-w-md">
          <SearchIcon
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="text"
            placeholder={search.placeholder}
            aria-label={search.placeholder}
            value={search.value}
            onChange={search.onChange ? (e) => search.onChange!(e.target.value) : undefined}
            className="w-full pl-10 pr-3 py-2 text-sm rounded-xl bg-brand-50/60 border border-transparent placeholder-gray-400 text-gray-800 focus:outline-none focus:bg-white focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20 transition"
          />
        </div>
      )}

      <div className="flex items-center gap-1 shrink-0">
        {role && <RoleToggle role={role} />}
        {notifications ? (
          <IconPopover label="Notifications" icon={<BellIcon size={18} />}>
            <p className="text-xs font-semibold text-gray-800 mb-2">Notifications</p>
            <ul className="divide-y divide-gray-100">
              {notifications.map((n) => (
                <li key={n.id} className="py-2">
                  <p className="text-[13px] text-gray-800">{n.title}</p>
                  <p className="text-[11px] text-gray-400">{n.time}</p>
                </li>
              ))}
            </ul>
          </IconPopover>
        ) : (
          <button type="button" aria-label="Notifications" className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
            <BellIcon size={18} />
          </button>
        )}
        <Link href={settingsHref} aria-label="Settings" className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
          <SettingsIcon size={18} />
        </Link>
        {helpText ? (
          <IconPopover label="Help" icon={<HelpIcon size={18} />}>
            <p className="text-xs font-semibold text-gray-800 mb-1">Need help?</p>
            <p className="text-[13px] text-gray-600">{helpText}</p>
          </IconPopover>
        ) : (
          <button type="button" aria-label="Help" className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
            <HelpIcon size={18} />
          </button>
        )}
        {user.href ? (
          <Link href={user.href} aria-label="My profile" className="flex items-center gap-2.5 ml-3 pl-3 rounded-lg hover:bg-gray-50 py-1 pr-1 transition-colors">
            {userBlock}
          </Link>
        ) : (
          <div className="flex items-center gap-2.5 ml-3 pl-3">{userBlock}</div>
        )}
      </div>
    </header>
  );
}
