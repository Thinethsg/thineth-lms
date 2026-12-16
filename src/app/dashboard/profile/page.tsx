"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, MapPin, Phone, Mail, Save, UserCircle2, CheckCircle2 } from "lucide-react";
import { StudentShell } from "@/components/StudentShell";
import { StudentBarcode } from "@/components/StudentBarcode";

interface StudentProfile {
  studentId: string;
  academyEmail: string | null;
  fullName: string;
  email: string;
  phone: string;
  nicNumber: string;
  address: string;
  profilePhotoUrl: string | null;
  verificationStatus: string;
}

export default function StudentProfilePage() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/student/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.student) {
          setStudent(d.student);
          setAddress(d.student.address);
          setPhone(d.student.phone);
        }
      })
      .catch(() => {});
  }, []);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/student/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, phone }),
      });
      const data = await res.json();
      if (res.ok) {
        setStudent(data.student);
        setSavedMsg("Residential address updated for future study pack deliveries.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <StudentShell studentName={student?.fullName} studentId={student?.studentId}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {student?.profilePhotoUrl ? (
              <img
                src={student.profilePhotoUrl}
                alt={student.fullName}
                className="h-24 w-24 rounded-2xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <UserCircle2 className="h-12 w-12" />
              </div>
            )}

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-slate-900">
                  {student?.fullName || "Loading..."}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold ${
                    student?.verificationStatus === "VERIFIED"
                      ? "bg-emerald-100 text-emerald-700"
                      : student?.verificationStatus === "REJECTED"
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-800"
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  NIC {student?.verificationStatus || "PENDING"}
                </span>
              </div>

              <p className="mt-1 text-sm font-bold tracking-wider text-blue-600">
                Student ID: {student?.studentId || "------"}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-indigo-700">
                Academy Student Email:{" "}
                {student?.academyEmail ||
                  (student?.studentId
                    ? `${student.studentId.toLowerCase()}@thinetheduacademy.lk`
                    : "------@thinetheduacademy.lk")}
              </p>
              {student?.studentId && (
                <div className="mt-3">
                  <StudentBarcode studentId={student.studentId} />
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  {student?.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" />
                  {student?.phone}
                </span>
                <span>NIC: {student?.nicNumber}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <MapPin className="h-5 w-5 text-blue-600" />
            Delivery &amp; Residential Address
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            This address is used by A.G. Thineth Thathsara Academy to dispatch physical study packs and printed papers via SL Post or Courier.
          </p>

          {savedMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              {savedMsg}
            </div>
          )}

          <form onSubmit={handleUpdate} className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Residential Address
              </label>
              <textarea
                rows={3}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Contact Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Delivery Details"}
            </button>
          </form>
        </div>
      </div>
    </StudentShell>
  );
}
