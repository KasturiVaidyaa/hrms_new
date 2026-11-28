"use client";

import React from "react";
import Link from "next/link";
import { ChevronRightIcon } from "../icons";
import type { SettingRow } from "./types";

interface SettingRowItemProps {
  row: SettingRow;
}

const rowClasses = `
  w-full flex items-center justify-between px-4 py-2.5
  transition-colors duration-100 text-left
  border-b border-gray-100 last:border-b-0
  hover:bg-gray-50 focus-visible:bg-indigo-50 group
`;

/** Every row is a real link. Rows whose page is still a placeholder carry a "Coming soon" tag. */
export default function SettingRowItem({ row }: SettingRowItemProps) {
  return (
    <Link href={row.href ?? "/settings"} className={rowClasses}>
      <div className="min-w-0 flex-1">
        <span className="text-[13px] font-medium text-gray-800">{row.label}</span>
        <span
          className={`ml-2 text-[12px] ${
            row.incomplete
              ? "text-amber-600 font-medium"
              : "text-gray-400"
          }`}
        >
          {row.info}
        </span>
      </div>
      {row.comingSoon ? (
        <span className="text-[11px] text-gray-400 bg-gray-100 rounded-full px-2 py-0.5 shrink-0 ml-2">
          Coming soon
        </span>
      ) : (
        <ChevronRightIcon
          size={15}
          className="text-gray-300 group-hover:text-gray-500 transition-colors shrink-0 ml-2"
        />
      )}
    </Link>
  );
}
