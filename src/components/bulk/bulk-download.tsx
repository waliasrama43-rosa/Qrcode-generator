"use client";

import { useState } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Button } from "@/components/ui/button";
import type { GeneratedQR } from "./bulk-generator";

interface BulkDownloadProps {
  qrCodes: GeneratedQR[];
  fileName: string;
}

export function BulkDownload({ qrCodes, fileName }: BulkDownloadProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    if (qrCodes.length === 0) return;

    setIsDownloading(true);

    try {
      const zip = new JSZip();
      const folder = zip.folder("qr-codes");

      if (!folder) {
        setIsDownloading(false);
        return;
      }

      for (const qr of qrCodes) {
        // Convert data URL to blob
        const base64Data = qr.dataUrl.split(",")[1];
        const sanitizedLabel = qr.label
          ? qr.label.replace(/[^a-zA-Z0-9_-]/g, "_").substring(0, 50)
          : "";
        const name = sanitizedLabel
          ? `${qr.index}_${sanitizedLabel}.png`
          : `qr_${qr.index}.png`;

        folder.file(name, base64Data, { base64: true });
      }

      const blob = await zip.generateAsync({ type: "blob" });
      const baseName = fileName.replace(/\.[^.]+$/, "");
      saveAs(blob, `${baseName}_qr-codes.zip`);
    } catch (error) {
      console.error("Failed to create ZIP:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex items-center gap-4 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
      <div className="flex-1">
        <p className="font-medium text-green-800 dark:text-green-200">
          {qrCodes.length} QR code{qrCodes.length !== 1 ? "s" : ""} generated
          successfully!
        </p>
        <p className="text-sm text-green-600 dark:text-green-400">
          Download as ZIP archive
        </p>
      </div>
      <Button
        variant="primary"
        onClick={handleDownload}
        disabled={isDownloading}
      >
        {isDownloading ? "Creating ZIP..." : "Download ZIP"}
      </Button>
    </div>
  );
}
