"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Landmark,
  Video,
  FileCheck2,
  PackageCheck,
  FileEdit,
  Sparkles,
  ExternalLink,
  LogOut,
  CheckCircle2,
  XCircle,
  LockKeyhole,
  FolderOpen,
  Upload,
  Radio,
  Megaphone,
  Calendar,
  Clock,
  Trash2,
  MessageCircle,
  SlidersHorizontal,
} from "lucide-react";
import {
  COURIER_CARRIERS,
  DELIVERY_STEPS,
  SRI_LANKAN_BANKS,
  TOPMATE_PROFILE_URL,
} from "@/lib/constants";
import { getLiveSessionStatus } from "@/lib/liveStatus";
import { StudentBarcode } from "@/components/StudentBarcode";
import type { LmsConfig } from "@/lib/lmsConfig";
import { DEFAULT_LMS_CONFIG } from "@/lib/lmsConfig";

type AdminTab =
  | "students"
  | "payments"
  | "classes"
  | "documents"
  | "exams"
  | "deliveries"
  | "notices"
  | "whatsapp"
  | "personalize"
  | "content"
  | "topmate";

interface AdminOverview {
  students: Array<{
    id: string;
    studentId: string;
    academyEmail: string | null;
    fullName: string;
    email: string;
    phone: string;
    nicNumber: string;
    address: string;
    profilePhotoUrl: string | null;
    nicFrontUrl: string | null;
    nicBackUrl: string | null;
    verificationStatus: string;
  }>;
  courses: Array<{
    id: string;
    title: string;
    subtitle: string | null;
    description: string;
    instructor: string;
    monthLabel: string;
    feeLkr: number;
    isBundle: boolean;
    bundleItems: string;
    isActive: boolean;
  }>;
  payments: Array<{
    id: string;
    method: string;
    bankName: string | null;
    paymentDate: string | null;
    amountLkr: number;
    referenceNumber: string;
    slipImageUrl: string | null;
    status: string;
    user: { fullName: string; studentId: string | null; email: string };
    course: { title: string; monthLabel: string };
  }>;
  liveClasses: Array<{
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
    course: { title: string };
    _count: { attendances: number };
  }>;
  recordedLessons: Array<{
    id: string;
    category: string;
    title: string;
    duration: string;
    course: { title: string };
  }>;
  documents: Array<{
    id: string;
    title: string;
    category: string;
    description: string | null;
    fileUrl: string;
    createdAt: string;
    course: { title: string; monthLabel: string };
  }>;
  exams: Array<{
    id: string;
    title: string;
    totalMarks: number;
    durationMinutes: number;
    questionPaperUrl: string | null;
    course: { title: string };
  }>;
  submissions: Array<{
    id: string;
    score: number | null;
    rank: number | null;
    grade: string | null;
    remarks: string | null;
    documentUrl: string | null;
    status: string;
    user: { fullName: string; studentId: string | null };
    exam: { title: string; totalMarks: number };
  }>;
  deliveries: Array<{
    id: string;
    itemTitle: string;
    carrier: string;
    trackingNumber: string;
    status: string;
    user: { fullName: string; studentId: string | null; address: string };
  }>;
  about: { title: string; subtitle: string | null; body: string; highlights: string } | null;
  tickets: Array<{
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    status: string;
    reply: string | null;
  }>;
  topmateNotes: Array<{
    id: string;
    sessionName: string;
    menteeName: string | null;
    scheduledAt: string | null;
    notes: string | null;
    status: string;
  }>;
  bankAccounts: Array<{
    id: string;
    bankName: string;
    accountName: string;
    accountNumber: string;
    branch: string;
    instructions: string | null;
    isActive: boolean;
  }>;
  notices: Array<{
    id: string;
    title: string;
    message: string;
    category: string;
    isPinned: boolean;
    createdAt: string;
  }>;
  attendances: Array<{
    id: string;
    zoomDisplayName: string | null;
    zoomRegisteredEmail: string | null;
    browserOnly: boolean;
    deviceNote: string | null;
    joinedAt: string;
    user: { fullName: string; studentId: string | null; academyEmail: string | null };
    liveClass: { title: string; platform: string };
  }>;
  whatsAppLogs: Array<{
    id: string;
    phone: string;
    direction: string;
    message: string;
    provider: string;
    status: string;
    createdAt: string;
  }>;
  emailLogs: Array<{
    id: string;
    toEmail: string;
    subject: string;
    body: string;
    sentAt: string;
  }>;
  emailBotConfigured: boolean;
  whatsAppConfigured: boolean;
  lmsConfig?: LmsConfig;
}

export default function TeacherAdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("students");
  const [data, setData] = useState<AdminOverview | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  // Forms state
  const [bankForm, setBankForm] = useState({
    bankName: SRI_LANKAN_BANKS[0] as string,
    accountName: "A.G. Thineth Thathsara",
    accountNumber: "",
    branch: "",
    instructions: "",
  });

  const [courseForm, setCourseForm] = useState({
    title: "",
    subtitle: "",
    instructor: "A.G. Thineth Thathsara",
    monthLabel: "December 2026",
    feeLkr: "3500",
    isFree: false,
    isBundle: false,
    bundleItemsText: "",
    description: "",
  });

  const [docForm, setDocForm] = useState({
    courseId: "",
    title: "",
    category: "Lesson Notes",
    description: "",
    externalUrl: "",
  });
  const [docFile, setDocFile] = useState<File | null>(null);

  const [liveForm, setLiveForm] = useState({
    courseId: "",
    title: "",
    topic: "",
    scheduledDate: new Date().toISOString().slice(0, 10),
    scheduledTime: "19:00",
    durationMinutes: "90",
    zoomUrl: "",
    meetingId: "",
    passcode: "",
    syncTopmate: false,
  });

  const [ytLiveForm, setYtLiveForm] = useState({
    courseId: "",
    title: "",
    topic: "",
    scheduledDate: new Date().toISOString().slice(0, 10),
    scheduledTime: "19:00",
    youtubeUrl: "",
    durationMinutes: "90",
  });

  const [recForm, setRecForm] = useState({
    courseId: "",
    category: "Theory",
    title: "",
    videoUrl: "",
    duration: "45 mins",
  });

  const [examForm, setExamForm] = useState({
    courseId: "",
    title: "",
    description: "",
    startsAt: "",
    endsAt: "",
    durationMinutes: 60,
    totalMarks: 100,
    questionPaperUrl: "",
  });
  const [examPaperFile, setExamPaperFile] = useState<File | null>(null);

  const [deliveryForm, setDeliveryForm] = useState({
    userId: "",
    itemTitle: "",
    carrier: "SL_POST",
    trackingNumber: "",
    status: "PACKED",
    notes: "",
  });

  const [aboutForm, setAboutForm] = useState({
    title: "",
    subtitle: "",
    body: "",
    highlightsText: "",
  });

  const [noticeForm, setNoticeForm] = useState({
    title: "",
    message: "",
    category: "General",
    isPinned: false,
  });

  const [emailBotForm, setEmailBotForm] = useState({
    to: "",
    subject: "Test Email from ThinethLms Email Bot",
    message: "Hello! Your ThinethLms Email Bot on Vercel is working.",
  });

  const [lmsConfigForm, setLmsConfigForm] = useState<LmsConfig>(DEFAULT_LMS_CONFIG);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newSectionBody, setNewSectionBody] = useState("");

  const [topmateForm, setTopmateForm] = useState({
    sessionName: "Breaking into Design — 30-min Video",
    menteeName: "",
    scheduledAt: "",
    notes: "",
  });

  async function loadOverview() {
    const res = await fetch("/api/admin/overview");
    if (res.status === 401 || res.status === 403) {
      router.push("/teacher-login");
      return;
    }
    const d: AdminOverview = await res.json();
    setData(d);
    if (d.courses.length > 0) {
      const firstId = d.courses[0].id;
      setLiveForm((f) => ({ ...f, courseId: f.courseId || firstId }));
      setYtLiveForm((f) => ({ ...f, courseId: f.courseId || firstId }));
      setRecForm((f) => ({ ...f, courseId: f.courseId || firstId }));
      setExamForm((f) => ({ ...f, courseId: f.courseId || firstId }));
      setDocForm((f) => ({ ...f, courseId: f.courseId || firstId }));
    }
    if (d.students.length > 0) {
      setDeliveryForm((f) => ({ ...f, userId: f.userId || d.students[0].id }));
    }
    if (d.about) {
      let hl = "";
      try {
        hl = (JSON.parse(d.about.highlights || "[]") as string[]).join("\n");
      } catch {
        hl = "";
      }
      setAboutForm({
        title: d.about.title,
        subtitle: d.about.subtitle || "",
        body: d.about.body,
        highlightsText: hl,
      });
    }
    if (d.lmsConfig) {
      setLmsConfigForm(d.lmsConfig);
    }
  }

  useEffect(() => {
    loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/teacher-login");
    router.refresh();
  }

  async function verifyStudent(userId: string, verificationStatus: "VERIFIED" | "REJECTED") {
    await fetch("/api/admin/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, verificationStatus }),
    });
    setBanner(`Student status updated to ${verificationStatus}.`);
    await loadOverview();
  }

  async function addBankAccount(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/bank-accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bankForm),
    });
    const resData = await res.json();
    if (!res.ok) {
      setBanner(`Error: ${resData.error || "Could not add bank account."}`);
      return;
    }
    setBanner(`Bank account (${bankForm.bankName}) connected to Student Payment Portal!`);
    setBankForm((f) => ({ ...f, accountNumber: "", branch: "", instructions: "" }));
    await loadOverview();
  }

  async function deleteBankAccount(id: string) {
    await fetch(`/api/admin/bank-accounts?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setBanner("Bank account removed.");
    await loadOverview();
  }

  async function handlePaymentDecision(paymentId: string, status: "APPROVED" | "REJECTED") {
    await fetch("/api/admin/payments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        paymentId,
        status,
        adminNote: status === "APPROVED" ? "Verified by Teacher Admin" : "Slip rejected",
      }),
    });
    setBanner(`Payment ${status}. Student course access updated.`);
    await loadOverview();
  }

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    const finalFee = courseForm.isFree
      ? 0
      : courseForm.feeLkr === ""
        ? 3500
        : Math.max(0, Number(courseForm.feeLkr));
    const bundleItems = courseForm.isBundle
      ? courseForm.bundleItemsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const res = await fetch("/api/admin/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "course",
        title: courseForm.title,
        subtitle: courseForm.subtitle,
        instructor: courseForm.instructor,
        monthLabel: courseForm.monthLabel,
        feeLkr: finalFee,
        isBundle: courseForm.isBundle,
        bundleItems,
        description: courseForm.description,
      }),
    });
    const created = await res.json();
    setBanner(
      `${courseForm.isBundle ? "Bundle Course" : "Subject"} "${courseForm.title}" (${finalFee === 0 ? "FREE" : `LKR ${finalFee}`}) added and ready.`
    );
    setCourseForm({
      title: "",
      subtitle: "",
      instructor: "A.G. Thineth Thathsara",
      monthLabel: "December 2026",
      feeLkr: "3500",
      isFree: false,
      isBundle: false,
      bundleItemsText: "",
      description: "",
    });
    await loadOverview();
    if (created?.course?.id) {
      setLiveForm((f) => ({ ...f, courseId: created.course.id }));
      setRecForm((f) => ({ ...f, courseId: created.course.id }));
      setExamForm((f) => ({ ...f, courseId: created.course.id }));
    }
  }

  async function updateCourse(
    id: string,
    updates: {
      title: string;
      instructor: string;
      monthLabel: string;
      feeLkr: number;
      isBundle: boolean;
      bundleItems: string[];
    }
  ) {
    await fetch("/api/admin/classes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
    setBanner(`Subject "${updates.title}" updated.`);
    await loadOverview();
  }

  async function deleteCourse(id: string, title: string) {
    await fetch(`/api/admin/classes?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setBanner(`Subject "${title}" removed.`);
    await loadOverview();
  }

  async function createLiveClass(e: React.FormEvent) {
    e.preventDefault();
    const scheduledAt = new Date(
      `${liveForm.scheduledDate}T${liveForm.scheduledTime}`
    ).toISOString();
    await fetch("/api/admin/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "live",
        courseId: liveForm.courseId,
        title: liveForm.title,
        topic: liveForm.topic,
        scheduledAt,
        durationMinutes: Number(liveForm.durationMinutes || 90),
        zoomUrl: liveForm.zoomUrl,
        meetingId: liveForm.meetingId,
        passcode: liveForm.passcode,
      }),
    });
    if (liveForm.syncTopmate) {
      await fetch("/api/admin/topmate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionName: liveForm.title,
          menteeName: "LMS Cohort / Topmate Zoom",
          scheduledAt: `${liveForm.scheduledDate} ${liveForm.scheduledTime}`,
          notes: `Zoom URL: ${liveForm.zoomUrl}`,
        }),
      });
    }
    setBanner(
      liveForm.syncTopmate
        ? "Zoom live class scheduled and synced to Private Topmate.io Hub!"
        : "Zoom live class scheduled."
    );
    setLiveForm((f) => ({
      ...f,
      title: "",
      topic: "",
      zoomUrl: "",
      meetingId: "",
      passcode: "",
      syncTopmate: false,
    }));
    await loadOverview();
  }

  async function deleteLiveClass(id: string, title: string) {
    await fetch(`/api/admin/classes?kind=live&id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setBanner(`Scheduled meeting "${title}" deleted.`);
    await loadOverview();
  }

  async function createYoutubeLive(e: React.FormEvent) {
    e.preventDefault();
    const scheduledAt = new Date(
      `${ytLiveForm.scheduledDate}T${ytLiveForm.scheduledTime}`
    ).toISOString();
    await fetch("/api/admin/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "youtube_live",
        platform: "YOUTUBE",
        courseId: ytLiveForm.courseId,
        title: ytLiveForm.title,
        topic: ytLiveForm.topic,
        scheduledAt,
        youtubeUrl: ytLiveForm.youtubeUrl,
        durationMinutes: Number(ytLiveForm.durationMinutes || 90),
      }),
    });
    setBanner("YouTube Live session scheduled!");
    setYtLiveForm((f) => ({ ...f, title: "", topic: "", youtubeUrl: "" }));
    await loadOverview();
  }

  async function createRecording(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "recording", ...recForm }),
    });
    setBanner("Recorded lesson published.");
    setRecForm((f) => ({ ...f, title: "", videoUrl: "" }));
    await loadOverview();
  }

  async function createExam(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData();
    fd.append("courseId", examForm.courseId);
    fd.append("title", examForm.title);
    fd.append("description", examForm.description);
    fd.append("startsAt", examForm.startsAt);
    fd.append("endsAt", examForm.endsAt);
    fd.append("durationMinutes", String(examForm.durationMinutes));
    fd.append("totalMarks", String(examForm.totalMarks));
    fd.append("questionPaperUrl", examForm.questionPaperUrl);
    if (examPaperFile) fd.append("questionPaperFile", examPaperFile);

    const res = await fetch("/api/admin/exams", {
      method: "POST",
      body: fd,
    });
    const resData = await res.json();
    if (!res.ok) {
      setBanner(`Error: ${resData.error || "Failed to publish exam."}`);
      return;
    }
    setBanner("Timed exam & question paper published.");
    setExamForm((f) => ({
      ...f,
      title: "",
      description: "",
      questionPaperUrl: "",
    }));
    setExamPaperFile(null);
    await loadOverview();
  }

  async function gradeSubmission(
    submissionId: string,
    score: number,
    grade: string,
    remarks: string,
    rank: string
  ) {
    await fetch("/api/admin/exams", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId, score, grade, remarks, rank }),
    });
    setBanner("Submission graded and published to student report.");
    await loadOverview();
  }

  async function createDelivery(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/deliveries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(deliveryForm),
    });
    setBanner("Courier / SL Post tracking added.");
    setDeliveryForm((f) => ({ ...f, itemTitle: "", trackingNumber: "", notes: "" }));
    await loadOverview();
  }

  async function updateDeliveryStatus(deliveryId: string, status: string) {
    await fetch("/api/admin/deliveries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deliveryId, status }),
    });
    setBanner(`Delivery status updated to ${status}.`);
    await loadOverview();
  }

  async function saveAboutPage(e: React.FormEvent) {
    e.preventDefault();
    const highlights = aboutForm.highlightsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_about",
        title: aboutForm.title,
        subtitle: aboutForm.subtitle,
        body: aboutForm.body,
        highlights,
      }),
    });
    setBanner("Public About page updated!");
    await loadOverview();
  }

  async function replyTicket(ticketId: string, reply: string) {
    await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reply_ticket", ticketId, reply }),
    });
    setBanner("Support ticket reply saved.");
    await loadOverview();
  }

  async function uploadLessonDocument(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData();
    fd.append("courseId", docForm.courseId);
    fd.append("title", docForm.title);
    fd.append("category", docForm.category);
    fd.append("description", docForm.description);
    fd.append("externalUrl", docForm.externalUrl);
    if (docFile) fd.append("file", docFile);

    const res = await fetch("/api/admin/documents", {
      method: "POST",
      body: fd,
    });
    const dataRes = await res.json();
    if (!res.ok) {
      setBanner(`Error: ${dataRes.error || "Failed to upload document."}`);
      return;
    }
    setBanner(`Lesson document "${docForm.title}" published!`);
    setDocForm((f) => ({ ...f, title: "", description: "", externalUrl: "" }));
    setDocFile(null);
    await loadOverview();
  }

  async function deleteLessonDocument(id: string) {
    await fetch(`/api/admin/documents?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setBanner("Lesson document deleted.");
    await loadOverview();
  }

  async function createNotice(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(noticeForm),
    });
    if (res.ok) {
      setBanner("Notice published to Student & Public Notice Board!");
      setNoticeForm({ title: "", message: "", category: "General", isPinned: false });
      await loadOverview();
    }
  }

  async function deleteNotice(id: string) {
    await fetch(`/api/admin/notices?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setBanner("Notice deleted.");
    await loadOverview();
  }

  async function sendTestEmailBot(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/email-bot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(emailBotForm),
    });
    const d = await res.json();
    setBanner(res.ok ? d.message : `Error: ${d.error}`);
    await loadOverview();
  }

  async function saveLmsConfig(e?: React.FormEvent, overrideConfig?: LmsConfig) {
    if (e) e.preventDefault();
    const payload = overrideConfig || lmsConfigForm;
    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_lms_config",
        config: payload,
      }),
    });
    if (res.ok) {
      setBanner("Personalized LMS settings & sections saved!");
      await loadOverview();
    }
  }

  async function addTopmateNote(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/topmate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(topmateForm),
    });
    setBanner("Private Topmate mentorship note added.");
    setTopmateForm((f) => ({ ...f, menteeName: "", scheduledAt: "", notes: "" }));
    await loadOverview();
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Users }> = [
    { id: "students", label: "Student Verification", icon: Users },
    { id: "payments", label: "Bank Slips & Payments", icon: Landmark },
    { id: "classes", label: "Zoom, YouTube & Recordings", icon: Video },
    { id: "documents", label: "Lesson Documents", icon: FolderOpen },
    { id: "exams", label: "Exams & Grading", icon: FileCheck2 },
    { id: "deliveries", label: "SL Post & Couriers", icon: PackageCheck },
    { id: "notices", label: "Notice Board", icon: Megaphone },
    { id: "whatsapp", label: "ThinethLms WhatsApp Bot", icon: MessageCircle },
    { id: "personalize", label: "Personalize LMS & Sections", icon: SlidersHorizontal },
    { id: "content", label: "About & Support", icon: FileEdit },
    { id: "topmate", label: "Private Topmate.io Hub", icon: Sparkles },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50/70 to-indigo-50/50 lg:flex">
      {/* Bloom Blue Teacher Sidebar */}
      <aside className="bg-gradient-to-b from-blue-950 via-slate-950 to-indigo-950 text-white lg:w-68 lg:shrink-0">
        <div className="flex items-center gap-2.5 border-b border-slate-800 px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
            <LockKeyhole className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold">Thineth Gamage Academy</div>
            <div className="text-[11px] text-blue-200">Teacher Admin Portal</div>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? t.id === "topmate"
                      ? "bg-amber-500 text-slate-950"
                      : "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}

          <button
            onClick={handleLogout}
            className="flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-400 hover:bg-slate-900 lg:mt-6"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </nav>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-5 sm:p-8">
        {banner && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            <span>{banner}</span>
            <button onClick={() => setBanner(null)} className="underline">
              Dismiss
            </button>
          </div>
        )}

        {/* 1. Student Verification */}
        {tab === "students" && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold text-slate-900">
              Student Registration &amp; NIC Verification
            </h1>
            <div className="grid gap-4">
              {data?.students.map((st) => (
                <div
                  key={st.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {st.profilePhotoUrl ? (
                        <img
                          src={st.profilePhotoUrl}
                          alt={st.fullName}
                          className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-500">
                          No Photo
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-bold text-slate-900">{st.fullName}</h2>
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700">
                            ID: {st.studentId}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                            {st.verificationStatus}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">
                          {st.email} • Academy: <strong>{st.academyEmail || `${st.studentId}@thinetheduacademy.lk`}</strong> • {st.phone} • NIC: <strong>{st.nicNumber}</strong>
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">Address: {st.address}</p>

                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                          {st.studentId && <StudentBarcode studentId={st.studentId} />}
                          {st.nicFrontUrl && (
                            <a
                              href={st.nicFrontUrl}
                              target="_blank"
                              className="font-semibold text-blue-600 underline"
                            >
                              Inspect NIC Front
                            </a>
                          )}
                          {st.nicBackUrl && (
                            <a
                              href={st.nicBackUrl}
                              target="_blank"
                              className="font-semibold text-blue-600 underline"
                            >
                              Inspect NIC Back
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => verifyStudent(st.id, "VERIFIED")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        onClick={() => verifyStudent(st.id, "REJECTED")}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Bank Slips & Payments */}
        {tab === "payments" && (
          <div className="space-y-6">
            {/* Teacher / Academy Bank Accounts Manager */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">
                Connected Teacher / Academy Bank Accounts
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Bank accounts added here are displayed directly to students in the Payment Portal so they know where to deposit or transfer fees.
              </p>

              <form onSubmit={addBankAccount} className="mt-4 grid gap-3 sm:grid-cols-5">
                <select
                  value={bankForm.bankName}
                  onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {SRI_LANKAN_BANKS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Account Holder Name"
                  value={bankForm.accountName}
                  onChange={(e) => setBankForm({ ...bankForm, accountName: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Account Number"
                  value={bankForm.accountNumber}
                  onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Branch (e.g., Colombo 07)"
                  value={bankForm.branch}
                  onChange={(e) => setBankForm({ ...bankForm, branch: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button className="rounded-xl bg-slate-900 py-2 text-sm font-bold text-white hover:bg-blue-600">
                  + Connect Bank
                </button>
                <input
                  type="text"
                  placeholder="Optional Payment Instructions (e.g., Mention your 6-digit Student ID as reference)"
                  value={bankForm.instructions}
                  onChange={(e) => setBankForm({ ...bankForm, instructions: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-5"
                />
              </form>

              {data?.bankAccounts && data.bankAccounts.length > 0 && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {data.bankAccounts.map((acc) => (
                    <div
                      key={acc.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{acc.bankName}</div>
                        <div className="mt-0.5 text-slate-700">
                          A/C No: <strong className="tracking-wide">{acc.accountNumber}</strong>
                        </div>
                        <div className="text-slate-600">
                          {acc.accountName} • {acc.branch} Branch
                        </div>
                        {acc.instructions && (
                          <div className="mt-1 text-[11px] text-slate-500">{acc.instructions}</div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteBankAccount(acc.id)}
                        className="rounded-lg bg-rose-100 px-2.5 py-1 font-bold text-rose-700 hover:bg-rose-200"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <h1 className="text-xl font-bold text-slate-900">
              Sri Lankan Bank Slip &amp; Payment Verification
            </h1>
            <div className="space-y-3">
              {data?.payments.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {p.user.fullName} (ID: {p.user.studentId})
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        {p.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Course: <strong>{p.course.title}</strong> • {p.bankName || p.method} • LKR{" "}
                      {p.amountLkr.toLocaleString()}
                    </p>
                    <p className="text-xs text-slate-500">
                      Date: {p.paymentDate} • Ref: <code>{p.referenceNumber}</code>
                    </p>
                    {p.slipImageUrl && (
                      <a
                        href={p.slipImageUrl}
                        target="_blank"
                        className="mt-1 inline-block text-xs font-semibold text-blue-600 underline"
                      >
                        Inspect Uploaded Bank Slip
                      </a>
                    )}
                  </div>

                  {p.status === "PENDING" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handlePaymentDecision(p.id, "APPROVED")}
                        className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        Approve &amp; Unlock Class
                      </button>
                      <button
                        onClick={() => handlePaymentDecision(p.id, "REJECTED")}
                        className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Subjects, Zoom Classes & Recorded Lessons */}
        {tab === "classes" && (
          <div className="space-y-6">
            {/* Subject / Course Manager */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4">
                <h2 className="text-base font-bold text-slate-900">
                  Manage Subjects &amp; Courses (Adaptable to Any Subject)
                </h2>
                <p className="text-xs text-slate-500">
                  Add your own subjects (e.g., Physics, Chemistry, Combined Maths, Accounting, English, ICT) or rename existing ones. All dropdowns below update automatically.
                </p>
              </div>

              <form onSubmit={createCourse} className="grid gap-3 sm:grid-cols-6">
                <input
                  type="text"
                  required
                  placeholder="Subject or Bundle Title (e.g., A/L Science Bundle)"
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
                />
                <input
                  type="text"
                  required
                  placeholder="Instructor Name"
                  value={courseForm.instructor}
                  onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Batch / Month (e.g., 2026 A/L)"
                  value={courseForm.monthLabel}
                  onChange={(e) => setCourseForm({ ...courseForm, monthLabel: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  required={!courseForm.isFree}
                  disabled={courseForm.isFree}
                  placeholder="Fee (LKR)"
                  value={courseForm.isFree ? "0" : courseForm.feeLkr}
                  onChange={(e) => setCourseForm({ ...courseForm, feeLkr: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-500"
                />
                <button className="rounded-xl bg-slate-900 py-2 text-sm font-bold text-white hover:bg-blue-600">
                  + Add Course
                </button>
                <div className="flex flex-wrap items-center gap-5 sm:col-span-6">
                  <label className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                    <input
                      type="checkbox"
                      checked={courseForm.isFree}
                      onChange={(e) =>
                        setCourseForm({ ...courseForm, isFree: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                    />
                    Free Course (LKR 0)
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
                    <input
                      type="checkbox"
                      checked={courseForm.isBundle}
                      onChange={(e) =>
                        setCourseForm({ ...courseForm, isBundle: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                    />
                    Bundle Course (Combine multiple subjects)
                  </label>
                </div>
                {courseForm.isBundle && (
                  <input
                    type="text"
                    required
                    placeholder="Included Subjects in Bundle (comma-separated, e.g., Combined Maths, Physics, Chemistry)"
                    value={courseForm.bundleItemsText}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, bundleItemsText: e.target.value })
                    }
                    className="rounded-xl border border-indigo-300 bg-indigo-50/40 px-3 py-2 text-sm sm:col-span-6"
                  />
                )}
              </form>

              <div className="mt-4 space-y-2">
                {data?.courses.map((c) => (
                  <SubjectRow
                    key={c.id}
                    course={c}
                    onUpdate={updateCourse}
                    onDelete={deleteCourse}
                  />
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={createLiveClass}
              className="space-y-3 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm"
            >
              <h2 className="text-base font-bold text-slate-900">Schedule Zoom Live Class</h2>
              <select
                value={liveForm.courseId}
                onChange={(e) => setLiveForm({ ...liveForm, courseId: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {data?.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Class Title"
                value={liveForm.title}
                onChange={(e) => setLiveForm({ ...liveForm, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                    <Calendar className="h-3.5 w-3.5 text-blue-600" />
                    Select Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={liveForm.scheduledDate}
                    onChange={(e) =>
                      setLiveForm({ ...liveForm, scheduledDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-blue-600" />
                    Start Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={liveForm.scheduledTime}
                    onChange={(e) =>
                      setLiveForm({ ...liveForm, scheduledTime: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    min={15}
                    value={liveForm.durationMinutes}
                    onChange={(e) =>
                      setLiveForm({ ...liveForm, durationMinutes: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <input
                type="url"
                required
                placeholder="Zoom Join URL (https://zoom.us/j/...)"
                value={liveForm.zoomUrl}
                onChange={(e) => setLiveForm({ ...liveForm, zoomUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2.5 text-xs">
                <label className="flex items-center gap-2 font-semibold text-amber-900">
                  <input
                    type="checkbox"
                    checked={liveForm.syncTopmate}
                    onChange={(e) =>
                      setLiveForm({ ...liveForm, syncTopmate: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-amber-300 text-amber-600"
                  />
                  Topmate.io Zoom Sync (Admin Only)
                </label>
                <a
                  href={TOPMATE_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 font-bold text-slate-950 hover:bg-amber-400"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Schedule on Topmate.io
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <button className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/20">
                Publish Zoom Class
              </button>
            </form>

            <form
              onSubmit={createRecording}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-base font-bold text-slate-900">Upload Recorded Lesson</h2>
              <select
                value={recForm.courseId}
                onChange={(e) => setRecForm({ ...recForm, courseId: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {data?.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Category (e.g., Theory, Paper Class)"
                value={recForm.category}
                onChange={(e) => setRecForm({ ...recForm, category: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Lesson Title"
                value={recForm.title}
                onChange={(e) => setRecForm({ ...recForm, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="url"
                required
                placeholder="Embed Video URL"
                value={recForm.videoUrl}
                onChange={(e) => setRecForm({ ...recForm, videoUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white">
                Add Recorded Lesson
              </button>
            </form>

            <form
              onSubmit={createYoutubeLive}
              className="space-y-3 rounded-2xl border border-rose-200 bg-white p-6 shadow-sm lg:col-span-2"
            >
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Radio className="h-5 w-5 text-rose-600" />
                Schedule YouTube Live Session
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={ytLiveForm.courseId}
                  onChange={(e) => setYtLiveForm({ ...ytLiveForm, courseId: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {data?.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="YouTube Live Session Title"
                  value={ytLiveForm.title}
                  onChange={(e) => setYtLiveForm({ ...ytLiveForm, title: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                    <Calendar className="h-3.5 w-3.5 text-rose-600" />
                    Select Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={ytLiveForm.scheduledDate}
                    onChange={(e) =>
                      setYtLiveForm({ ...ytLiveForm, scheduledDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-rose-600" />
                    Start Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={ytLiveForm.scheduledTime}
                    onChange={(e) =>
                      setYtLiveForm({ ...ytLiveForm, scheduledTime: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <input
                  type="url"
                  required
                  placeholder="YouTube Live URL (youtube.com/live/... or watch?v=...)"
                  value={ytLiveForm.youtubeUrl}
                  onChange={(e) => setYtLiveForm({ ...ytLiveForm, youtubeUrl: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
                />
              </div>
              <button className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700">
                Publish YouTube Live Session
              </button>
            </form>
            </div>

            {/* Admin-Only Scheduled Meetings Manager (Zoom & YouTube) */}
            <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-slate-900">
                Scheduled Zoom &amp; YouTube Live Meetings ({data?.liveClasses?.length || 0})
              </h2>
              {!data?.liveClasses || data.liveClasses.length === 0 ? (
                <p className="text-sm text-slate-500">No live meetings scheduled yet.</p>
              ) : (
                <div className="space-y-3">
                  {data.liveClasses.map((cls) => {
                    const status = getLiveSessionStatus(
                      cls.scheduledAt,
                      cls.durationMinutes
                    );
                    const startUrl =
                      cls.platform === "YOUTUBE" ? cls.youtubeUrl : cls.zoomUrl;
                    return (
                    <div
                      key={cls.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-blue-100 bg-blue-50/40 p-4 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-blue-100 px-2 py-0.5 font-bold text-blue-700">
                            {cls.course.title}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 font-bold ${
                              cls.platform === "YOUTUBE"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-indigo-100 text-indigo-700"
                            }`}
                          >
                            {cls.platform || "ZOOM"}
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
                          <span className="text-slate-500">
                            {cls._count.attendances} attended
                          </span>
                        </div>
                        <div className="text-sm font-bold text-slate-900">
                          {cls.title}
                        </div>
                        {cls.topic && (
                          <div className="text-slate-600">Topic: {cls.topic}</div>
                        )}
                        <div className="text-slate-600">
                          Schedule: <strong>{new Date(cls.scheduledAt).toLocaleString()}</strong> ({cls.durationMinutes} mins)
                        </div>
                        {(cls.meetingId || cls.passcode) && (
                          <div className="text-slate-600">
                            {cls.meetingId && (
                              <>
                                Meeting ID: <code className="rounded bg-white px-1.5 py-0.5 font-bold">{cls.meetingId}</code>{" "}
                              </>
                            )}
                            {cls.passcode && (
                              <>
                                • Passcode: <code className="rounded bg-white px-1.5 py-0.5 font-bold">{cls.passcode}</code>
                              </>
                            )}
                          </div>
                        )}
                        {startUrl && (
                          <div className="truncate max-w-md text-[11px] text-blue-700">
                            Link: {startUrl}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {startUrl && (
                          <a
                            href={startUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-bold text-white shadow-sm ${
                              cls.platform === "YOUTUBE"
                                ? "bg-rose-600 hover:bg-rose-700"
                                : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                            }`}
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Start Meeting
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteLiveClass(cls.id, cls.title)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-rose-100 px-3 py-2 font-bold text-rose-700 hover:bg-rose-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete Meeting
                        </button>
                      </div>
                    </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Zoom & Live Attendance Database */}
            <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-slate-900">
                Zoom &amp; Live Classroom Attendance Database ({data?.attendances?.length || 0})
              </h2>
              {!data?.attendances || data.attendances.length === 0 ? (
                <p className="text-sm text-slate-500">No student attendance records yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-blue-100 text-[11px] font-bold uppercase text-slate-500">
                        <th className="pb-2.5 pr-4">Student ID</th>
                        <th className="pb-2.5 pr-4">Zoom Display Name</th>
                        <th className="pb-2.5 pr-4">Registered Email</th>
                        <th className="pb-2.5 pr-4">Class</th>
                        <th className="pb-2.5 pr-4">Mode</th>
                        <th className="pb-2.5">Joined At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.attendances.map((att) => (
                        <tr key={att.id}>
                          <td className="py-2.5 pr-4 font-bold text-blue-700">
                            {att.user.studentId}
                          </td>
                          <td className="py-2.5 pr-4 font-semibold text-slate-900">
                            {att.zoomDisplayName || `${att.user.studentId} - ${att.user.fullName}`}
                          </td>
                          <td className="py-2.5 pr-4 text-slate-600">
                            {att.zoomRegisteredEmail || att.user.academyEmail || "-"}
                          </td>
                          <td className="py-2.5 pr-4 text-slate-800">{att.liveClass.title}</td>
                          <td className="py-2.5 pr-4">
                            <span className="rounded bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                              {att.browserOnly ? "Web Browser" : "App"}
                            </span>
                          </td>
                          <td className="py-2.5 text-slate-500">
                            {new Date(att.joinedAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3b. Lesson Documents Portal */}
        {tab === "documents" && (
          <div className="space-y-6">
            <form
              onSubmit={uploadLessonDocument}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  Lesson Documents &amp; Study Materials Portal
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Upload PDFs, Tutes, Worksheets, PowerPoint slides, or paste Google Drive/external document links for any subject.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  value={docForm.courseId}
                  onChange={(e) => setDocForm({ ...docForm, courseId: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {data?.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Document Title (e.g., Unit 03 Tute & Notes)"
                  value={docForm.title}
                  onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Category (e.g., Tute, Lesson Notes, Past Paper)"
                  value={docForm.category}
                  onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <input
                type="text"
                placeholder="Short description (optional)"
                value={docForm.description}
                onChange={(e) => setDocForm({ ...docForm, description: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center hover:border-blue-400">
                  <Upload className="h-5 w-5 text-blue-600" />
                  <span className="mt-1.5 text-xs font-semibold text-slate-700">
                    Upload Lesson File (PDF, DOCX, PPTX, TXT, Image)
                  </span>
                  <span className="mt-0.5 text-[11px] text-slate-500">
                    {docFile ? docFile.name : "Click to select file"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,image/*"
                    className="hidden"
                    onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  />
                </label>

                <div className="flex flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Or Paste External Document Link (Google Drive / URL)
                  </label>
                  <input
                    type="url"
                    placeholder="https://drive.google.com/..."
                    value={docForm.externalUrl}
                    onChange={(e) => setDocForm({ ...docForm, externalUrl: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700">
                Publish Lesson Document
              </button>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-slate-900">
                Published Lesson Documents ({data?.documents?.length || 0})
              </h2>
              {!data?.documents || data.documents.length === 0 ? (
                <p className="text-sm text-slate-500">No lesson documents uploaded yet.</p>
              ) : (
                <div className="space-y-3">
                  {data.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-blue-100 px-2 py-0.5 font-bold text-blue-700">
                            {doc.course.title}
                          </span>
                          <span className="rounded-md bg-slate-200 px-2 py-0.5 font-semibold text-slate-700">
                            {doc.category}
                          </span>
                        </div>
                        <div className="mt-1.5 text-sm font-bold text-slate-900">{doc.title}</div>
                        {doc.description && (
                          <p className="mt-0.5 text-slate-600">{doc.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-blue-600"
                        >
                          View / Download
                        </a>
                        <button
                          onClick={() => deleteLessonDocument(doc.id)}
                          className="rounded-lg bg-rose-100 px-3 py-1.5 font-bold text-rose-700 hover:bg-rose-200"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4. Exams & Grading */}
        {tab === "exams" && (
          <div className="space-y-6">
            <form
              onSubmit={createExam}
              className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2"
            >
              <h2 className="text-base font-bold text-slate-900 sm:col-span-2">
                Create Timed Exam
              </h2>
              <select
                value={examForm.courseId}
                onChange={(e) => setExamForm({ ...examForm, courseId: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {data?.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Exam Title"
                value={examForm.title}
                onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="datetime-local"
                required
                value={examForm.startsAt}
                onChange={(e) => setExamForm({ ...examForm, startsAt: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="datetime-local"
                required
                value={examForm.endsAt}
                onChange={(e) => setExamForm({ ...examForm, endsAt: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                min={5}
                placeholder="Duration (Minutes)"
                value={examForm.durationMinutes}
                onChange={(e) =>
                  setExamForm({ ...examForm, durationMinutes: Number(e.target.value) })
                }
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                min={1}
                placeholder="Total Marks"
                value={examForm.totalMarks}
                onChange={(e) =>
                  setExamForm({ ...examForm, totalMarks: Number(e.target.value) })
                }
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Instructions / Description (optional)"
                value={examForm.description}
                onChange={(e) => setExamForm({ ...examForm, description: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
              />

              {/* Question Paper Portal inside Publish Exam */}
              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 sm:col-span-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-800">
                  Question Paper Portal (Optional PDF / Image / Link)
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-blue-300 bg-white p-3 text-center hover:border-blue-500">
                    <Upload className="h-4 w-4 text-blue-600" />
                    <span className="mt-1 text-xs font-semibold text-slate-700">
                      Upload Question Paper (PDF, DOCX, Image)
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-500">
                      {examPaperFile ? examPaperFile.name : "Click to attach file"}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt,image/*"
                      className="hidden"
                      onChange={(e) => setExamPaperFile(e.target.files?.[0] || null)}
                    />
                  </label>
                  <div className="flex flex-col justify-center">
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Or Paste Question Paper Link (Google Drive / URL)
                    </label>
                    <input
                      type="url"
                      placeholder="https://drive.google.com/..."
                      value={examForm.questionPaperUrl}
                      onChange={(e) =>
                        setExamForm({ ...examForm, questionPaperUrl: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              <button className="rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white sm:col-span-2">
                Publish Exam
              </button>
            </form>

            {/* Published Exams & Question Papers */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-slate-900">
                Published Exams &amp; Question Papers ({data?.exams?.length || 0})
              </h2>
              <div className="space-y-2.5">
                {data?.exams.map((ex) => (
                  <div
                    key={ex.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900">{ex.title}</span>{" "}
                      <span className="text-slate-500">
                        ({ex.course.title} • {ex.durationMinutes} mins • {ex.totalMarks} marks)
                      </span>
                    </div>
                    {ex.questionPaperUrl ? (
                      <a
                        href={ex.questionPaperUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-blue-600"
                      >
                        View Question Paper
                      </a>
                    ) : (
                      <span className="text-slate-400">No paper attached</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-slate-900">
                Grade Student Submissions
              </h2>
              <div className="space-y-3">
                {data?.submissions.map((sub) => (
                  <SubmissionGrader
                    key={sub.id}
                    sub={sub}
                    onGrade={gradeSubmission}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. Courier & SL Post Deliveries */}
        {tab === "deliveries" && (
          <div className="space-y-6">
            <form
              onSubmit={createDelivery}
              className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2"
            >
              <h2 className="text-base font-bold text-slate-900 sm:col-span-2">
                Dispatch Study Pack (SL Post / Courier)
              </h2>
              <select
                value={deliveryForm.userId}
                onChange={(e) => setDeliveryForm({ ...deliveryForm, userId: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {data?.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.studentId}) — {s.address}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Item Title (e.g., January Study Pack)"
                value={deliveryForm.itemTitle}
                onChange={(e) => setDeliveryForm({ ...deliveryForm, itemTitle: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={deliveryForm.carrier}
                onChange={(e) => setDeliveryForm({ ...deliveryForm, carrier: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {COURIER_CARRIERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Tracking Number"
                value={deliveryForm.trackingNumber}
                onChange={(e) =>
                  setDeliveryForm({ ...deliveryForm, trackingNumber: e.target.value })
                }
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button className="rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white sm:col-span-2">
                Create Dispatch Tracking
              </button>
            </form>

            <div className="space-y-3">
              {data?.deliveries.map((d) => (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {d.itemTitle} — {d.user.fullName} ({d.user.studentId})
                    </div>
                    <p className="text-xs text-slate-500">
                      {d.carrier} • Tracking: <code>{d.trackingNumber}</code> • {d.user.address}
                    </p>
                  </div>
                  <select
                    value={d.status}
                    onChange={(e) => updateDeliveryStatus(d.id, e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold"
                  >
                    {DELIVERY_STEPS.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. Notice Board Manager */}
        {tab === "notices" && (
          <div className="space-y-6">
            <form
              onSubmit={createNotice}
              className="space-y-4 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm"
            >
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  Publish Academy Notice
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Notices appear in both the Public Navigation Bar (`/notices`) and the Student Dashboard Notice Board (`/dashboard/notices`).
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Notice Title"
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={noticeForm.category}
                  onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="General">General</option>
                  <option value="Important">Important</option>
                  <option value="Class Update">Class Update</option>
                  <option value="Exam">Exam</option>
                </select>
              </div>
              <textarea
                rows={4}
                required
                placeholder="Write the notice announcement..."
                value={noticeForm.message}
                onChange={(e) => setNoticeForm({ ...noticeForm, message: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                <input
                  type="checkbox"
                  checked={noticeForm.isPinned}
                  onChange={(e) => setNoticeForm({ ...noticeForm, isPinned: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Pin Notice to Top
              </label>
              <button className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/25 hover:from-blue-700 hover:to-indigo-700">
                Publish Notice
              </button>
            </form>

            <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-slate-900">
                Published Notices ({data?.notices?.length || 0})
              </h2>
              <div className="space-y-3">
                {data?.notices?.map((n) => (
                  <div
                    key={n.id}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/40 p-4 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-blue-100 px-2.5 py-0.5 font-bold text-blue-700">
                          {n.category}
                        </span>
                        {n.isPinned && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                            Pinned
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 text-sm font-bold text-slate-900">{n.title}</div>
                      <p className="mt-1 whitespace-pre-line text-slate-600">{n.message}</p>
                    </div>
                    <button
                      onClick={() => deleteNotice(n.id)}
                      className="rounded-lg bg-rose-100 px-3 py-1.5 font-bold text-rose-700 hover:bg-rose-200"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 6b. ThinethLms WhatsApp Bot */}
        {tab === "whatsapp" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    ThinethLms WhatsApp Bot (Vercel Setup)
                  </h1>
                  <p className="mt-1 text-xs text-slate-600">
                    Auto-replies to student WhatsApp messages (<code>BANK</code>, <code>CLASSES</code>, <code>HELP</code>).
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    data?.whatsAppConfigured
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {data?.whatsAppConfigured
                    ? "Gateway Connected"
                    : "Add Vercel Env Vars to Activate"}
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                  <div className="font-bold text-slate-900">
                    Webhook Endpoint URL (Meta / Bot)
                  </div>
                  <code className="mt-1 block break-all rounded bg-white px-2.5 py-1.5 font-mono text-blue-700">
                    https://thineth-lms-prisma.vercel.app/api/whatsapp-bot
                  </code>
                  <div className="mt-2 text-slate-600">
                    Verify Token:{" "}
                    <code className="rounded bg-white px-1.5 py-0.5 font-bold">
                      thinethlms-whatsapp-verify-2026
                    </code>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="font-bold text-slate-900">
                    Vercel Environment Variables Required
                  </div>
                  <ul className="mt-1.5 space-y-1 text-slate-600">
                    <li>
                      • <strong>Meta Cloud API:</strong> <code>WHATSAPP_TOKEN</code> +{" "}
                      <code>WHATSAPP_PHONE_NUMBER_ID</code>
                    </li>
                    <li>
                      • <strong>OR QR Bot Bridge:</strong>{" "}
                      <code>WHATSAPP_BOT_WEBHOOK_URL</code> (see <code>whatsapp-bot/server.mjs</code>)
                    </li>
                    <li>
                      • <strong>OR Twilio WhatsApp:</strong>{" "}
                      <code>TWILIO_ACCOUNT_SID</code>, <code>TWILIO_AUTH_TOKEN</code>,{" "}
                      <code>TWILIO_WHATSAPP_FROM</code>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-slate-900">
                WhatsApp Bot Message Logs ({data?.whatsAppLogs?.length || 0})
              </h2>
              {!data?.whatsAppLogs || data.whatsAppLogs.length === 0 ? (
                <p className="text-sm text-slate-500">No WhatsApp bot activity yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-blue-100 text-[11px] font-bold uppercase text-slate-500">
                        <th className="pb-2 pr-4">Phone</th>
                        <th className="pb-2 pr-4">Direction</th>
                        <th className="pb-2 pr-4">Provider</th>
                        <th className="pb-2 pr-4">Status</th>
                        <th className="pb-2 pr-4">Message</th>
                        <th className="pb-2">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.whatsAppLogs.map((log) => (
                        <tr key={log.id}>
                          <td className="py-2 pr-4 font-bold text-slate-900">+{log.phone}</td>
                          <td className="py-2 pr-4">{log.direction}</td>
                          <td className="py-2 pr-4 text-slate-600">{log.provider}</td>
                          <td className="py-2 pr-4">
                            <span
                              className={`rounded px-2 py-0.5 font-bold ${
                                log.status === "SENT" || log.status === "RECEIVED"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {log.status}
                            </span>
                          </td>
                          <td className="py-2 pr-4 text-slate-700">{log.message}</td>
                          <td className="py-2 text-slate-500">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 6c. Admin-Only Personalized LMS & Home Sections/Tools */}
        {tab === "personalize" && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => saveLmsConfig(e)}
              className="space-y-5 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm"
            >
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  Personalize LMS &amp; Homepage Sections (Admin Only)
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Customize academy branding, toggle homepage sections &amp; student portal tools, and add or remove custom homepage sections.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Academy Brand Name
                  </label>
                  <input
                    type="text"
                    required
                    value={lmsConfigForm.brandName}
                    onChange={(e) =>
                      setLmsConfigForm({ ...lmsConfigForm, brandName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tagline
                  </label>
                  <input
                    type="text"
                    required
                    value={lmsConfigForm.brandTagline}
                    onChange={(e) =>
                      setLmsConfigForm({ ...lmsConfigForm, brandTagline: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Hero Badge
                  </label>
                  <input
                    type="text"
                    value={lmsConfigForm.heroBadge}
                    onChange={(e) =>
                      setLmsConfigForm({ ...lmsConfigForm, heroBadge: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Hero Title
                  </label>
                  <input
                    type="text"
                    value={lmsConfigForm.heroTitle}
                    onChange={(e) =>
                      setLmsConfigForm({ ...lmsConfigForm, heroTitle: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Hero Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={lmsConfigForm.heroSubtitle}
                    onChange={(e) =>
                      setLmsConfigForm({ ...lmsConfigForm, heroSubtitle: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-blue-800">
                  Show / Remove Homepage Sections
                </h2>
                <div className="mt-3 flex flex-wrap gap-5 text-xs font-semibold text-slate-700">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={lmsConfigForm.showFeaturesSection}
                      onChange={(e) =>
                        setLmsConfigForm({
                          ...lmsConfigForm,
                          showFeaturesSection: e.target.checked,
                        })
                      }
                    />
                    Show Platform Features Section
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={lmsConfigForm.showCoursesSection}
                      onChange={(e) =>
                        setLmsConfigForm({
                          ...lmsConfigForm,
                          showCoursesSection: e.target.checked,
                        })
                      }
                    />
                    Show Active Courses Section
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={lmsConfigForm.showNoticesLink}
                      onChange={(e) =>
                        setLmsConfigForm({
                          ...lmsConfigForm,
                          showNoticesLink: e.target.checked,
                        })
                      }
                    />
                    Show Notices in Top Navbar
                  </label>
                </div>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-blue-800">
                  Enable / Remove Student Portal Tools
                </h2>
                <div className="mt-3 grid gap-2 text-xs font-semibold text-slate-700 sm:grid-cols-3">
                  {(
                    [
                      ["courses", "Courses & Bundles"],
                      ["classes", "Live & Recorded Classes"],
                      ["notices", "Notice Board"],
                      ["payments", "Payments & Slips"],
                      ["exams", "Exam Portal"],
                      ["tracking", "Courier & SL Post"],
                      ["aiTutor", "24/7 AI Tutor"],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={lmsConfigForm.enabledTools[key]}
                        onChange={(e) =>
                          setLmsConfigForm({
                            ...lmsConfigForm,
                            enabledTools: {
                              ...lmsConfigForm.enabledTools,
                              [key]: e.target.checked,
                            },
                          })
                        }
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <button className="rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-sky-700">
                Save LMS Personalization
              </button>
            </form>

            {/* Add / Remove Custom Homepage Sections */}
            <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-slate-900">
                Add / Remove Custom Homepage Sections
              </h2>
              <div className="grid gap-3">
                <input
                  type="text"
                  placeholder="Section Title (e.g., 2026 A/L Top Island Ranks)"
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="Section content..."
                  value={newSectionBody}
                  onChange={(e) => setNewSectionBody(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!newSectionTitle.trim() || !newSectionBody.trim()) return;
                    const updated: LmsConfig = {
                      ...lmsConfigForm,
                      customSections: [
                        ...lmsConfigForm.customSections,
                        {
                          id: String(Date.now()),
                          title: newSectionTitle.trim(),
                          body: newSectionBody.trim(),
                        },
                      ],
                    };
                    setLmsConfigForm(updated);
                    setNewSectionTitle("");
                    setNewSectionBody("");
                    await saveLmsConfig(undefined, updated);
                  }}
                  className="w-fit rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  + Add Custom Section
                </button>
              </div>

              {lmsConfigForm.customSections.length > 0 && (
                <div className="space-y-2 pt-2">
                  {lmsConfigForm.customSections.map((sec) => (
                    <div
                      key={sec.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/40 p-3.5 text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{sec.title}</div>
                        <p className="mt-1 text-slate-600">{sec.body}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const updated: LmsConfig = {
                            ...lmsConfigForm,
                            customSections: lmsConfigForm.customSections.filter(
                              (s) => s.id !== sec.id
                            ),
                          };
                          setLmsConfigForm(updated);
                          await saveLmsConfig(undefined, updated);
                        }}
                        className="rounded-lg bg-rose-100 px-3 py-1.5 font-bold text-rose-700 hover:bg-rose-200"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 7. About Page & Support Tickets */}
        {tab === "content" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={saveAboutPage}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-base font-bold text-slate-900">Edit Public About Page</h2>
              <input
                type="text"
                required
                value={aboutForm.title}
                onChange={(e) => setAboutForm({ ...aboutForm, title: e.target.value })}
                placeholder="Page Title"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={aboutForm.subtitle}
                onChange={(e) => setAboutForm({ ...aboutForm, subtitle: e.target.value })}
                placeholder="Subtitle"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={6}
                required
                value={aboutForm.body}
                onChange={(e) => setAboutForm({ ...aboutForm, body: e.target.value })}
                placeholder="About page body text..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                value={aboutForm.highlightsText}
                onChange={(e) => setAboutForm({ ...aboutForm, highlightsText: e.target.value })}
                placeholder="One highlight per line"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white">
                Save About Page Content
              </button>
            </form>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Student Support Tickets</h2>
              {data?.tickets.length === 0 ? (
                <p className="text-sm text-slate-500">No support tickets yet.</p>
              ) : (
                data?.tickets.map((t) => (
                  <TicketReplier key={t.id} ticket={t} onReply={replyTicket} />
                ))
              )}
            </div>
          </div>
        )}

        {/* 7. Private Topmate.io Hub (Strictly Teacher Only) */}
        {tab === "topmate" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-amber-300 bg-gradient-to-br from-slate-950 to-slate-900 p-6 text-white shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300">
                    PRIVATE TEACHER-ONLY WORKSPACE
                  </span>
                  <h1 className="mt-2 text-2xl font-bold">
                    Topmate.io External Mentorship Hub
                  </h1>
                  <p className="mt-1 text-xs text-slate-300">
                    Manage external 1-on-1 mentorship bookings (e.g., &ldquo;Breaking into Design&rdquo; 30-min video sessions). Strictly hidden from all LMS students.
                  </p>
                </div>

                <a
                  href={TOPMATE_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400"
                >
                  Open Topmate.io Dashboard
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <form
                onSubmit={addTopmateNote}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h2 className="text-base font-bold text-slate-900">
                  Log External 1-on-1 Mentorship Session
                </h2>
                <input
                  type="text"
                  required
                  value={topmateForm.sessionName}
                  onChange={(e) =>
                    setTopmateForm({ ...topmateForm, sessionName: e.target.value })
                  }
                  placeholder="Session Name"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={topmateForm.menteeName}
                  onChange={(e) =>
                    setTopmateForm({ ...topmateForm, menteeName: e.target.value })
                  }
                  placeholder="Mentee Name"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={topmateForm.scheduledAt}
                  onChange={(e) =>
                    setTopmateForm({ ...topmateForm, scheduledAt: e.target.value })
                  }
                  placeholder="Date & Time (e.g., Friday 8:00 PM IST)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  value={topmateForm.notes}
                  onChange={(e) => setTopmateForm({ ...topmateForm, notes: e.target.value })}
                  placeholder="Private session prep notes..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white hover:bg-amber-600">
                  Save Private Session Note
                </button>
              </form>

              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">
                  Upcoming &amp; Past Topmate Sessions
                </h2>
                {data?.topmateNotes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs"
                  >
                    <div className="font-bold text-slate-900">{n.sessionName}</div>
                    <p className="mt-1 text-slate-600">
                      {n.menteeName} • {n.scheduledAt}
                    </p>
                    {n.notes && <p className="mt-1 text-slate-500">{n.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function SubmissionGrader({
  sub,
  onGrade,
}: {
  sub: AdminOverview["submissions"][number];
  onGrade: (
    id: string,
    score: number,
    grade: string,
    remarks: string,
    rank: string
  ) => Promise<void>;
}) {
  const [score, setScore] = useState(String(sub.score ?? ""));
  const [grade, setGrade] = useState(sub.grade ?? "A");
  const [rank, setRank] = useState(String(sub.rank ?? ""));
  const [remarks, setRemarks] = useState(sub.remarks ?? "");

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-bold text-slate-900">
            {sub.user.fullName} ({sub.user.studentId})
          </span>{" "}
          — {sub.exam.title}
        </div>
        {sub.documentUrl && (
          <a
            href={sub.documentUrl}
            target="_blank"
            className="font-semibold text-blue-600 underline"
          >
            View Uploaded Answer Script
          </a>
        )}
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-5">
        <input
          type="number"
          placeholder="Marks"
          value={score}
          onChange={(e) => setScore(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
        />
        <input
          type="text"
          placeholder="Grade (e.g., A+)"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
        />
        <input
          type="number"
          placeholder="Rank"
          value={rank}
          onChange={(e) => setRank(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
        />
        <input
          type="text"
          placeholder="Teacher Remarks"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 sm:col-span-2"
        />
      </div>
      <button
        onClick={() => onGrade(sub.id, Number(score || 0), grade, remarks, rank)}
        className="mt-2 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-700"
      >
        Save Grade
      </button>
    </div>
  );
}

function TicketReplier({
  ticket,
  onReply,
}: {
  ticket: AdminOverview["tickets"][number];
  onReply: (id: string, reply: string) => Promise<void>;
}) {
  const [reply, setReply] = useState(ticket.reply || "");
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
      <div className="font-bold text-slate-900">
        {ticket.subject} — {ticket.name} ({ticket.status})
      </div>
      <p className="mt-1 text-slate-600">{ticket.message}</p>
      <div className="mt-2 flex gap-2">
        <input
          type="text"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Write reply..."
          className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
        />
        <button
          onClick={() => onReply(ticket.id, reply)}
          className="rounded-lg bg-blue-600 px-3 py-1.5 font-bold text-white"
        >
          Reply
        </button>
      </div>
    </div>
  );
}

function SubjectRow({
  course,
  onUpdate,
  onDelete,
}: {
  course: AdminOverview["courses"][number];
  onUpdate: (
    id: string,
    updates: {
      title: string;
      instructor: string;
      monthLabel: string;
      feeLkr: number;
      isBundle: boolean;
      bundleItems: string[];
    }
  ) => Promise<void>;
  onDelete: (id: string, title: string) => Promise<void>;
}) {
  const [title, setTitle] = useState(course.title);
  const [instructor, setInstructor] = useState(
    course.instructor || "A.G. Thineth Thathsara"
  );
  const [monthLabel, setMonthLabel] = useState(course.monthLabel);
  const [feeLkr, setFeeLkr] = useState(String(course.feeLkr));
  const [isBundle, setIsBundle] = useState(Boolean(course.isBundle));
  const [bundleItemsText, setBundleItemsText] = useState(() => {
    try {
      return (JSON.parse(course.bundleItems || "[]") as string[]).join(", ");
    } catch {
      return "";
    }
  });

  return (
    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
      <div className="grid gap-2 sm:grid-cols-7 sm:items-center">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Subject / Bundle Name"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold sm:col-span-2"
        />
        <input
          type="text"
          value={instructor}
          onChange={(e) => setInstructor(e.target.value)}
          placeholder="Instructor"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
        />
        <input
          type="text"
          value={monthLabel}
          onChange={(e) => setMonthLabel(e.target.value)}
          placeholder="Batch / Month"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
        />
        <input
          type="number"
          min={0}
          value={feeLkr}
          onChange={(e) => setFeeLkr(e.target.value)}
          placeholder="Fee (0 = Free)"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
        />
        <button
          type="button"
          onClick={() =>
            onUpdate(course.id, {
              title: title.trim() || course.title,
              instructor: instructor.trim() || "A.G. Thineth Thathsara",
              monthLabel: monthLabel.trim() || course.monthLabel,
              feeLkr: feeLkr === "" ? course.feeLkr : Math.max(0, Number(feeLkr)),
              isBundle,
              bundleItems: isBundle
                ? bundleItemsText
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                : [],
            })
          }
          className="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-700"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => onDelete(course.id, course.title)}
          className="rounded-lg bg-rose-100 px-3 py-1.5 font-bold text-rose-700 hover:bg-rose-200"
        >
          Delete
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-1.5 font-semibold text-indigo-700">
          <input
            type="checkbox"
            checked={isBundle}
            onChange={(e) => setIsBundle(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
          />
          Bundle Course
        </label>
        {isBundle && (
          <input
            type="text"
            value={bundleItemsText}
            onChange={(e) => setBundleItemsText(e.target.value)}
            placeholder="Included subjects (comma-separated)"
            className="flex-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1"
          />
        )}
      </div>
    </div>
  );
}
