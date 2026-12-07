import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const nicNumber = String(body.nicNumber || "").trim().toUpperCase();
    const newPassword = body.newPassword ? String(body.newPassword) : null;

    if (!email || !nicNumber) {
      return NextResponse.json(
        { error: "Email and Sri Lankan NIC Number are required for recovery." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.role !== "student" || user.nicNumber.toUpperCase() !== nicNumber) {
      return NextResponse.json(
        { error: "No matching student account found for that Email and NIC." },
        { status: 404 }
      );
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters." },
          { status: 400 }
        );
      }
      const passwordHash = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      });
    }

    await sendEmail({
      userId: user.id,
      to: user.email,
      subject: `Account Recovery — Your 6-Digit Student ID: ${user.studentId}`,
      text: `Hello ${user.fullName},\n\nYour 6-digit Student ID is: ${user.studentId}.${
        newPassword ? "\nYour password has also been updated." : ""
      }\n\nSign in at /login.`,
      html: `<p>Hello <strong>${user.fullName}</strong>,</p><p>Your 6-digit Student ID is: <strong style="font-size:20px;color:#2563eb;">${user.studentId}</strong></p>${
        newPassword ? "<p>Your password has been updated.</p>" : ""
      }`,
    });

    return NextResponse.json({
      success: true,
      message: newPassword
        ? "Password updated and your 6-digit Student ID has been sent to your email."
        : "Your 6-digit Student ID has been sent to your registered email address.",
      studentIdPreview: user.studentId,
    });
  } catch (err) {
    console.error("[Recover Error]", err);
    return NextResponse.json(
      { error: "Recovery failed. Please try again." },
      { status: 500 }
    );
  }
}
