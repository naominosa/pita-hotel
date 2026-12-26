"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import {
  BedDouble,
  CalendarDays,
  Car,
  Check,
  ConciergeBell,
  Minus,
  Plus,
  Snowflake,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";

// TODO: these will come from the database later
const rooms = [
  { slug: "deluxe", name: "Deluxe Room", price: 45000, capacity: 2, image: "/rooms/deluxe.jpg" },
  { slug: "executive", name: "Executive Suite", price: 85000, capacity: 3, image: "/rooms/executive.jpg" },
  { slug: "presidential", name: "Presidential Suite", price: 150000, capacity: 4, image: "/rooms/presidential.jpg" },
];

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

const amenities = [
  { icon: Wifi, label: "Free Wi-Fi" },
  { icon: Snowflake, label: "Air conditioning" },
  { icon: UtensilsCrossed, label: "Restaurant" },
  { icon: ConciergeBell, label: "24/7 service" },
  { icon: Car, label: "Airport pickup" },
  { icon: BedDouble, label: "Premium beds" },
];

const naira = (n: number) => "₦" + n.toLocaleString("en-NG");
const glass = "rounded-3xl border border-white/25 bg-white/10 backdrop-blur-xl shadow-2xl";
const field =
  "w-full border-b border-white/30 bg-transparent px-1 py-3 text-white placeholder-white/60 outline-none transition focus:border-tan [color-scheme:dark]";

export default function BookingSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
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

  const nights =
    checkIn && checkOut ? differenceInCalendarDays(parseISO(checkOut), parseISO(checkIn)) : 0;
  const room = rooms.find((r) => r.slug === roomSlug);
  const total = room ? room.price * nights : 0;

  const valid = [
    nights >= 1,
    !!room,
    name.trim().length >= 2 && phone.trim().length >= 7 && email.includes("@"),
  ][step];

  function changeGuests(g: number) {
    const next = Math.min(4, Math.max(1, g));
    setGuests(next);
    if (room && room.capacity < next) setRoomSlug("");
  }

  function toggleExtra(x: string) {
    setExtras((e) => (e.includes(x) ? e.filter((i) => i !== x) : [...e, x]));
  }

  function next() {
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    // TODO: send this to /api/bookings when the database is connected
    console.log({ checkIn, checkOut, guests, roomSlug, extras, arrivalTime, notes, name, phone, email, total });
    setDone(true);
  }

  function reset() {
    setDone(false);
    setStep(0);
  }

  const stepTitles = ["Your stay", "Choose your room", "On arrival"];

  return (
    <section id="book" ref={sectionRef} className="scroll-mt-4 p-3 md:p-5">
      <div className="relative overflow-hidden rounded-3xl">
        <motion.img
          src="/hero-2.jpg"
          alt=""
          aria-hidden
          style={{ y: bgY }}
          className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/55" />

        <div className="relative z-10 px-4 py-16 text-white md:px-12 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mb-10 text-center"
          >
            <h2 className="text-3xl font-extralight tracking-[0.3em] md:text-5xl">BOOK YOUR STAY</h2>
            <p className="mt-3 text-white/80">Choose your dates, your room and how you want to be welcomed.</p>
          </motion.div>

          <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-5 md:gap-8">
            {/* booking form */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className={`${glass} p-6 md:col-span-3 md:p-8`}
            >
              {!done && (
                <>
                  <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-xl font-medium">{stepTitles[step]}</h3>
                    <div className="flex gap-2">
                      {stepTitles.map((_, i) => (
                        <span
                          key={i}
                          className={`h-1.5 rounded-full transition-all duration-500 ${
                            i === step ? "w-8 bg-tan" : i < step ? "w-3 bg-tan/70" : "w-3 bg-white/40"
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
                      transition={{ duration: 0.3 }}
                    >
                      {step === 0 && (
                        <div>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <label className="block">
                              <span className="flex items-center gap-2 text-sm text-white/80">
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
                              <span className="flex items-center gap-2 text-sm text-white/80">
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

                          <div className="mt-6 flex items-center justify-between border-b border-white/30 pb-3">
                            <span>Guests</span>
                            <div className="flex items-center gap-4">
                              <button
                                type="button"
                                aria-label="Fewer guests"
                                onClick={() => changeGuests(guests - 1)}
                                className="grid h-9 w-9 place-items-center rounded-full border border-white/40 transition active:scale-90"
                              >
                                <Minus size={16} />
                              </button>
                              <span className="w-4 text-center">{guests}</span>
                              <button
                                type="button"
                                aria-label="More guests"
                                onClick={() => changeGuests(guests + 1)}
                                className="grid h-9 w-9 place-items-center rounded-full border border-white/40 transition active:scale-90"
                              >
                                <Plus size={16} />
                              </button>
                            </div>
                          </div>

                          {nights > 0 && (
                            <p className="mt-4 text-sm text-white/80">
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
                                  active ? "border-tan bg-white/20" : "border-white/20 hover:bg-white/10"
                                } ${!fits ? "opacity-40" : ""}`}
                              >
                                <img src={r.image} alt="" className="h-16 w-20 rounded-xl object-cover" />
                                <div className="flex-1">
                                  <p className="font-medium">{r.name}</p>
                                  <p className="text-xs text-white/70">
                                    Up to {r.capacity} guests{!fits && " · too small for your group"}
                                  </p>
                                </div>
                                <div className="text-right text-sm">
                                  <p>{naira(r.price)}</p>
                                  <p className="text-xs text-white/70">/ night</p>
                                </div>
                                {active && <Check size={18} className="text-tan" />}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {step === 2 && (
                        <div>
                          <p className="mb-3 text-sm text-white/80">What would you like on arrival?</p>
                          <div className="flex flex-wrap gap-2">
                            {arrivalOptions.map((x) => {
                              const on = extras.includes(x);
                              return (
                                <button
                                  key={x}
                                  type="button"
                                  onClick={() => toggleExtra(x)}
                                  className={`rounded-full border px-4 py-2 text-sm transition active:scale-95 ${
                                    on ? "border-tan bg-tan text-white" : "border-white/30 hover:bg-white/10"
                                  }`}
                                >
                                  {x}
                                </button>
                              );
                            })}
                          </div>

                          <div className="mt-6 grid gap-4 sm:grid-cols-2">
                            <label className="block">
                              <span className="text-sm text-white/80">Expected arrival time</span>
                              <input
                                type="time"
                                value={arrivalTime}
                                onChange={(e) => setArrivalTime(e.target.value)}
                                className={field}
                              />
                            </label>
                            <label className="block">
                              <span className="text-sm text-white/80">Full name</span>
                              <input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Your name"
                                className={field}
                              />
                            </label>
                            <label className="block">
                              <span className="text-sm text-white/80">Phone / WhatsApp</span>
                              <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+234..."
                                className={field}
                              />
                            </label>
                            <label className="block">
                              <span className="text-sm text-white/80">Email</span>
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
                            <span className="text-sm text-white/80">Anything else we should know?</span>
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

                  <div className="mt-8 flex gap-3">
                    {step > 0 && (
                      <button
                        type="button"
                        onClick={() => setStep(step - 1)}
                        className="rounded-xl border border-white/40 px-6 py-3 transition hover:bg-white/10 active:scale-95"
                      >
                        Back
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!valid}
                      onClick={next}
                      className="flex-1 rounded-xl bg-tan py-3 font-medium text-white transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {step === 0 ? "Check Availability" : step === 1 ? "Continue" : "Request Booking"}
                    </button>
                  </div>
                </>
              )}

              {done && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-8 text-center"
                >
                  <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-tan">
                    <Check />
                  </div>
                  <h3 className="text-2xl font-light">Thank you, {name.split(" ")[0]}</h3>
                  <p className="mt-3 text-white/80">
                    {room?.name} · {nights} night{nights > 1 ? "s" : ""} · {naira(total)}
                  </p>
                  <button
                    type="button"
                    onClick={reset}
                    className="mt-6 rounded-xl border border-white/40 px-6 py-3 transition hover:bg-white/10 active:scale-95"
                  >
                    Start a new booking
                  </button>
                </motion.div>
              )}
            </motion.div>

            {/* live summary + amenities */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className={`${glass} p-6 md:col-span-2 md:p-8`}
            >
              <h3 className="text-xl font-medium">Your stay</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between border-b border-white/20 pb-2">
                  <dt className="text-white/70">Dates</dt>
                  <dd>
                    {checkIn && checkOut
                      ? `${format(parseISO(checkIn), "d MMM")} - ${format(parseISO(checkOut), "d MMM yyyy")}`
                      : "-"}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-white/20 pb-2">
                  <dt className="text-white/70">Guests</dt>
                  <dd>{guests}</dd>
                </div>
                <div className="flex justify-between border-b border-white/20 pb-2">
                  <dt className="text-white/70">Room</dt>
                  <dd>{room ? room.name : "-"}</dd>
                </div>
                <div className="flex justify-between border-b border-white/20 pb-2">
                  <dt className="text-white/70">On arrival</dt>
                  <dd className="max-w-[60%] text-right">{extras.length ? extras.join(", ") : "-"}</dd>
                </div>
                <div className="flex justify-between pt-1 text-base font-medium">
                  <dt>Total</dt>
                  <dd className="text-tan">{room && nights > 0 ? naira(total) : "-"}</dd>
                </div>
              </dl>

              <div className="mt-8 grid grid-cols-3 gap-4 text-center text-xs">
                {amenities.map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-2 text-white/85">
                    <Icon size={22} />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}