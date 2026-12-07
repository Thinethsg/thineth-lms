"use client";

import { useState } from "react";
import { MessageCircle, X, Send, Bot, ShieldCheck } from "lucide-react";

interface BotMsg {
  sender: "bot" | "user";
  text: string;
}

function getBotReply(input: string): string {
  const q = input.toLowerCase();
  if (q.includes("id") || q.includes("email") || q.includes("login")) {
    return "When you register, you automatically receive a unique 6-digit Student ID and an Academy Email in the format studentid@thinetheduacademy.lk. You can sign in with either one!";
  }
  if (q.includes("zoom") || q.includes("join") || q.includes("live") || q.includes("15")) {
    return "Live class join unlocks 15 minutes before the scheduled start time (for paid/enrolled students). Before joining Zoom, fill in your 6-digit Student ID and Name in the check-in form so your Zoom display name is set automatically.";
  }
  if (q.includes("pay") || q.includes("slip") || q.includes("bank")) {
    return "Go to Payments & Slips to view the Academy Bank Accounts, deposit/transfer your fee, and upload your slip from any Sri Lankan bank (or pay instantly by Card).";
  }
  if (q.includes("post") || q.includes("courier") || q.includes("pack") || q.includes("track")) {
    return "Open Courier & SL Post in your dashboard to track your study packs and printed tutes across SL Post, Prompt Xpress, Domex, Certis Lanka, Grasshoppers, or Pronto.";
  }
  return "I can help with Student ID & Academy Email, Live Zoom 15-min unlock, Bank Slip payments, and SL Post tracking — or switch to 'Message Admin' below to send a direct message to Teacher Admin!";
}

export function HelpChatBot({
  defaultName = "",
  defaultEmail = "",
}: {
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"bot" | "admin">("bot");
  const [messages, setMessages] = useState<BotMsg[]>([
    {
      sender: "bot",
      text: "Hi! I'm the Thineth Academy Help Bot. Ask a question or switch to 'Message Admin' to send a direct message to A.G. Thineth Thathsara.",
    },
  ]);
  const [botInput, setBotInput] = useState("");

  // Message Admin state
  const [adminForm, setAdminForm] = useState({
    name: defaultName,
    email: defaultEmail,
    subject: "",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [sentNotice, setSentNotice] = useState<string | null>(null);

  function handleBotSend(e: React.FormEvent) {
    e.preventDefault();
    if (!botInput.trim()) return;
    const userText = botInput.trim();
    const reply = getBotReply(userText);
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: userText },
      { sender: "bot", text: reply },
    ]);
    setBotInput("");
  }

  async function handleMessageAdmin(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setSentNotice(null);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: adminForm.name || defaultName || "Student",
          email: adminForm.email || defaultEmail || "student@thinetheduacademy.lk",
          subject: adminForm.subject || "Message from Help Chat Bot",
          message: adminForm.message,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSentNotice(
          "Message sent to Teacher Admin! You can view replies in Help Center or Admin Support."
        );
        setAdminForm((f) => ({ ...f, subject: "", message: "" }));
      } else {
        setSentNotice(data.error || "Could not send message.");
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="flex h-[440px] w-80 flex-col overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-2xl shadow-blue-900/20 sm:w-96">
          <div className="flex items-center justify-between bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              <div>
                <div className="text-xs font-bold">Academy Help &amp; Message Admin</div>
                <div className="text-[10px] text-blue-100">Instant Bot + Direct Admin Inbox</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-blue-100 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex border-b border-blue-100 bg-blue-50/50 p-1">
            <button
              type="button"
              onClick={() => setMode("bot")}
              className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition ${
                mode === "bot"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-600 hover:text-blue-700"
              }`}
            >
              Help Chat Bot
            </button>
            <button
              type="button"
              onClick={() => setMode("admin")}
              className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition ${
                mode === "admin"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-600 hover:text-blue-700"
              }`}
            >
              Message Admin
            </button>
          </div>

          {mode === "bot" ? (
            <>
              <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-3 py-2 leading-relaxed ${
                        m.sender === "user"
                          ? "bg-blue-600 text-white"
                          : "border border-blue-100 bg-blue-50/60 text-slate-800"
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>
              <form
                onSubmit={handleBotSend}
                className="flex gap-2 border-t border-blue-100 p-3"
              >
                <input
                  type="text"
                  value={botInput}
                  onChange={(e) => setBotInput(e.target.value)}
                  placeholder="Ask about ID, Zoom, Bank Slip..."
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </>
          ) : (
            <form
              onSubmit={handleMessageAdmin}
              className="flex-1 space-y-2.5 overflow-y-auto p-4 text-xs"
            >
              <div className="flex items-center gap-1.5 font-semibold text-blue-700">
                <ShieldCheck className="h-4 w-4" />
                Direct Message to Teacher Admin
              </div>
              {sentNotice && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 font-semibold text-emerald-800">
                  {sentNotice}
                </div>
              )}
              {!defaultName && (
                <input
                  type="text"
                  required
                  value={adminForm.name}
                  onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                  placeholder="Your Name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              )}
              {!defaultEmail && (
                <input
                  type="email"
                  required
                  value={adminForm.email}
                  onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                  placeholder="Your Email or studentid@thinetheduacademy.lk"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              )}
              <input
                type="text"
                required
                value={adminForm.subject}
                onChange={(e) => setAdminForm({ ...adminForm, subject: e.target.value })}
                placeholder="Subject"
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
              <textarea
                rows={4}
                required
                value={adminForm.message}
                onChange={(e) => setAdminForm({ ...adminForm, message: e.target.value })}
                placeholder="Write your message to Teacher Admin..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
              <button
                type="submit"
                disabled={sending}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 font-bold text-white hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {sending ? "Sending to Admin..." : "Send Message to Admin"}
              </button>
            </form>
          )}
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-xs font-bold text-white shadow-lg shadow-blue-600/30 transition hover:scale-105"
        >
          <MessageCircle className="h-4 w-4" />
          Help Bot / Message Admin
        </button>
      )}
    </div>
  );
}
