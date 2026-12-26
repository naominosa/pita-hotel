import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { HOTEL } from "@/lib/config";
import Year from "@/components/Year";

const stroke = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "h-5 w-5",
};

const socialIcons: Record<string, React.ReactNode> = {
  instagram: (
    <svg {...stroke}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  ),
  facebook: (
    <svg {...stroke}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  ),
  tiktok: (
    <svg {...stroke}>
      <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5" />
      <path d="M14 4c.5 2.5 2 4 5 4.2" />
    </svg>
  ),
  x: (
    <svg {...stroke}>
      <path d="M4 4l16 16M20 4L4 20" />
    </svg>
  ),
  youtube: (
    <svg {...stroke}>
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="M10 9l5 3-5 3z" fill="currentColor" />
    </svg>
  ),
};

const labels: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  x: "X",
  youtube: "YouTube",
};

const explore = [
  { label: "Home", href: "/" },
  { label: "Rooms", href: "/#rooms" },
  { label: "Restaurant", href: "/#dining" },
  { label: "About Us", href: "/#about" },
  { label: "Book a Stay", href: "/#book" },
];

export default function Footer() {
  const wa = `https://wa.me/${HOTEL.whatsapp}?text=${encodeURIComponent(
    "Hello Pita Hotel, I would like to make an enquiry."
  )}`;

  return (
    <footer id="contact" className="mt-10 rounded-t-[2.5rem] bg-espresso px-6 pb-8 pt-16 text-sand md:px-12">
      <div className="mx-auto max-w-6xl">
        {/* call to action */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-sand/15 pb-12 md:flex-row md:items-center">
          <h2 className="max-w-md text-3xl font-semibold leading-tight md:text-4xl">
            Ready for a stay you will remember?
          </h2>
          <Link
            href="/#book"
            className="rounded-lg bg-tan px-8 py-3.5 font-semibold text-white transition hover:brightness-110 active:scale-95"
          >
            Book a Stay
          </Link>
        </div>

        <div className="grid gap-12 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* brand */}
          <div>
            <img src="/logo-light.png" alt="Pita Hotel" className="h-24 w-auto" />
            <p className="mt-4 max-w-xs text-sm font-medium leading-relaxed text-sand/80">
              Luxury rooms, fine dining and calm in the heart of Lagos.
            </p>
          </div>

          {/* explore */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-tan">Explore</h3>
            <ul className="mt-5 space-y-3 text-sm font-medium">
              {explore.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sand/85 transition hover:text-tan">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-tan">Contact</h3>
            <ul className="mt-5 space-y-4 text-sm font-medium text-sand/85">
              <li className="flex gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-tan" />
                <span>
                  {HOTEL.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </span>
              </li>
              {HOTEL.phones.map((p) => (
                <li key={p} className="flex gap-3">
                  <Phone size={18} className="mt-0.5 shrink-0 text-tan" />
                  <a href={`tel:${p.replace(/\s/g, "")}`} className="transition hover:text-tan">
                    {p}
                  </a>
                </li>
              ))}
              <li className="flex gap-3">
                <Mail size={18} className="mt-0.5 shrink-0 text-tan" />
                <a href={`mailto:${HOTEL.email}`} className="break-all transition hover:text-tan">
                  {HOTEL.email}
                </a>
              </li>
            </ul>
          </div>

          {/* connect */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-tan">Connect</h3>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-tan px-5 py-3 text-sm font-semibold text-tan transition hover:bg-tan hover:text-white active:scale-95"
            >
              <MessageCircle size={18} /> Chat on WhatsApp
            </a>
            <div className="mt-6 flex flex-wrap gap-3">
              {Object.entries(HOTEL.socials).map(([key, url]) =>
                url ? (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={labels[key] ?? key}
                    className="grid h-11 w-11 place-items-center rounded-full border border-sand/30 text-sand transition hover:border-tan hover:bg-tan hover:text-white active:scale-90"
                  >
                    {socialIcons[key]}
                  </a>
                ) : null
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-sand/15 pt-6 text-xs font-medium text-sand/60 md:flex-row">
          <p>© <Year /> {HOTEL.name}. All rights reserved.</p>
          <p>Lagos, Nigeria</p>
        </div>
      </div>
    </footer>
  );
}