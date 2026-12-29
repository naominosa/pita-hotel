"use client";
import { motion } from "framer-motion";
import { MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { HOTEL, isReal } from "@/lib/config";

export default function FindUsSection() {
  const phone = HOTEL.phones.find(isReal);
  const wa = isReal(HOTEL.whatsapp)
    ? `https://wa.me/${HOTEL.whatsapp}?text=${encodeURIComponent("Hello Pita Hotel, I would like to ask a question.")}`
    : null;

  const btn =
    "inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition active:scale-95";

  return (
    <section id="find-us" className="scroll-mt-24 px-4 py-20 md:px-12 md:py-28">
      <div className="mx-auto grid max-w-6xl items-stretch gap-10 md:grid-cols-2 md:gap-14">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex flex-col justify-center"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-taupe">Find us</p>
          <h2 className="mt-3 text-3xl font-semibold md:text-5xl">Come and see us in Lekki</h2>
          <p className="mt-6 flex gap-3 text-lg font-medium text-espresso">
            <MapPin className="mt-1 shrink-0 text-tan" size={22} />
            <span>
              {HOTEL.address.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </span>
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={HOTEL.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${btn} bg-espresso text-sand hover:brightness-125`}
            >
              <Navigation size={16} /> Get directions
            </a>
            {phone && (
              <a
                href={`tel:${phone.replace(/\s/g, "")}`}
                className={`${btn} border border-espresso/40 text-espresso hover:bg-white/50`}
              >
                <Phone size={16} /> Call us
              </a>
            )}
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className={`${btn} border border-espresso/40 text-espresso hover:bg-white/50`}
              >
                <MessageCircle size={16} /> WhatsApp
              </a>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="relative min-h-[340px] overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-black/5"
        >
          <iframe
            title="Map showing the location of Pita Hotel"
            src={HOTEL.mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0 [filter:sepia(0.25)_saturate(0.85)]"
          />
        </motion.div>
      </div>
    </section>
  );
}