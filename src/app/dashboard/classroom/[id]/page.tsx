"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Video,
  MessageSquare,
  Hand,
  Captions,
  Send,
  ArrowLeft,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { StudentShell } from "@/components/StudentShell";
import { VideoWatermark } from "@/components/VideoWatermark";

interface ClassroomData {
  classroom: {
    id: string;
    title: string;
    topic: string | null;
    platform: string;
    scheduledAt: string;
    durationMinutes: number;
    courseTitle: string;
    webZoomUrl: string | null;
  };
  student: {
    fullName: string;
    studentId: string | null;
    academyEmail: string | null;
    displayName: string;
  };
}

export default function WebBrowserClassroomPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<ClassroomData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Restricted Student Controls: ONLY Chat, Raise Hand, and Captions
  const [handRaised, setHandRaised] = useState(false);
  const [captionsEnabled, setCaptionsEnabled] = useState(false);
  const [captionSize, setCaptionSize] = useState<"normal" | "large">("normal");
  const [showChat, setShowChat] = useState(true);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<
    Array<{ sender: string; text: string; time: string }>
  >([
    {
      sender: "Classroom System",
      text: "Welcome to the Web Browser Classroom. Participant list is hidden for privacy. You can use Chat, Raise Hand, and Captions.",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/classroom/${params.id}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) {
          setError(d.error || "Unable to open classroom.");
        } else {
          setData(d);
        }
      })
      .catch(() => setError("Network error loading classroom."));
  }, [params?.id]);

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim() || !data) return;
    setChatMessages((prev) => [
      ...prev,
      {
        sender: data.student.displayName,
        text: chatInput.trim(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setChatInput("");
  }

  return (
    <StudentShell
      studentName={data?.student.fullName}
      studentId={data?.student.studentId}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard/classes"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Live &amp; Recorded Classes
          </Link>
          {data && (
            <div className="flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Joined as: {data.student.displayName} (Web Browser Only)
            </div>
          )}
        </div>

        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-700">
            {error}
          </div>
        ) : !data ? (
          <div className="rounded-2xl border border-blue-100 bg-white p-8 text-center text-sm text-slate-500">
            Loading Web Browser Classroom...
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-4">
            {/* Classroom Stage */}
            <div className="space-y-3 lg:col-span-3">
              <div className="relative overflow-hidden rounded-2xl border border-blue-200 bg-slate-950 text-white shadow-lg">
                {/* Animated Student Name + ID Watermark */}
                <VideoWatermark
                  studentName={data.student.fullName}
                  studentId={data.student.studentId}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-blue-400">
                      {data.classroom.courseTitle} • Web Classroom
                    </span>
                    <h1 className="text-base font-bold">{data.classroom.title}</h1>
                  </div>
                  {data.classroom.webZoomUrl && (
                    <a
                      href={data.classroom.webZoomUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white hover:from-blue-700 hover:to-indigo-700"
                    >
                      <Video className="h-4 w-4" />
                      Launch Zoom Web Client
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <div className="relative flex aspect-video w-full flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6 text-center">
                  {data.classroom.webZoomUrl ? (
                    <iframe
                      src={data.classroom.webZoomUrl}
                      title={data.classroom.title}
                      allow="microphone; camera; fullscreen; display-capture"
                      className="h-full w-full rounded-lg border-0"
                    />
                  ) : (
                    <p className="text-sm text-slate-300">
                      Classroom stream ready. Use the Launch Zoom Web Client button above.
                    </p>
                  )}

                  {captionsEnabled && (
                    <div
                      className={`pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-lg bg-black/80 px-4 py-2 text-white ${
                        captionSize === "large" ? "text-base font-semibold" : "text-xs"
                      }`}
                    >
                      [Live Captions (CC) Enabled — Waiting for instructor audio...]
                    </div>
                  )}
                </div>

                {/* Restricted Student Controls: ONLY Chat, Raise Hand, and Caption Settings */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-slate-900 px-5 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHandRaised(!handRaised)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        handRaised
                          ? "bg-amber-500 text-slate-950"
                          : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                      }`}
                    >
                      <Hand className="h-4 w-4" />
                      {handRaised ? "Hand Raised" : "Raise Hand"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowChat(!showChat)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        showChat
                          ? "bg-blue-600 text-white"
                          : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                      }`}
                    >
                      <MessageSquare className="h-4 w-4" />
                      Chat
                    </button>

                    <button
                      type="button"
                      onClick={() => setCaptionsEnabled(!captionsEnabled)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        captionsEnabled
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                      }`}
                    >
                      <Captions className="h-4 w-4" />
                      {captionsEnabled ? "Captions On (CC)" : "Captions Off"}
                    </button>

                    {captionsEnabled && (
                      <select
                        value={captionSize}
                        onChange={(e) =>
                          setCaptionSize(e.target.value as "normal" | "large")
                        }
                        className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs text-white"
                      >
                        <option value="normal">Caption: Normal</option>
                        <option value="large">Caption: Large</option>
                      </select>
                    )}
                  </div>

                  <span className="text-[11px] text-slate-400">
                    Audio auto-connected (Muted) • Other participants hidden • Browser mode active
                  </span>
                </div>
              </div>
            </div>

            {/* Classroom Chat Panel */}
            {showChat && (
              <div className="flex h-[460px] flex-col rounded-2xl border border-blue-100 bg-white shadow-sm lg:h-auto">
                <div className="border-b border-blue-100 px-4 py-3 text-xs font-bold text-slate-900">
                  Classroom Chat
                </div>
                <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
                  {chatMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-blue-100 bg-blue-50/50 p-2.5"
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold text-blue-700">
                        <span>{m.sender}</span>
                        <span className="text-slate-400">{m.time}</span>
                      </div>
                      <p className="mt-1 text-slate-700">{m.text}</p>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={handleSendChat}
                  className="flex gap-2 border-t border-blue-100 p-3"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Send message to instructor..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </StudentShell>
  );
}
