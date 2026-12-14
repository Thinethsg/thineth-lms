import nodemailer from "nodemailer";
import { prisma } from "./prisma";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text: string;
  userId?: string;
}

export function isEmailBotConfigured(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY ||
      (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) ||
      (process.env.SMTP_USER && process.env.SMTP_PASS)
  );
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  userId,
}: SendEmailParams): Promise<{
  delivered: boolean;
  mode: "resend" | "smtp" | "local-log";
  error?: string;
}> {
  await prisma.emailLog.create({
    data: {
      userId: userId ?? null,
      toEmail: to,
      subject,
      body: text,
    },
  });

  const fromAddress =
    process.env.SMTP_FROM ||
    "A.G. Thineth Thathsara Academy <no-reply@thinetheduacademy.lk>";

  // 1. Resend API (recommended for Vercel)
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || "onboarding@resend.dev",
          to: [to],
          subject,
          html,
          text,
        }),
      });
      if (res.ok) return { delivered: true, mode: "resend" };
      const errText = await res.text();
      console.error("[Email Bot - Resend] Delivery failed:", errText);
      return { delivered: false, mode: "resend", error: errText };
    } catch (err) {
      return {
        delivered: false,
        mode: "resend",
        error: err instanceof Error ? err.message : "Resend request failed",
      };
    }
  }

  // 2. SMTP (Gmail App Password / Custom SMTP)
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const host = process.env.SMTP_HOST || (user?.includes("@gmail.com") ? "smtp.gmail.com" : "");

  if (host && user && pass) {
    try {
      const transporter = nodemailer.createTransport({
        host,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: { user, pass },
      });

      await transporter.sendMail({
        from: fromAddress,
        to,
        subject,
        text,
        html,
      });

      return { delivered: true, mode: "smtp" };
    } catch (err) {
      console.error("[Email Bot - SMTP] Delivery failed:", err);
      return {
        delivered: false,
        mode: "smtp",
        error: err instanceof Error ? err.message : "SMTP send failed",
      };
    }
  }

  console.info(`[Email Bot Local Log] To: ${to} | Subject: ${subject}`);
  return { delivered: false, mode: "local-log" };
}

export async function sendWelcomeStudentEmail(params: {
  userId: string;
  to: string;
  fullName: string;
  studentId: string;
  academyEmail: string;
}) {
  const subject = `Welcome to A.G. Thineth Thathsara Academy — Your Student ID: ${params.studentId}`;
  const text = [
    `Hello ${params.fullName},`,
    ``,
    `Welcome to the A.G. Thineth Thathsara Academy LMS!`,
    `Your registration is complete and your account is currently in Pending Verification / Active state.`,
    ``,
    `Your Unique 6-Digit Student ID: ${params.studentId}`,
    `Your Academy Student Email: ${params.academyEmail}`,
    ``,
    `How to Sign In:`,
    `1. Go to the Student Sign-In Portal (/login).`,
    `2. Enter your 6-Digit Student ID (${params.studentId}) or Academy Email (${params.academyEmail}) and the password you created.`,
    `3. Once inside, you can enroll in classes, upload bank slips, join classroom sessions, and track study packs.`,
    ``,
    `Best regards,`,
    `A.G. Thineth Thathsara Academy`,
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #dbeafe; border-radius: 12px;">
      <h2 style="color: #0f172a; margin-bottom: 8px;">Welcome to A.G. Thineth Thathsara Academy</h2>
      <p style="color: #475569;">Hello <strong>${params.fullName}</strong>,</p>
      <p style="color: #475569;">Your student account has been created in <strong>Pending Verification / Active</strong> state.</p>
      <div style="background: #eff6ff; border-radius: 10px; padding: 16px; text-align: center; margin: 20px 0;">
        <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #64748b;">Your 6-Digit Student ID</div>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #2563eb; margin-top: 6px;">${params.studentId}</div>
        <div style="font-size: 13px; font-weight: 600; color: #1e40af; margin-top: 8px;">Academy Email: ${params.academyEmail}</div>
      </div>
      <p style="color: #475569; font-size: 14px;">
        <strong>Login Instructions:</strong><br/>
        Use your 6-digit Student ID (<code>${params.studentId}</code>) or Academy Email (<code>${params.academyEmail}</code>) and your chosen password at the Student Sign-In Portal.
      </p>
      <p style="color: #64748b; font-size: 12px; margin-top: 24px;">A.G. Thineth Thathsara — Teacher LMS &amp; Academy Platform</p>
    </div>
  `;

  return sendEmail({
    to: params.to,
    subject,
    text,
    html,
    userId: params.userId,
  });
}
