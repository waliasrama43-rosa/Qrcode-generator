"use client";

import * as React from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PackageSelector, type PackageOption } from "@/components/payment/package-selector";
import { QRISDisplay } from "@/components/payment/qris-display";
import { UploadProof } from "@/components/payment/upload-proof";
import { AdminPanel } from "@/components/payment/admin-panel";
import { generateQRIS, type QRISResult } from "@/lib/qris";
import { Button } from "@/components/ui/button";

function PaymentContent() {
  const searchParams = useSearchParams();
  const isAdmin = searchParams.get("admin") === "true";

  const [selectedPackage, setSelectedPackage] = React.useState<string | null>(null);
  const [qrisResult, setQrisResult] = React.useState<QRISResult | null>(null);
  const [proofUploaded, setProofUploaded] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [proofDataUrl, setProofDataUrl] = React.useState<string | null>(null);
  const [proofFileName, setProofFileName] = React.useState<string | null>(null);

  const handlePackageSelect = (pkg: PackageOption) => {
    setSelectedPackage(pkg.id);
    const result = generateQRIS(pkg.basePrice);
    setQrisResult(result);
    setProofUploaded(false);
    setSubmitted(false);
    setProofDataUrl(null);
    setProofFileName(null);
  };

  const handleUpload = (file: File, dataUrl: string) => {
    setProofUploaded(true);
    // Store proof data for submission. The proof is uploaded to Supabase Storage
    // in the UploadProof component. The data URL is kept as a fallback reference.
    setProofDataUrl(dataUrl);
    setProofFileName(file.name);
  };

  const handleSubmit = async () => {
    setSubmitted(true);

    // Submit payment proof to the server-side submit endpoint.
    // This endpoint does not require admin auth - it records the payment
    // and triggers an admin notification internally.
    try {
      await fetch("/api/payment/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          package: selectedPackage,
          amount: qrisResult?.totalAmount,
          fileName: proofFileName,
          proofBase64: proofDataUrl,
        }),
      });
    } catch (error) {
      console.error("Failed to submit payment:", error);
    }
  };

  if (isAdmin) {
    return (
      <div className="container mx-auto px-4 py-8">
        <AdminPanel />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Choose Your Package</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Select a subscription package to unlock premium features
        </p>
      </div>

      {/* Package Selection */}
      <PackageSelector onSelect={handlePackageSelect} selected={selectedPackage} />

      {/* QRIS Display */}
      {qrisResult && !submitted && (
        <div className="space-y-6">
          <QRISDisplay qrisResult={qrisResult} />
          <UploadProof onUpload={handleUpload} />

          {proofUploaded && (
            <div className="flex justify-center">
              <Button variant="primary" size="lg" onClick={handleSubmit}>
                Submit Payment
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Confirmation */}
      {submitted && (
        <div className="max-w-md mx-auto text-center p-8 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <div className="text-4xl mb-4">&#10003;</div>
          <h2 className="text-xl font-bold text-green-700 dark:text-green-400 mb-2">
            Payment Submitted
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Your payment is being reviewed. You will receive confirmation once approved by admin.
          </p>
        </div>
      )}
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-8 text-center">Loading...</div>}>
      <PaymentContent />
    </Suspense>
  );
}
