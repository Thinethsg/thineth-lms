import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const type = body.type;

  if (type === "live" || type === "youtube_live") {
    const isYoutube = type === "youtube_live" || body.platform === "YOUTUBE";
    const liveClass = await prisma.liveClass.create({
      data: {
        courseId: String(body.courseId),
        title: String(body.title),
        topic: body.topic ? String(body.topic) : null,
        platform: isYoutube ? "YOUTUBE" : String(body.platform || "ZOOM"),
        scheduledAt: new Date(String(body.scheduledAt)),
        durationMinutes: Number(body.durationMinutes || 90),
        zoomUrl: body.zoomUrl ? String(body.zoomUrl) : null,
        youtubeUrl: body.youtubeUrl ? String(body.youtubeUrl) : null,
        meetingId: body.meetingId ? String(body.meetingId) : null,
        passcode: body.passcode ? String(body.passcode) : null,
      },
    });
    return NextResponse.json({ success: true, liveClass }, { status: 201 });
  }

  if (type === "recording") {
    const recordedLesson = await prisma.recordedLesson.create({
      data: {
        courseId: String(body.courseId),
        category: String(body.category || "Theory"),
        title: String(body.title),
        description: body.description ? String(body.description) : null,
        videoUrl: String(body.videoUrl),
        notesUrl: body.notesUrl ? String(body.notesUrl) : "/sample-notes.txt",
        duration: String(body.duration || "45 mins"),
      },
    });
    return NextResponse.json({ success: true, recordedLesson }, { status: 201 });
  }

  if (type === "course") {
    const parsedFee =
      body.feeLkr !== undefined && body.feeLkr !== ""
        ? Math.max(0, Number(body.feeLkr))
        : 3500;
    const bundleItems = Array.isArray(body.bundleItems)
      ? JSON.stringify(body.bundleItems)
      : typeof body.bundleItems === "string"
        ? body.bundleItems
        : "[]";
    const course = await prisma.course.create({
      data: {
        title: String(body.title),
        subtitle: body.subtitle ? String(body.subtitle) : null,
        description: String(body.description || ""),
        instructor: body.instructor
          ? String(body.instructor).trim()
          : "A.G. Thineth Thathsara",
        monthLabel: String(body.monthLabel || "December 2026"),
        feeLkr: parsedFee,
        isBundle: Boolean(body.isBundle),
        bundleItems,
      },
    });
    return NextResponse.json({ success: true, course }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid class type." }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json({ error: "Course ID is required." }, { status: 400 });
  }

  const course = await prisma.course.update({
    where: { id },
    data: {
      ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
      ...(body.subtitle !== undefined ? { subtitle: body.subtitle ? String(body.subtitle).trim() : null } : {}),
      ...(body.description !== undefined ? { description: String(body.description) } : {}),
      ...(body.instructor !== undefined
        ? { instructor: String(body.instructor).trim() || "A.G. Thineth Thathsara" }
        : {}),
      ...(body.monthLabel !== undefined ? { monthLabel: String(body.monthLabel).trim() } : {}),
      ...(body.feeLkr !== undefined ? { feeLkr: Number(body.feeLkr) } : {}),
      ...(body.isBundle !== undefined ? { isBundle: Boolean(body.isBundle) } : {}),
      ...(body.bundleItems !== undefined
        ? {
            bundleItems: Array.isArray(body.bundleItems)
              ? JSON.stringify(body.bundleItems)
              : String(body.bundleItems),
          }
        : {}),
      ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
    },
  });

  return NextResponse.json({ success: true, course });
}

export async function DELETE(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id") || "";
  const kind = req.nextUrl.searchParams.get("kind") || "course";
  if (!id) {
    return NextResponse.json({ error: "ID is required." }, { status: 400 });
  }

  if (kind === "live") {
    await prisma.liveClass.delete({ where: { id } });
    return NextResponse.json({ success: true });
  }

  if (kind === "recording") {
    await prisma.recordedLesson.delete({ where: { id } });
    return NextResponse.json({ success: true });
  }

  await prisma.course.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
