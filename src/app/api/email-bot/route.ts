import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { isEmailBotConfigured, sendEmail } from "@/lib/email";

export async function GET() {
  return NextResponse.json({
    bot: "ThinethLms Email Bot",
    configured: isEmailBotConfigured(),
  });
}

export async function POST(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const to = String(body.to || "").trim().toLowerCase();
    const subject = String(
      body.subject || "Announcement — A.G. Thineth Thathsara Academy"
    ).trim();
    const message = String(body.message || "").trim();

    if (!to || !to.includes("@") || !message) {
      return NextResponse.json(
        { error: "Recipient email and message are required." },
        { status: 400 }
      );
    }

    const result = await sendEmail({
      to,
      subject,
      text: message,
      html: `<div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #dbeafe; border-radius: 12px;"><h2 style="color: #1d4ed8;">${subject}</h2><p style="color: #334155; white-space: pre-line;">${message}</p><p style="color: #64748b; font-size: 12px; margin-top: 20px;">Sent by ThinethLms Email Bot</p></div>`,
    });

    if (!result.delivered) {
      return NextResponse.json(
        {
          error:
            result.error ||
            "Email Bot is not configured in Vercel Environment Variables (add RESEND_API_KEY or SMTP_USER & SMTP_PASS).",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      mode: result.mode,
      message: `Email sent to ${to} via ${result.mode}.`,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to send email." },
      { status: 500 }
    );
  }
}
