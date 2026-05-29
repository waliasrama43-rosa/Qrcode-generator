"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Draggable from "react-draggable";
import { PDFDocument } from "pdf-lib";
import { Input } from "@/components/ui/input";

export interface StampPosition {
  xPercent: number;
  yPercent: number;
}

interface PdfStampProps {
  pdfDataUrl: string;
  fileName: string;
  stampPosition: StampPosition;
  onPositionChange: (pos: StampPosition) => void;
  qrValue: string;
  onQrValueChange: (value: string) => void;
}

export function PdfStamp({
  pdfDataUrl,
  fileName,
  stampPosition,
  onPositionChange,
  qrValue,
  onQrValueChange,
}: PdfStampProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const nodeRef = useRef<HTMLDivElement>(null);
  const [pdfInfo, setPdfInfo] = useState<{
    width: number;
    height: number;
    pageCount: number;
  } | null>(null);

  const STAMP_SIZE = 80;
  const PREVIEW_MAX_WIDTH = 600;

  useEffect(() => {
    async function loadPdfInfo() {
      try {
        // Extract base64 from data URL
        const base64 = pdfDataUrl.split(",")[1];
        const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
        const pdf = await PDFDocument.load(bytes);
        const page = pdf.getPage(0);
        const { width, height } = page.getSize();
        setPdfInfo({ width, height, pageCount: pdf.getPageCount() });
      } catch {
        setPdfInfo({ width: 595, height: 842, pageCount: 1 }); // A4 fallback
      }
    }
    loadPdfInfo();
  }, [pdfDataUrl]);

  const getPreviewDimensions = useCallback(() => {
    if (!pdfInfo) return { width: PREVIEW_MAX_WIDTH, height: 700 };
    const aspectRatio = pdfInfo.height / pdfInfo.width;
    const width = Math.min(PREVIEW_MAX_WIDTH, pdfInfo.width);
    const height = width * aspectRatio;
    return { width, height };
  }, [pdfInfo]);

  const previewDims = getPreviewDimensions();

  const handleDragStop = (_e: unknown, data: { x: number; y: number }) => {
    const xPercent = (data.x / (previewDims.width - STAMP_SIZE)) * 100;
    const yPercent = (data.y / (previewDims.height - STAMP_SIZE)) * 100;
    onPositionChange({
      xPercent: Math.max(0, Math.min(100, xPercent)),
      yPercent: Math.max(0, Math.min(100, yPercent)),
    });
  };

  const stampX = (stampPosition.xPercent / 100) * (previewDims.width - STAMP_SIZE);
  const stampY = (stampPosition.yPercent / 100) * (previewDims.height - STAMP_SIZE);

  return (
    <div className="space-y-4">
      {/* QR value input */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          QR Code Content
        </label>
        <Input
          value={qrValue}
          onChange={(e) => onQrValueChange(e.target.value)}
          placeholder="Enter URL or text for the QR stamp"
        />
      </div>

      {/* PDF info */}
      {pdfInfo && (
        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
          <span>File: {fileName}</span>
          <span>
            {Math.round(pdfInfo.width)} x {Math.round(pdfInfo.height)} pts
          </span>
          <span>{pdfInfo.pageCount} page{pdfInfo.pageCount !== 1 ? "s" : ""}</span>
        </div>
      )}

      {/* PDF preview with draggable stamp */}
      <div className="rounded-lg border border-gray-200 bg-gray-100 p-4 dark:border-gray-700 dark:bg-gray-800">
        <p className="mb-2 text-center text-xs text-gray-500 dark:text-gray-400">
          Drag the QR stamp to position it on the document (Page 1)
        </p>
        <div
          ref={containerRef}
          className="relative mx-auto overflow-hidden rounded border border-gray-300 bg-white shadow-sm dark:border-gray-600"
          style={{
            width: previewDims.width,
            height: previewDims.height,
          }}
        >
          {/* PDF placeholder background */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
            <svg
              className="mb-2 h-16 w-16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-sm font-medium">{fileName}</p>
            {pdfInfo && (
              <p className="text-xs">
                {Math.round(pdfInfo.width)} x {Math.round(pdfInfo.height)} points
              </p>
            )}
          </div>

          {/* Draggable QR stamp */}
          <Draggable
            nodeRef={nodeRef as React.RefObject<HTMLElement>}
            bounds="parent"
            position={{ x: stampX, y: stampY }}
            onStop={handleDragStop}
          >
            <div
              ref={nodeRef}
              className="absolute cursor-move rounded border-2 border-dashed border-blue-500 bg-white/90 p-1 shadow-lg transition-shadow hover:shadow-xl"
              style={{ width: STAMP_SIZE, height: STAMP_SIZE }}
            >
              <div className="flex h-full w-full flex-col items-center justify-center bg-gray-50">
                <svg
                  className="h-8 w-8 text-gray-600"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <rect x="2" y="2" width="6" height="6" rx="1" />
                  <rect x="10" y="2" width="2" height="2" />
                  <rect x="14" y="2" width="2" height="2" />
                  <rect x="10" y="6" width="2" height="2" />
                  <rect x="14" y="6" width="2" height="2" />
                  <rect x="2" y="10" width="2" height="2" />
                  <rect x="2" y="14" width="2" height="2" />
                  <rect x="6" y="10" width="2" height="2" />
                  <rect x="6" y="14" width="2" height="2" />
                  <rect x="16" y="2" width="6" height="6" rx="1" />
                  <rect x="2" y="16" width="6" height="6" rx="1" />
                  <rect x="10" y="10" width="4" height="4" />
                  <rect x="16" y="10" width="2" height="2" />
                  <rect x="20" y="10" width="2" height="2" />
                  <rect x="10" y="16" width="2" height="2" />
                  <rect x="14" y="16" width="2" height="2" />
                  <rect x="16" y="14" width="2" height="2" />
                  <rect x="20" y="14" width="2" height="4" />
                  <rect x="16" y="18" width="2" height="2" />
                  <rect x="10" y="20" width="4" height="2" />
                  <rect x="18" y="20" width="4" height="2" />
                </svg>
                <span className="mt-1 text-[8px] font-medium text-gray-500">
                  QR STAMP
                </span>
              </div>
            </div>
          </Draggable>
        </div>
      </div>

      {/* Position info */}
      <div className="text-center text-xs text-gray-500 dark:text-gray-400">
        Stamp position: {Math.round(stampPosition.xPercent)}% from left,{" "}
        {Math.round(stampPosition.yPercent)}% from top
      </div>
    </div>
  );
}
