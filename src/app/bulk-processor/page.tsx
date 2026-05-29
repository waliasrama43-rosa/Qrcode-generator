"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ExcelUploader, type ParsedRow } from "@/components/bulk/excel-uploader";
import { BulkGenerator, type GeneratedQR } from "@/components/bulk/bulk-generator";
import { BulkDownload } from "@/components/bulk/bulk-download";

export default function BulkProcessorPage() {
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [generatedQRs, setGeneratedQRs] = useState<GeneratedQR[]>([]);

  const handleDataParsed = (parsedRows: ParsedRow[], name: string) => {
    setRows(parsedRows);
    setFileName(name);
    setError(null);
    setGeneratedQRs([]);
  };

  const handleError = (message: string) => {
    setError(message);
    setRows([]);
    setGeneratedQRs([]);
  };

  const handleGenerated = (qrCodes: GeneratedQR[]) => {
    setGeneratedQRs(qrCodes);
  };

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Bulk QR Code Generator
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Upload an Excel or CSV file to generate QR codes in bulk. Download all
          generated codes as a ZIP archive.
        </p>
      </div>

      <div className="space-y-6">
        {/* Upload section */}
        <Card>
          <CardHeader>
            <CardTitle>1. Upload Data</CardTitle>
          </CardHeader>
          <CardContent>
            <ExcelUploader onDataParsed={handleDataParsed} onError={handleError} />
            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
                {error}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Data preview section */}
        {rows.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>2. Data Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                File: <span className="font-medium">{fileName}</span> - {rows.length} rows loaded
              </div>
              <div className="max-h-64 overflow-auto rounded-lg border border-gray-200 dark:border-gray-700">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-4 py-2 text-left font-medium text-gray-700 dark:text-gray-300">
                        #
                      </th>
                      <th className="px-4 py-2 text-left font-medium text-gray-700 dark:text-gray-300">
                        QR Value
                      </th>
                      {rows[0]?.label !== undefined && (
                        <th className="px-4 py-2 text-left font-medium text-gray-700 dark:text-gray-300">
                          Label
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 20).map((row) => (
                      <tr
                        key={row.index}
                        className="border-t border-gray-100 dark:border-gray-700"
                      >
                        <td className="px-4 py-2 text-gray-500 dark:text-gray-400">
                          {row.index}
                        </td>
                        <td className="px-4 py-2 text-gray-900 dark:text-gray-100">
                          {row.value}
                        </td>
                        {row.label !== undefined && (
                          <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                            {row.label}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length > 20 && (
                  <div className="border-t border-gray-200 bg-gray-50 px-4 py-2 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
                    Showing first 20 of {rows.length} rows
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Generation section */}
        {rows.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>3. Generate QR Codes</CardTitle>
            </CardHeader>
            <CardContent>
              <BulkGenerator rows={rows} onComplete={handleGenerated} />
            </CardContent>
          </Card>
        )}

        {/* Download section */}
        {generatedQRs.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>4. Download</CardTitle>
            </CardHeader>
            <CardContent>
              <BulkDownload qrCodes={generatedQRs} fileName={fileName} />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
