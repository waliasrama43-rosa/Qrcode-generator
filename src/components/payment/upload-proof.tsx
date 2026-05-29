"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface UploadProofProps {
  onUpload: (file: File) => void;
  disabled?: boolean;
}

export function UploadProof({ onUpload, disabled }: UploadProofProps) {
  const [preview, setPreview] = React.useState<string | null>(null);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);

    // Create preview for image files
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }

    onUpload(file);
  };

  return (
    <Card className="max-w-md mx-auto">
      <CardContent className="p-6 space-y-4">
        <h3 className="text-lg font-semibold text-center">Upload Transfer Proof</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
          Upload a screenshot of your payment confirmation
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled}
        />

        {preview && (
          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Transfer proof preview"
              className="max-h-48 rounded-lg border"
            />
          </div>
        )}

        {fileName && (
          <p className="text-sm text-center text-green-600 dark:text-green-400">
            {fileName}
          </p>
        )}

        <Button
          variant="outline"
          className="w-full"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
        >
          {fileName ? "Change File" : "Choose File"}
        </Button>
      </CardContent>
    </Card>
  );
}
