"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

interface PendingPayment {
  id: string;
  userId: string;
  email: string;
  package: string;
  amount: number;
  proofUrl: string | null;
  createdAt: string;
}

// Fallback mock data used when Supabase is not configured or query fails
const MOCK_PAYMENTS: PendingPayment[] = [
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
];

export function AdminPanel() {
  const [payments, setPayments] = React.useState<PendingPayment[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [fetching, setFetching] = React.useState(true);
  const [usingMock, setUsingMock] = React.useState(false);

  React.useEffect(() => {
    async function fetchPendingPayments() {
      try {
        const { data, error } = await supabase
          .from("payments")
          .select("id, user_id, email, package, amount, proof_url, created_at")
          .eq("status", "pending")
          .order("created_at", { ascending: false });

        if (error || !data) {
          // Supabase not configured or query failed - fall back to mock data
          console.warn("Failed to fetch payments from Supabase, using mock data:", error?.message);
          setPayments(MOCK_PAYMENTS);
          setUsingMock(true);
        } else {
          const mapped: PendingPayment[] = data.map((row) => ({
            id: row.id,
            userId: row.user_id,
            email: row.email ?? "unknown",
            package: row.package ?? "unknown",
            amount: row.amount ?? 0,
            proofUrl: row.proof_url ?? null,
            createdAt: row.created_at,
          }));
          setPayments(mapped);
          setUsingMock(false);
        }
      } catch {
        // Network or configuration error - fall back to mock data
        console.warn("Supabase unavailable, using mock data as fallback.");
        setPayments(MOCK_PAYMENTS);
        setUsingMock(true);
      } finally {
        setFetching(false);
      }
    }

    fetchPendingPayments();
  }, []);

  const handleApprove = async (paymentId: string) => {
    setLoading(true);
    try {
      const token = prompt("Enter admin token:");
      if (!token) {
        setLoading(false);
        return;
      }
      const response = await fetch("/api/payment/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ paymentId, action: "approve" }),
      });

      if (response.ok) {
        setPayments((prev) => prev.filter((p) => p.id !== paymentId));
      } else if (response.status === 401) {
        alert("Unauthorized: invalid admin token.");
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
      const token = prompt("Enter admin token:");
      if (!token) {
        setLoading(false);
        return;
      }
      const response = await fetch("/api/payment/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ paymentId, action: "reject" }),
      });

      if (response.ok) {
        setPayments((prev) => prev.filter((p) => p.id !== paymentId));
      } else if (response.status === 401) {
        alert("Unauthorized: invalid admin token.");
      }
    } catch (error) {
      console.error("Failed to reject payment:", error);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400">
            Loading pending payments...
          </p>
        </CardContent>
      </Card>
    );
  }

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
          {usingMock && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Supabase not configured. Showing demo data.
            </p>
          )}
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
