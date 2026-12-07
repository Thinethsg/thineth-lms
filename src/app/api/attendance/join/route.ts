import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const liveClassId = String(body.liveClassId || "").trim();
  const checkInName = body.checkInName ? String(body.checkInName).trim() : session.fullName;
  const studentCode = body.studentCode ? String(body.studentCode).trim() : session.studentId;
  const deviceNote = body.deviceNote ? String(body.deviceNote).trim() : null;

  if (!liveClassId) {
    return NextResponse.json({ error: "liveClassId is required." }, { status: 400 });
  }

  const liveClass = await prisma.liveClass.findUnique({
    where: { id: liveClassId },
  });

  if (!liveClass) {
    return NextResponse.json({ error: "Live class not found." }, { status: 404 });
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: session.userId,
        courseId: liveClass.courseId,
      },
    },
  });

  if (!enrollment || enrollment.status !== "ACTIVE") {
    return NextResponse.json(
      { error: "Please enroll and pay for this class to join." },
      { status: 403 }
    );
  }

  await prisma.attendance.upsert({
    where: {
      userId_liveClassId: {
        userId: session.userId,
        liveClassId: liveClass.id,
      },
    },
    update: {
      joinedAt: new Date(),
      checkInName,
      studentCode,
      deviceNote,
    },
    create: {
      userId: session.userId,
      liveClassId: liveClass.id,
      checkInName,
      studentCode,
      deviceNote,
    },
  });

  return NextResponse.json({
    success: true,
    platform: liveClass.platform,
    zoomUrl: liveClass.zoomUrl,
    youtubeUrl: liveClass.youtubeUrl,
    meetingId: liveClass.meetingId,
    passcode: liveClass.passcode,
    message:
      liveClass.platform === "YOUTUBE"
        ? "Attendance recorded! Opening YouTube Live session..."
        : "Attendance recorded! Opening Zoom session...",
  });
}
