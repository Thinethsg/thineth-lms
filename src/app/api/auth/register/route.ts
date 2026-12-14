import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { saveUploadedFile } from "@/lib/uploads";
import { sendWelcomeStudentEmail } from "@/lib/email";

function isValidSriLankanNIC(nic: string): boolean {
  const cleaned = nic.trim().toUpperCase();
  return /^(\d{9}[VX]|\d{12})$/.test(cleaned);
}

async function generateUniqueStudentId(): Promise<string> {
  for (let i = 0; i < 25; i++) {
    const candidate = String(Math.floor(100000 + Math.random() * 900000));
    const exists = await prisma.user.findUnique({
      where: { studentId: candidate },
      select: { id: true },
    });
    if (!exists) return candidate;
  }
  throw new Error("Could not generate unique 6-digit Student ID. Please retry.");
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const fullName = String(formData.get("fullName") || "").trim();
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");
    const phone = String(formData.get("phone") || "").trim();
    const nicNumber = String(formData.get("nicNumber") || "").trim().toUpperCase();
    const address = String(formData.get("address") || "").trim();
    const otpCode = String(formData.get("otpCode") || "").trim();

    const profilePhoto = formData.get("profilePhoto");
    const nicFront = formData.get("nicFront");
    const nicBack = formData.get("nicBack");

    if (!fullName || !email || !password || !phone || !nicNumber || !address) {
      return NextResponse.json(
        { error: "All required personal and contact fields must be filled." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    if (!isValidSriLankanNIC(nicNumber)) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid Sri Lankan NIC number (e.g., 200245678912 or 981234567V).",
        },
        { status: 400 }
      );
    }

    if (otpCode.length !== 6 || !/^\d{6}$/.test(otpCode)) {
      return NextResponse.json(
        { error: "Please enter the 6-digit WhatsApp OTP sent to your phone number." },
        { status: 400 }
      );
    }

    const digits = phone.replace(/\D/g, "");
    const normalizedPhone =
      digits.startsWith("0") && digits.length === 10
        ? "94" + digits.slice(1)
        : digits.length === 9 && digits.startsWith("7")
          ? "94" + digits
          : digits;

    const otpRecord = await prisma.otpVerification.findFirst({
      where: {
        phone: { in: [phone, normalizedPhone] },
        code: otpCode,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otpRecord) {
      return NextResponse.json(
        { error: "Invalid or expired WhatsApp OTP. Please request a new OTP." },
        { status: 400 }
      );
    }

    await prisma.otpVerification.deleteMany({
      where: { phone: { in: [phone, normalizedPhone] } },
    });

    if (
      !(profilePhoto instanceof File) ||
      profilePhoto.size === 0 ||
      !(nicFront instanceof File) ||
      nicFront.size === 0 ||
      !(nicBack instanceof File) ||
      nicBack.size === 0
    ) {
      return NextResponse.json(
        {
          error:
            "Clear Profile Photo, NIC Front Photo, and NIC Back Photo are all required.",
        },
        { status: 400 }
      );
    }

    const existingEmail = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existingEmail) {
      return NextResponse.json(
        { error: "An account with this email address already exists." },
        { status: 409 }
      );
    }

    const [profilePhotoUrl, nicFrontUrl, nicBackUrl] = await Promise.all([
      saveUploadedFile(profilePhoto, "profiles"),
      saveUploadedFile(nicFront, "nics"),
      saveUploadedFile(nicBack, "nics"),
    ]);

    const studentId = await generateUniqueStudentId();
    const academyEmail = `${studentId}@thinetheduacademy.lk`;
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        role: "student",
        studentId,
        academyEmail,
        fullName,
        email,
        passwordHash,
        phone,
        nicNumber,
        address,
        profilePhotoUrl,
        nicFrontUrl,
        nicBackUrl,
        verificationStatus: "PENDING",
        otpVerified: true,
      },
    });

    const emailResult = await sendWelcomeStudentEmail({
      userId: user.id,
      to: user.email,
      fullName: user.fullName,
      studentId,
      academyEmail,
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Registration successful! Please check your email for your unique 6-digit Student ID, Academy Email, and login instructions.",
        studentId,
        academyEmail,
        email: user.email,
        verificationStatus: user.verificationStatus,
        emailMode: emailResult.mode,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Register Error]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to complete registration.",
      },
      { status: 500 }
    );
  }
}
