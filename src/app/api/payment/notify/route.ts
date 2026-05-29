import { NextResponse } from "next/server";

/**
 * POST /api/payment/notify
 * Sends payment notification to admin via Telegram and Callmebot.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { package: packageName, amount, fileName } = body;

    const message = `New payment received!\nPackage: ${packageName}\nAmount: Rp ${amount?.toLocaleString("id-ID") ?? "unknown"}\nProof: ${fileName ?? "none"}`;

    // Send Telegram notification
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

    // Send Callmebot notification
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

    return NextResponse.json({ success: true, message: "Notification sent" });
  } catch (error) {
    console.error("Notification error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process notification" },
      { status: 500 }
    );
  }
}
