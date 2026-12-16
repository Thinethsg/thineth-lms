"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Video, X, Lock, ShieldCheck } from "lucide-react";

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
    classroomUrl?: string;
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
  const router = useRouter();
  const [deviceNote, setDeviceNote] = useState("Web Browser");
  const [confirmed, setConfirmed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lockedId = defaultStudentId || "------";
  const lockedName = defaultName || "Verified Student";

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
          deviceNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to register attendance.");
        return;
      }

      onJoined({
        platform: data.platform,
        classroomUrl: data.classroomUrl,
        youtubeUrl: data.youtubeUrl,
      });

      if (data.platform === "YOUTUBE" && data.youtubeUrl) {
        onClose();
      } else if (data.classroomUrl) {
        onClose();
        router.push(data.classroomUrl);
      }
    } catch {
      setError("Network error while registering for classroom.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-blue-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-blue-100 pb-4">
          <div>
            <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
              {liveClass.courseTitle}
            </span>
            <h2 className="mt-1.5 text-lg font-bold text-slate-900">
              Official Classroom Registration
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-900">
            <div className="flex items-center gap-1.5 font-bold">
              <Lock className="h-3.5 w-3.5 text-blue-700" />
              Rename Locked — Official Classroom Identity:
            </div>
            <div className="mt-1 font-mono text-sm font-extrabold text-blue-700">
              {lockedId}-{lockedName} (student)
            </div>
            <p className="mt-1 text-[11px] text-blue-700">
              Renaming in the Zoom app is disabled. You will join exclusively via your web browser with this verified identity.
            </p>
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
              <Lock className="h-3 w-3 text-slate-400" />
              Student ID (Locked)
            </label>
            <input
              type="text"
              readOnly
              value={lockedId}
              className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-bold tracking-widest text-slate-600"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
              <Lock className="h-3 w-3 text-slate-400" />
              Student Full Name (Locked)
            </label>
            <input
              type="text"
              readOnly
              value={lockedName}
              className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Browser Session Note (optional)
            </label>
            <input
              type="text"
              value={deviceNote}
              onChange={(e) => setDeviceNote(e.target.value)}
              placeholder="Web Browser"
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
            I confirm my attendance and agree to join via Web Browser only.
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" />
            <Video className="h-4 w-4" />
            {submitting
              ? "Registering & Opening Classroom..."
              : liveClass.platform === "YOUTUBE"
                ? "Confirm & Watch YouTube Live"
                : "Confirm & Join Classroom"}
          </button>
        </form>
      </div>
    </div>
  );
}
