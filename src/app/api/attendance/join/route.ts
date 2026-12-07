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
  const checkInName = String(body.checkInName || "").trim();
  const studentCode = String(body.studentCode || "").trim();
  const deviceNote = body.deviceNote ? String(body.deviceNote).trim() : null;

  if (!liveClassId) {
    return NextResponse.json({ error: "liveClassId is required." }, { status: 400 });
  }

  if (!checkInName || !/^\d{6}$/.test(studentCode)) {
    return NextResponse.json(
      {
        error:
          "Both your 6-digit Student ID and Student Name are required to rename your profile before joining.",
      },
      { status: 400 }
    );
  }

  const liveClass = await prisma.liveClass.findUnique({
    where: { id: liveClassId },
  });

  if (!liveClass) {
    return NextResponse.json({ error: "Live class not found." }, { status: 404 });
  }

  // Strictly block unpaid / expired students from joining
  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: session.userId,
        courseId: liveClass.courseId,
      },
    },
  });

  if (
    !enrollment ||
    enrollment.status !== "ACTIVE" ||
    new Date(enrollment.validUntil).getTime() < Date.now()
  ) {
    return NextResponse.json(
      {
        error:
          "Payment required: Only paid/enrolled students can join this live meeting.",
      },
      { status: 403 }
    );
  }

  // Unlock join only 15 minutes before scheduled start time
  const unlockAtMs = liveClass.scheduledAt.getTime() - 15 * 60 * 1000;
  if (Date.now() < unlockAtMs) {
    return NextResponse.json(
      {
        error:
          "Meeting is locked. Students can join starting 15 minutes before the scheduled class time.",
      },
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

  const displayName = `${studentCode} - ${checkInName}`;
  let finalZoomUrl = liveClass.zoomUrl;
  if (finalZoomUrl) {
    try {
      const u = new URL(finalZoomUrl);
      u.searchParams.set("uname", displayName);
      finalZoomUrl = u.toString();
    } catch {
      // keep original if not valid URL
    }
  }

  return NextResponse.json({
    success: true,
    platform: liveClass.platform,
    zoomUrl: finalZoomUrl,
    youtubeUrl: liveClass.youtubeUrl,
    displayName,
    meetingId: liveClass.meetingId,
    passcode: liveClass.passcode,
    message:
      liveClass.platform === "YOUTUBE"
        ? "Attendance recorded! Opening YouTube Live session..."
        : `Attendance recorded as "${displayName}"! Opening Zoom session...`,
  });
}
