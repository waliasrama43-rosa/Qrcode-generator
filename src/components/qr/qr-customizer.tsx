"use client";

import { Input } from "@/components/ui/input";
import type { QROptions, EyeShape, BodyShape, Tier } from "./types";

interface QRCustomizerProps {
  options: QROptions;
  onChange: (options: Partial<QROptions>) => void;
  tier: Tier;
}

const eyeShapes: { value: EyeShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "circle", label: "Circle" },
  { value: "leaf", label: "Leaf" },
];

const bodyShapes: { value: BodyShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "circle", label: "Circle" },
  { value: "diamond", label: "Diamond" },
];

export function QRCustomizer({ options, onChange, tier }: QRCustomizerProps) {
  const isPremium = tier === "sosmed" || tier === "office";

  return (
    <div className="space-y-6">
      {/* Content Input */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
          QR Content
        </label>
        <Input
          value={options.value}
          onChange={(e) => onChange({ value: e.target.value })}
          placeholder="Enter URL or text..."
        />
      </div>

      {/* Colors */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Colors
        </label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="mb-1 block text-xs text-gray-500 dark:text-gray-400">
              Foreground
            </span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={options.fgColor}
                onChange={(e) => onChange({ fgColor: e.target.value })}
                className="h-8 w-8 cursor-pointer rounded border border-gray-300 dark:border-gray-600"
              />
              <Input
                value={options.fgColor}
                onChange={(e) => onChange({ fgColor: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
          </div>
          <div>
            <span className="mb-1 block text-xs text-gray-500 dark:text-gray-400">
              Background
            </span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={options.bgColor}
                onChange={(e) => onChange({ bgColor: e.target.value })}
                className="h-8 w-8 cursor-pointer rounded border border-gray-300 dark:border-gray-600"
              />
              <Input
                value={options.bgColor}
                onChange={(e) => onChange({ bgColor: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Gradient - Premium */}
      <div className={!isPremium ? "pointer-events-none opacity-50" : ""}>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Gradient
          </label>
          {!isPremium && (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
              Sosmed+
            </span>
          )}
        </div>
        <div className="space-y-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={options.gradient.enabled}
              onChange={(e) =>
                onChange({
                  gradient: { ...options.gradient, enabled: e.target.checked },
                })
              }
              className="h-4 w-4 rounded border-gray-300"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Enable gradient
            </span>
          </label>
          {options.gradient.enabled && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="mb-1 block text-xs text-gray-500 dark:text-gray-400">
                  Start
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={options.gradient.startColor}
                    onChange={(e) =>
                      onChange({
                        gradient: {
                          ...options.gradient,
                          startColor: e.target.value,
                        },
                      })
                    }
                    className="h-8 w-8 cursor-pointer rounded border border-gray-300 dark:border-gray-600"
                  />
                  <Input
                    value={options.gradient.startColor}
                    onChange={(e) =>
                      onChange({
                        gradient: {
                          ...options.gradient,
                          startColor: e.target.value,
                        },
                      })
                    }
                    className="h-8 text-xs"
                  />
                </div>
              </div>
              <div>
                <span className="mb-1 block text-xs text-gray-500 dark:text-gray-400">
                  End
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={options.gradient.endColor}
                    onChange={(e) =>
                      onChange({
                        gradient: {
                          ...options.gradient,
                          endColor: e.target.value,
                        },
                      })
                    }
                    className="h-8 w-8 cursor-pointer rounded border border-gray-300 dark:border-gray-600"
                  />
                  <Input
                    value={options.gradient.endColor}
                    onChange={(e) =>
                      onChange({
                        gradient: {
                          ...options.gradient,
                          endColor: e.target.value,
                        },
                      })
                    }
                    className="h-8 text-xs"
                  />
                </div>
              </div>
              <div className="col-span-2">
                <span className="mb-1 block text-xs text-gray-500 dark:text-gray-400">
                  Direction
                </span>
                <select
                  value={options.gradient.direction}
                  onChange={(e) =>
                    onChange({
                      gradient: {
                        ...options.gradient,
                        direction: e.target.value as "horizontal" | "vertical" | "diagonal",
                      },
                    })
                  }
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                >
                  <option value="horizontal">Horizontal</option>
                  <option value="vertical">Vertical</option>
                  <option value="diagonal">Diagonal</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Eye Shape - Premium (custom shapes coming soon) */}
      <div className="pointer-events-none opacity-50">
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Eye Shape
          </label>
          <span className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
            Coming soon
          </span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
          Custom eye shapes will be available in a future update.
        </p>
        <div className="grid grid-cols-4 gap-2">
          {eyeShapes.map((shape) => (
            <button
              key={shape.value}
              disabled
              className={`rounded-md border p-2 text-xs transition-colors ${
                options.eyeShape === shape.value
                  ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                  : "border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-400"
              }`}
            >
              {shape.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body Shape - Premium (custom shapes coming soon) */}
      <div className="pointer-events-none opacity-50">
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Body Shape
          </label>
          <span className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
            Coming soon
          </span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
          Custom body shapes will be available in a future update.
        </p>
        <div className="grid grid-cols-4 gap-2">
          {bodyShapes.map((shape) => (
            <button
              key={shape.value}
              disabled
              className={`rounded-md border p-2 text-xs transition-colors ${
                options.bodyShape === shape.value
                  ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                  : "border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-400"
              }`}
            >
              {shape.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error Correction Level */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Error Correction
        </label>
        <select
          value={options.errorCorrectionLevel}
          onChange={(e) =>
            onChange({
              errorCorrectionLevel: e.target.value as "L" | "M" | "Q" | "H",
            })
          }
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
        >
          <option value="L">Low (7%)</option>
          <option value="M">Medium (15%)</option>
          <option value="Q">Quartile (25%)</option>
          <option value="H">High (30%)</option>
        </select>
      </div>
    </div>
  );
}
