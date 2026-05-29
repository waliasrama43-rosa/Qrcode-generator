"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

interface UploadProofProps {
  onUpload: (file: File, dataUrl: string) => void;
  disabled?: boolean;
}

export function UploadProof({ onUpload, disabled }: UploadProofProps) {
  const [preview, setPreview] = React.useState<string | null>(null);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [uploadStatus, setUploadStatus] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setUploading(true);
    setUploadStatus(null);

    // Convert to data URL for preview and fallback payload
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => resolve(ev.target?.result as string);
      reader.readAsDataURL(file);
    });

    setPreview(dataUrl);

    // Attempt to upload to Supabase Storage
    try {
      const filePath = `proofs/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage
        .from("payment-proofs")
        .upload(filePath, file, { contentType: file.type });

      if (error) {
        // Supabase storage not configured or bucket doesn't exist - graceful fallback
        console.warn("Supabase Storage upload failed (storage may not be configured):", error.message);
        setUploadStatus("Proof saved locally (cloud storage not configured)");
      } else {
        setUploadStatus("Proof uploaded to cloud storage");
      }
    } catch {
      // Network error or Supabase not configured - fallback to data URL
      console.warn("Supabase Storage unavailable, using local data URL as fallback.");
      setUploadStatus("Proof saved locally (cloud storage not configured)");
    }

    setUploading(false);
    onUpload(file, dataUrl);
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
          disabled={disabled || uploading}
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

        {uploadStatus && (
          <p className="text-xs text-center text-gray-500 dark:text-gray-400">
            {uploadStatus}
          </p>
        )}

        <Button
          variant="outline"
          className="w-full"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || uploading}
        >
          {uploading ? "Uploading..." : fileName ? "Change File" : "Choose File"}
        </Button>
      </CardContent>
    </Card>
  );
}
