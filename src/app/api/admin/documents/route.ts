import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveUploadedFile } from "@/lib/uploads";

export async function GET() {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const documents = await prisma.lessonDocument.findMany({
    include: { course: { select: { title: true, monthLabel: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ documents });
}

export async function POST(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const courseId = String(formData.get("courseId") || "");
    const title = String(formData.get("title") || "").trim();
    const category = String(formData.get("category") || "Lesson Notes").trim();
    const description = String(formData.get("description") || "").trim();
    const externalUrl = String(formData.get("externalUrl") || "").trim();
    const file = formData.get("file");

    if (!courseId || !title) {
      return NextResponse.json(
        { error: "Subject/Course and Document Title are required." },
        { status: 400 }
      );
    }

    let fileUrl = externalUrl;
    if (file instanceof File && file.size > 0) {
      fileUrl = await saveUploadedFile(file, "documents");
    }

    if (!fileUrl) {
      return NextResponse.json(
        { error: "Please upload a document file or provide a document link." },
        { status: 400 }
      );
    }

    const document = await prisma.lessonDocument.create({
      data: {
        courseId,
        title,
        category: category || "Lesson Notes",
        description: description || null,
        fileUrl,
      },
    });

    return NextResponse.json({ success: true, document }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to upload lesson document.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Document ID is required." }, { status: 400 });
  }

  await prisma.lessonDocument.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
