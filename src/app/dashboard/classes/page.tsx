"use client";

import { useEffect, useState } from "react";
import { Video, PlayCircle, Download, ExternalLink, CheckCircle2, FileText, Radio, Lock } from "lucide-react";
import { StudentShell } from "@/components/StudentShell";
import { ZoomCheckInModal } from "@/components/ZoomCheckInModal";
import { toYouTubeEmbedUrl } from "@/lib/youtube";
import { getLiveSessionStatus } from "@/lib/liveStatus";

interface LiveClassItem {
  id: string;
  title: string;
  topic: string | null;
  platform: string;
  scheduledAt: string;
  durationMinutes: number;
  zoomUrl: string | null;
  youtubeUrl: string | null;
  meetingId: string | null;
  passcode: string | null;
  course: { title: string; monthLabel: string };
  attendances: Array<{ joinedAt: string }>;
}

interface RecordedLessonItem {
  id: string;
  category: string;
  title: string;
  description: string | null;
  videoUrl: string;
  notesUrl: string | null;
  duration: string;
  course: { title: string; monthLabel: string };
}

interface LessonDocumentItem {
  id: string;
  category: string;
  title: string;
  description: string | null;
  fileUrl: string;
  createdAt: string;
  course: { title: string; monthLabel: string };
}

export default function ClassesPortalPage() {
  const [liveClasses, setLiveClasses] = useState<LiveClassItem[]>([]);
  const [recordings, setRecordings] = useState<RecordedLessonItem[]>([]);
  const [documents, setDocuments] = useState<LessonDocumentItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeVideo, setActiveVideo] = useState<{
    title: string;
    category: string;
    courseTitle: string;
    embedUrl: string;
  } | null>(null);
  const [studentInfo, setStudentInfo] = useState<{
    fullName: string;
    studentId: string | null;
  }>({ fullName: "", studentId: null });
  const [checkInClass, setCheckInClass] = useState<{
    id: string;
    title: string;
    scheduledAt: string;
    courseTitle: string;
    platform?: string;
  } | null>(null);

  async function loadClasses() {
    const res = await fetch("/api/classes");
    if (res.ok) {
      const data = await res.json();
      setLiveClasses(data.liveClasses || []);
      setRecordings(data.recordedLessons || []);
      setDocuments(data.documents || []);
      if (data.student) setStudentInfo(data.student);
    }
  }

  useEffect(() => {
    loadClasses();
  }, []);

  const categories = ["All", ...Array.from(new Set(recordings.map((r) => r.category)))];
  const filteredRecordings =
    selectedCategory === "All"
      ? recordings
      : recordings.filter((r) => r.category === selectedCategory);

  return (
    <StudentShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Live Zoom Classes &amp; Recorded Lessons
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Joining a live Zoom class automatically records your attendance.
          </p>
        </div>

        {/* Active Video / YouTube Live Player Modal/Panel */}
        {activeVideo && (
          <div className="rounded-2xl border border-blue-200 bg-slate-950 p-5 text-white shadow-lg">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-blue-400">
                  {activeVideo.courseTitle} • {activeVideo.category}
                </span>
                <h2 className="text-lg font-bold">{activeVideo.title}</h2>
              </div>
              <button
                onClick={() => setActiveVideo(null)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold hover:bg-slate-700"
              >
                Close Player
              </button>
            </div>
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
              <iframe
                src={activeVideo.embedUrl}
                title={activeVideo.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        )}

        {/* YouTube Live Sessions Portal */}
        <section className="rounded-2xl border border-rose-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <Radio className="h-5 w-5 text-rose-600" />
            YouTube Live Sessions
          </h2>
          {liveClasses.filter((c) => c.platform === "YOUTUBE" || c.youtubeUrl).length === 0 ? (
            <p className="text-sm text-slate-500">
              No YouTube Live sessions scheduled for your enrolled subjects yet.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {liveClasses
                .filter((c) => c.platform === "YOUTUBE" || c.youtubeUrl)
                .map((cls) => {
                  const attended = cls.attendances.length > 0;
                  const status = getLiveSessionStatus(
                    cls.scheduledAt,
                    cls.durationMinutes
                  );
                  return (
                    <div
                      key={cls.id}
                      className="flex flex-col justify-between rounded-xl border border-rose-200 bg-rose-50/40 p-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-md bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                            {cls.course.title} • YouTube Live
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              status.state === "LIVE"
                                ? "bg-emerald-100 text-emerald-700"
                                : status.state === "UNLOCKED_SOON"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {status.label}
                          </span>
                        </div>
                        <h3 className="mt-2 text-base font-bold text-slate-900">{cls.title}</h3>
                        {cls.topic && <p className="mt-1 text-xs text-slate-600">{cls.topic}</p>}
                        <p className="mt-2 text-xs font-medium text-slate-500">
                          {new Date(cls.scheduledAt).toLocaleString()} ({cls.durationMinutes} mins)
                        </p>
                        <p className="mt-1 text-xs font-semibold text-blue-700">
                          {status.helperText}
                        </p>
                        {attended && (
                          <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Attended
                          </span>
                        )}
                      </div>

                      {status.unlocked ? (
                        <button
                          onClick={() =>
                            setCheckInClass({
                              id: cls.id,
                              title: cls.title,
                              scheduledAt: cls.scheduledAt,
                              courseTitle: cls.course.title,
                              platform: "YOUTUBE",
                            })
                          }
                          className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700"
                        >
                          <Radio className="h-4 w-4" />
                          Fill Check-In &amp; Watch YouTube Live
                        </button>
                      ) : (
                        <div className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-500">
                          <Lock className="h-4 w-4" />
                          {status.state === "ENDED"
                            ? "Session Ended"
                            : "Locked until 15 mins before start"}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </section>

        {/* Live Zoom Schedule */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <Video className="h-5 w-5 text-blue-600" />
            Zoom Live Class Schedule
          </h2>
          {liveClasses.filter((c) => c.platform !== "YOUTUBE").length === 0 ? (
            <p className="text-sm text-slate-500">
              No Zoom live classes scheduled for your enrolled courses yet.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {liveClasses
                .filter((c) => c.platform !== "YOUTUBE")
                .map((cls) => {
                const attended = cls.attendances.length > 0;
                const status = getLiveSessionStatus(
                  cls.scheduledAt,
                  cls.durationMinutes
                );
                return (
                  <div
                    key={cls.id}
                    className="flex flex-col justify-between rounded-xl border border-blue-100 bg-blue-50/40 p-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-md bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                          {cls.course.title}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            status.state === "LIVE"
                              ? "bg-emerald-100 text-emerald-700"
                              : status.state === "UNLOCKED_SOON"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {status.label}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-slate-900">{cls.title}</h3>
                      {cls.topic && <p className="mt-1 text-xs text-slate-600">{cls.topic}</p>}
                      <p className="mt-2 text-xs font-medium text-slate-500">
                        {new Date(cls.scheduledAt).toLocaleString()} ({cls.durationMinutes} mins)
                      </p>
                      <p className="mt-1 text-xs font-semibold text-blue-700">
                        {status.helperText}
                      </p>
                      {attended && (
                        <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Attended
                        </span>
                      )}
                      {cls.meetingId && (
                        <p className="mt-1 text-[11px] text-slate-500">
                          Meeting ID: <code>{cls.meetingId}</code> • Passcode:{" "}
                          <code>{cls.passcode || "None"}</code>
                        </p>
                      )}
                    </div>

                    {status.unlocked ? (
                      <button
                        onClick={() =>
                          setCheckInClass({
                            id: cls.id,
                            title: cls.title,
                            scheduledAt: cls.scheduledAt,
                            courseTitle: cls.course.title,
                            platform: "ZOOM",
                          })
                        }
                        className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
                      >
                        <Video className="h-4 w-4" />
                        Rename &amp; Join Zoom
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <div className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-500">
                        <Lock className="h-4 w-4" />
                        {status.state === "ENDED"
                          ? "Session Ended"
                          : "Locked until 15 mins before start"}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Categorized Recorded Lessons */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <PlayCircle className="h-5 w-5 text-indigo-600" />
              Recorded Lessons Library
            </h2>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredRecordings.length === 0 ? (
            <p className="text-sm text-slate-500">No recorded lessons available yet.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredRecordings.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-indigo-700">
                      <span>{rec.category}</span>
                      <span className="text-slate-500">{rec.duration}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-slate-900">{rec.title}</h3>
                    {rec.description && (
                      <p className="mt-1 text-xs text-slate-600">{rec.description}</p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      onClick={() =>
                        setActiveVideo({
                          title: rec.title,
                          category: rec.category,
                          courseTitle: rec.course.title,
                          embedUrl: toYouTubeEmbedUrl(rec.videoUrl),
                        })
                      }
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <PlayCircle className="h-4 w-4" />
                      Watch Lesson
                    </button>
                    {rec.notesUrl && (
                      <a
                        href={rec.notesUrl}
                        download
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Notes
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Lesson Documents & Tutes */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <FileText className="h-5 w-5 text-emerald-600" />
            Lesson Documents, Tutes &amp; Notes
          </h2>
          {documents.length === 0 ? (
            <p className="text-sm text-slate-500">
              No lesson documents uploaded for your enrolled subjects yet.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-blue-700">{doc.course.title}</span>
                      <span className="rounded bg-slate-200 px-2 py-0.5 text-slate-700">
                        {doc.category}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-slate-900">{doc.title}</h3>
                    {doc.description && (
                      <p className="mt-1 text-xs text-slate-600">{doc.description}</p>
                    )}
                  </div>
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Open / Download Document
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {checkInClass && (
        <ZoomCheckInModal
          liveClass={checkInClass}
          defaultName={studentInfo.fullName}
          defaultStudentId={studentInfo.studentId}
          onClose={() => setCheckInClass(null)}
          onJoined={(res) => {
            loadClasses();
            if (res?.platform === "YOUTUBE" && res.youtubeUrl) {
              setActiveVideo({
                title: checkInClass.title,
                category: "YouTube Live Session",
                courseTitle: checkInClass.courseTitle,
                embedUrl: toYouTubeEmbedUrl(res.youtubeUrl),
              });
            }
          }}
        />
      )}
    </StudentShell>
  );
}
