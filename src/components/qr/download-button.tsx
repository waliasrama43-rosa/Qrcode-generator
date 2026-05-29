"use client";

import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface DownloadButtonProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  filename?: string;
}

export function DownloadButton({
  canvasRef,
  filename = "qrcode",
}: DownloadButtonProps) {
  const handleDownloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleDownloadSVG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Convert canvas to SVG by embedding as image
    const dataUrl = canvas.toDataURL("image/png");
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}">
  <image width="${canvas.width}" height="${canvas.height}" xlink:href="${dataUrl}"/>
</svg>`;

    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `${filename}.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex gap-2">
      <Button onClick={handleDownloadPNG} variant="primary" className="flex-1">
        <Download className="mr-2 h-4 w-4" />
        PNG
      </Button>
      <Button onClick={handleDownloadSVG} variant="outline" className="flex-1">
        <Download className="mr-2 h-4 w-4" />
        SVG (raster)
      </Button>
    </div>
  );
}
