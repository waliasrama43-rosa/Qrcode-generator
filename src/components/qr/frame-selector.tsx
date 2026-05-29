"use client";

import { cn } from "@/lib/cn";
import { Input } from "@/components/ui/input";
import type { FrameStyle, Tier } from "./types";

interface FrameSelectorProps {
  frame: FrameStyle;
  frameColor: string;
  frameText: string;
  onFrameChange: (frame: FrameStyle) => void;
  onFrameColorChange: (color: string) => void;
  onFrameTextChange: (text: string) => void;
  tier: Tier;
}

const frames: { value: FrameStyle; label: string; icon: string }[] = [
  { value: "none", label: "None", icon: "O" },
  { value: "simple", label: "Simple", icon: "[]" },
  { value: "rounded", label: "Rounded", icon: "()" },
  { value: "badge", label: "Badge", icon: "<>" },
  { value: "banner", label: "Banner", icon: "==" },
  { value: "ticket", label: "Ticket", icon: "||" },
];

export function FrameSelector({
  frame,
  frameColor,
  frameText,
  onFrameChange,
  onFrameColorChange,
  onFrameTextChange,
  tier,
}: FrameSelectorProps) {
  const isPremium = tier === "sosmed" || tier === "office";

  return (
    <div className={!isPremium ? "pointer-events-none opacity-50" : ""}>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Frame
        </label>
        {!isPremium && (
          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
            Sosmed+
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {frames.map((f) => (
          <button
            key={f.value}
            onClick={() => onFrameChange(f.value)}
            className={cn(
              "flex flex-col items-center rounded-md border p-2 text-xs transition-colors",
              frame === f.value
                ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                : "border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400"
            )}
          >
            <span className="mb-1 text-lg">{f.icon}</span>
            <span>{f.label}</span>
          </button>
        ))}
      </div>

      {frame !== "none" && (
        <div className="mt-3 space-y-3">
          <div>
            <span className="mb-1 block text-xs text-gray-500 dark:text-gray-400">
              Frame Color
            </span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={frameColor}
                onChange={(e) => onFrameColorChange(e.target.value)}
                className="h-8 w-8 cursor-pointer rounded border border-gray-300 dark:border-gray-600"
              />
              <Input
                value={frameColor}
                onChange={(e) => onFrameColorChange(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
          </div>
          <div>
            <span className="mb-1 block text-xs text-gray-500 dark:text-gray-400">
              Frame Text
            </span>
            <Input
              value={frameText}
              onChange={(e) => onFrameTextChange(e.target.value)}
              placeholder="Scan Me"
              className="h-8 text-xs"
            />
          </div>
        </div>
      )}
    </div>
  );
}
