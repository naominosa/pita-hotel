"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Playfair_Display } from "next/font/google";
import { Clock } from "lucide-react";
import { HOTEL } from "@/lib/config";

const serif = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

const WATER = "#dce7e3";
const SAND = "#f1e4d3";

function wavePath(amp: number, period: number) {
  const width = 2400;
  const height = 80;
  const pts: string[] = [];
  for (let x = 0; x <= width; x += 20) {
    const y = height / 2 + amp * Math.sin((2 * Math.PI * x) / period);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M0,${height} L${pts.join(" L")} L${width},${height} Z`;
}

const bubbles = [
  { left: 5, size: 14, dur: 9, delay: 0 },
  { left: 14, size: 8, dur: 7, delay: 2 },
  { left: 27, size: 18, dur: 11, delay: 4 },
  { left: 41, size: 10, dur: 8, delay: 1 },
  { left: 58, size: 16, dur: 10, delay: 3 },
  { left: 71, size: 9, dur: 7, delay: 5 },
  { left: 84, size: 20, dur: 12, delay: 2 },
  { left: 93, size: 11, dur: 9, delay: 6 },
];

export default function PoolSection() {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const slow = useMemo(() => wavePath(10, 400), []);
  const fast = useMemo(() => wavePath(14, 600), []);

  function splash(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const id = performance.now() + Math.random();
    setRipples((rs) => [...rs, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
    setTimeout(() => setRipples((rs) => rs.filter((x) => x.id !== id)), 1800);
  }

  return (
    <section id="pool" className="relative mt-24 scroll-mt-24" style={{ background: WATER }}>
      {/* drifting waves on top */}
      <div className="pointer-events-none absolute inset-x-0 -top-[55px] h-14 overflow-hidden">
        <motion.svg
          aria-hidden
          viewBox="0 0 2400 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-14 w-[200%] opacity-50"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ repeat: Infinity, duration: 26, ease: "linear" }}
        >
          <path d={slow} fill={WATER} />
        </motion.svg>
        <motion.svg
          aria-hidden
          viewBox="0 0 2400 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-14 w-[200%]"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ repeat: Infinity, duration: 16, ease: "linear" }}
        >
          <path d={fast} fill={WATER} />
        </motion.svg>
      </div>

      {/* rising bubbles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {bubbles.map((b, i) => (
          <motion.span
            key={i}
            className="absolute bottom-0 rounded-full border border-white/80 bg-white/30"
            style={{ left: `${b.left}%`, width: b.size, height: b.size }}
            animate={{ y: [0, -520], opacity: [0, 0.9, 0] }}
            transition={{ repeat: Infinity, duration: b.dur, delay: b.delay, ease: "easeOut" }}
          />
        ))}
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-32 pt-16 md:grid-cols-2 md:gap-16 md:px-12 md:pt-20">
        {/* the pool photo: tap the water */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9 }}
          onPointerDown={splash}
          className="relative aspect-[4/3] cursor-pointer select-none overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-white/60"
        >
          <img
            src="/pool.jpg"
            alt="The pool at Pita Hotel"
            draggable={false}
            className="h-full w-full object-cover"
          />

          <motion.div
            className="pointer-events-none absolute inset-0 mix-blend-soft-light"
            style={{
              background:
                "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.55), transparent 45%), radial-gradient(circle at 70% 70%, rgba(255,255,255,0.4), transparent 40%)",
            }}
            animate={{ opacity: [0.35, 0.85, 0.35], scale: [1, 1.08, 1] }}
            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
          />

          {ripples.map((r) => (
            <span key={r.id} className="pointer-events-none">
              {[0, 0.18].map((delay) => (
                <motion.span
                  key={delay}
                  className="absolute rounded-full border-2 border-white/80"
                  style={{ left: r.x, top: r.y, width: 40, height: 40, marginLeft: -20, marginTop: -20 }}
                  initial={{ scale: 0, opacity: 0.9 }}
                  animate={{ scale: 9, opacity: 0 }}
                  transition={{ duration: 1.6, delay, ease: "easeOut" }}
                />
              ))}
            </span>
          ))}

          <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-xs font-semibold text-espresso backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-tan opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-tan" />
            </span>
            Tap the water
          </div>
        </motion.div>

        {/* words */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.1 }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-taupe">The Pool</p>
          <h2 className={`${serif.className} mt-4 text-4xl leading-tight text-espresso md:text-6xl`}>
            Dive into <em className="text-tan">calm</em>.
          </h2>
          <p className="mt-6 max-w-lg text-lg font-medium leading-relaxed text-taupe">
            Slip into the water and let the day drift away. Whether it is a quiet morning swim or a
            slow afternoon in the sun, our pool is the perfect place to unwind.
          </p>

          {HOTEL.pool.hours && (
            <p className="mt-5 flex items-center gap-2 font-semibold text-espresso">
              <Clock size={18} className="text-tan" /> {HOTEL.pool.hours}
            </p>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/#book"
              className="rounded-lg bg-espresso px-7 py-3 font-semibold text-sand transition hover:brightness-125 active:scale-95"
            >
              Book a Stay
            </Link>
            <Link
              href="/#dining"
              className="rounded-lg border border-espresso/40 px-7 py-3 font-semibold text-espresso transition hover:bg-white/50 active:scale-95"
            >
              Hungry after a swim?
            </Link>
          </div>
        </motion.div>
      </div>

      {/* sand waves at the bottom edge */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 overflow-hidden">
        <motion.svg
          aria-hidden
          viewBox="0 0 2400 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-14 w-[200%] opacity-60"
          animate={{ x: ["-50%", "0%"] }}
          transition={{ repeat: Infinity, duration: 24, ease: "linear" }}
        >
          <path d={slow} fill={SAND} />
        </motion.svg>
        <motion.svg
          aria-hidden
          viewBox="0 0 2400 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-14 w-[200%]"
          animate={{ x: ["-50%", "0%"] }}
          transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
        >
          <path d={fast} fill={SAND} />
        </motion.svg>
      </div>
    </section>
  );
}