import { NextResponse } from "next/server";
import { z } from "zod";
import { systemPrompt } from "@/lib/hotel-knowledge";

export const maxDuration = 60;

const UNAVAILABLE =
  "Our assistant is unavailable right now. Please chat with us on WhatsApp or contact our reception team.";
const BUSY =
  "Our assistant is very busy right now. Please try again in a minute, or chat with us on WhatsApp.";

const schema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      })
    )
    .min(1)
    .max(40),
});

// basic abuse limit: 40 messages per visitor per 10 minutes
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 40;
}

// the models that answered quickly on your key; set GEMINI_MODEL (comma separated) to change them
const DEFAULT_MODELS = ["gemini-flash-lite-latest", "gemini-3.1-flash-lite", "gemini-3.5-flash-lite"];
function modelList() {
  const custom = process.env.GEMINI_MODEL?.split(",").map((s) => s.trim()).filter(Boolean);
  return custom && custom.length ? custom : DEFAULT_MODELS;
}

async function handle(req: Request): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error("GEMINI_API_KEY is missing");
    return NextResponse.json({ error: UNAVAILABLE }, { status: 500 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) {
    return NextResponse.json(
      { error: "You have sent a lot of messages. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  const unclear = "Sorry, we could not understand that message. Please try again.";

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: unclear }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: unclear }, { status: 400 });
  }

  const trimmed = parsed.data.messages.slice(-20);
  while (trimmed.length && trimmed[0].role !== "user") trimmed.shift();

  // join back-to-back messages from the same speaker
  const messages: { role: "user" | "assistant"; content: string }[] = [];
  for (const m of trimmed) {
    const last = messages[messages.length - 1];
    if (last && last.role === m.role) last.content += "\n\n" + m.content;
    else messages.push({ role: m.role, content: m.content });
  }
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: unclear }, { status: 400 });
  }

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });

  const payload = JSON.stringify({
    system_instruction: { parts: [{ text: systemPrompt(today) }] },
    contents: messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    generationConfig: { maxOutputTokens: 1024 },
  });

  // try each model until one answers (details go to the server log only)
  let upstream: Response | null = null;
  let lastStatus = 0;
  for (const model of modelList()) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: payload,
          signal: ctrl.signal,
        }
      );
      if (res.ok && res.body) {
        upstream = res;
        break;
      }
      lastStatus = res.status;
      console.error(`Gemini ${model} failed:`, res.status, await res.text().catch(() => ""));
      if (res.status === 401 || res.status === 403) break;
    } catch (e) {
      console.error(`Gemini ${model} request failed:`, e);
    } finally {
      clearTimeout(timer);
    }
  }

  if (!upstream || !upstream.body) {
    const message = lastStatus === 401 || lastStatus === 403 ? UNAVAILABLE : BUSY;
    return NextResponse.json({ error: message }, { status: lastStatus === 429 ? 429 : 503 });
  }

  const source = upstream.body;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const reader = source.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let sent = false;
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            const json = line.slice(5).trim();
            if (!json || json === "[DONE]") continue;
            try {
              const evt = JSON.parse(json);
              const parts = evt?.candidates?.[0]?.content?.parts ?? [];
              for (const p of parts) {
                if (typeof p.text === "string" && !p.thought) {
                  controller.enqueue(encoder.encode(p.text));
                  sent = true;
                }
              }
            } catch {
              // ignore a partial line
            }
          }
        }
        if (!sent) {
          controller.enqueue(
            encoder.encode("Sorry, I cannot help with that one. Please contact our reception team.")
          );
        }
      } catch (e) {
        console.error("Chat stream error:", e);
        controller.enqueue(
          encoder.encode("\n\nSorry, I could not finish that answer. Please try again.")
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}

export async function POST(req: Request) {
  try {
    return await handle(req);
  } catch (e) {
    console.error("Chat route crashed:", e);
    return NextResponse.json(
      { error: "Sorry, something went wrong. Please try again in a moment." },
      { status: 500 }
    );
  }
}