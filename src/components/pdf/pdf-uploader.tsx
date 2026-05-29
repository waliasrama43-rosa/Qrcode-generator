"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";

interface PdfUploaderProps {
  onFileSelected: (file: File, dataUrl: string) => void;
  onError: (message: string) => void;
}

export function PdfUploader({ onFileSelected, onError }: PdfUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      onError("Please upload a PDF file");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      onError("File size exceeds 50MB limit");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      if (result) {
        onFileSelected(file, result);
      }
    };
    reader.onerror = () => {
      onError("Failed to read the PDF file");
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border-2 border-dashed border-gray-300 p-8 dark:border-gray-600">
      <div className="text-center">
        <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
          Upload PDF Document
        </p>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Upload a PDF to add a QR code stamp. Max 50MB.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFileChange}
        className="hidden"
      />

      <Button
        variant="primary"
        onClick={() => fileInputRef.current?.click()}
      >
        Choose PDF
      </Button>
    </div>
  );
}
