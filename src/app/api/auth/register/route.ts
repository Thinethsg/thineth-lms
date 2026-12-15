import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { saveUploadedFile } from "@/lib/uploads";
import { sendWelcomeStudentEmail } from "@/lib/email";

const GOOGLE_VERIFY_COOKIE = "thineth_google_verify";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "thineth-academy-super-secret-jwt-key-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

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

    // Verify Google Account Verification cookie
    const cookieStore = await cookies();
    const googleToken = cookieStore.get(GOOGLE_VERIFY_COOKIE)?.value;
    if (!googleToken) {
      return NextResponse.json(
        { error: "Please verify your email with Google before registering." },
        { status: 400 }
      );
    }

    let googleEmail = "";
    try {
      const { payload } = await jwtVerify(googleToken, getJwtSecret());
      if (payload.verified === true && typeof payload.email === "string") {
        googleEmail = payload.email.toLowerCase();
      }
    } catch {
      return NextResponse.json(
        { error: "Google verification expired. Please verify with Google again." },
        { status: 400 }
      );
    }

    if (!googleEmail || googleEmail !== email) {
      return NextResponse.json(
        {
          error:
            "Submitted email must match your Google-verified email address.",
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

    const response = NextResponse.json(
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
    response.cookies.set(GOOGLE_VERIFY_COOKIE, "", {
      httpOnly: true,
      path: "/",
      maxAge: 0,
    });
    return response;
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
