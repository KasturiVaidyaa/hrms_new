import React from "react";
import { getInitials } from "@/lib/format";

const palettes = [
  "bg-brand-100 text-brand-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-teal-100 text-teal-700",
];

function paletteFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return palettes[hash % palettes.length];
}

interface AvatarProps {
  name: string;
  size?: "sm" | "md";
}

// There are no employee photos yet, so the designs' round photos render as initials.
export default function Avatar({ name, size = "md" }: AvatarProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full font-semibold shrink-0 ${paletteFor(name)} ${
        size === "sm" ? "w-6 h-6 text-[10px]" : "w-8 h-8 text-xs"
      }`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}
