"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X } from "lucide-react";
import type { Tier } from "./types";

interface LogoUploaderProps {
  logo: string | null;
  logoSize: number;
  onLogoChange: (logo: string | null) => void;
  onLogoSizeChange: (size: number) => void;
  tier: Tier;
}

export function LogoUploader({
  logo,
  logoSize,
  onLogoChange,
  onLogoSizeChange,
  tier,
}: LogoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isPremium = tier === "sosmed" || tier === "office";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result === "string") {
        onLogoChange(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    onLogoChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className={!isPremium ? "pointer-events-none opacity-50" : ""}>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Logo
        </label>
        {!isPremium && (
          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
            Sosmed+
          </span>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {logo ? (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 overflow-hidden rounded border border-gray-200 dark:border-gray-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logo}
                alt="Logo preview"
                className="h-full w-full object-contain"
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRemove}
              className="text-red-500 hover:text-red-700"
            >
              <X className="mr-1 h-4 w-4" />
              Remove
            </Button>
          </div>
          <div>
            <span className="mb-1 block text-xs text-gray-500 dark:text-gray-400">
              Logo size: {logoSize}px
            </span>
            <input
              type="range"
              min={20}
              max={80}
              value={logoSize}
              onChange={(e) => onLogoSizeChange(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          className="w-full"
        >
          <Upload className="mr-2 h-4 w-4" />
          Upload Logo
        </Button>
      )}
    </div>
  );
}
