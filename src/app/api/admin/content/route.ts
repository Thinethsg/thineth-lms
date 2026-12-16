import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();

  if (body.action === "update_about") {
    const about = await prisma.siteContent.upsert({
      where: { key: "about_page" },
      update: {
        title: String(body.title),
        subtitle: body.subtitle ? String(body.subtitle) : null,
        body: String(body.body),
        highlights: JSON.stringify(body.highlights || []),
      },
      create: {
        key: "about_page",
        title: String(body.title),
        subtitle: body.subtitle ? String(body.subtitle) : null,
        body: String(body.body),
        highlights: JSON.stringify(body.highlights || []),
      },
    });
    return NextResponse.json({ success: true, about });
  }

  if (body.action === "reply_ticket") {
    const ticket = await prisma.supportTicket.update({
      where: { id: String(body.ticketId) },
      data: {
        reply: String(body.reply),
        status: "REPLIED",
      },
    });
    return NextResponse.json({ success: true, ticket });
  }

  if (body.action === "add_faq") {
    const faq = await prisma.faqItem.create({
      data: {
        category: String(body.category || "General"),
        question: String(body.question),
        answer: String(body.answer),
      },
    });
    return NextResponse.json({ success: true, faq });
  }

  if (body.action === "update_lms_config") {
    const configJson = JSON.stringify(body.config || {});
    const saved = await prisma.siteContent.upsert({
      where: { key: "lms_config" },
      update: {
        title: String(body.config?.brandName || "Thineth Gamage Academy"),
        body: configJson,
      },
      create: {
        key: "lms_config",
        title: String(body.config?.brandName || "Thineth Gamage Academy"),
        body: configJson,
      },
    });
    return NextResponse.json({ success: true, saved });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
