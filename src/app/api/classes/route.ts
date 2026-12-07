import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session.userId, status: "ACTIVE" },
    include: { course: true },
  });

  const enrolledCourseIds = enrollments.map((e) => e.courseId);

  const [liveClasses, recordedLessons, documents] = await Promise.all([
    prisma.liveClass.findMany({
      where: {
        courseId: { in: enrolledCourseIds.length > 0 ? enrolledCourseIds : ["__none__"] },
      },
      include: {
        course: { select: { title: true, monthLabel: true } },
        attendances: {
          where: { userId: session.userId },
          select: { joinedAt: true },
        },
      },
      orderBy: { scheduledAt: "asc" },
    }),
    prisma.recordedLesson.findMany({
      where: {
        courseId: { in: enrolledCourseIds.length > 0 ? enrolledCourseIds : ["__none__"] },
      },
      include: {
        course: { select: { title: true, monthLabel: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.lessonDocument.findMany({
      where: {
        courseId: { in: enrolledCourseIds.length > 0 ? enrolledCourseIds : ["__none__"] },
      },
      include: {
        course: { select: { title: true, monthLabel: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({
    student: {
      fullName: session.fullName,
      studentId: session.studentId,
    },
    enrollments,
    liveClasses,
    recordedLessons,
    documents,
  });
}
