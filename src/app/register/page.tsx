"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Upload,
  ShieldCheck,
  Mail,
  ArrowRight,
  UserCheck,
} from "lucide-react";
import { PublicNavbar } from "@/components/Navbar";
import { StudentBarcode } from "@/components/StudentBarcode";

async function compressImageIfNeeded(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size <= 350 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1000;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, "");
          resolve(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.78
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    gender: "MALE" as "MALE" | "FEMALE",
    nicNumber: "",
    address: "",
  });

  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [nicFront, setNicFront] = useState<File | null>(null);
  const [nicBack, setNicBack] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    studentId: string;
    academyEmail: string;
    email: string;
    message: string;
    emailDelivered?: boolean;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!profilePhoto || !nicFront || !nicBack) {
      setError(
        "Please upload your Clear Profile Photo, NIC Front Photo, and NIC Back Photo."
      );
      return;
    }

    setLoading(true);
    try {
      const [cProfile, cFront, cBack] = await Promise.all([
        compressImageIfNeeded(profilePhoto),
        compressImageIfNeeded(nicFront),
        compressImageIfNeeded(nicBack),
      ]);

      const fd = new FormData();
      fd.append("fullName", form.fullName);
      fd.append("email", form.email);
      fd.append("password", form.password);
      fd.append("phone", form.phone);
      fd.append("gender", form.gender);
      fd.append("nicNumber", form.nicNumber);
      fd.append("address", form.address);
      fd.append("profilePhoto", cProfile);
      fd.append("nicFront", cFront);
      fd.append("nicBack", cBack);

      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: fd,
      });

      const rawText = await res.text();
      let data: {
        error?: string;
        studentId?: string;
        academyEmail?: string;
        email?: string;
        message?: string;
        emailDelivered?: boolean;
      } = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        setError(
          `Server returned ${res.status}: ${rawText.slice(0, 140) || "Unexpected response"}`
        );
        return;
      }

      if (!res.ok) {
        setError(data.error || "Registration failed.");
      } else if (data.studentId) {
        setSuccessData({
          studentId: data.studentId,
          academyEmail:
            data.academyEmail ||
            `${data.studentId.toLowerCase()}@thinetheduacademy.lk`,
          email: data.email || form.email,
          message: data.message || "Registration successful!",
          emailDelivered: Boolean(data.emailDelivered),
        });
      }
    } catch {
      setError(
        "Connection error while registering. Please ensure your files are under 4 MB and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50/70 to-indigo-50/50">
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

            <div className="mx-auto mt-6 max-w-md space-y-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-6">
              <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
                <Mail className="h-4 w-4" />
                {successData.emailDelivered
                  ? `Sent to ${successData.email} — Official Student ID & Barcode`
                  : "Save Your Official Student ID & Barcode"}
              </div>
              <div className="text-3xl font-extrabold tracking-widest text-blue-700">
                {successData.studentId}
              </div>
              <StudentBarcode studentId={successData.studentId} />
              <div className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-blue-800">
                Academy Email: {successData.academyEmail}
              </div>
            </div>

            <div className="mt-8 flex justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:from-blue-700 hover:to-indigo-700"
              >
                Proceed to Student Sign In
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 border-b border-slate-100 pb-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <UserCheck className="h-3.5 w-3.5" />
                Thineth Gamage Academy — Student Registration
              </div>
              <h1 className="mt-3 text-2xl font-bold text-slate-900">
                Create Your Student Account
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Complete all fields and upload your clear photo &amp; Sri Lankan NIC images to generate your official Student ID (<code>TGL...</code>) and Barcode.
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

              <div className="grid gap-4 sm:grid-cols-3">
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
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Gender (For Student ID) *
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        gender: e.target.value === "FEMALE" ? "FEMALE" : "MALE",
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option value="MALE">Male (Code: 4)</option>
                    <option value="FEMALE">Female (Code: 5)</option>
                  </select>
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
                  Identity &amp; Photo Verification Uploads (Auto-Compressed)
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

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50"
              >
                {loading
                  ? "Compressing Photos & Generating Student ID..."
                  : "Complete Registration & Generate Student ID"}
              </button>

              <p className="text-center text-xs text-slate-500">
                Already have your Student ID?{" "}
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
