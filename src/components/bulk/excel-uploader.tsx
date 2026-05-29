"use client";

import { useCallback, useRef } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";

export interface ParsedRow {
  index: number;
  value: string;
  label?: string;
}

interface ExcelUploaderProps {
  onDataParsed: (rows: ParsedRow[], fileName: string) => void;
  onError: (message: string) => void;
}

const MAX_ROWS = 1000;

export function ExcelUploader({ onDataParsed, onError }: ExcelUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parseFile = useCallback(
    (file: File) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          if (!data) {
            onError("Failed to read file");
            return;
          }

          const workbook = XLSX.read(data, { type: "array" });
          const firstSheet = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheet];
          const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);

          if (jsonData.length === 0) {
            onError("No data found in the file");
            return;
          }

          if (jsonData.length > MAX_ROWS) {
            onError(
              `File contains ${jsonData.length} rows. Maximum allowed is ${MAX_ROWS} rows. Please reduce the data.`
            );
            return;
          }

          // Extract the first column as the QR value, second column as optional label
          const keys = Object.keys(jsonData[0]);
          const valueKey = keys[0];
          const labelKey = keys.length > 1 ? keys[1] : undefined;

          const rows: ParsedRow[] = jsonData.map((row, index) => ({
            index: index + 1,
            value: String(row[valueKey] ?? ""),
            label: labelKey ? String(row[labelKey] ?? "") : undefined,
          }));

          onDataParsed(rows, file.name);
        } catch {
          onError("Failed to parse file. Please ensure it is a valid Excel or CSV file.");
        }
      };

      reader.onerror = () => {
        onError("Failed to read file");
      };

      reader.readAsArrayBuffer(file);
    },
    [onDataParsed, onError]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "text/csv",
    ];
    const validExtensions = [".xlsx", ".xls", ".csv"];
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();

    if (!validTypes.includes(file.type) && !validExtensions.includes(ext)) {
      onError("Please upload an Excel (.xlsx, .xls) or CSV (.csv) file");
      return;
    }

    parseFile(file);
  };

  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border-2 border-dashed border-gray-300 p-8 dark:border-gray-600">
      <div className="text-center">
        <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
          Upload Excel or CSV File
        </p>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          First column = QR value, second column = label (optional). Max {MAX_ROWS} rows.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleFileChange}
        className="hidden"
      />

      <Button
        variant="primary"
        onClick={() => fileInputRef.current?.click()}
      >
        Choose File
      </Button>
    </div>
  );
}
