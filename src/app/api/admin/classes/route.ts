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

  if (type === "live") {
    const liveClass = await prisma.liveClass.create({
      data: {
        courseId: String(body.courseId),
        title: String(body.title),
        topic: body.topic ? String(body.topic) : null,
        scheduledAt: new Date(String(body.scheduledAt)),
        durationMinutes: Number(body.durationMinutes || 90),
        zoomUrl: String(body.zoomUrl),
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
    const course = await prisma.course.create({
      data: {
        title: String(body.title),
        subtitle: body.subtitle ? String(body.subtitle) : null,
        description: String(body.description || ""),
        monthLabel: String(body.monthLabel || "December 2026"),
        feeLkr: Number(body.feeLkr || 3500),
      },
    });
    return NextResponse.json({ success: true, course }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid class type." }, { status: 400 });
}
