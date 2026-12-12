import type { ReactNode } from "react";
import { badgeBase } from "@/lib/ui";

export type PillTone = "green" | "amber" | "red" | "gray" | "blue" | "forest";

const TONES: Record<PillTone, string> = {
  green: "border-leaf-500/30 bg-leaf-100 text-forest-800",
  amber: "border-amber-300/60 bg-amber-50 text-amber-800",
  red: "border-red-200 bg-red-50 text-red-700",
  gray: "border-sand-200 bg-sand-100 text-charcoal/70",
  blue: "border-sky-200 bg-sky-50 text-sky-800",
  forest: "border-forest-800 bg-forest-800 text-white",
};

export function Pill({
  children,
  tone = "gray",
  className = "",
}: {
  children: ReactNode;
  tone?: PillTone;
  className?: string;
}) {
  return <span className={`${badgeBase} ${TONES[tone]} ${className}`}>{children}</span>;
}
