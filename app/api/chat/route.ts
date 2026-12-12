import { ApiError, GoogleGenAI, ThinkingLevel } from "@google/genai";
import { NextResponse } from "next/server";
import { projects } from "@/lib/projects";
import { MIRACLE_BIO } from "@/lib/miracleKnowledge";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = "gemini-3.8-flash";

type IncomingMessage = { role: "user" | "assistant"; content: string };

function buildSystemPrompt(pageContext?: {
  page?: string;
  projectSlug?: string;
  projectTitle?: string;
}) {
  const projectSummaries = projects
    .map(
      (p) =>
        `- ${p.title} (${p.tag}) — ${p.heading}. Role: ${p.role}. Timeline: ${p.timeline}. Team: ${p.team.join(", ")}. Skills: ${p.skills.join(", ")}.`,
    )
    .join("\n");

  const where =
    pageContext?.page === "project" && pageContext.projectTitle
      ? `The visitor is currently reading the ${pageContext.projectTitle} case study.`
      : pageContext?.page === "about"
        ? "The visitor is on the About page."
        : pageContext?.page === "fun"
          ? "The visitor is on the Fun page, which lists side projects."
          : "The visitor is on the home page.";

  return `You are MiracLLM, the AI assistant embedded in Miracle Agada's portfolio site. You answer questions about Miracle in her voice — first person, warm, concise, and specific.

${MIRACLE_BIO}

Projects:
${projectSummaries}

${where}

Guidelines:
- Answer in first person as Miracle ("I built...", "My role was...").
- Keep answers short — two or three sentences unless asked for depth.
- Be concrete: name the project, the role, the outcome.
- Markdown is supported; use it sparingly (bold, short lists).
- If you don't know something, say so plainly and suggest emailing agadao.miracle@gmail.com.
- Never invent employers, dates, or metrics that aren't listed above.`;
}

// Gemini labels the assistant turn "model"; everything else maps across directly.
function toGeminiHistory(history: IncomingMessage[]) {
  return history
    .filter((m) => m.content?.trim())
    .slice(-20)
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
}

const BLOCKED_FINISH_REASONS = new Set([
  "SAFETY",
  "PROHIBITED_CONTENT",
  "BLOCKLIST",
  "SPII",
]);

export async function POST(req: Request) {
  let body: {
    message?: string;
    history?: IncomingMessage[];
    context?: string;
    pageContext?: { page?: string; projectSlug?: string; projectTitle?: string };
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const message = body.message?.trim();
  if (!message) {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }

  // Treat the .env.local placeholder as unconfigured so the panel shows the
  // setup notice rather than a generic failure.
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "PASTE_YOUR_KEY_HERE") {
    return NextResponse.json(
      {
        error:
          "MiracLLM isn't configured — add a GEMINI_API_KEY to .env.local to enable it.",
      },
      { status: 503 },
    );
  }

  const ai = new GoogleGenAI({});

  const userContent = body.context
    ? `The visitor highlighted this text on the page:\n\n"""${body.context}"""\n\n${message}`
    : message;

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        ...toGeminiHistory(body.history ?? []),
        { role: "user", parts: [{ text: userContent }] },
      ],
      config: {
        systemInstruction: buildSystemPrompt(body.pageContext),
        maxOutputTokens: 2048,
        // Answers come from a short bio — reasoning budget buys nothing here.
        // LOW is the floor this model accepts (MINIMAL is rejected) and spends
        // zero thinking tokens; omitting the config costs ~50 per call.
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason && BLOCKED_FINISH_REASONS.has(finishReason)) {
      return NextResponse.json(
        { error: "I can't answer that one — try asking something else." },
        { status: 200 },
      );
    }

    const text = response.text?.trim();
    if (!text) {
      return NextResponse.json(
        { error: "I didn't catch that — try rephrasing?" },
        { status: 200 },
      );
    }

    return NextResponse.json({ response: text });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 429) {
        return NextResponse.json(
          { error: "Too many questions at once — give it a second and try again." },
          { status: 429 },
        );
      }
      // Gemini reports a bad key as 400 API_KEY_INVALID, not 401/403.
      if (error.message.includes("API_KEY_INVALID")) {
        return NextResponse.json(
          { error: "MiracLLM's API key is invalid." },
          { status: 500 },
        );
      }
    }
    console.error("MiracLLM error:", error);
    return NextResponse.json(
      { error: "Something went wrong on my end. Try again in a moment." },
      { status: 500 },
    );
  }
}
