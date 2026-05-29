import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

/**
 * POST /api/payment/submit
 * User-facing endpoint for submitting payment proof.
 * Records the payment in Supabase and sends admin notification via Telegram/Callmebot.
 * Does NOT require admin auth (this is the user's submission flow).
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { package: packageName, amount, fileName, proofBase64 } = body;

    if (!packageName || !amount) {
      return NextResponse.json(
        { success: false, error: "Missing package or amount" },
        { status: 400 }
      );
    }

    // Attempt to insert payment record into Supabase
    try {
      await supabase.from("payments").insert({
        package: packageName,
        amount,
        proof_file_name: fileName ?? null,
        status: "pending",
        created_at: new Date().toISOString(),
      });
    } catch (err) {
      // Supabase may not be configured - log and continue
      console.warn("Failed to insert payment record (Supabase may not be configured):", err);
    }

    // Send admin notification (Telegram + Callmebot)
    const message = `New payment received!\nPackage: ${packageName}\nAmount: Rp ${amount?.toLocaleString("id-ID") ?? "unknown"}\nProof: ${fileName ?? "none"}${proofBase64 ? "\n(Proof image attached)" : ""}`;

    const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
    const telegramChatId = process.env.TELEGRAM_CHAT_ID;

    if (telegramToken && telegramChatId) {
      try {
        await fetch(
          `https://api.telegram.org/bot${telegramToken}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: telegramChatId,
              text: message,
              parse_mode: "HTML",
            }),
          }
        );
      } catch (err) {
        console.error("Telegram notification failed:", err);
      }
    }

    const callmebotKey = process.env.CALLMEBOT_API_KEY;
    const callmebotPhone = process.env.CALLMEBOT_PHONE;

    if (callmebotKey && callmebotPhone) {
      try {
        const encodedMessage = encodeURIComponent(message);
        await fetch(
          `https://api.callmebot.com/whatsapp.php?phone=${callmebotPhone}&text=${encodedMessage}&apikey=${callmebotKey}`
        );
      } catch (err) {
        console.error("Callmebot notification failed:", err);
      }
    }

    return NextResponse.json({ success: true, message: "Payment submitted" });
  } catch (error) {
    console.error("Payment submit error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process submission" },
      { status: 500 }
    );
  }
}
