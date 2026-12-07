import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveUploadedFile } from "@/lib/uploads";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: examId } = await context.params;
  const exam = await prisma.exam.findUnique({ where: { id: examId } });
  if (!exam) {
    return NextResponse.json({ error: "Exam not found." }, { status: 404 });
  }

  const now = new Date();
  if (now < exam.startsAt) {
    return NextResponse.json({ error: "This exam has not started yet." }, { status: 400 });
  }
  if (now > exam.endsAt) {
    return NextResponse.json({ error: "Exam submission window has closed." }, { status: 400 });
  }

  try {
    const formData = await req.formData();
    const answersRaw = String(formData.get("answersJson") || "{}");
    const docFile = formData.get("document");

    let documentUrl: string | undefined;
    if (docFile instanceof File && docFile.size > 0) {
      documentUrl = await saveUploadedFile(docFile, "exams");
    }

    // Auto-grade MCQ portion if questions exist and no manual-only document
    let autoScore: number | null = null;
    let status = "SUBMITTED";
    try {
      const questions = JSON.parse(exam.questionsJson || "[]") as Array<{
        id: string;
        correctIndex?: number;
      }>;
      const studentAnswers = JSON.parse(answersRaw) as Record<string, number>;
      if (questions.length > 0 && !documentUrl) {
        let correct = 0;
        for (const q of questions) {
          if (
            typeof q.correctIndex === "number" &&
            studentAnswers[q.id] === q.correctIndex
          ) {
            correct++;
          }
        }
        autoScore = Math.round((correct / questions.length) * exam.totalMarks);
        status = "GRADED";
      }
    } catch {
      // keep SUBMITTED
    }

    const submission = await prisma.examSubmission.upsert({
      where: {
        examId_userId: { examId: exam.id, userId: session.userId },
      },
      update: {
        answersJson: answersRaw,
        ...(documentUrl ? { documentUrl } : {}),
        ...(autoScore !== null ? { score: autoScore } : {}),
        status,
        submittedAt: new Date(),
      },
      create: {
        examId: exam.id,
        userId: session.userId,
        answersJson: answersRaw,
        documentUrl: documentUrl ?? null,
        score: autoScore,
        status,
      },
    });

    return NextResponse.json({
      success: true,
      submission,
      message: "Exam submitted successfully!",
    });
  } catch (err) {
    console.error("[Exam Submit Error]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit exam." },
      { status: 500 }
    );
  }
}
