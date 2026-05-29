"use client";

import * as React from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import type { QRISResult } from "@/lib/qris";

interface QRISDisplayProps {
  qrisResult: QRISResult;
}

export function QRISDisplay({ qrisResult }: QRISDisplayProps) {
  // NOTE (MVP): The 15-minute countdown is client-side only. There is no server-side
  // expiration enforcement. For production, the server should mark payments as expired
  // after the timeout period and invalidate stale QRIS codes.
  const [timeLeft, setTimeLeft] = React.useState(15 * 60); // 15 minutes in seconds

  React.useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const isExpired = timeLeft <= 0;

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">QRIS Payment</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* QR Code */}
        <div className="flex justify-center p-4 bg-white rounded-lg">
          <QRCodeCanvas
            value={qrisResult.payload}
            size={256}
            level="M"
            includeMargin
          />
        </div>

        {/* Amount breakdown */}
        <div className="space-y-2 text-center">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <span>Base price: </span>
            <span className="font-medium">
              Rp {qrisResult.basePrice.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <span>Unique code: </span>
            <span className="font-medium text-orange-500">
              +{qrisResult.uniqueCode}
            </span>
          </div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            Rp {qrisResult.totalAmount.toLocaleString("id-ID")}
          </div>
          <p className="text-xs text-gray-500">
            Please transfer the exact amount above
          </p>
        </div>

        {/* Countdown timer */}
        <div
          className={cn(
            "text-center p-3 rounded-lg",
            isExpired
              ? "bg-red-100 dark:bg-red-900/30"
              : "bg-blue-50 dark:bg-blue-900/30"
          )}
        >
          {isExpired ? (
            <p className="text-red-600 dark:text-red-400 font-medium">
              Payment expired. Please generate a new QR code.
            </p>
          ) : (
            <>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Time remaining
              </p>
              <p className="text-2xl font-mono font-bold text-blue-600 dark:text-blue-400">
                {formatTime(timeLeft)}
              </p>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}


