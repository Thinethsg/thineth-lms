import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const student = await prisma.user.findUnique({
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
      nicFrontUrl: true,
      nicBackUrl: true,
      verificationStatus: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ student });
}

export async function PATCH(req: NextRequest) {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const address = String(body.address || "").trim();
  const phone = body.phone ? String(body.phone).trim() : undefined;

  if (!address || address.length < 5) {
    return NextResponse.json(
      { error: "Please enter a valid residential address for study pack deliveries." },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id: session.userId },
    data: {
      address,
      ...(phone ? { phone } : {}),
    },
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

  return NextResponse.json({ success: true, student: updated });
}
