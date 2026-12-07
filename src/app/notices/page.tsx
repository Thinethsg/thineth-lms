import { Megaphone, Pin } from "lucide-react";
import { PublicNavbar } from "@/components/Navbar";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PublicNoticesPage() {
  const notices = await prisma.notice.findMany({
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50/70 to-indigo-50/50">
      <PublicNavbar />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25">
            <Megaphone className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Academy Notice Board
            </h1>
            <p className="text-sm text-slate-600">
              Official announcements, class schedule updates, and exam notices from A.G. Thineth Thathsara Academy.
            </p>
          </div>
        </div>

        {notices.length === 0 ? (
          <div className="rounded-2xl border border-blue-100 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
            No notices posted yet.
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((n) => (
              <div
                key={n.id}
                className={`rounded-2xl border bg-white p-6 shadow-sm ${
                  n.isPinned
                    ? "border-blue-300 ring-1 ring-blue-200"
                    : "border-blue-100"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-bold text-blue-700">
                      {n.category}
                    </span>
                    {n.isPinned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        <Pin className="h-3 w-3" />
                        Pinned
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900">{n.title}</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {n.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
