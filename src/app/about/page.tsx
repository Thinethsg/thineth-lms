import { CheckCircle2, Award } from "lucide-react";
import { PublicNavbar } from "@/components/Navbar";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const about = await prisma.siteContent.findUnique({
    where: { key: "about_page" },
  });

  let highlights: string[] = [];
  if (about?.highlights) {
    try {
      highlights = JSON.parse(about.highlights);
    } catch {
      highlights = [];
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Award className="h-3.5 w-3.5" />
            About the Educator &amp; Academy
          </div>
          <h1 className="mt-4 text-3xl font-extrabold text-slate-900">
            {about?.title || "A.G. Thineth Thathsara Academy"}
          </h1>
          {about?.subtitle && (
            <p className="mt-2 text-lg font-medium text-slate-600">{about.subtitle}</p>
          )}

          <div className="mt-6 space-y-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {about?.body ||
              "Empowering Sri Lankan students with structured technology, design, and exam mastery."}
          </div>

          {highlights.length > 0 && (
            <div className="mt-8 border-t border-slate-100 pt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Academy Highlights
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {highlights.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm font-medium text-slate-800"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
