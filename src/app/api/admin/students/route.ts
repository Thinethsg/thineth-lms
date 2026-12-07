import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const userId = String(body.userId || "");
  const verificationStatus = String(body.verificationStatus || "");

  if (!userId || !["VERIFIED", "REJECTED", "PENDING"].includes(verificationStatus)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const student = await prisma.user.update({
    where: { id: userId },
    data: { verificationStatus },
    select: { id: true, studentId: true, fullName: true, verificationStatus: true },
  });

  return NextResponse.json({ success: true, student });
}
