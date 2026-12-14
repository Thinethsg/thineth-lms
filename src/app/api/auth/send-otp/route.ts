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

async function dispatchWhatsAppOtp(
  phone94: string,
  code: string,
  message: string
): Promise<{
  sent: boolean;
  queued?: boolean;
  provider: string;
}> {
  // 1. Custom WhatsApp Bot Webhook
  if (process.env.WHATSAPP_BOT_WEBHOOK_URL) {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (process.env.WHATSAPP_BOT_TOKEN) {
      headers.Authorization = `Bearer ${process.env.WHATSAPP_BOT_TOKEN}`;
    }
    try {
      const res = await fetch(process.env.WHATSAPP_BOT_WEBHOOK_URL, {
        method: "POST",
        headers,
        body: JSON.stringify({
          phone: phone94,
          to: `+${phone94}`,
          whatsappId: `${phone94}@c.us`,
          code,
          message,
        }),
      });
      if (res.ok) return { sent: true, provider: "whatsapp-bot-webhook" };
    } catch {
      // fall through to queue
    }
  }

  // 2. Official Meta WhatsApp Cloud API
  if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
    const templateName = process.env.WHATSAPP_TEMPLATE_NAME;
    const payload = templateName
      ? {
          messaging_product: "whatsapp",
          to: phone94,
          type: "template",
          template: {
            name: templateName,
            language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en_US" },
            components: [
              {
                type: "body",
                parameters: [{ type: "text", text: code }],
              },
            ],
          },
        }
      : {
          messaging_product: "whatsapp",
          to: phone94,
          type: "text",
          text: { body: message },
        };

    try {
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
      if (res.ok) return { sent: true, provider: "whatsapp-cloud-api" };
    } catch {
      // fall through to queue
    }
  }

  // 3. Twilio WhatsApp
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_WHATSAPP_FROM
  ) {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const auth = Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString(
      "base64"
    );
    const fromNum = process.env.TWILIO_WHATSAPP_FROM.startsWith("whatsapp:")
      ? process.env.TWILIO_WHATSAPP_FROM
      : `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`;
    const body = new URLSearchParams({
      To: `whatsapp:+${phone94}`,
      From: fromNum,
      Body: message,
    });
    try {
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
      if (res.ok) return { sent: true, provider: "twilio-whatsapp" };
    } catch {
      // fall through to queue
    }
  }

  // 4. Queue for ThinethLms WhatsApp Bot Bridge (whatsapp-bot/server.mjs polling)
  return { sent: false, queued: true, provider: "thinethlms-whatsapp-bot" };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawPhone = String(body.phone || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = normalizeSriLankanPhone(rawPhone);

    if (!phone || phone.length < 9) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid WhatsApp Phone Number to receive your OTP.",
        },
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
        email: email || `${phone}@whatsapp.pending`,
        phone,
        code,
        expiresAt,
      },
    });

    const waMessage = `*A.G. Thineth Thathsara Academy*\nYour 6-digit registration OTP is: *${code}*\nValid for 10 minutes.`;
    const waResult = await dispatchWhatsAppOtp(phone, code, waMessage);

    await prisma.whatsAppLog.create({
      data: {
        phone,
        direction: "OUTBOUND",
        message: waResult.sent
          ? "6-digit registration OTP sent"
          : waMessage,
        provider: waResult.provider,
        status: waResult.sent ? "SENT" : "QUEUED",
      },
    });

    // Never return the OTP code in the response
    return NextResponse.json({
      success: true,
      message: `A 6-digit OTP has been sent via ThinethLms WhatsApp Bot to ${rawPhone}. Please check your WhatsApp.`,
    });
  } catch (err) {
    console.error("[WhatsApp OTP Error]", err);
    return NextResponse.json(
      { error: "Failed to generate WhatsApp OTP. Please try again." },
      { status: 500 }
    );
  }
}
