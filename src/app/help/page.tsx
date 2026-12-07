"use client";

import { useEffect, useState } from "react";
import { HelpCircle, Search, Send, CheckCircle2 } from "lucide-react";
import { PublicNavbar } from "@/components/Navbar";
import { HelpChatBot } from "@/components/HelpChatBot";

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export default function HelpCenterPage() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [query, setQuery] = useState("");
  const [ticketForm, setTicketForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/support")
      .then((r) => r.json())
      .then((data) => setFaqs(data.faqs || []))
      .catch(() => {});
  }, []);

  const filteredFaqs = faqs.filter(
    (f) =>
      f.question.toLowerCase().includes(query.toLowerCase()) ||
      f.answer.toLowerCase().includes(query.toLowerCase()) ||
      f.category.toLowerCase().includes(query.toLowerCase())
  );

  async function handleSubmitTicket(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSubmittedMsg(null);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ticketForm),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmittedMsg(data.message);
        setTicketForm({ name: "", email: "", subject: "", message: "" });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <HelpCircle className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">Help Center &amp; Support</h1>
          <p className="mt-1 text-sm text-slate-600">
            Search common questions or submit a support ticket directly to the Academy team.
          </p>

          <div className="mx-auto mt-5 max-w-md relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search FAQs (e.g., Student ID, bank slip, SL Post)..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* FAQs */}
          <div className="space-y-4 lg:col-span-3">
            <h2 className="text-lg font-bold text-slate-900">Frequently Asked Questions</h2>
            {filteredFaqs.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                No matching FAQs found. Please submit a support ticket on the right.
              </div>
            ) : (
              filteredFaqs.map((faq) => (
                <div
                  key={faq.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <span className="inline-block rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    {faq.category}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-slate-900">{faq.question}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
                </div>
              ))
            )}
          </div>

          {/* Support Ticket Form */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Submit Support Ticket</h2>
              <p className="mt-1 text-xs text-slate-500">
                Need help with verification, payments, or deliveries?
              </p>

              {submittedMsg && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {submittedMsg}
                </div>
              )}

              <form onSubmit={handleSubmitTicket} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={ticketForm.name}
                  onChange={(e) => setTicketForm({ ...ticketForm, name: e.target.value })}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  required
                  value={ticketForm.email}
                  onChange={(e) => setTicketForm({ ...ticketForm, email: e.target.value })}
                  placeholder="Your Email"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                  placeholder="Subject"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={4}
                  value={ticketForm.message}
                  onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                  placeholder="Describe your issue..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {loading ? "Submitting..." : "Send Ticket"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
      <HelpChatBot />
    </div>
  );
}
