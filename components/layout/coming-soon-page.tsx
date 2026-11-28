"use client";

import React from "react";
import Link from "next/link";
import AppShell from "@/components/app-shell";

interface ComingSoonPageProps {
  /** Sidebar item to highlight. */
  activePath: string;
  title: string;
  message?: string;
  /** Optional "back" link shown under the message. */
  backHref?: string;
  backLabel?: string;
}

/** Placeholder for admin pages that have no design yet, so no link ever 404s or shows a blank screen. */
export default function ComingSoonPage({
  activePath,
  title,
  message = "This page is under construction and will be available soon.",
  backHref,
  backLabel = "Go back",
}: ComingSoonPageProps) {
  return (
    <AppShell activePath={activePath} topBar={{ title }}>
      <div className="font-sans px-8 py-6 max-w-[1280px] mx-auto">
        <div className="rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] py-24 text-center">
          <p className="text-lg font-semibold text-gray-900">{title}</p>
          <p className="text-sm font-medium text-brand-700 mt-1">Coming soon</p>
          <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">{message}</p>
          {backHref && (
            <Link href={backHref} className="inline-block mt-5 text-sm font-medium text-brand-700 hover:text-brand-800">
              ← {backLabel}
            </Link>
          )}
        </div>
      </div>
    </AppShell>
  );
}
