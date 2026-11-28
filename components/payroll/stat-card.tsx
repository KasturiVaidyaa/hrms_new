import React from "react";

type Tone = "green" | "amber" | "purple" | "gray";

const badgeTones: Record<Tone, string> = {
  green: "bg-green-50 text-green-700",
  amber: "bg-amber-50 text-amber-700",
  purple: "bg-brand-50 text-brand-700",
  gray: "bg-gray-100 text-gray-600",
};

export function PillBadge({ text, tone }: { text: string; tone: Tone }) {
  return (
    <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium whitespace-nowrap ${badgeTones[tone]}`}>
      {text}
    </span>
  );
}

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  /** Small icon rendered in a tinted tile (dashboard cards). */
  icon?: React.ReactNode;
  iconTone?: "purple" | "amber" | "blue";
  badge?: { text: string; tone: Tone };
  subtext?: React.ReactNode;
  /**
   * default – icon tile + label + big value (dashboard)
   * plain   – small uppercase label + value (wizard summary cards)
   * brand   – filled purple card
   * inline  – round icon beside label + value (employee Leave page)
   */
  variant?: "default" | "plain" | "brand" | "inline";
  valueClassName?: string;
  className?: string;
}

const iconTones = {
  purple: "bg-brand-50 text-brand-600",
  amber: "bg-amber-50 text-amber-500",
  blue: "bg-sky-50 text-sky-500",
};

export default function StatCard({
  label,
  value,
  icon,
  iconTone = "purple",
  badge,
  subtext,
  variant = "default",
  valueClassName = "",
  className = "",
}: StatCardProps) {
  if (variant === "brand") {
    return (
      <div className={`rounded-2xl bg-brand-600 text-white p-5 ${className}`}>
        {icon && (
          <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center mb-4">{icon}</div>
        )}
        <p className="text-[11px] font-medium uppercase tracking-wider text-white/75">{label}</p>
        <p className={`text-xl font-bold mt-1 ${valueClassName}`}>{value}</p>
        {subtext && <p className="text-xs text-white/75 mt-1">{subtext}</p>}
      </div>
    );
  }

  if (variant === "inline") {
    return (
      <div className={`rounded-xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] px-5 py-4 flex items-center gap-4 ${className}`}>
        {icon && (
          <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${iconTones[iconTone]}`}>{icon}</div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">{label}</p>
            {badge && <PillBadge text={badge.text} tone={badge.tone} />}
          </div>
          <p className={`text-2xl font-bold text-gray-900 mt-0.5 ${valueClassName}`}>{value}</p>
          {subtext && <p className="text-xs text-gray-500 mt-0.5">{subtext}</p>}
        </div>
      </div>
    );
  }

  if (variant === "plain") {
    return (
      <div className={`rounded-xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] px-5 py-4 ${className}`}>
        <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">{label}</p>
        <p className={`text-xl font-bold text-gray-900 mt-1 ${valueClassName}`}>{value}</p>
        {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
      </div>
    );
  }

  return (
    <div className={`rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        {icon ? (
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconTones[iconTone]}`}>{icon}</div>
        ) : (
          <span />
        )}
        {badge && <PillBadge text={badge.text} tone={badge.tone} />}
      </div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`text-2xl font-bold text-gray-900 mt-1 ${valueClassName}`}>{value}</p>
      {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
    </div>
  );
}
