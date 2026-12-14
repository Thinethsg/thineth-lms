import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [
    students,
    courses,
    payments,
    liveClasses,
    recordedLessons,
    documents,
    exams,
    submissions,
    deliveries,
    about,
    faqs,
    tickets,
    topmateNotes,
    bankAccounts,
    notices,
    attendances,
  ] = await Promise.all([
    prisma.user.findMany({
      where: { role: "student" },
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
        nicFrontUrl: true,
        nicBackUrl: true,
        verificationStatus: true,
        createdAt: true,
        enrollments: {
          include: { course: { select: { title: true, monthLabel: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.course.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.payment.findMany({
      include: {
        user: { select: { fullName: true, studentId: true, email: true } },
        course: { select: { title: true, monthLabel: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.liveClass.findMany({
      include: {
        course: { select: { title: true } },
        _count: { select: { attendances: true } },
      },
      orderBy: { scheduledAt: "desc" },
    }),
    prisma.recordedLesson.findMany({
      include: { course: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.lessonDocument.findMany({
      include: { course: { select: { title: true, monthLabel: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.exam.findMany({
      include: { course: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.examSubmission.findMany({
      include: {
        user: { select: { fullName: true, studentId: true } },
        exam: { select: { title: true, totalMarks: true } },
      },
      orderBy: { submittedAt: "desc" },
    }),
    prisma.delivery.findMany({
      include: {
        user: { select: { fullName: true, studentId: true, address: true, phone: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.siteContent.findUnique({ where: { key: "about_page" } }),
    prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.supportTicket.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.topmateNote.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.bankAccount.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.notice.findMany({ orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }] }),
    prisma.attendance.findMany({
      include: {
        user: { select: { fullName: true, studentId: true, academyEmail: true } },
        liveClass: { select: { title: true, platform: true } },
      },
      orderBy: { joinedAt: "desc" },
      take: 100,
    }),
  ]);

  return NextResponse.json({
    students,
    courses,
    payments,
    liveClasses,
    recordedLessons,
    documents,
    exams,
    submissions,
    deliveries,
    about,
    faqs,
    tickets,
    topmateNotes,
    bankAccounts,
    notices,
    attendances,
  });
}
