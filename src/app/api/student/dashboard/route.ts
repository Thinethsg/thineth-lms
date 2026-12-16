import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      studentId: true,
      academyEmail: true,
      fullName: true,
      email: true,
      phone: true,
      nicNumber: true,
      address: true,
      profilePhotoUrl: true,
      verificationStatus: true,
    },
  });

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session.userId, status: "ACTIVE" },
    include: { course: true },
    orderBy: { createdAt: "desc" },
  });

  const enrolledCourseIds = enrollments.map((e) => e.courseId);

  const upcomingClasses = await prisma.liveClass.findMany({
    where: {
      courseId: { in: enrolledCourseIds.length > 0 ? enrolledCourseIds : ["__none__"] },
      scheduledAt: { gte: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    },
    include: { course: { select: { title: true, monthLabel: true } } },
    orderBy: { scheduledAt: "asc" },
    take: 6,
  });

  const totalScheduledClasses = await prisma.liveClass.count({
    where: {
      courseId: { in: enrolledCourseIds.length > 0 ? enrolledCourseIds : ["__none__"] },
      scheduledAt: { lte: new Date(Date.now() + 2 * 60 * 60 * 1000) },
    },
  });

  const attendedCount = await prisma.attendance.count({
    where: {
      userId: session.userId,
      liveClass: {
        courseId: { in: enrolledCourseIds.length > 0 ? enrolledCourseIds : ["__none__"] },
      },
    },
  });

  const attendancePercentage =
    totalScheduledClasses > 0
      ? Math.min(100, Math.round((attendedCount / totalScheduledClasses) * 100))
      : 0;

  const examSubmissions = await prisma.examSubmission.findMany({
    where: { userId: session.userId },
    include: {
      exam: {
        select: { title: true, totalMarks: true, startsAt: true, course: { select: { title: true } } },
      },
    },
    orderBy: { submittedAt: "desc" },
  });

  const deliveries = await prisma.delivery.findMany({
    where: { userId: session.userId },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({
    user,
    enrollments,
    upcomingClasses,
    attendance: {
      attended: attendedCount,
      total: totalScheduledClasses,
      percentage: attendancePercentage,
    },
    examSubmissions,
    deliveries,
  });
}
