"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, MessageCircle, Send, X } from "lucide-react";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { HOTEL_WHATSAPP, naira } from "@/lib/config";
import { rooms } from "@/lib/rooms";

type Msg = { role: "user" | "assistant"; content: string };
type Reservation = {
  name: string;
  phone: string;
  email: string;
  roomSlug: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  extras: string[];
  arrivalTime: string;
  notes: string;
};
type CardState = { status: "sending" | "done" | "error"; ref?: string; error?: string };

const starters = [
  { label: "Make a reservation", text: "I would like to make a reservation." },
  { label: "What rooms do you have?", text: "What rooms do you have?" },
  { label: "What is on the restaurant menu?", text: "What is on the restaurant menu?" },
  { label: "What can I do in Lagos?", text: "What can I do in Lagos?" },
];

const MARK = "[[RESERVATION:";

function clean(j: Record<string, unknown>): Reservation {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const email = s(j.email);
  return {
    name: s(j.name),
    phone: s(j.phone),
    email: /^\S+@\S+\.\S+$/.test(email) ? email : "",
    roomSlug: s(j.roomSlug),
    checkIn: s(j.checkIn),
    checkOut: s(j.checkOut),
    guests: Number(j.guests) || 0,
    extras: Array.isArray(j.extras)
      ? j.extras.filter((x): x is string => typeof x === "string").slice(0, 10)
      : [],
    arrivalTime: s(j.arrivalTime).slice(0, 10),
    notes: s(j.notes).slice(0, 500),
  };
}

// true when the reservation is complete and sensible
function isValid(r: Reservation) {
  const room = rooms.find((x) => x.slug === r.roomSlug);
  if (!room) return false;
  if (r.name.length < 2 || r.phone.length < 7) return false;
  const nights = differenceInCalendarDays(parseISO(r.checkOut), parseISO(r.checkIn));
  if (!(nights >= 1)) return false;
  if (differenceInCalendarDays(parseISO(r.checkIn), new Date()) < 0) return false;
  return r.guests >= 1 && r.guests <= room.capacity;
}

// splits a reply into the text guests read and the hidden reservation line
function splitReply(raw: string): { text: string; reservation: Reservation | null } {
  const start = raw.indexOf("[[");
  if (start === -1) return { text: raw, reservation: null };
  const text = raw.slice(0, start).trim();
  const end = raw.indexOf("}]]", start);
  if (!raw.startsWith(MARK, start) || end === -1) return { text, reservation: null };
  try {
    const r = clean(JSON.parse(raw.slice(start + MARK.length, end + 1).trim()));
    return { text, reservation: isValid(r) ? r : null };
  } catch {
    return { text, reservation: null };
  }
}

function ResCard({
  r,
  card,
  onConfirm,
  onChange,
}: {
  r: Reservation;
  card?: CardState;
  onConfirm: () => void;
  onChange: () => void;
}) {
  const room = rooms.find((x) => x.slug === r.roomSlug)!;
  const nights = differenceInCalendarDays(parseISO(r.checkOut), parseISO(r.checkIn));
  const rows: [string, string][] = [["Name", r.name], ["Phone", r.phone]];
  if (r.email) rows.push(["Email", r.email]);
  rows.push(
    ["Room", room.name],
    ["Check-in", format(parseISO(r.checkIn), "EEE, d MMM yyyy")],
    ["Check-out", format(parseISO(r.checkOut), "EEE, d MMM yyyy")],
    ["Guests", String(r.guests)]
  );
  if (r.arrivalTime) rows.push(["Arrival", r.arrivalTime]);
  if (r.extras.length) rows.push(["Requests", r.extras.join(", ")]);
  if (r.notes) rows.push(["Notes", r.notes]);

  const done = card?.status === "done";
  const sending = card?.status === "sending";

  return (
    <div className="mr-auto w-full max-w-[94%] rounded-2xl border border-white/30 bg-white/10 p-4 text-sm">
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-white/90">
        Reservation request
      </p>
      <dl className="space-y-1.5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-white/80">{k}</dt>
            <dd className="text-right font-semibold">{v}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3 border-t border-white/25 pt-2 text-base font-semibold">
          <dt>
            Estimated total ({nights} night{nights > 1 ? "s" : ""})
          </dt>
          <dd className="text-tan">{naira(room.price * nights)}</dd>
        </div>
      </dl>

      {done ? (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 font-semibold">
          <Check size={16} /> Sent to reception · Ref {card?.ref}
        </p>
      ) : (
        <>
          {card?.status === "error" && (
            <p className="mt-3 rounded-xl border border-red-300/50 bg-red-500/20 px-3 py-2">
              {card.error}
            </p>
          )}
          <div className="mt-3 flex gap-2">
            <button
              onClick={onConfirm}
              disabled={sending}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-tan py-2.5 font-semibold text-white transition active:scale-95 disabled:opacity-50"
            >
              {sending && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {sending ? "Sending..." : "Confirm reservation"}
            </button>
            <button
              onClick={onChange}
              disabled={sending}
              className="rounded-xl border border-white/50 px-3 py-2.5 transition hover:bg-white/10 active:scale-95 disabled:opacity-50"
            >
              Change something
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [cards, setCards] = useState<Record<number, CardState>>({});
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, cards, open]);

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

  async function confirm(idx: number, r: Reservation) {
    setCards((c) => ({ ...c, [idx]: { status: "sending" } }));
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...r,
          notes: r.notes ? `[Booked via website chat] ${r.notes}` : "[Booked via website chat]",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error || "We could not send your reservation. Please try again."
        );
      }
      setCards((c) => ({ ...c, [idx]: { status: "done", ref: data.ref } }));
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: `Your reservation request is on its way to our reception team. Your reference is ${data.ref}. They will contact you on ${r.phone} to confirm it.`,
        },
      ]);
    } catch (e) {
      setCards((c) => ({
        ...c,
        [idx]: {
          status: "error",
          error: e instanceof Error ? e.message : "We could not send your reservation. Please try again.",
        },
      }));
    }
  }

  const waLink = `https://wa.me/${HOTEL_WHATSAPP}?text=${encodeURIComponent(
    "Hello Pita Hotel, I would like to speak to someone."
  )}`;

  // only the newest reservation card can be confirmed
  let lastResIdx = -1;
  messages.forEach((m, i) => {
    if (m.role === "assistant" && splitReply(m.content).reservation) lastResIdx = i;
  });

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
          <span className="hidden sm:inline">Ask us</span>
        </motion.button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: "spring", stiffness: 180, damping: 22 }}
            className="fixed inset-x-0 bottom-0 z-[58] flex h-[80svh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/30 bg-black/50 font-medium text-white shadow-2xl backdrop-blur-2xl md:inset-x-auto md:bottom-5 md:right-5 md:h-[620px] md:w-[410px] md:rounded-3xl"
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
                Welcome to Pita Hotel. I can help with our rooms and restaurant, make a reservation
                for you, and answer other questions too. How can I help?
              </div>

              {messages.length === 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {starters.map((s) => (
                    <button
                      key={s.label}
                      onClick={() => send(s.text)}
                      className="rounded-full border border-white/40 px-3.5 py-2 text-left text-xs transition hover:bg-white/15 active:scale-95"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}

              {messages.map((m, i) => {
                const { text, reservation } =
                  m.role === "assistant"
                    ? splitReply(m.content)
                    : { text: m.content, reservation: null };
                const typing =
                  busy && i === messages.length - 1 && m.role === "assistant" && text === "" && !reservation;
                const showCard = reservation && (i === lastResIdx || cards[i]?.status === "done");
                return (
                  <div key={i} className="space-y-2">
                    {(text !== "" || typing) && (
                      <div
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
                          text
                        )}
                      </div>
                    )}
                    {showCard && reservation && (
                      <ResCard
                        r={reservation}
                        card={cards[i]}
                        onConfirm={() => confirm(i, reservation)}
                        onChange={() => send("I would like to change something.")}
                      />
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
                  placeholder="Type your message..."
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