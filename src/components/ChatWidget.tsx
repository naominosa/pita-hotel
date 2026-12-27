"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Send, X } from "lucide-react";
import { HOTEL_WHATSAPP } from "@/lib/config";

type Msg = { role: "user" | "assistant"; content: string };

const starters = [
  "What rooms do you have?",
  "What is on the restaurant menu?",
  "How do I book a stay?",
  "What can I do in Lagos?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open]);

  function setLast(content: string) {
    setMessages((m) => {
      const copy = [...m];
      copy[copy.length - 1] = { role: "assistant", content };
      return copy;
    });
  }

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;

    const history: Msg[] = [...messages, { role: "user", content: q }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Sorry, I could not answer right now.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setLast(acc);
      }
      if (!acc.trim()) setLast("I did not get an answer. Please try again.");
    } catch (e) {
      const aborted = e instanceof DOMException && e.name === "AbortError";
      setLast(
        aborted
          ? "The assistant is taking too long to answer. Please try again, or chat with us on WhatsApp."
          : e instanceof Error
          ? e.message
          : "Sorry, I could not answer right now."
      );
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  }

  const waLink = `https://wa.me/${HOTEL_WHATSAPP}?text=${encodeURIComponent(
    "Hello Pita Hotel, I would like to speak to someone."
  )}`;

  return (
    <>
      {/* launcher (bottom right) */}
      {!open && (
        <motion.button
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={() => setOpen(true)}
          aria-label="Open chat"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-espresso px-5 py-3 font-semibold text-sand shadow-xl transition active:scale-95"
        >
          <MessageCircle size={20} />
          <span>Ask us</span>
        </motion.button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: "spring", stiffness: 180, damping: 22 }}
            className="fixed inset-x-0 bottom-0 z-[58] flex h-[80svh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/30 bg-black/50 font-medium text-white shadow-2xl backdrop-blur-2xl md:inset-x-auto md:bottom-5 md:right-5 md:h-[580px] md:w-[400px] md:rounded-3xl"
          >
            {/* header */}
            <div className="flex items-center gap-3 border-b border-white/20 px-5 py-4">
              <img src="/logo-light.png" alt="Pita Hotel" className="h-11 w-auto" />
              <div className="flex-1">
                <p className="font-semibold">Pita Concierge</p>
                <p className="flex items-center gap-1.5 text-xs text-white/90">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> Ask me anything, any time
                </p>
              </div>
              <button
                aria-label="Close chat"
                onClick={() => setOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/40 transition hover:bg-white/15 active:scale-90"
              >
                <X size={18} />
              </button>
            </div>

            {/* messages */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="mr-auto max-w-[88%] rounded-2xl rounded-bl-md bg-white/15 px-4 py-2.5 text-sm">
                Welcome to Pita Hotel. I can help with our rooms, restaurant and bookings, and I am
                happy to answer other questions too. How can I help?
              </div>

              {messages.length === 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {starters.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="rounded-full border border-white/40 px-3.5 py-2 text-left text-xs transition hover:bg-white/15 active:scale-95"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {messages.map((m, i) => {
                const typing =
                  busy && i === messages.length - 1 && m.role === "assistant" && m.content === "";
                return (
                  <div
                    key={i}
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${
                      m.role === "user"
                        ? "ml-auto rounded-br-md bg-tan text-white"
                        : "mr-auto rounded-bl-md bg-white/15"
                    }`}
                  >
                    {typing ? (
                      <span className="flex gap-1 py-1">
                        {[0, 1, 2].map((d) => (
                          <span
                            key={d}
                            className="h-2 w-2 animate-bounce rounded-full bg-white/80"
                            style={{ animationDelay: `${d * 0.15}s` }}
                          />
                        ))}
                      </span>
                    ) : (
                      m.content
                    )}
                  </div>
                );
              })}
              <div ref={endRef} />
            </div>

            {/* input */}
            <div className="border-t border-white/20 p-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="flex items-center gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your question..."
                  maxLength={500}
                  className="flex-1 rounded-full bg-white/15 px-4 py-3 text-sm text-white placeholder-white/70 outline-none focus:ring-1 focus:ring-tan"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  aria-label="Send"
                  className="grid h-11 w-11 place-items-center rounded-full bg-tan text-white transition active:scale-90 disabled:opacity-40"
                >
                  <Send size={18} />
                </button>
              </form>
              <p className="mt-2 text-center text-[11px] text-white/80">
                AI assistant, it can make mistakes. Please do not share passwords or card details.{" "}
                <a href={waLink} target="_blank" rel="noopener noreferrer" className="underline">
                  Prefer a person? Chat on WhatsApp
                </a>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}