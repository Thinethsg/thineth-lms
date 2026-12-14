import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function normalizeSriLankanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 10) {
    return "94" + digits.slice(1);
  }
  if (digits.startsWith("94") && digits.length === 11) {
    return digits;
  }
  if (digits.length === 9 && digits.startsWith("7")) {
    return "94" + digits;
  }
  return digits;
}

async function dispatchSms(phone94: string, message: string): Promise<{
  sent: boolean;
  provider: string;
  error?: string;
}> {
  // 1. Notify.lk (Sri Lanka)
  if (process.env.NOTIFY_LK_USER_ID && process.env.NOTIFY_LK_API_KEY) {
    const senderId = process.env.NOTIFY_LK_SENDER_ID || "NotifyDEMO";
    const url = new URL("https://app.notify.lk/api/v1/send");
    url.searchParams.set("user_id", process.env.NOTIFY_LK_USER_ID);
    url.searchParams.set("api_key", process.env.NOTIFY_LK_API_KEY);
    url.searchParams.set("sender_id", senderId);
    url.searchParams.set("to", phone94);
    url.searchParams.set("message", message);

    const res = await fetch(url.toString(), { method: "POST" });
    if (res.ok) return { sent: true, provider: "notify.lk" };
    return { sent: false, provider: "notify.lk", error: await res.text() };
  }

  // 2. Text.lk (Sri Lanka)
  if (process.env.TEXTLK_API_TOKEN) {
    const res = await fetch("https://app.text.lk/api/v3/sms/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.TEXTLK_API_TOKEN}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        recipient: phone94,
        sender_id: process.env.TEXTLK_SENDER_ID || "TextLKDemo",
        type: "plain",
        message,
      }),
    });
    if (res.ok) return { sent: true, provider: "text.lk" };
    return { sent: false, provider: "text.lk", error: await res.text() };
  }

  // 3. Twilio
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_FROM
  ) {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const auth = Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64");
    const body = new URLSearchParams({
      To: `+${phone94}`,
      From: process.env.TWILIO_FROM,
      Body: message,
    });
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
      }
    );
    if (res.ok) return { sent: true, provider: "twilio" };
    return { sent: false, provider: "twilio", error: await res.text() };
  }

  // 4. Generic SMS Webhook
  if (process.env.SMS_WEBHOOK_URL) {
    const res = await fetch(process.env.SMS_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: `+${phone94}`, message }),
    });
    if (res.ok) return { sent: true, provider: "webhook" };
    return { sent: false, provider: "webhook", error: await res.text() };
  }

  return { sent: false, provider: "none" };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawPhone = String(body.phone || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = normalizeSriLankanPhone(rawPhone);

    if (!phone || phone.length < 9) {
      return NextResponse.json(
        { error: "Please enter a valid Phone Number to receive your SMS OTP." },
        { status: 400 }
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.otpVerification.deleteMany({
      where: { phone },
    });

    await prisma.otpVerification.create({
      data: {
        email: email || `${phone}@sms.pending`,
        phone,
        code,
        expiresAt,
      },
    });

    const smsResult = await dispatchSms(
      phone,
      `A.G. Thineth Thathsara Academy: Your verification OTP is ${code}. Valid for 10 minutes.`
    );

    if (smsResult.provider === "none") {
      console.info(`[SMS OTP] To +${phone} (no SMS gateway env configured)`);
      return NextResponse.json(
        {
          error:
            "SMS gateway is not configured yet on the server. Add NOTIFY_LK_USER_ID & NOTIFY_LK_API_KEY (or TEXTLK_API_TOKEN / TWILIO_*) in Vercel Environment Variables to send real SMS OTPs.",
        },
        { status: 503 }
      );
    }

    if (!smsResult.sent) {
      return NextResponse.json(
        {
          error: `SMS delivery failed via ${smsResult.provider}. Please check your SMS gateway credentials.`,
        },
        { status: 502 }
      );
    }

    // Never return the OTP code in the response
    return NextResponse.json({
      success: true,
      message: `A 6-digit OTP has been sent via SMS to ${rawPhone}.`,
    });
  } catch (err) {
    console.error("[Send OTP Error]", err);
    return NextResponse.json(
      { error: "Failed to generate SMS OTP. Please try again." },
      { status: 500 }
    );
  }
}
