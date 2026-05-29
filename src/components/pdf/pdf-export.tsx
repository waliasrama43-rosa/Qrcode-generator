"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
import { Button } from "@/components/ui/button";
import type { StampPosition } from "./pdf-stamp";

interface PdfExportProps {
  pdfDataUrl: string;
  fileName: string;
  stampPosition: StampPosition;
  qrValue: string;
}

async function generateQRImageDataUrl(value: string, size: number): Promise<string> {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;

    const tempDiv = document.createElement("div");
    tempDiv.style.position = "absolute";
    tempDiv.style.left = "-9999px";
    document.body.appendChild(tempDiv);

    import("react-dom/client").then(({ createRoot }) => {
      import("react").then(({ createElement }) => {
        import("qrcode.react").then(({ QRCodeCanvas }) => {
          const root = createRoot(tempDiv);
          root.render(
            createElement(QRCodeCanvas, {
              value: value || " ",
              size,
              level: "M",
              marginSize: 1,
              ref: () => {
                setTimeout(() => {
                  const qrCanvas = tempDiv.querySelector("canvas");
                  if (qrCanvas) {
                    const ctx = canvas.getContext("2d");
                    if (ctx) {
                      ctx.fillStyle = "#ffffff";
                      ctx.fillRect(0, 0, size, size);
                      ctx.drawImage(qrCanvas, 0, 0, size, size);
                    }
                  }
                  root.unmount();
                  document.body.removeChild(tempDiv);
                  resolve(canvas.toDataURL("image/png"));
                }, 100);
              },
            })
          );
        });
      });
    });
  });
}

export function PdfExport({
  pdfDataUrl,
  fileName,
  stampPosition,
  qrValue,
}: PdfExportProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!qrValue.trim()) return;

    setIsExporting(true);

    try {
      // Generate QR code image
      const qrDataUrl = await generateQRImageDataUrl(qrValue, 256);

      // Load the original PDF
      const base64 = pdfDataUrl.split(",")[1];
      const pdfBytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      const pdfDoc = await PDFDocument.load(pdfBytes);

      // Embed QR code as PNG
      const qrBase64 = qrDataUrl.split(",")[1];
      const qrBytes = Uint8Array.from(atob(qrBase64), (c) => c.charCodeAt(0));
      const qrImage = await pdfDoc.embedPng(qrBytes);

      // Get the first page
      const page = pdfDoc.getPage(0);
      const { width, height } = page.getSize();

      // Calculate stamp dimensions (roughly 15% of page width)
      const stampSize = Math.min(width, height) * 0.15;

      // Convert percentage position to PDF coordinates
      // PDF coordinates start from bottom-left, but our percentages are from top-left
      const x = (stampPosition.xPercent / 100) * (width - stampSize);
      const y = height - (stampPosition.yPercent / 100) * (height - stampSize) - stampSize;

      // Draw the QR image on the page
      page.drawImage(qrImage, {
        x,
        y,
        width: stampSize,
        height: stampSize,
      });

      // Save the modified PDF
      const modifiedPdfBytes = await pdfDoc.save();
      const blob = new Blob([modifiedPdfBytes.buffer as ArrayBuffer], { type: "application/pdf" });
      const baseName = fileName.replace(/\.pdf$/i, "");
      saveAs(blob, `${baseName}_signed.pdf`);
    } catch (error) {
      console.error("Failed to export PDF:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <Button
        variant="primary"
        onClick={handleExport}
        disabled={isExporting || !qrValue.trim()}
      >
        {isExporting ? "Exporting..." : "Export Signed PDF"}
      </Button>
      {!qrValue.trim() && (
        <span className="text-sm text-gray-500 dark:text-gray-400">
          Enter QR content above to enable export
        </span>
      )}
    </div>
  );
}
