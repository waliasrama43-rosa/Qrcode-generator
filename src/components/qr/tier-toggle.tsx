"use client";

import { cn } from "@/lib/cn";
import type { Tier } from "./types";

interface TierToggleProps {
  tier: Tier;
  onTierChange: (tier: Tier) => void;
}

const tiers: { value: Tier; label: string; description: string }[] = [
  { value: "guest", label: "Guest", description: "Free" },
  { value: "sosmed", label: "Sosmed", description: "Rp 5-10K" },
  { value: "office", label: "Office", description: "Rp 15-25K" },
];

/**
 * Tier simulation toggle for the QR generator.
 *
 * NOTE (MVP by design): Tier gating is intentionally client-side only.
 * Per the PRD, all computation is client-side to maintain Rp 0 server cost.
 * Premium features are gated via CSS (pointer-events + opacity) rather than
 * server-side enforcement. For a production release beyond MVP, consider
 * adding server-side validation or watermarking on exports.
 */
export function TierToggle({ tier, onTierChange }: TierToggleProps) {
  return (
    <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-800">
      {tiers.map((t) => (
        <button
          key={t.value}
          onClick={() => onTierChange(t.value)}
          className={cn(
            "flex flex-col items-center rounded-md px-3 py-1.5 text-xs font-medium transition-all",
            tier === t.value
              ? "bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-gray-100"
              : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          )}
        >
          <span>{t.label}</span>
          <span className="text-[10px] opacity-70">{t.description}</span>
        </button>
      ))}
    </div>
  );
}
