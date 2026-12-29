"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

const links = [
  { label: "Home", href: "/" },
  { label: "Rooms", href: "/#rooms" },
{ label: "Restaurant", href: "/#dining" },
{ label: "Pool", href: "/#pool" },
  { label: "About Us", href: "/#about" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4 md:top-8">
        <motion.nav
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.7, ease: "easeOut" }}
          className={`flex w-full items-center justify-between rounded-2xl bg-sand/90 px-5 py-2 backdrop-blur-md transition-all duration-500 ${
            scrolled ? "max-w-4xl shadow-xl" : "max-w-6xl shadow-md"
          }`}
        >
          <Link href="/" aria-label="Pita Hotel home">
          <img src="/logo.png" alt="Pita Hotel" className="h-14 w-auto md:h-[4.25rem]" />
          </Link>

          <ul className="hidden items-center gap-8 md:flex">
            {links.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  className="relative text-sm font-medium text-espresso after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-tan after:transition-all after:duration-300 hover:after:w-full"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <Link
              href="/#book"
              className="hidden rounded-lg bg-tan px-5 py-2 text-sm font-medium text-white transition hover:brightness-110 active:scale-95 md:block"
            >
              Book a Stay
            </Link>
            <button
              aria-label="Menu"
              onClick={() => setOpen((o) => !o)}
              className="grid h-10 w-10 place-items-center rounded-full text-espresso active:scale-90 md:hidden"
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </motion.nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-espresso"
          >
            <motion.img
              src="/logo-light.png"
              alt="Pita Hotel"
              className="mb-4 h-24 w-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            />
            {links.map((l, i) => (
              <motion.div
                key={l.label}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.07 }}
              >
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="text-3xl font-light text-sand"
                >
                  {l.label}
                </Link>
              </motion.div>
            ))}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Link
                href="/#book"
                onClick={() => setOpen(false)}
                className="mt-4 block rounded-lg bg-tan px-8 py-3 font-medium text-white"
              >
                Book a Stay
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}