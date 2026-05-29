"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PdfUploader } from "@/components/pdf/pdf-uploader";
import { PdfStamp, type StampPosition } from "@/components/pdf/pdf-stamp";
import { PdfExport } from "@/components/pdf/pdf-export";

export default function PdfSignerPage() {
  const [pdfDataUrl, setPdfDataUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [stampPosition, setStampPosition] = useState<StampPosition>({
    xPercent: 70,
    yPercent: 85,
  });
  const [qrValue, setQrValue] = useState("");

  const handleFileSelected = (_file: File, dataUrl: string) => {
    setPdfDataUrl(dataUrl);
    setFileName(_file.name);
    setError(null);
  };

  const handleError = (message: string) => {
    setError(message);
    setPdfDataUrl(null);
  };

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          PDF Signer
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Upload a PDF document and add a QR code stamp at any position. Export
          the signed document with the embedded QR code.
        </p>
      </div>

      <div className="space-y-6">
        {/* Upload section */}
        <Card>
          <CardHeader>
            <CardTitle>1. Upload PDF</CardTitle>
          </CardHeader>
          <CardContent>
            <PdfUploader onFileSelected={handleFileSelected} onError={handleError} />
            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
                {error}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stamp placement section */}
        {pdfDataUrl && (
          <Card>
            <CardHeader>
              <CardTitle>2. Position QR Stamp</CardTitle>
            </CardHeader>
            <CardContent>
              <PdfStamp
                pdfDataUrl={pdfDataUrl}
                fileName={fileName}
                stampPosition={stampPosition}
                onPositionChange={setStampPosition}
                qrValue={qrValue}
                onQrValueChange={setQrValue}
              />
            </CardContent>
          </Card>
        )}

        {/* Export section */}
        {pdfDataUrl && (
          <Card>
            <CardHeader>
              <CardTitle>3. Export</CardTitle>
            </CardHeader>
            <CardContent>
              <PdfExport
                pdfDataUrl={pdfDataUrl}
                fileName={fileName}
                stampPosition={stampPosition}
                qrValue={qrValue}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
