"use client";

import { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { ParsedRow } from "./excel-uploader";

export interface GeneratedQR {
  index: number;
  value: string;
  label?: string;
  dataUrl: string;
}

interface BulkGeneratorProps {
  rows: ParsedRow[];
  onComplete: (qrCodes: GeneratedQR[]) => void;
}

export function BulkGenerator({ rows, onComplete }: BulkGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateQRCodes = useCallback(async () => {
    if (rows.length === 0) return;

    // NOTE (MVP): Sequential QR generation uses createRoot per row with a 50ms delay
    // to ensure canvas renders. For 1000 rows this takes ~50s minimum. For production
    // optimization, consider using Web Workers with an OffscreenCanvas-based QR renderer
    // to parallelize generation without DOM churn.
    setIsGenerating(true);
    setTotal(rows.length);
    setProgress(0);

    const generated: GeneratedQR[] = [];

    // We need to import QRCode rendering dynamically for canvas-based generation
    const QRCodeModule = await import("qrcode.react");

    // Use a hidden canvas to render each QR code
    const canvas = canvasRef.current;
    if (!canvas) {
      setIsGenerating(false);
      return;
    }

    const size = 256;
    canvas.width = size;
    canvas.height = size;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];

      // Create an offscreen canvas and render QR using React
      const offscreenCanvas = document.createElement("canvas");
      offscreenCanvas.width = size;
      offscreenCanvas.height = size;
      const ctx = offscreenCanvas.getContext("2d");

      if (ctx) {
        // Use a simple QR generation approach with the canvas API
        // We'll render using a temporary DOM element
        const tempDiv = document.createElement("div");
        tempDiv.style.position = "absolute";
        tempDiv.style.left = "-9999px";
        document.body.appendChild(tempDiv);

        // Use ReactDOM to render QR to temp element
        const { createRoot } = await import("react-dom/client");
        const { createElement } = await import("react");

        const root = createRoot(tempDiv);

        await new Promise<void>((resolve) => {
          root.render(
            createElement(QRCodeModule.QRCodeCanvas, {
              value: row.value || " ",
              size,
              level: "M",
              marginSize: 1,
              ref: () => {
                // Wait a tick for the canvas to render
                setTimeout(() => {
                  const qrCanvas = tempDiv.querySelector("canvas");
                  if (qrCanvas && ctx) {
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(0, 0, size, size);
                    ctx.drawImage(qrCanvas, 0, 0, size, size);
                  }
                  resolve();
                }, 50);
              },
            })
          );
        });

        root.unmount();
        document.body.removeChild(tempDiv);

        const dataUrl = offscreenCanvas.toDataURL("image/png");
        generated.push({
          index: row.index,
          value: row.value,
          label: row.label,
          dataUrl,
        });
      }

      setProgress(i + 1);

      // Yield to UI thread periodically
      if (i % 10 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    setIsGenerating(false);
    onComplete(generated);
  }, [rows, onComplete]);

  const progressPercent = total > 0 ? Math.round((progress / total) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {rows.length} row{rows.length !== 1 ? "s" : ""} ready for generation
        </p>
        <Button
          variant="primary"
          onClick={generateQRCodes}
          disabled={isGenerating || rows.length === 0}
        >
          {isGenerating ? "Generating..." : "Generate QR Codes"}
        </Button>
      </div>

      {isGenerating && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
            <span>
              Processing {progress} of {total}
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Hidden canvas for rendering */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
