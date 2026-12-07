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
    select: { courseId: true },
  });
  const enrolledCourseIds = enrollments.map((e) => e.courseId);

  const exams = await prisma.exam.findMany({
    where: {
      courseId: { in: enrolledCourseIds.length > 0 ? enrolledCourseIds : ["__none__"] },
    },
    include: {
      course: { select: { title: true, monthLabel: true } },
      submissions: {
        where: { userId: session.userId },
      },
    },
    orderBy: { startsAt: "desc" },
  });

  // Strip correctIndex from questions sent to students before grading
  const sanitizedExams = exams.map((exam) => {
    let parsedQuestions: Array<{
      id: string;
      question: string;
      options: string[];
    }> = [];
    try {
      const raw = JSON.parse(exam.questionsJson || "[]") as Array<{
        id: string;
        question: string;
        options: string[];
      }>;
      parsedQuestions = raw.map((q) => ({
        id: q.id,
        question: q.question,
        options: q.options,
      }));
    } catch {
      parsedQuestions = [];
    }

    return {
      id: exam.id,
      title: exam.title,
      description: exam.description,
      course: exam.course,
      startsAt: exam.startsAt,
      endsAt: exam.endsAt,
      durationMinutes: exam.durationMinutes,
      totalMarks: exam.totalMarks,
      allowDocumentUpload: exam.allowDocumentUpload,
      questionPaperUrl: exam.questionPaperUrl,
      questions: parsedQuestions,
      submission: exam.submissions[0] || null,
    };
  });

  return NextResponse.json({ exams: sanitizedExams });
}
