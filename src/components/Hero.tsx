"use client";
import { useCallback, useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import Link from "next/link";
import { StatCounter } from "./StatCounter";

// How much of the card the photo covers, measured from the RIGHT side.
// "100%" = the photo fills the card. Try "70%" to keep the photo only on the right.
const PHOTO_WIDTH = "100%";

const slides = ["/hero.jpg", "/hero-2.jpg", "/hero-3.jpg", "/hero-4.jpg"];

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [showSlats, setShowSlats] = useState(true);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });
  const imgX = useTransform(sx, [-0.5, 0.5], [5, -5]);
  const imgY = useTransform(sy, [-0.5, 0.5], [4, -4]);
  const textX = useTransform(sx, [-0.5, 0.5], [-5, 5]);
  const textY = useTransform(sy, [-0.5, 0.5], [-4, 4]);

  const next = useCallback(() => setIndex((i) => (i + 1) % slides.length), []);
  const prev = useCallback(
    () => setIndex((i) => (i - 1 + slides.length) % slides.length),
    []
  );

  useEffect(() => {
    const t = setInterval(next, 6000);
    return () => clearInterval(t);
  }, [index, next]);

  // desktop blinds: play once, then are removed until the page is reloaded
  useEffect(() => {
    const t = setTimeout(() => setShowSlats(false), 4800);
    return () => clearTimeout(t);
  }, []);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  function onLeave() {
    mx.set(0);
    my.set(0);
  }

  return (
    <section className="p-3 md:p-5">
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        onPanEnd={(_, info) => {
          if (info.offset.x < -60) next();
          else if (info.offset.x > 60) prev();
        }}
        style={{ touchAction: "pan-y" }}
        className="relative h-[calc(100svh-1.5rem)] min-h-[560px] overflow-hidden rounded-3xl bg-taupe md:h-[calc(100svh-2.5rem)]"
      >
        {/* photo, anchored to the right side */}
        <motion.div
          style={{ x: imgX, y: imgY, width: `calc(${PHOTO_WIDTH} + 2%)` }}
          className="absolute -bottom-[1%] -right-[1%] -top-[1%]"
        >
          <AnimatePresence>
            <motion.img
              key={index}
              src={slides[index]}
              alt="Pita Hotel"
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: "right center" }}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: "easeOut" }}
            />
          </AnimatePresence>
        </motion.div>

        {/* soft dark fade (not a blur) so the text stays readable */}
        <div className="absolute inset-0 bg-black/15" />
        <div
          className="absolute inset-0 hidden md:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0) 65%)",
          }}
        />

        {/* PHONE: frosted blinds stay */}
        <div className="pointer-events-none absolute inset-0 z-10 flex md:hidden">
          {Array.from({ length: 9 }).map((_, i) => (
            <motion.div
              key={i}
              className={`h-full flex-1 border-r border-white/10 backdrop-blur-[2px] ${
                i % 2 ? "bg-taupe/30" : "bg-taupe/20"
              }`}
              initial={{ y: "-100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 + 0.1 * i, duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
            />
          ))}
        </div>

        {/* DESKTOP: blinds slide in, hold, slide away, then are removed */}
        {showSlats && (
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-[45%] md:flex">
            {Array.from({ length: 9 }).map((_, i) => (
              <motion.div
                key={i}
                className={`h-full flex-1 border-r border-white/10 backdrop-blur-md ${
                  i % 2 ? "bg-taupe/35" : "bg-taupe/25"
                }`}
                initial={{ y: "-100%" }}
                animate={{ y: ["-100%", "0%", "0%", "100%"] }}
                transition={{
                  duration: 3.2,
                  delay: 0.1 * i,
                  times: [0, 0.3, 0.65, 1],
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>
        )}

        {/* text */}
        <motion.div
          style={{ x: textX, y: textY }}
          className="absolute inset-0 z-20 flex flex-col justify-center px-6 pb-24 pt-20 text-white md:w-[45%] md:px-14 md:pb-0"
        >
          <motion.h1
            className="max-w-md text-4xl font-semibold leading-tight md:text-5xl lg:text-6xl"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.8 }}
          >
            Welcome to Pita Hotel
          </motion.h1>

          <motion.p
            className="mt-4 max-w-sm text-white/90"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
          >
            Luxury rooms, fine dining and calm in the heart of Lagos.
          </motion.p>

          <Link
            href="/#book"
            className="mt-8 w-fit rounded-lg bg-white px-6 py-3 font-medium text-espresso transition active:scale-95"
          >
            Book a Stay
          </Link>
        </motion.div>

        {/* stats, bottom right like the mockup */}
        <div className="absolute bottom-6 left-6 right-6 z-20 flex justify-between gap-4 text-white md:left-auto md:right-12 md:gap-12">
          <StatCounter to={100} label="Happy guests" />
          <StatCounter to={50} label="Luxury rooms" />
          <StatCounter to={30} label="Menu dishes" />
        </div>
      </motion.div>
    </section>
  );
}