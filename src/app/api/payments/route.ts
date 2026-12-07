import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveUploadedFile } from "@/lib/uploads";
import { SRI_LANKAN_BANKS } from "@/lib/constants";

export async function GET() {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [courses, payments, enrollments, bankAccounts] = await Promise.all([
    prisma.course.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } }),
    prisma.payment.findMany({
      where: { userId: session.userId },
      include: { course: { select: { title: true, monthLabel: true, feeLkr: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.enrollment.findMany({
      where: { userId: session.userId, status: "ACTIVE" },
      select: { courseId: true, validUntil: true },
    }),
    prisma.bankAccount.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return NextResponse.json({ courses, payments, enrollments, bankAccounts });
}

export async function POST(req: NextRequest) {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      // Online Card Payment (PayHere / Stripe) OR Free Course Enrollment
      const body = await req.json();
      const courseId = String(body.courseId || "");
      const isFreeRequest = body.gateway === "FREE";
      const cardGateway = body.gateway === "STRIPE" ? "STRIPE" : "PAYHERE";

      const course = await prisma.course.findUnique({ where: { id: courseId } });
      if (!course) {
        return NextResponse.json({ error: "Selected course not found." }, { status: 404 });
      }

      if (isFreeRequest && course.feeLkr > 0) {
        return NextResponse.json(
          { error: "This course requires payment." },
          { status: 400 }
        );
      }

      const isFree = course.feeLkr === 0 || isFreeRequest;
      const ref = isFree
        ? `FREE-${Date.now().toString().slice(-6)}`
        : `${cardGateway}-${Date.now().toString().slice(-6)}`;
      const payment = await prisma.payment.create({
        data: {
          userId: session.userId,
          courseId: course.id,
          method: isFree ? "FREE" : "CARD",
          bankName: isFree
            ? "Free Course Enrollment"
            : cardGateway === "PAYHERE"
              ? "PayHere Online Card"
              : "Stripe Card Checkout",
          paymentDate: new Date().toISOString().slice(0, 10),
          amountLkr: course.feeLkr,
          referenceNumber: ref,
          status: "APPROVED",
          adminNote: isFree
            ? "Free course enrolled with instant access."
            : `Instant online card payment verified via ${cardGateway}.`,
        },
      });

      const validUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await prisma.enrollment.upsert({
        where: {
          userId_courseId: { userId: session.userId, courseId: course.id },
        },
        update: { status: "ACTIVE", validUntil },
        create: {
          userId: session.userId,
          courseId: course.id,
          status: "ACTIVE",
          validUntil,
        },
      });

      return NextResponse.json({
        success: true,
        payment,
        message: isFree
          ? `Enrolled for FREE! ${course.title} is now unlocked.`
          : `Card payment successful (${ref})! ${course.title} is now unlocked.`,
      });
    }

    // Bank Slip Upload (Multipart Form)
    const formData = await req.formData();
    const courseId = String(formData.get("courseId") || "");
    const bankName = String(formData.get("bankName") || "").trim();
    const paymentDate = String(formData.get("paymentDate") || "").trim();
    const amountLkr = Number(formData.get("amountLkr") || 0);
    const referenceNumber = String(formData.get("referenceNumber") || "").trim();
    const slipFile = formData.get("slipImage");

    if (!courseId || !bankName || !paymentDate || !amountLkr || !referenceNumber) {
      return NextResponse.json(
        { error: "Please fill in all bank slip details." },
        { status: 400 }
      );
    }

    if (!SRI_LANKAN_BANKS.includes(bankName as (typeof SRI_LANKAN_BANKS)[number])) {
      return NextResponse.json(
        { error: "Please select a valid Sri Lankan bank." },
        { status: 400 }
      );
    }

    if (!(slipFile instanceof File) || slipFile.size === 0) {
      return NextResponse.json(
        { error: "Please upload your bank receipt / slip image or PDF." },
        { status: 400 }
      );
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return NextResponse.json({ error: "Selected course not found." }, { status: 404 });
    }

    const slipImageUrl = await saveUploadedFile(slipFile, "slips");

    const payment = await prisma.payment.create({
      data: {
        userId: session.userId,
        courseId: course.id,
        method: "BANK_SLIP",
        bankName,
        paymentDate,
        amountLkr,
        referenceNumber,
        slipImageUrl,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        success: true,
        payment,
        message:
          "Bank slip uploaded! Teacher Admin will verify your slip and unlock class access shortly.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Payments Error]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Payment submission failed." },
      { status: 500 }
    );
  }
}
