import nodemailer from "nodemailer";
import { prisma } from "./prisma";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text: string;
  userId?: string;
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  userId,
}: SendEmailParams): Promise<{ delivered: boolean; mode: "smtp" | "local-log" }> {
  // Always persist email log for auditability & dev preview
  await prisma.emailLog.create({
    data: {
      userId: userId ?? null,
      toEmail: to,
      subject,
      body: text,
    },
  });

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    try {
      const transporter = nodemailer.createTransport({
        host,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: { user, pass },
      });

      await transporter.sendMail({
        from:
          process.env.SMTP_FROM ||
          "A.G. Thineth Thathsara Academy <no-reply@thinethacademy.lk>",
        to,
        subject,
        text,
        html,
      });

      return { delivered: true, mode: "smtp" };
    } catch (err) {
      console.error("[Email] SMTP delivery failed, logged locally:", err);
      return { delivered: false, mode: "local-log" };
    }
  }

  console.info(`[Email Local Log] To: ${to} | Subject: ${subject}\n${text}`);
  return { delivered: true, mode: "local-log" };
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
    `3. Once inside, you can enroll in classes, upload bank slips, join Zoom sessions, and track study packs.`,
    ``,
    `Note: Your NIC and profile photo will be reviewed by the Teacher Admin shortly.`,
    ``,
    `Best regards,`,
    `A.G. Thineth Thathsara Academy`,
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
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
        Use your 6-digit Student ID (<code>${params.studentId}</code>) and your chosen password at the Student Sign-In Portal.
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
