import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const loginType = body.loginType === "teacher" ? "teacher" : "student";
    const password = String(body.password || "");

    if (!password) {
      return NextResponse.json(
        { error: "Password is required." },
        { status: 400 }
      );
    }

    let user;
    if (loginType === "teacher") {
      const email = String(body.email || "").trim().toLowerCase();
      if (!email) {
        return NextResponse.json(
          { error: "Teacher email is required." },
          { status: 400 }
        );
      }
      user = await prisma.user.findUnique({ where: { email } });
      if (!user || user.role !== "teacher") {
        return NextResponse.json(
          { error: "Invalid Teacher Admin credentials." },
          { status: 401 }
        );
      }
    } else {
      const rawId = String(body.studentId || "").trim();
      const withoutDomain = rawId.toLowerCase().endsWith("@thinetheduacademy.lk")
        ? rawId.split("@")[0]
        : rawId;
      const normalizedId = withoutDomain.toUpperCase();
      if (!/^(TGL\d{6}|\d{6})$/.test(normalizedId)) {
        return NextResponse.json(
          {
            error:
              "Please enter a valid Student ID (e.g., TGL264123) or studentid@thinetheduacademy.lk email.",
          },
          { status: 400 }
        );
      }
      user = await prisma.user.findUnique({ where: { studentId: normalizedId } });
      if (!user || user.role !== "student") {
        return NextResponse.json(
          { error: "Invalid Student ID or password." },
          { status: 401 }
        );
      }
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return NextResponse.json(
        { error: "Invalid credentials. Please check and try again." },
        { status: 401 }
      );
    }

    const token = await signSessionToken({
      userId: user.id,
      role: user.role as "student" | "teacher",
      studentId: user.studentId,
      fullName: user.fullName,
      email: user.email,
    });

    const response = NextResponse.json({
      success: true,
      role: user.role,
      redirectTo: user.role === "teacher" ? "/admin" : "/dashboard",
      user: {
        id: user.id,
        studentId: user.studentId,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        verificationStatus: user.verificationStatus,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error("[Login Error]", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
