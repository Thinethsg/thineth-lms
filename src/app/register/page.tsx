"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Upload,
  ShieldCheck,
  Mail,
  ArrowRight,
  KeyRound,
  UserCheck,
} from "lucide-react";
import { PublicNavbar } from "@/components/Navbar";

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    nicNumber: "",
    address: "",
    otpCode: "",
  });

  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [nicFront, setNicFront] = useState<File | null>(null);
  const [nicBack, setNicBack] = useState<File | null>(null);

  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    studentId: string;
    academyEmail: string;
    email: string;
    message: string;
  } | null>(null);

  async function handleSendOtp() {
    if (!form.phone) {
      setError("Please enter your WhatsApp Phone Number before requesting an OTP.");
      return;
    }
    setError(null);
    setSendingOtp(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: form.phone, email: form.email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send WhatsApp OTP.");
      } else {
        setOtpSent(true);
      }
    } catch {
      setError("Network error while sending WhatsApp OTP.");
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!otpSent || !/^\d{6}$/.test(form.otpCode)) {
      setError("Please request the OTP and enter the 6-digit code sent to your email and phone.");
      return;
    }

    if (!profilePhoto || !nicFront || !nicBack) {
      setError("Please upload your Clear Profile Photo, NIC Front Photo, and NIC Back Photo.");
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("fullName", form.fullName);
      fd.append("email", form.email);
      fd.append("password", form.password);
      fd.append("phone", form.phone);
      fd.append("nicNumber", form.nicNumber);
      fd.append("address", form.address);
      fd.append("otpCode", form.otpCode);
      fd.append("profilePhoto", profilePhoto);
      fd.append("nicFront", nicFront);
      fd.append("nicBack", nicBack);

      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
      } else {
        setSuccessData({
          studentId: data.studentId,
          academyEmail: data.academyEmail || `${data.studentId}@thinetheduacademy.lk`,
          email: data.email,
          message: data.message,
        });
      }
    } catch {
      setError("Network error while registering. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {successData ? (
          <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Account Created — Pending Verification / Active
            </h1>
            <p className="mt-2 text-sm text-slate-600">{successData.message}</p>

            <div className="mx-auto mt-6 max-w-sm rounded-xl border border-blue-200 bg-blue-50 p-5">
              <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
                <Mail className="h-4 w-4" />
                Check Your Email ({successData.email})
              </div>
              <p className="mt-2 text-xs text-slate-600">
                Your automated welcome email has been dispatched with your unique 6-digit Student ID:
              </p>
              <div className="mt-2 text-3xl font-extrabold tracking-widest text-blue-700">
                {successData.studentId}
              </div>
              <div className="mt-2 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-blue-800">
                Academy Email: {successData.academyEmail}
              </div>
            </div>

            <div className="mt-8 flex justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Proceed to Student Sign In
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 border-b border-slate-100 pb-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <UserCheck className="h-3.5 w-3.5" />
                Student Registration &amp; Verification Portal
              </div>
              <h1 className="mt-3 text-2xl font-bold text-slate-900">
                Create Your Student Account
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Complete all fields and upload your clear photo &amp; Sri Lankan NIC images to receive your unique 6-digit Student ID.
              </p>
            </div>

            {error && (
              <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="e.g., Kasun Perera"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="kasun@example.com"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Password (min 6 chars) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+94 77 123 4567"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Sri Lankan NIC Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nicNumber}
                    onChange={(e) => setForm({ ...form, nicNumber: e.target.value })}
                    placeholder="200245678912 or 981234567V"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Residential Address (For Study Pack Delivery) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="No. 42, Temple Road, Kandy"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Photo Uploads */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <ShieldCheck className="h-4 w-4 text-blue-600" />
                  Identity &amp; Photo Verification Uploads
                </h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center hover:border-blue-400">
                    <Upload className="h-5 w-5 text-blue-600" />
                    <span className="mt-2 text-xs font-semibold text-slate-700">
                      Clear Profile Photo *
                    </span>
                    <span className="mt-1 truncate max-w-full text-[11px] text-slate-500">
                      {profilePhoto ? profilePhoto.name : "JPG / PNG"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setProfilePhoto(e.target.files?.[0] || null)}
                    />
                  </label>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center hover:border-blue-400">
                    <Upload className="h-5 w-5 text-blue-600" />
                    <span className="mt-2 text-xs font-semibold text-slate-700">
                      NIC Front Photo *
                    </span>
                    <span className="mt-1 truncate max-w-full text-[11px] text-slate-500">
                      {nicFront ? nicFront.name : "JPG / PNG / PDF"}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={(e) => setNicFront(e.target.files?.[0] || null)}
                    />
                  </label>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center hover:border-blue-400">
                    <Upload className="h-5 w-5 text-blue-600" />
                    <span className="mt-2 text-xs font-semibold text-slate-700">
                      NIC Back Photo *
                    </span>
                    <span className="mt-1 truncate max-w-full text-[11px] text-slate-500">
                      {nicBack ? nicBack.name : "JPG / PNG / PDF"}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={(e) => setNicBack(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>

              {/* OTP Verification Step */}
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      <KeyRound className="h-4 w-4 text-blue-600" />
                      OTP Verification
                    </h3>
                    <p className="text-xs text-slate-600">
                      A 6-digit verification OTP will be sent via ThinethLms WhatsApp Bot to your Phone Number.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={sendingOtp}
                    className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {sendingOtp
                      ? "Sending WhatsApp..."
                      : otpSent
                        ? "Resend WhatsApp OTP"
                        : "Send WhatsApp OTP"}
                  </button>
                </div>

                {otpSent && (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      maxLength={6}
                      value={form.otpCode}
                      onChange={(e) =>
                        setForm({ ...form, otpCode: e.target.value.replace(/\D/g, "") })
                      }
                      placeholder="Enter 6-digit WhatsApp OTP"
                      className="w-full rounded-lg border border-blue-300 bg-white px-3 py-2 text-sm font-semibold tracking-widest sm:w-48"
                    />
                    <span className="text-xs font-medium text-emerald-800">
                      WhatsApp OTP sent to <strong>{form.phone}</strong>. Please check your WhatsApp messages.
                    </span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
              >
                {loading
                  ? "Creating Account & Sending Welcome Email..."
                  : "Complete Registration & Generate 6-Digit Student ID"}
              </button>

              <p className="text-center text-xs text-slate-500">
                Already have your 6-digit Student ID?{" "}
                <Link href="/login" className="font-semibold text-blue-600 hover:underline">
                  Sign in here
                </Link>
              </p>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
