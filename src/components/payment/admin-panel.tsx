"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface PendingPayment {
  id: string;
  userId: string;
  email: string;
  package: string;
  amount: number;
  proofUrl: string | null;
  createdAt: string;
}

export function AdminPanel() {
  const [payments, setPayments] = React.useState<PendingPayment[]>([
    {
      id: "pay_001",
      userId: "user_123",
      email: "user@example.com",
      package: "Office",
      amount: 15024,
      proofUrl: null,
      createdAt: "2024-01-15T10:30:00.000Z",
    },
    {
      id: "pay_002",
      userId: "user_456",
      email: "another@example.com",
      package: "Sosmed",
      amount: 5137,
      proofUrl: null,
      createdAt: "2024-01-15T10:25:00.000Z",
    },
  ]);
  const [loading, setLoading] = React.useState(false);

  const handleApprove = async (paymentId: string) => {
    setLoading(true);
    try {
      const response = await fetch("/api/payment/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId, action: "approve" }),
      });

      if (response.ok) {
        setPayments((prev) => prev.filter((p) => p.id !== paymentId));
      }
    } catch (error) {
      console.error("Failed to approve payment:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (paymentId: string) => {
    setLoading(true);
    try {
      const response = await fetch("/api/payment/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId, action: "reject" }),
      });

      if (response.ok) {
        setPayments((prev) => prev.filter((p) => p.id !== paymentId));
      }
    } catch (error) {
      console.error("Failed to reject payment:", error);
    } finally {
      setLoading(false);
    }
  };

  if (payments.length === 0) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400">
            No pending payments
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Admin Panel - Pending Payments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {payments.map((payment) => (
            <div
              key={payment.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg gap-3"
            >
              <div className="space-y-1">
                <p className="font-medium">{payment.email}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {payment.package} - Rp {payment.amount.toLocaleString("id-ID")}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(payment.createdAt).toLocaleString("id-ID")}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleApprove(payment.id)}
                  disabled={loading}
                >
                  Approve
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleReject(payment.id)}
                  disabled={loading}
                >
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
