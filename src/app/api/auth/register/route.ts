import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { saveUploadedFile } from "@/lib/uploads";
import { sendWelcomeStudentEmail } from "@/lib/email";
import { generateStudentId } from "@/lib/studentId";

function isValidSriLankanNIC(nic: string): boolean {
  const cleaned = nic.trim().toUpperCase();
  return /^(\d{9}[VX]|\d{12})$/.test(cleaned);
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
    const genderRaw = String(formData.get("gender") || "MALE").toUpperCase();
    const gender: "MALE" | "FEMALE" = genderRaw === "FEMALE" ? "FEMALE" : "MALE";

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

    const studentId = await generateStudentId(gender);
    const academyEmail = `${studentId.toLowerCase()}@thinetheduacademy.lk`;
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        role: "student",
        studentId,
        academyEmail,
        gender,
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
    }).catch(() => ({ delivered: false, mode: "local-log" as const }));

    return NextResponse.json(
      {
        success: true,
        message: emailResult.delivered
          ? "Registration successful! Your official Student ID, Barcode, and Academy Email have been sent to your email and are shown below."
          : "Registration successful! Please save your official Student ID, Barcode, and Academy Email below to sign in.",
        studentId,
        academyEmail,
        gender,
        email: user.email,
        verificationStatus: user.verificationStatus,
        emailDelivered: emailResult.delivered,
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
