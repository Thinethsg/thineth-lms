import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";

function buildLocalTutorReply(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("normal") || lower.includes("1nf") || lower.includes("3nf") || lower.includes("sql")) {
    return `**Database Normalization Quick Guide:**\n\n- **1NF**: Atomic column values, no repeating groups.\n- **2NF**: In 1NF + no partial dependencies on a composite primary key.\n- **3NF**: In 2NF + no transitive dependencies (non-key attributes must depend *only* on the primary key).\n\n**Practice Question:** If a \`StudentCourse\` table stores \`(StudentID, CourseID, CourseName)\`, which normal form is violated? *(Hint: \`CourseName\` depends only on \`CourseID\`, a partial dependency -> violates 2NF!)*`;
  }

  if (lower.includes("auth") || lower.includes("jwt") || lower.includes("role") || lower.includes("middleware")) {
    return `**Role-Based Authentication Summary:**\n\n1. Verify credentials with \`bcryptjs\` and issue an HTTP-only signed JWT (\`jose\`).\n2. Enforce route-level authorization in Next.js \`middleware.ts\` before pages or API handlers run.\n3. Always re-check \`session.role\` on the server for sensitive admin mutations.\n\nWant me to generate 3 practice MCQs on Web Security?`;
  }

  if (lower.includes("design") || lower.includes("figma") || lower.includes("ui") || lower.includes("ux")) {
    return `**UI/UX & Design Systems Key Takeaways:**\n\n- **8px Spatial Grid**: Keep padding, gaps, and component heights on multiples of 4px/8px.\n- **Semantic Tokens**: Name colors by intent (\`--surface-card\`, \`--text-muted\`) rather than raw hex values.\n- **Accessibility**: Maintain at least 4.5:1 contrast for body text.\n\nAsk me to critique a layout concept or summarize any Design Workshop lesson!`;
  }

  return `Hello! I'm your **24/7 AI Tutor** for A.G. Thineth Thathsara Academy.\n\nHere is how I can help you right now:\n1. **Lesson Q&A**: Ask about Database Normalization, Next.js APIs, Role-Based Auth, or UI/UX Design Systems.\n2. **Summaries**: Paste any topic or question from your recorded lessons.\n3. **Practice Questions**: Ask *"Give me 3 practice questions on [topic]"*.\n\n*(Tip: Add a \`GEMINI_API_KEY\` in \`.env\` to enable live Gemini-powered responses across any subject.)*`;
}

export async function POST(req: NextRequest) {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const message = String(body.message || "").trim();
    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are the 24/7 AI Tutor for A.G. Thineth Thathsara Academy (Sri Lanka). Be concise, encouraging, and helpful with lesson Q&A, summaries, and practice questions.\n\nStudent (${session.fullName}) asks: ${message}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const reply =
            data?.candidates?.[0]?.content?.parts?.[0]?.text ||
            buildLocalTutorReply(message);
          return NextResponse.json({ reply, provider: "gemini" });
        }
      } catch {
        // fallback below
      }
    }

    return NextResponse.json({
      reply: buildLocalTutorReply(message),
      provider: "academy-assistant",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process AI Tutor request." },
      { status: 500 }
    );
  }
}
