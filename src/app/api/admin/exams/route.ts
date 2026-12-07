import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveUploadedFile } from "@/lib/uploads";

export async function POST(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const contentType = req.headers.get("content-type") || "";
    let courseId = "";
    let title = "";
    let description: string | null = null;
    let startsAtRaw = "";
    let endsAtRaw = "";
    let durationMinutes = 60;
    let totalMarks = 100;
    let allowDocumentUpload = true;
    let questionsJson = "[]";
    let questionPaperUrl: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const fd = await req.formData();
      courseId = String(fd.get("courseId") || "");
      title = String(fd.get("title") || "").trim();
      description = fd.get("description") ? String(fd.get("description")).trim() : null;
      startsAtRaw = String(fd.get("startsAt") || "");
      endsAtRaw = String(fd.get("endsAt") || "");
      durationMinutes = Number(fd.get("durationMinutes") || 60);
      totalMarks = Number(fd.get("totalMarks") || 100);
      allowDocumentUpload = fd.get("allowDocumentUpload") !== "false";
      questionsJson = fd.get("questionsJson") ? String(fd.get("questionsJson")) : "[]";

      const externalUrl = String(fd.get("questionPaperUrl") || "").trim();
      const paperFile = fd.get("questionPaperFile");
      if (paperFile instanceof File && paperFile.size > 0) {
        questionPaperUrl = await saveUploadedFile(paperFile, "documents");
      } else if (externalUrl) {
        questionPaperUrl = externalUrl;
      }
    } else {
      const body = await req.json();
      courseId = String(body.courseId || "");
      title = String(body.title || "").trim();
      description = body.description ? String(body.description) : null;
      startsAtRaw = String(body.startsAt || "");
      endsAtRaw = String(body.endsAt || "");
      durationMinutes = Number(body.durationMinutes || 60);
      totalMarks = Number(body.totalMarks || 100);
      allowDocumentUpload = Boolean(body.allowDocumentUpload ?? true);
      questionsJson = body.questionsJson ? String(body.questionsJson) : "[]";
      questionPaperUrl = body.questionPaperUrl ? String(body.questionPaperUrl).trim() : null;
    }

    if (!courseId || !title || !startsAtRaw || !endsAtRaw) {
      return NextResponse.json(
        { error: "Subject, Exam Title, Start Time, and End Time are required." },
        { status: 400 }
      );
    }

    const exam = await prisma.exam.create({
      data: {
        courseId,
        title,
        description,
        startsAt: new Date(startsAtRaw),
        endsAt: new Date(endsAtRaw),
        durationMinutes,
        totalMarks,
        allowDocumentUpload,
        questionPaperUrl,
        questionsJson,
      },
    });

    return NextResponse.json({ success: true, exam }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to publish exam." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const submissionId = String(body.submissionId || "");
  if (!submissionId) {
    return NextResponse.json({ error: "submissionId required." }, { status: 400 });
  }

  const submission = await prisma.examSubmission.update({
    where: { id: submissionId },
    data: {
      score: body.score !== undefined ? Number(body.score) : undefined,
      rank: body.rank !== undefined && body.rank !== "" ? Number(body.rank) : null,
      grade: body.grade ? String(body.grade) : null,
      remarks: body.remarks ? String(body.remarks) : null,
      status: "GRADED",
    },
  });

  return NextResponse.json({ success: true, submission });
}
