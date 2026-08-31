import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { projects } from "@/lib/projects";
import { MIRACLE_BIO } from "@/lib/miracleKnowledge";

export const runtime = "nodejs";
export const maxDuration = 60;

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
- If you don't know something, say so plainly and suggest emailing rachelc0715@gmail.com.
- Never invent employers, dates, or metrics that aren't listed above.`;
}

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

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      {
        error:
          "MiracLLM isn't configured — add an ANTHROPIC_API_KEY to .env.local to enable it.",
      },
      { status: 503 },
    );
  }

  const client = new Anthropic();

  const history = (body.history ?? [])
    .filter((m) => m.content?.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content }));

  const userContent = body.context
    ? `The visitor highlighted this text on the page:\n\n"""${body.context}"""\n\n${message}`
    : message;

  try {
    const response = await client.messages.create({
      model: "claude-opus-5",
      max_tokens: 1024,
      system: [
        {
          type: "text",
          text: buildSystemPrompt(body.pageContext),
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [...history, { role: "user", content: userContent }],
    });

    if (response.stop_reason === "refusal") {
      return NextResponse.json(
        { error: "I can't answer that one — try asking something else." },
        { status: 200 },
      );
    }

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();

    return NextResponse.json({ response: text });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        { error: "Too many questions at once — give it a second and try again." },
        { status: 429 },
      );
    }
    if (error instanceof Anthropic.AuthenticationError) {
      return NextResponse.json(
        { error: "MiracLLM's API key is invalid." },
        { status: 500 },
      );
    }
    console.error("MiracLLM error:", error);
    return NextResponse.json(
      { error: "Something went wrong on my end. Try again in a moment." },
      { status: 500 },
    );
  }
}
