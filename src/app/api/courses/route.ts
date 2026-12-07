import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [courses, enrollments] = await Promise.all([
    prisma.course.findMany({
      where: { isActive: true },
      orderBy: [{ isBundle: "desc" }, { createdAt: "asc" }],
    }),
    prisma.enrollment.findMany({
      where: { userId: session.userId, status: "ACTIVE" },
      select: { courseId: true, validUntil: true },
    }),
  ]);

  return NextResponse.json({
    student: {
      fullName: session.fullName,
      studentId: session.studentId,
    },
    courses,
    enrollments,
  });
}
