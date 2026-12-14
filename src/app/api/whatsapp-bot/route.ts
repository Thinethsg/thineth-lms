import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VERIFY_TOKEN =
  process.env.WHATSAPP_VERIFY_TOKEN || "thinethlms-whatsapp-verify-2026";
const BOT_BRIDGE_TOKEN =
  process.env.WHATSAPP_BOT_TOKEN || "thinethlms-bot-secret-2026";

// Meta WhatsApp Cloud API Webhook Verification + Bot Queue Polling
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("hub.mode");
  const token = req.nextUrl.searchParams.get("hub.verify_token");
  const challenge = req.nextUrl.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === VERIFY_TOKEN && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  // Polling endpoint for whatsapp-bot/server.mjs
  if (req.nextUrl.searchParams.get("pending") === "1") {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${BOT_BRIDGE_TOKEN}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const pending = await prisma.whatsAppLog.findMany({
      where: { direction: "OUTBOUND", status: "QUEUED" },
      orderBy: { createdAt: "asc" },
      take: 10,
    });
    return NextResponse.json({ pending });
  }

  return NextResponse.json({
    bot: "ThinethLms WhatsApp Bot",
    status: "online",
    webhookConfigured: Boolean(
      process.env.WHATSAPP_TOKEN ||
        process.env.WHATSAPP_BOT_WEBHOOK_URL ||
        process.env.TWILIO_WHATSAPP_FROM
    ),
  });
}

async function sendWhatsAppReply(toPhone: string, text: string) {
  if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
    await fetch(
      `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: toPhone,
          type: "text",
          text: { body: text },
        }),
      }
    ).catch(() => {});
  } else if (process.env.WHATSAPP_BOT_WEBHOOK_URL) {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (process.env.WHATSAPP_BOT_TOKEN) {
      headers.Authorization = `Bearer ${process.env.WHATSAPP_BOT_TOKEN}`;
    }
    await fetch(process.env.WHATSAPP_BOT_WEBHOOK_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({ phone: toPhone, to: `+${toPhone}`, message: text }),
    }).catch(() => {});
  }
}

// Incoming WhatsApp Messages Handler + Mark Queued OTPs Sent
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.action === "mark_sent" && body.id) {
      const auth = req.headers.get("authorization");
      if (auth !== `Bearer ${BOT_BRIDGE_TOKEN}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      await prisma.whatsAppLog.update({
        where: { id: String(body.id) },
        data: {
          status: "SENT",
          message: "6-digit registration OTP sent via WhatsApp Bot",
        },
      });
      return NextResponse.json({ success: true });
    }

    const metaMsg = body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    const fromPhone = String(metaMsg?.from || body?.from || body?.phone || "").replace(
      /\D/g,
      ""
    );
    const incomingText = String(
      metaMsg?.text?.body || body?.message || body?.text || ""
    ).trim();

    if (!fromPhone || !incomingText) {
      return NextResponse.json({ received: true });
    }

    await prisma.whatsAppLog.create({
      data: {
        phone: fromPhone,
        direction: "INBOUND",
        message: incomingText,
        provider: "thinethlms-bot",
        status: "RECEIVED",
      },
    });

    const lower = incomingText.toLowerCase();
    let reply =
      "*ThinethLms WhatsApp Bot*\nReply with:\n• *BANK* — View Academy Bank Accounts\n• *CLASSES* — View Upcoming Live Schedule\n• *HELP* — Academy Support Info";

    if (lower.includes("bank") || lower.includes("pay")) {
      const accounts = await prisma.bankAccount.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      });
      if (accounts.length > 0) {
        reply =
          "*Academy Bank Accounts:*\n" +
          accounts
            .map(
              (a) =>
                `• *${a.bankName}*\n  A/C: ${a.accountNumber}\n  Name: ${a.accountName} (${a.branch})`
            )
            .join("\n\n");
      } else {
        reply =
          "No bank accounts are listed yet. Please check the Payment Portal in your LMS dashboard.";
      }
    } else if (lower.includes("class") || lower.includes("zoom") || lower.includes("live")) {
      const upcoming = await prisma.liveClass.findMany({
        where: { scheduledAt: { gte: new Date() } },
        orderBy: { scheduledAt: "asc" },
        take: 3,
      });
      if (upcoming.length > 0) {
        reply =
          "*Upcoming Live Classes:*\n" +
          upcoming
            .map(
              (c) =>
                `• *${c.title}* (${c.platform})\n  ${new Date(c.scheduledAt).toLocaleString()}`
            )
            .join("\n\n") +
          "\n\nJoin unlocks 15 mins before start in your LMS Web Classroom.";
      } else {
        reply = "No upcoming live classes scheduled right now.";
      }
    }

    await sendWhatsAppReply(fromPhone, reply);
    await prisma.whatsAppLog.create({
      data: {
        phone: fromPhone,
        direction: "OUTBOUND",
        message: reply,
        provider: "thinethlms-bot",
        status: "SENT",
      },
    });

    return NextResponse.json({ success: true, reply });
  } catch (err) {
    console.error("[WhatsApp Bot Webhook Error]", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
