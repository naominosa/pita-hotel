import { NextResponse } from "next/server";

export const maxDuration = 60;

// Testing helper. It only works on your own computer, never on the live site.
const CANDIDATES = [
  "gemini-2.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-flash-latest",
  "gemini-3.5-flash",
  "gemini-3.6-flash",
  "gemini-3.7-flash",
  "gemini-3.8-flash",
];

type Result = { model: string; ok: boolean; status: number; seconds: number; note: string };

async function probe(model: string, apiKey: string): Promise<Result> {
  const started = Date.now();
  const seconds = () => Math.round((Date.now() - started) / 100) / 10;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: "Say hello in five words" }] }] }),
        signal: AbortSignal.timeout(20000),
      }
    );
    const raw = await res.text();
    let reply = "";
    let message = "";
    try {
      const j = JSON.parse(raw);
      const parts: { text?: string }[] = j?.candidates?.[0]?.content?.parts ?? [];
      reply = parts.map((p) => p.text ?? "").join("").trim();
      message = j?.error?.message ?? "";
    } catch {
      // not JSON
    }
    const ok = res.ok && reply.length > 0;
    return {
      model,
      ok,
      status: res.status,
      seconds: seconds(),
      note: ok ? `"${reply.slice(0, 40)}"` : (message || raw).slice(0, 110).replace(/\s+/g, " "),
    };
  } catch (e) {
    return { model, ok: false, status: 0, seconds: seconds(), note: e instanceof Error ? e.name : "error" };
  }
}

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return new Response("Not found", { status: 404 });
  }
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return new Response("GEMINI_API_KEY is missing in .env.local", { status: 500 });
  }

  const results = await Promise.all(CANDIDATES.map((m) => probe(m, apiKey)));
  const working = results.filter((r) => r.ok).sort((a, b) => a.seconds - b.seconds);

  const lines = [
    "PITA HOTEL CHAT TEST",
    "",
    ...results.map(
      (r) =>
        `${r.ok ? "WORKS " : "FAILED"}  ${r.model.padEnd(26)} status ${String(r.status).padEnd(4)} ${String(
          r.seconds
        ).padStart(5)}s   ${r.note}`
    ),
    "",
    working.length
      ? "RECOMMENDED - put this line in .env.local, then restart the server:\nGEMINI_MODEL=" +
        working
          .slice(0, 3)
          .map((r) => r.model)
          .join(",")
      : "NO MODEL ANSWERED - send me a screenshot of this page.",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}