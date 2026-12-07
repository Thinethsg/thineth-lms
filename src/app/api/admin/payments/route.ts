import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const paymentId = String(body.paymentId || "");
  const status = String(body.status || "");
  const adminNote = body.adminNote ? String(body.adminNote) : undefined;

  if (!paymentId || !["APPROVED", "REJECTED"].includes(status)) {
    return NextResponse.json({ error: "Invalid payment update." }, { status: 400 });
  }

  const payment = await prisma.payment.update({
    where: { id: paymentId },
    data: {
      status,
      ...(adminNote !== undefined ? { adminNote } : {}),
    },
  });

  if (status === "APPROVED") {
    const validUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await prisma.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: payment.userId,
          courseId: payment.courseId,
        },
      },
      update: { status: "ACTIVE", validUntil },
      create: {
        userId: payment.userId,
        courseId: payment.courseId,
        status: "ACTIVE",
        validUntil,
      },
    });
  }

  return NextResponse.json({ success: true, payment });
}
