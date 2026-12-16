import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function extractZoomMeetingNumber(zoomUrl: string | null, meetingId: string | null): string | null {
  if (meetingId) {
    const digits = meetingId.replace(/\D/g, "");
    if (digits.length >= 9) return digits;
  }
  if (zoomUrl) {
    const match = zoomUrl.match(/\/j\/(\d{9,12})/);
    if (match?.[1]) return match[1];
  }
  return null;
}

export async function POST(req: NextRequest) {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const liveClassId = String(body.liveClassId || "").trim();
  const deviceNote = body.deviceNote ? String(body.deviceNote).trim() : "Web Browser";

  if (!liveClassId) {
    return NextResponse.json({ error: "liveClassId is required." }, { status: 400 });
  }

  // Locked to verified student account (prevents renaming/spoofing)
  const student = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { fullName: true, studentId: true, academyEmail: true, email: true },
  });

  if (!student?.studentId || !student.fullName) {
    return NextResponse.json(
      { error: "Verified 6-digit Student ID and Name are required." },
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

  const zoomDisplayName = `${student.studentId}-${student.fullName} (student)`;
  const zoomRegisteredEmail =
    student.academyEmail || `${student.studentId.toLowerCase()}@thinetheduacademy.lk`;

  await prisma.attendance.upsert({
    where: {
      userId_liveClassId: {
        userId: session.userId,
        liveClassId: liveClass.id,
      },
    },
    update: {
      joinedAt: new Date(),
      checkInName: student.fullName,
      studentCode: student.studentId,
      zoomDisplayName,
      zoomRegisteredEmail,
      browserOnly: true,
      deviceNote,
    },
    create: {
      userId: session.userId,
      liveClassId: liveClass.id,
      checkInName: student.fullName,
      studentCode: student.studentId,
      zoomDisplayName,
      zoomRegisteredEmail,
      browserOnly: true,
      deviceNote,
    },
  });

  // Build browser-only Zoom Web Client URL (never desktop app) if Zoom meeting ID is available
  const meetingNumber = extractZoomMeetingNumber(liveClass.zoomUrl, liveClass.meetingId);
  const webZoomUrl = meetingNumber
    ? `https://app.zoom.us/wc/join/${meetingNumber}?uname=${encodeURIComponent(zoomDisplayName)}`
    : liveClass.zoomUrl;

  return NextResponse.json({
    success: true,
    platform: liveClass.platform,
    classroomUrl: `/dashboard/classroom/${liveClass.id}`,
    webZoomUrl,
    youtubeUrl: liveClass.youtubeUrl,
    displayName: zoomDisplayName,
    registeredEmail: zoomRegisteredEmail,
    message: `Official Zoom registration complete as "${zoomDisplayName}". Opening browser classroom...`,
  });
}
