"use client";

import { useState } from "react";
import { Video, X, ExternalLink, CheckCircle2 } from "lucide-react";

interface ZoomCheckInModalProps {
  liveClass: {
    id: string;
    title: string;
    scheduledAt: string;
    courseTitle: string;
    platform?: string;
  };
  defaultName?: string;
  defaultStudentId?: string | null;
  onClose: () => void;
  onJoined: (result?: {
    platform?: string;
    zoomUrl?: string | null;
    youtubeUrl?: string | null;
  }) => void;
}

export function ZoomCheckInModal({
  liveClass,
  defaultName = "",
  defaultStudentId = "",
  onClose,
  onJoined,
}: ZoomCheckInModalProps) {
  const [checkInName, setCheckInName] = useState(defaultName);
  const [studentCode, setStudentCode] = useState(defaultStudentId || "");
  const [deviceNote, setDeviceNote] = useState("Laptop / Desktop");
  const [confirmed, setConfirmed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joinedZoomUrl, setJoinedZoomUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmed) {
      setError("Please confirm your attendance before joining.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/attendance/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          liveClassId: liveClass.id,
          checkInName,
          studentCode,
          deviceNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to record attendance.");
        return;
      }

      onJoined({
        platform: data.platform,
        zoomUrl: data.zoomUrl,
        youtubeUrl: data.youtubeUrl,
      });
      if (data.platform === "YOUTUBE" && data.youtubeUrl) {
        onClose();
      } else if (data.zoomUrl) {
        setJoinedZoomUrl(data.zoomUrl);
        window.open(data.zoomUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setError("Network error while checking in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
              {liveClass.courseTitle}
            </span>
            <h2 className="mt-1.5 text-lg font-bold text-slate-900">
              {liveClass.platform === "YOUTUBE"
                ? "YouTube Live Check-In Form"
                : "Zoom Class Check-In Form"}
            </h2>
            <p className="text-xs text-slate-500">{liveClass.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {joinedZoomUrl ? (
          <div className="mt-5 space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Attendance Recorded &amp; Joining Zoom!
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                If Zoom did not open automatically, click the button below:
              </p>
            </div>
            <a
              href={joinedZoomUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700"
            >
              <Video className="h-4 w-4" />
              Open Zoom Meeting Now
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-900">
              <div className="font-bold">Zoom Display Name Preview:</div>
              <div className="mt-1 font-mono text-sm font-extrabold text-blue-700">
                {studentCode || "000000"} - {checkInName || "Your Name"}
              </div>
              <p className="mt-1 text-[11px] text-blue-700">
                Renaming inside the Zoom app is disabled. Your Student ID and Name are required here to set your Zoom display name before joining.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                6-Digit Student ID *
              </label>
              <input
                type="text"
                required
                maxLength={6}
                pattern="\d{6}"
                value={studentCode}
                onChange={(e) => setStudentCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit Student ID"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold tracking-widest focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Student Full Name *
              </label>
              <input
                type="text"
                required
                value={checkInName}
                onChange={(e) => setCheckInName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Joining Device / Session Note
              </label>
              <input
                type="text"
                value={deviceNote}
                onChange={(e) => setDeviceNote(e.target.value)}
                placeholder="e.g., Laptop, Mobile Phone, or Topic Question"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              I confirm my attendance and will join the live Zoom class now.
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              <Video className="h-4 w-4" />
              {submitting
                ? "Submitting & Joining..."
                : liveClass.platform === "YOUTUBE"
                  ? "Submit & Watch YouTube Live"
                  : "Submit & Auto-Join Zoom Class"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
