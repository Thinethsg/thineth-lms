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

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const liveClass = await prisma.liveClass.findUnique({
    where: { id },
    include: { course: { select: { title: true, monthLabel: true } } },
  });

  if (!liveClass) {
    return NextResponse.json({ error: "Classroom not found." }, { status: 404 });
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: { userId: session.userId, courseId: liveClass.courseId },
    },
  });

  if (
    !enrollment ||
    enrollment.status !== "ACTIVE" ||
    new Date(enrollment.validUntil).getTime() < Date.now()
  ) {
    return NextResponse.json(
      { error: "Only paid/enrolled students can access this classroom." },
      { status: 403 }
    );
  }

  const unlockAtMs = liveClass.scheduledAt.getTime() - 15 * 60 * 1000;
  if (Date.now() < unlockAtMs) {
    return NextResponse.json(
      { error: "Classroom unlocks 15 minutes before scheduled start time." },
      { status: 403 }
    );
  }

  const student = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { fullName: true, studentId: true, academyEmail: true },
  });

  const displayName = `${student?.studentId || ""}-${student?.fullName || ""} (student)`;
  const meetingNumber = extractZoomMeetingNumber(liveClass.zoomUrl, liveClass.meetingId);
  const webZoomUrl = meetingNumber
    ? `https://app.zoom.us/wc/join/${meetingNumber}?uname=${encodeURIComponent(displayName)}`
    : liveClass.zoomUrl;

  return NextResponse.json({
    classroom: {
      id: liveClass.id,
      title: liveClass.title,
      topic: liveClass.topic,
      platform: liveClass.platform,
      scheduledAt: liveClass.scheduledAt,
      durationMinutes: liveClass.durationMinutes,
      courseTitle: liveClass.course.title,
      webZoomUrl,
      youtubeUrl: liveClass.youtubeUrl,
    },
    student: {
      fullName: student?.fullName || session.fullName,
      studentId: student?.studentId || session.studentId,
      academyEmail: student?.academyEmail,
      displayName,
    },
  });
}
