"use client";

import { useRef, useEffect, useCallback } from "react";
import { QRCodeCanvas } from "qrcode.react";
import type { QROptions } from "./types";

interface QRPreviewProps {
  options: QROptions;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
}

function getGradientCoords(
  direction: "horizontal" | "vertical" | "diagonal",
  size: number
): [number, number, number, number] {
  switch (direction) {
    case "horizontal":
      return [0, 0, size, 0];
    case "vertical":
      return [0, 0, 0, size];
    case "diagonal":
      return [0, 0, size, size];
  }
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  options: QROptions,
  totalWidth: number,
  totalHeight: number,
  qrOffset: { x: number; y: number }
) {
  const { frame, frameColor, frameText } = options;
  if (frame === "none") return;

  ctx.strokeStyle = frameColor;
  ctx.fillStyle = frameColor;
  ctx.lineWidth = 3;

  const padding = 16;
  const textHeight = 28;

  switch (frame) {
    case "simple":
      ctx.strokeRect(padding / 2, padding / 2, totalWidth - padding, totalHeight - padding);
      break;
    case "rounded": {
      const r = 12;
      const x = padding / 2;
      const y = padding / 2;
      const w = totalWidth - padding;
      const h = totalHeight - padding;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case "badge": {
      const cx = totalWidth / 2;
      const cy = totalHeight / 2;
      const rx = totalWidth / 2 - padding / 2;
      const ry = totalHeight / 2 - padding / 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "banner":
      ctx.strokeRect(padding / 2, padding / 2, totalWidth - padding, totalHeight - padding);
      ctx.fillRect(0, totalHeight - textHeight - padding, totalWidth, textHeight + padding);
      break;
    case "ticket": {
      const tw = totalWidth;
      const th = totalHeight;
      ctx.strokeRect(padding / 2, padding / 2, tw - padding, th - padding);
      // Decorative notches
      ctx.fillStyle = options.bgColor;
      ctx.beginPath();
      ctx.arc(0, th / 2, 8, -Math.PI / 2, Math.PI / 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tw, th / 2, 8, Math.PI / 2, -Math.PI / 2);
      ctx.fill();
      ctx.fillStyle = frameColor;
      // Dashed line
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padding, th - textHeight - padding / 2);
      ctx.lineTo(tw - padding, th - textHeight - padding / 2);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
  }

  // Draw frame text
  if (frameText) {
    ctx.font = "bold 14px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (frame === "banner") {
      ctx.fillStyle = "#ffffff";
      ctx.fillText(
        frameText,
        totalWidth / 2,
        totalHeight - textHeight / 2 - padding / 2 + 2
      );
    } else {
      ctx.fillStyle = frameColor;
      ctx.fillText(frameText, totalWidth / 2, qrOffset.y + options.size + 20);
    }
  }
}

export function QRPreview({ options, canvasRef }: QRPreviewProps) {
  const internalCanvasRef = useRef<HTMLCanvasElement>(null);
  const qrContainerRef = useRef<HTMLDivElement>(null);
  const outputCanvasRef = canvasRef || internalCanvasRef;

  const renderToCanvas = useCallback(() => {
    const qrCanvas = qrContainerRef.current?.querySelector("canvas");
    const outputCanvas = outputCanvasRef.current;
    if (!qrCanvas || !outputCanvas) return;

    const hasFrame = options.frame !== "none";
    const framePadding = hasFrame ? 32 : 0;
    const frameTextSpace = hasFrame ? 36 : 0;

    const totalWidth = options.size + framePadding * 2;
    const totalHeight = options.size + framePadding * 2 + frameTextSpace;
    const qrOffset = { x: framePadding, y: framePadding };

    outputCanvas.width = totalWidth;
    outputCanvas.height = totalHeight;

    const ctx = outputCanvas.getContext("2d");
    if (!ctx) return;

    // Draw background
    ctx.fillStyle = options.bgColor;
    ctx.fillRect(0, 0, totalWidth, totalHeight);

    // Draw QR code
    ctx.drawImage(qrCanvas, qrOffset.x, qrOffset.y, options.size, options.size);

    // Apply gradient overlay
    if (options.gradient.enabled) {
      const [x1, y1, x2, y2] = getGradientCoords(
        options.gradient.direction,
        options.size
      );
      const gradient = ctx.createLinearGradient(
        x1 + qrOffset.x,
        y1 + qrOffset.y,
        x2 + qrOffset.x,
        y2 + qrOffset.y
      );
      gradient.addColorStop(0, options.gradient.startColor);
      gradient.addColorStop(1, options.gradient.endColor);

      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = gradient;
      ctx.fillRect(qrOffset.x, qrOffset.y, options.size, options.size);
      ctx.globalCompositeOperation = "source-over";

      // Redraw background areas
      const imageData = ctx.getImageData(
        qrOffset.x,
        qrOffset.y,
        options.size,
        options.size
      );
      const qrImageData = qrCanvas
        .getContext("2d")
        ?.getImageData(0, 0, qrCanvas.width, qrCanvas.height);

      if (qrImageData) {
        const bgR = parseInt(options.bgColor.slice(1, 3), 16);
        const bgG = parseInt(options.bgColor.slice(3, 5), 16);
        const bgB = parseInt(options.bgColor.slice(5, 7), 16);
        const scaleX = qrCanvas.width / options.size;
        const scaleY = qrCanvas.height / options.size;

        for (let y = 0; y < options.size; y++) {
          for (let x = 0; x < options.size; x++) {
            const srcX = Math.floor(x * scaleX);
            const srcY = Math.floor(y * scaleY);
            const srcIdx = (srcY * qrCanvas.width + srcX) * 4;
            const dstIdx = (y * options.size + x) * 4;

            // If the original pixel is background (light), restore it
            if (
              qrImageData.data[srcIdx] > 128 &&
              qrImageData.data[srcIdx + 1] > 128 &&
              qrImageData.data[srcIdx + 2] > 128
            ) {
              imageData.data[dstIdx] = bgR;
              imageData.data[dstIdx + 1] = bgG;
              imageData.data[dstIdx + 2] = bgB;
              imageData.data[dstIdx + 3] = 255;
            }
          }
        }
        ctx.putImageData(imageData, qrOffset.x, qrOffset.y);
      }
    }

    // Draw logo
    if (options.logo) {
      const logoImg = new Image();
      logoImg.onload = () => {
        const logoX = qrOffset.x + (options.size - options.logoSize) / 2;
        const logoY = qrOffset.y + (options.size - options.logoSize) / 2;

        // White background behind logo
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(
          logoX - 4,
          logoY - 4,
          options.logoSize + 8,
          options.logoSize + 8
        );

        ctx.drawImage(logoImg, logoX, logoY, options.logoSize, options.logoSize);

        // Draw frame after logo
        drawFrame(ctx, options, totalWidth, totalHeight, qrOffset);
      };
      logoImg.src = options.logo;
    } else {
      drawFrame(ctx, options, totalWidth, totalHeight, qrOffset);
    }
  }, [options, outputCanvasRef]);

  useEffect(() => {
    // Small delay to let qrcode.react render
    const timeout = setTimeout(renderToCanvas, 100);
    return () => clearTimeout(timeout);
  }, [renderToCanvas]);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Hidden QR canvas for source rendering */}
      <div ref={qrContainerRef} className="hidden">
        <QRCodeCanvas
          value={options.value || " "}
          size={options.size}
          fgColor={options.gradient.enabled ? "#000000" : options.fgColor}
          bgColor={options.bgColor}
          level={options.errorCorrectionLevel}
          marginSize={0}
        />
      </div>

      {/* Visible output canvas */}
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <canvas
          ref={outputCanvasRef}
          className="mx-auto max-w-full"
          style={{ imageRendering: "pixelated" }}
        />
      </div>
    </div>
  );
}
