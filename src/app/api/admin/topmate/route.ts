import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const notes = await prisma.topmateNote.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ notes });
}

export async function POST(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const note = await prisma.topmateNote.create({
    data: {
      sessionName: String(body.sessionName || "Breaking into Design — 30-min Video"),
      menteeName: body.menteeName ? String(body.menteeName) : null,
      scheduledAt: body.scheduledAt ? String(body.scheduledAt) : null,
      notes: body.notes ? String(body.notes) : null,
      status: String(body.status || "UPCOMING"),
    },
  });

  return NextResponse.json({ success: true, note }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const note = await prisma.topmateNote.update({
    where: { id: String(body.id) },
    data: { status: String(body.status || "COMPLETED") },
  });
  return NextResponse.json({ success: true, note });
}
