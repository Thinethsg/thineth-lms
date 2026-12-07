"use client";

import { useEffect, useState } from "react";
import { CreditCard, Landmark, Upload, CheckCircle2, Clock, XCircle, Copy } from "lucide-react";
import { StudentShell } from "@/components/StudentShell";
import { SRI_LANKAN_BANKS } from "@/lib/constants";

interface CourseOption {
  id: string;
  title: string;
  monthLabel: string;
  feeLkr: number;
}

interface PaymentRecord {
  id: string;
  method: string;
  bankName: string | null;
  paymentDate: string | null;
  amountLkr: number;
  referenceNumber: string;
  status: string;
  adminNote: string | null;
  createdAt: string;
  course: { title: string; monthLabel: string };
}

interface BankAccountItem {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  branch: string;
  instructions: string | null;
}

export default function PaymentsPortalPage() {
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccountItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tab, setTab] = useState<"slip" | "card">("slip");

  const [courseId, setCourseId] = useState("");
  const [bankName, setBankName] = useState<string>(SRI_LANKAN_BANKS[0]);
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [amountLkr, setAmountLkr] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [cardGateway, setCardGateway] = useState<"PAYHERE" | "STRIPE">("PAYHERE");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    const res = await fetch("/api/payments");
    if (res.ok) {
      const data = await res.json();
      setCourses(data.courses || []);
      setPayments(data.payments || []);
      setBankAccounts(data.bankAccounts || []);
      if (data.courses?.length > 0 && !courseId) {
        const params = new URLSearchParams(window.location.search);
        const preselectedId = params.get("courseId");
        const matched = preselectedId
          ? data.courses.find((c: CourseOption) => c.id === preselectedId)
          : null;
        const target = matched || data.courses[0];
        setCourseId(target.id);
        setAmountLkr(String(target.feeLkr));
      }
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleCourseChange(newId: string) {
    setCourseId(newId);
    const found = courses.find((c) => c.id === newId);
    if (found) setAmountLkr(String(found.feeLkr));
  }

  async function handleSlipSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!slipFile) {
      setError("Please attach your bank slip image or PDF.");
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("courseId", courseId);
      fd.append("bankName", bankName);
      fd.append("paymentDate", paymentDate);
      fd.append("amountLkr", amountLkr);
      fd.append("referenceNumber", referenceNumber);
      fd.append("slipImage", slipFile);

      const res = await fetch("/api/payments", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
      } else {
        setMessage(data.message);
        setReferenceNumber("");
        setSlipFile(null);
        await loadData();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleCardCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, gateway: cardGateway }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Card payment failed.");
      } else {
        setMessage(data.message);
        await loadData();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleFreeEnroll(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, gateway: "FREE" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Free enrollment failed.");
      } else {
        setMessage(data.message);
        await loadData();
      }
    } finally {
      setLoading(false);
    }
  }

  const selectedCourse = courses.find((c) => c.id === courseId);
  const isFreeCourse = selectedCourse?.feeLkr === 0;

  return (
    <StudentShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Payment Portal — Card &amp; Sri Lankan Bank Slips
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pay instantly via Online Card (PayHere / Stripe) or upload a deposit/transfer slip from any Sri Lankan bank.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Payment Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
            <div className="mb-5 flex gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setTab("slip")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition ${
                  tab === "slip"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Landmark className="h-4 w-4 text-blue-600" />
                Sri Lankan Bank Slip Upload
              </button>
              <button
                type="button"
                onClick={() => setTab("card")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition ${
                  tab === "card"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <CreditCard className="h-4 w-4 text-emerald-600" />
                Online Card Payment
              </button>
            </div>

            {message && (
              <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
                {message}
              </div>
            )}
            {error && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            {isFreeCourse ? (
              <form onSubmit={handleFreeEnroll} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Select Class / Monthly Cohort
                  </label>
                  <select
                    value={courseId}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.monthLabel}) — {c.feeLkr === 0 ? "FREE" : `LKR ${c.feeLkr.toLocaleString()}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                  <strong>{selectedCourse?.title}</strong> is a <strong>FREE Course</strong>! No payment or bank slip is required — click below for instant access.
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {loading ? "Enrolling..." : "Enroll for FREE (Instant Access)"}
                </button>
              </form>
            ) : tab === "slip" ? (
              <form onSubmit={handleSlipSubmit} className="space-y-4">
                {bankAccounts.length > 0 && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                    <div className="mb-2 text-xs font-bold uppercase tracking-wider text-blue-800">
                      Academy / Teacher Bank Accounts for Deposit
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {bankAccounts.map((acc) => (
                        <div
                          key={acc.id}
                          className="rounded-lg border border-blue-200 bg-white p-3 text-xs"
                        >
                          <div className="font-bold text-slate-900">{acc.bankName}</div>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span className="font-mono font-bold text-blue-700">
                              {acc.accountNumber}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(acc.accountNumber);
                                setCopiedId(acc.id);
                                setBankName(acc.bankName);
                                setTimeout(() => setCopiedId(null), 2000);
                              }}
                              className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-blue-100"
                            >
                              <Copy className="h-3 w-3" />
                              {copiedId === acc.id ? "Copied & Selected" : "Copy"}
                            </button>
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-600">
                            {acc.accountName} • {acc.branch} Branch
                          </div>
                          {acc.instructions && (
                            <div className="mt-1 text-[11px] text-slate-500">
                              {acc.instructions}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Select Class / Monthly Cohort
                  </label>
                  <select
                    value={courseId}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.monthLabel}) — {c.feeLkr === 0 ? "FREE" : `LKR ${c.feeLkr.toLocaleString()}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Sri Lankan Bank
                  </label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    {SRI_LANKAN_BANKS.map((bank) => (
                      <option key={bank} value={bank}>
                        {bank}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Payment Date
                    </label>
                    <input
                      type="date"
                      required
                      value={paymentDate}
                      onChange={(e) => setPaymentDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Amount (LKR)
                    </label>
                    <input
                      type="number"
                      required
                      value={amountLkr}
                      onChange={(e) => setAmountLkr(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Reference Number
                    </label>
                    <input
                      type="text"
                      required
                      value={referenceNumber}
                      onChange={(e) => setReferenceNumber(e.target.value)}
                      placeholder="e.g., TXN994821"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center hover:border-blue-400">
                  <Upload className="h-6 w-6 text-blue-600" />
                  <span className="mt-2 text-xs font-semibold text-slate-700">
                    Upload Bank Receipt / Slip Image (JPG, PNG, PDF)
                  </span>
                  <span className="mt-1 text-[11px] text-slate-500">
                    {slipFile ? slipFile.name : "Click to browse file"}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => setSlipFile(e.target.files?.[0] || null)}
                  />
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {loading ? "Uploading Slip..." : "Submit Bank Slip for Verification"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleCardCheckout} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Select Class / Monthly Cohort
                  </label>
                  <select
                    value={courseId}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.monthLabel}) — {c.feeLkr === 0 ? "FREE" : `LKR ${c.feeLkr.toLocaleString()}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Card Payment Gateway
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setCardGateway("PAYHERE")}
                      className={`rounded-xl border p-3 text-left text-xs font-bold ${
                        cardGateway === "PAYHERE"
                          ? "border-blue-600 bg-blue-50 text-blue-800"
                          : "border-slate-200 text-slate-700"
                      }`}
                    >
                      PayHere (Sri Lanka Visa / Master / LankaQR)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCardGateway("STRIPE")}
                      className={`rounded-xl border p-3 text-left text-xs font-bold ${
                        cardGateway === "STRIPE"
                          ? "border-blue-600 bg-blue-50 text-blue-800"
                          : "border-slate-200 text-slate-700"
                      }`}
                    >
                      Stripe International Card Checkout
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                  Instant enrollment activation upon successful card authorization.
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {loading
                    ? "Processing Card Payment..."
                    : `Pay LKR ${Number(amountLkr || 0).toLocaleString()} via ${cardGateway}`}
                </button>
              </form>
            )}
          </div>

          {/* Payment History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="mb-4 text-base font-bold text-slate-900">Your Payment History</h2>
            {payments.length === 0 ? (
              <p className="text-sm text-slate-500">No payments submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{p.course.title}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          p.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-700"
                            : p.status === "REJECTED"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {p.status === "APPROVED" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : p.status === "REJECTED" ? (
                          <XCircle className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {p.status}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">
                      {p.bankName || p.method} • LKR {p.amountLkr.toLocaleString()}
                    </p>
                    <p className="mt-0.5 text-slate-500">Ref: {p.referenceNumber}</p>
                    {p.adminNote && (
                      <p className="mt-1 font-medium text-slate-700">Note: {p.adminNote}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </StudentShell>
  );
}
