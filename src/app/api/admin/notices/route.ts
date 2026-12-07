import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const title = String(body.title || "").trim();
  const message = String(body.message || "").trim();
  const category = String(body.category || "General").trim();
  const isPinned = Boolean(body.isPinned);

  if (!title || !message) {
    return NextResponse.json(
      { error: "Notice title and message are required." },
      { status: 400 }
    );
  }

  const notice = await prisma.notice.create({
    data: { title, message, category, isPinned },
  });

  return NextResponse.json({ success: true, notice }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Notice ID is required." }, { status: 400 });
  }

  await prisma.notice.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
