import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

/**
 * Validates the Authorization header against the ADMIN_SECRET_TOKEN env var.
 * Expects: "Bearer <token>"
 */
function isAuthorized(request: Request): boolean {
  const adminToken = process.env.ADMIN_SECRET_TOKEN;
  if (!adminToken) {
    // If no token is configured, deny all requests for safety.
    return false;
  }
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }
  const token = authHeader.slice("Bearer ".length);
  return token === adminToken;
}

/**
 * POST /api/payment/approve
 * Approves or rejects a payment and updates the user subscription in Supabase.
 * Requires Authorization: Bearer <ADMIN_SECRET_TOKEN> header.
 */
export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { paymentId, action } = body;

    if (!paymentId || !action) {
      return NextResponse.json(
        { success: false, error: "Missing paymentId or action" },
        { status: 400 }
      );
    }

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json(
        { success: false, error: "Invalid action. Use 'approve' or 'reject'" },
        { status: 400 }
      );
    }

    if (action === "approve") {
      // Update payment status
      const { error: paymentError } = await supabase
        .from("payments")
        .update({ status: "approved", approved_at: new Date().toISOString() })
        .eq("id", paymentId);

      if (paymentError) {
        console.error("Payment update error:", paymentError);
        return NextResponse.json(
          { success: false, error: "Failed to update payment" },
          { status: 500 }
        );
      }

      // Get payment details to find the user
      const { data: payment } = await supabase
        .from("payments")
        .select("user_id, package")
        .eq("id", paymentId)
        .single();

      if (payment) {
        // Update user subscription
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30); // 30-day subscription

        await supabase
          .from("users")
          .update({
            subscription: payment.package,
            subscription_expires_at: expiresAt.toISOString(),
          })
          .eq("id", payment.user_id);
      }
    } else {
      // Reject payment
      const { error: rejectError } = await supabase
        .from("payments")
        .update({ status: "rejected" })
        .eq("id", paymentId);

      if (rejectError) {
        console.error("Payment rejection error:", rejectError);
        return NextResponse.json(
          { success: false, error: "Failed to reject payment" },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true, action });
  } catch (error) {
    console.error("Approve/reject error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
