"use client";
import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { Playfair_Display } from "next/font/google";
import { BedDouble, ConciergeBell, Sparkles, UtensilsCrossed } from "lucide-react";

const serif = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

// TODO: replace this copy with the hotel's real story
const promises = [
  { icon: BedDouble, title: "Elegant rooms", text: "Calm, beautifully finished spaces designed for deep rest." },
  { icon: UtensilsCrossed, title: "Fine dining", text: "Fresh, flavourful dishes served to your table or your door." },
  { icon: ConciergeBell, title: "Warm service", text: "A team that notices the little things and takes care of them." },
  { icon: Sparkles, title: "Peaceful stay", text: "A calm, comfortable stay from the moment you arrive." },
];

export default function AboutSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const yA = useTransform(scrollYProgress, [0, 1], ["5%", "-5%"]);
  const yB = useTransform(scrollYProgress, [0, 1], ["-8%", "10%"]);

  return (
    <section
      id="about"
      ref={ref}
      className="relative scroll-mt-24 overflow-hidden px-4 py-24 md:px-12 md:py-36"
    >
      {/* large faint lettering in the background */}
      <span
        aria-hidden
        className={`${serif.className} pointer-events-none absolute -left-4 top-6 select-none text-[9rem] italic leading-none text-tan/15 md:text-[18rem]`}
      >
        Pita
      </span>

      <div className="relative mx-auto grid max-w-6xl items-center gap-16 md:grid-cols-2 md:gap-20">
        {/* overlapping photos */}
        <div className="relative mx-auto h-[300px] w-full max-w-md sm:h-[400px] md:h-[500px] md:max-w-none">
          <motion.div
            style={{ y: yA }}
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
            className="absolute left-0 top-0 w-[78%] overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-tan/40"
          >
            <img src="/hero-2.jpg" alt="Pita Hotel room" className="aspect-[4/3] w-full object-cover" />
          </motion.div>
          <motion.div
            style={{ y: yB }}
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.15 }}
            className="absolute bottom-0 right-0 w-[62%] overflow-hidden rounded-[2rem] border-8 border-sand shadow-2xl"
          >
            <img src="/hero-3.jpg" alt="Pita Hotel interior" className="aspect-[4/3] w-full object-cover" />
          </motion.div>

          {/* rotating gold ring */}
          <motion.svg
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 26, ease: "linear" }}
            viewBox="0 0 120 120"
            className="absolute -left-2 bottom-4 h-28 w-28 text-tan md:-left-8 md:h-36 md:w-36"
          >
            <defs>
              <path id="about-ring" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
            </defs>
            <circle cx="60" cy="60" r="57" fill="#f1e4d3" opacity="0.92" />
            <text fill="currentColor" fontSize="9" letterSpacing="2.4" fontWeight="600">
              <textPath href="#about-ring">PITA HOTEL • LAGOS • STAY WELL •</textPath>
            </text>
            <circle cx="60" cy="60" r="3" fill="currentColor" />
          </motion.svg>
        </div>

        {/* words */}
        <div>
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: 80 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="h-px bg-tan"
          />
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-6 text-sm font-semibold uppercase tracking-[0.35em] text-taupe"
          >
            About Pita Hotel
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className={`${serif.className} mt-4 text-4xl leading-tight text-espresso md:text-6xl`}
          >
            A quiet kind of <em className="text-tan">luxury</em>, in the heart of Lagos.
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <p className="mt-6 max-w-lg text-lg font-medium leading-relaxed text-taupe">
              Pita Hotel is a place to slow down. Every room, every plate and every small detail is
              chosen to make you feel looked after, whether you are here for business, a celebration or
              simply a restful night.
            </p>
            <p className="mt-4 max-w-lg font-medium leading-relaxed text-taupe">
              From the moment you arrive, our team is here to make your stay effortless, so all you
              have to do is arrive and enjoy it.
            </p>
            <blockquote
              className={`${serif.className} mt-8 border-l-2 border-tan pl-5 text-xl italic text-espresso md:text-2xl`}
            >
              Come as a guest. Leave like family.
            </blockquote>
            <Link
              href="/#book"
              className="mt-8 inline-block rounded-lg bg-espresso px-7 py-3 font-semibold text-sand transition hover:brightness-125 active:scale-95"
            >
              Book your stay
            </Link>
          </motion.div>
        </div>
      </div>

      {/* our promises */}
      <div className="relative mx-auto mt-24 max-w-6xl rounded-[2rem] bg-espresso px-6 py-12 text-sand md:px-14 md:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.12 }}
            >
              <span className="grid h-14 w-14 place-items-center rounded-full border border-tan/60 text-tan">
                <Icon size={24} />
              </span>
              <h3 className={`${serif.className} mt-5 text-2xl`}>{title}</h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-sand/80">{text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}