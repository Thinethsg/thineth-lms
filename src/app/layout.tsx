import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "A.G. Thineth Thathsara — Academy & Teacher LMS",
  description:
    "Official Learning Management System and Academy Platform for A.G. Thineth Thathsara. Live Zoom classes, recorded lessons, Sri Lankan bank & card payments, timed exams, SL Post tracking, and 24/7 AI Tutor.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
