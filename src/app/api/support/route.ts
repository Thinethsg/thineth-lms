import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  const faqs = await prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } });

  const tickets = session
    ? await prisma.supportTicket.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return NextResponse.json({ faqs, tickets });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  try {
    const body = await req.json();
    const name = String(body.name || session?.fullName || "").trim();
    const email = String(body.email || session?.email || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "All support ticket fields are required." },
        { status: 400 }
      );
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        userId: session?.userId ?? null,
        name,
        email,
        subject,
        message,
        status: "OPEN",
      },
    });

    return NextResponse.json({
      success: true,
      ticket,
      message: "Support ticket submitted! The Teacher Admin will respond shortly.",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit support ticket." },
      { status: 500 }
    );
  }
}
