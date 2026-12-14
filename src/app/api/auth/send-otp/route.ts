import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isEmailBotConfigured, sendEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid Email Address to receive your OTP." },
        { status: 400 }
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.otpVerification.deleteMany({
      where: { email },
    });

    await prisma.otpVerification.create({
      data: {
        email,
        phone: phone || "email-only",
        code,
        expiresAt,
      },
    });

    if (!isEmailBotConfigured()) {
      return NextResponse.json(
        {
          error:
            "Email Bot is not configured yet on the server. Add RESEND_API_KEY (or SMTP_HOST, SMTP_USER, SMTP_PASS) in Vercel Environment Variables to send Email OTPs.",
        },
        { status: 503 }
      );
    }

    const emailResult = await sendEmail({
      to: email,
      subject: "Your 6-Digit Verification OTP — A.G. Thineth Thathsara Academy",
      text: `Hello,\n\nYour 6-digit registration verification OTP is: ${code}\n\nThis code is valid for 10 minutes.\n\nA.G. Thineth Thathsara Academy`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #dbeafe; border-radius: 12px;">
          <h2 style="color: #1d4ed8; margin-bottom: 8px;">Email Verification OTP</h2>
          <p style="color: #475569; font-size: 14px;">Enter this 6-digit OTP to verify your email and complete your student registration:</p>
          <div style="background: #eff6ff; border-radius: 10px; padding: 16px; text-align: center; margin: 18px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #1d4ed8;">${code}</span>
          </div>
          <p style="color: #64748b; font-size: 12px;">Valid for 10 minutes. Sent by ThinethLms Email Bot.</p>
        </div>
      `,
    });

    if (!emailResult.delivered) {
      return NextResponse.json(
        {
          error: `Email Bot delivery failed (${emailResult.mode}): ${
            emailResult.error || "Please check your RESEND_API_KEY or SMTP credentials in Vercel."
          }`,
        },
        { status: 502 }
      );
    }

    // Never return the OTP code in the response
    return NextResponse.json({
      success: true,
      message: `A 6-digit OTP has been sent to ${email}. Please check your email inbox.`,
    });
  } catch (err) {
    console.error("[Send Email OTP Error]", err);
    return NextResponse.json(
      { error: "Failed to send Email OTP. Please try again." },
      { status: 500 }
    );
  }
}
