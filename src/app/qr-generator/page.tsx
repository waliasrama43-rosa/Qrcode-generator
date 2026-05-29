"use client";

import { useState, useRef } from "react";
import { QRCustomizer } from "@/components/qr/qr-customizer";
import { QRPreview } from "@/components/qr/qr-preview";
import { LogoUploader } from "@/components/qr/logo-uploader";
import { FrameSelector } from "@/components/qr/frame-selector";
import { DownloadButton } from "@/components/qr/download-button";
import { TierToggle } from "@/components/qr/tier-toggle";
import { DEFAULT_QR_OPTIONS } from "@/components/qr/types";
import type { QROptions, Tier, FrameStyle } from "@/components/qr/types";

export default function QRGeneratorPage() {
  const [options, setOptions] = useState<QROptions>(DEFAULT_QR_OPTIONS);
  const [tier, setTier] = useState<Tier>("guest");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleOptionsChange = (partial: Partial<QROptions>) => {
    setOptions((prev) => ({ ...prev, ...partial }));
  };

  const handleTierChange = (newTier: Tier) => {
    setTier(newTier);
    // Reset premium features when downgrading to guest
    if (newTier === "guest") {
      setOptions((prev) => ({
        ...prev,
        gradient: { ...prev.gradient, enabled: false },
        eyeShape: "square",
        bodyShape: "square",
        logo: null,
        frame: "none",
      }));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            QR Code Generator
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Create custom QR codes with colors, gradients, logos, and frames
          </p>
        </div>
        <TierToggle tier={tier} onTierChange={handleTierChange} />
      </div>

      {/* Main Layout - Responsive */}
      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        {/* Left: Customization Panel */}
        <div className="space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <QRCustomizer
            options={options}
            onChange={handleOptionsChange}
            tier={tier}
          />

          <LogoUploader
            logo={options.logo}
            logoSize={options.logoSize}
            onLogoChange={(logo) => handleOptionsChange({ logo })}
            onLogoSizeChange={(logoSize) => handleOptionsChange({ logoSize })}
            tier={tier}
          />

          <FrameSelector
            frame={options.frame}
            frameColor={options.frameColor}
            frameText={options.frameText}
            onFrameChange={(frame: FrameStyle) => handleOptionsChange({ frame })}
            onFrameColorChange={(frameColor) =>
              handleOptionsChange({ frameColor })
            }
            onFrameTextChange={(frameText) =>
              handleOptionsChange({ frameText })
            }
            tier={tier}
          />
        </div>

        {/* Right: Preview & Download */}
        <div className="space-y-4">
          <div className="sticky top-24">
            <QRPreview options={options} canvasRef={canvasRef} />
            <div className="mt-4">
              <DownloadButton canvasRef={canvasRef} />
            </div>

            {/* Quick Info */}
            <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Current Settings
              </h3>
              <dl className="mt-2 space-y-1 text-xs text-gray-500 dark:text-gray-400">
                <div className="flex justify-between">
                  <dt>Tier</dt>
                  <dd className="font-medium capitalize">{tier}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Size</dt>
                  <dd className="font-medium">{options.size}px</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Error Correction</dt>
                  <dd className="font-medium">{options.errorCorrectionLevel}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Gradient</dt>
                  <dd className="font-medium">
                    {options.gradient.enabled ? "On" : "Off"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Frame</dt>
                  <dd className="font-medium capitalize">{options.frame}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
