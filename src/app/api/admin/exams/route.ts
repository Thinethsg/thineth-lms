import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const exam = await prisma.exam.create({
    data: {
      courseId: String(body.courseId),
      title: String(body.title),
      description: body.description ? String(body.description) : null,
      startsAt: new Date(String(body.startsAt)),
      endsAt: new Date(String(body.endsAt)),
      durationMinutes: Number(body.durationMinutes || 60),
      totalMarks: Number(body.totalMarks || 100),
      allowDocumentUpload: Boolean(body.allowDocumentUpload ?? true),
      questionsJson: body.questionsJson ? String(body.questionsJson) : "[]",
    },
  });

  return NextResponse.json({ success: true, exam }, { status: 201 });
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
