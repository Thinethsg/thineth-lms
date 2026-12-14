import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();

    if (!email || !phone) {
      return NextResponse.json(
        { error: "Email and Phone Number are required to send OTP." },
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
        phone,
        code,
        expiresAt,
      },
    });

    // Send OTP to Email
    await sendEmail({
      to: email,
      subject: "Your Verification OTP — A.G. Thineth Thathsara Academy",
      text: `Your 6-digit registration verification OTP is: ${code}\n\nThis code is valid for 10 minutes. Also dispatched to phone: ${phone}.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #dbeafe; border-radius: 12px;">
          <h2 style="color: #1d4ed8; margin-bottom: 8px;">Verify Your Account</h2>
          <p style="color: #475569; font-size: 14px;">Use the 6-digit OTP below to complete your registration:</p>
          <div style="background: #eff6ff; border-radius: 10px; padding: 16px; text-align: center; margin: 18px 0;">
            <span style="font-size: 30px; font-weight: bold; letter-spacing: 6px; color: #1d4ed8;">${code}</span>
          </div>
          <p style="color: #64748b; font-size: 12px;">Valid for 10 minutes. Sent for ${email} &amp; ${phone}.</p>
        </div>
      `,
    });

    // Optional SMS Gateway webhook if configured
    const smsWebhook = process.env.SMS_WEBHOOK_URL;
    if (smsWebhook) {
      await fetch(smsWebhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: phone,
          message: `Thineth Academy OTP: ${code} (Valid 10 mins)`,
        }),
      }).catch(() => {});
    }

    // Never return the OTP code in the response
    return NextResponse.json({
      success: true,
      message:
        "A 6-digit OTP has been sent to your email and phone number. Please check your inbox/SMS.",
    });
  } catch (err) {
    console.error("[Send OTP Error]", err);
    return NextResponse.json(
      { error: "Failed to send OTP. Please try again." },
      { status: 500 }
    );
  }
}
