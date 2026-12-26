"use client";
import { motion } from "framer-motion";
import Link from "next/link";

const rooms = [
  {
    slug: "deluxe",
    name: "Deluxe Room",
    blurb: "Calm, elegant and perfect for a short stay.",
    price: 45000,
    image: "/rooms/deluxe.jpg",
  },
  {
    slug: "executive",
    name: "Executive Suite",
    blurb: "A spacious suite with a lounge area and city views.",
    price: 85000,
    image: "/rooms/executive.jpg",
  },
  {
    slug: "presidential",
    name: "Presidential Suite",
    blurb: "Our finest space, made for a truly luxurious stay.",
    price: 150000,
    image: "/rooms/presidential.jpg",
  },
];

export default function RoomsSection() {
  return (
    <section id="rooms" className="scroll-mt-24 px-4 py-20 md:px-12 md:py-28">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="mx-auto mb-12 max-w-2xl text-center"
      >
        <p className="text-sm uppercase tracking-[0.3em] text-taupe">Accommodation</p>
        <h2 className="mt-3 text-3xl font-semibold md:text-5xl">Rooms &amp; Suites</h2>
        <p className="mt-4 text-taupe">
          Every room at Pita Hotel is designed for comfort, privacy and a restful stay.
        </p>
      </motion.div>

      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] md:grid md:grid-cols-3 md:gap-8 md:overflow-visible">
        {rooms.map((room, i) => (
          <motion.article
            key={room.slug}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: i * 0.12 }}
            className="group min-w-[82%] snap-center overflow-hidden rounded-3xl bg-white shadow-lg md:min-w-0"
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              <img
                src={room.image}
                alt={room.name}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute right-4 top-4 rounded-full bg-sand/90 px-4 py-1 text-sm font-medium backdrop-blur">
                ₦{room.price.toLocaleString()} / night
              </span>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-semibold">{room.name}</h3>
              <p className="mt-2 text-sm text-taupe">{room.blurb}</p>
              {/* becomes /rooms/${room.slug} when we build the booking page */}
              <Link
              href="/#book" data-room={room.slug}
                className="mt-6 inline-block rounded-lg bg-tan px-6 py-2.5 text-sm font-medium text-white transition hover:brightness-110 active:scale-95"
              >
                Book Now
              </Link>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}