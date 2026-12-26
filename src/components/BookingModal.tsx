"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { CalendarDays, Check, Minus, Plus, X } from "lucide-react";
import { rooms } from "@/lib/rooms";
import { naira } from "@/lib/config";

const arrivalOptions = [
  "Airport pickup",
  "Early check-in",
  "Late check-out",
  "Extra bed",
  "Baby cot",
  "Welcome drinks",
  "Celebration decor",
  "Dinner on arrival",
];

const field =
  "w-full border-b border-white/40 bg-transparent px-1 py-3 text-white placeholder-white/70 outline-none transition focus:border-tan [color-scheme:dark]";

export default function BookingModal() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [ref, setRef] = useState("");
  const [today, setToday] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [roomSlug, setRoomSlug] = useState("");
  const [extras, setExtras] = useState<string[]>([]);
  const [arrivalTime, setArrivalTime] = useState("");
  const [notes, setNotes] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
  }, []);

  // open the popup when any link to "/#book" is clicked
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const a = (e.target as Element | null)?.closest?.('a[href="/#book"]') as HTMLElement | null;
      if (!a) return;
      e.preventDefault();
      if (a.dataset.room) setRoomSlug(a.dataset.room);
      setOpen(true);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const nights =
    checkIn && checkOut ? differenceInCalendarDays(parseISO(checkOut), parseISO(checkIn)) : 0;
  const room = rooms.find((r) => r.slug === roomSlug);
  const total = room ? room.price * nights : 0;

  const valid = [
    nights >= 1,
    !!room,
    name.trim().length >= 2 && phone.trim().length >= 7,
  ][step];

  function changeGuests(g: number) {
    const n = Math.min(4, Math.max(1, g));
    setGuests(n);
    if (room && room.capacity < n) setRoomSlug("");
  }

  function toggleExtra(x: string) {
    setExtras((e) => (e.includes(x) ? e.filter((i) => i !== x) : [...e, x]));
  }

  async function submit() {
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          roomSlug,
          checkIn,
          checkOut,
          guests,
          extras,
          arrivalTime,
          notes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "We could not send your booking.");

      setRef(data.ref || "");
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "We could not send your booking.");
    } finally {
      setSending(false);
    }
  }

  function next() {
    if (step < 2) setStep(step + 1);
    else submit();
  }

  function reset() {
    setDone(false);
    setStep(0);
    setCheckIn("");
    setCheckOut("");
    setExtras([]);
    setNotes("");
    setArrivalTime("");
    setError("");
  }

  const stepTitles = ["Your stay", "Choose your room", "On arrival"];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm md:items-center md:p-6"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            transition={{ type: "spring", stiffness: 140, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92svh] w-full overflow-y-auto rounded-t-3xl border border-white/30 bg-black/35 p-6 font-medium text-white shadow-2xl backdrop-blur-2xl [text-shadow:0_1px_3px_rgba(0,0,0,0.55)] md:max-w-4xl md:rounded-3xl md:p-8"
          >
            <button
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/40 transition hover:bg-white/15 active:scale-90"
            >
              <X size={18} />
            </button>

            {!done && (
              <div className="grid gap-8 md:grid-cols-5">
                <div className="md:col-span-3">
                  <img src="/logo-light.png" alt="Pita Hotel" className="mb-4 h-16 w-auto" />
                  <div className="mb-6 flex items-center gap-4 pr-12">
                    <h3 className="text-xl font-semibold">{stepTitles[step]}</h3>
                    <div className="flex gap-2">
                      {stepTitles.map((_, i) => (
                        <span
                          key={i}
                          className={`h-1.5 rounded-full transition-all duration-500 ${
                            i === step ? "w-8 bg-tan" : i < step ? "w-3 bg-tan/70" : "w-3 bg-white/50"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -30 }}
                      transition={{ duration: 0.25 }}
                    >
                      {step === 0 && (
                        <div>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <label className="block">
                              <span className="flex items-center gap-2 text-sm text-white">
                                <CalendarDays size={16} /> Check-in
                              </span>
                              <input
                                type="date"
                                min={today}
                                value={checkIn}
                                onChange={(e) => {
                                  setCheckIn(e.target.value);
                                  if (checkOut && e.target.value >= checkOut) setCheckOut("");
                                }}
                                className={field}
                              />
                            </label>
                            <label className="block">
                              <span className="flex items-center gap-2 text-sm text-white">
                                <CalendarDays size={16} /> Check-out
                              </span>
                              <input
                                type="date"
                                min={checkIn || today}
                                value={checkOut}
                                onChange={(e) => setCheckOut(e.target.value)}
                                className={field}
                              />
                            </label>
                          </div>

                          <div className="mt-6 flex items-center justify-between border-b border-white/40 pb-3">
                            <span>Guests</span>
                            <div className="flex items-center gap-4">
                              <button
                                type="button"
                                aria-label="Fewer guests"
                                onClick={() => changeGuests(guests - 1)}
                                className="grid h-9 w-9 place-items-center rounded-full border border-white/50 transition active:scale-90"
                              >
                                <Minus size={16} />
                              </button>
                              <span className="w-4 text-center">{guests}</span>
                              <button
                                type="button"
                                aria-label="More guests"
                                onClick={() => changeGuests(guests + 1)}
                                className="grid h-9 w-9 place-items-center rounded-full border border-white/50 transition active:scale-90"
                              >
                                <Plus size={16} />
                              </button>
                            </div>
                          </div>

                          {nights > 0 && (
                            <p className="mt-4 text-sm text-white">
                              {nights} night{nights > 1 ? "s" : ""}
                            </p>
                          )}
                        </div>
                      )}

                      {step === 1 && (
                        <div className="space-y-3">
                          {rooms.map((r) => {
                            const fits = r.capacity >= guests;
                            const active = r.slug === roomSlug;
                            return (
                              <button
                                key={r.slug}
                                type="button"
                                disabled={!fits}
                                onClick={() => setRoomSlug(r.slug)}
                                className={`flex w-full items-center gap-4 rounded-2xl border p-3 text-left transition active:scale-[0.99] ${
                                  active ? "border-tan bg-white/20" : "border-white/30 hover:bg-white/10"
                                } ${!fits ? "opacity-40" : ""}`}
                              >
                                <img src={r.image} alt="" className="h-16 w-20 rounded-xl object-cover" />
                                <div className="flex-1">
                                  <p className="font-semibold">{r.name}</p>
                                  <p className="text-xs text-white/90">
                                    Up to {r.capacity} guests{!fits && " · too small for your group"}
                                  </p>
                                </div>
                                <div className="text-right text-sm">
                                  <p className="font-semibold">{naira(r.price)}</p>
                                  <p className="text-xs text-white/90">/ night</p>
                                </div>
                                {active && <Check size={18} className="text-tan" />}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {step === 2 && (
                        <div>
                          <p className="mb-3 text-sm text-white">What would you like on arrival?</p>
                          <div className="flex flex-wrap gap-2">
                            {arrivalOptions.map((x) => {
                              const on = extras.includes(x);
                              return (
                                <button
                                  key={x}
                                  type="button"
                                  onClick={() => toggleExtra(x)}
                                  className={`rounded-full border px-4 py-2 text-sm transition active:scale-95 ${
                                    on ? "border-tan bg-tan text-white" : "border-white/40 hover:bg-white/10"
                                  }`}
                                >
                                  {x}
                                </button>
                              );
                            })}
                          </div>

                          <div className="mt-6 grid gap-4 sm:grid-cols-2">
                            <label className="block">
                              <span className="text-sm text-white">Expected arrival time</span>
                              <input
                                type="time"
                                value={arrivalTime}
                                onChange={(e) => setArrivalTime(e.target.value)}
                                className={field}
                              />
                            </label>
                            <label className="block">
                              <span className="text-sm text-white">Full name</span>
                              <input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Your name"
                                className={field}
                              />
                            </label>
                            <label className="block">
                              <span className="text-sm text-white">Phone / WhatsApp</span>
                              <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+234..."
                                className={field}
                              />
                            </label>
                            <label className="block">
                              <span className="text-sm text-white">Email (optional)</span>
                              <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@email.com"
                                className={field}
                              />
                            </label>
                          </div>

                          <label className="mt-4 block">
                            <span className="text-sm text-white">Anything else we should know?</span>
                            <textarea
                              rows={2}
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="Allergies, celebrations, special requests..."
                              className={field}
                            />
                          </label>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {room && nights > 0 && (
                    <p className="mt-6 text-sm text-white md:hidden">
                      Total: <span className="font-semibold text-tan">{naira(total)}</span>
                    </p>
                  )}

                  {error && (
                    <p className="mt-4 rounded-xl border border-red-300/50 bg-red-500/20 px-4 py-3 text-sm">
                      {error}
                    </p>
                  )}

                  <div className="mt-6 flex gap-3">
                    {step > 0 && (
                      <button
                        type="button"
                        disabled={sending}
                        onClick={() => setStep(step - 1)}
                        className="rounded-xl border border-white/50 px-6 py-3 transition hover:bg-white/10 active:scale-95 disabled:opacity-40"
                      >
                        Back
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!valid || sending}
                      onClick={next}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-tan py-3 font-semibold text-white transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {sending && (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      )}
                      {sending
                        ? "Sending..."
                        : step === 0
                        ? "Check Availability"
                        : step === 1
                        ? "Continue"
                        : "Confirm Booking"}
                    </button>
                  </div>
                </div>

                {/* live summary (desktop) */}
                <div className="hidden rounded-2xl border border-white/30 bg-white/10 p-6 shadow-xl backdrop-blur-xl md:col-span-2 md:block">
                  <h4 className="text-lg font-semibold">Your stay</h4>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between border-b border-white/30 pb-2">
                      <dt className="text-white/90">Dates</dt>
                      <dd>
                        {checkIn && checkOut
                          ? `${format(parseISO(checkIn), "d MMM")} - ${format(parseISO(checkOut), "d MMM yyyy")}`
                          : "-"}
                      </dd>
                    </div>
                    <div className="flex justify-between border-b border-white/30 pb-2">
                      <dt className="text-white/90">Guests</dt>
                      <dd>{guests}</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/30 pb-2">
                      <dt className="text-white/90">Room</dt>
                      <dd>{room ? room.name : "-"}</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/30 pb-2">
                      <dt className="text-white/90">On arrival</dt>
                      <dd className="max-w-[60%] text-right">{extras.length ? extras.join(", ") : "-"}</dd>
                    </div>
                    <div className="flex justify-between pt-1 text-base font-semibold">
                      <dt>Total</dt>
                      <dd className="text-tan">{room && nights > 0 ? naira(total) : "-"}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {done && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mx-auto max-w-md py-6 text-center"
              >
                <img src="/logo-light.png" alt="Pita Hotel" className="mx-auto mb-4 h-20 w-auto" />
                <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-tan">
                  <Check />
                </div>
                <h3 className="text-2xl font-semibold">Thank you, {name.split(" ")[0]}</h3>
                <p className="mt-3">
                  {room?.name} · {nights} night{nights > 1 ? "s" : ""} · {naira(total)}
                </p>
                {ref && (
                  <p className="mt-2 inline-block rounded-lg bg-tan px-3 py-1 text-sm font-semibold">
                    Ref {ref}
                  </p>
                )}
                <p className="mt-4 text-sm text-white/90">
                  Your booking request has been sent to our reception. We will contact you on {phone} to
                  confirm it.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-6 w-full rounded-xl border border-white/50 py-3 transition hover:bg-white/10 active:scale-95"
                >
                  Start a new booking
                </button>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}