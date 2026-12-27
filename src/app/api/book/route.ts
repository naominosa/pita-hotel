import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { readFile } from "fs/promises";
import path from "path";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { rooms } from "@/lib/rooms";
import { bookingEmail, type BookingData } from "@/lib/email";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(30),
  email: z.union([z.literal(""), z.string().trim().email()]).optional(),
  roomSlug: z.string(),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  guests: z.number().int().min(1).max(10),
  extras: z.array(z.string().max(60)).max(20),
  arrivalTime: z.string().max(10).optional(),
  notes: z.string().max(1000).optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check your details and try again." }, { status: 400 });
  }
  const d = parsed.data;

  const room = rooms.find((r) => r.slug === d.roomSlug);
  if (!room) return NextResponse.json({ error: "That room was not found." }, { status: 400 });

  const nights = differenceInCalendarDays(parseISO(d.checkOut), parseISO(d.checkIn));
  if (!(nights >= 1)) {
    return NextResponse.json({ error: "Please choose valid dates." }, { status: 400 });
  }
  if (d.guests > room.capacity) {
    return NextResponse.json({ error: "That room is too small for your group." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.HOTEL_EMAIL;
  if (!apiKey || !to) {
    return NextResponse.json(
      {
        error: "Online booking is temporarily unavailable. Please contact us by phone or WhatsApp and we will gladly help.",
        detail:
          process.env.NODE_ENV !== "production"
            ? `missing ${!apiKey ? "RESEND_API_KEY " : ""}${!to ? "HOTEL_EMAIL" : ""}`.trim()
            : undefined,
      },
      { status: 500 }
    );
  }

  const ref = "PH-" + Date.now().toString(36).toUpperCase().slice(-6);
  const data: BookingData = {
    ref,
    name: d.name,
    phone: d.phone,
    email: d.email || undefined,
    roomName: room.name,
    pricePerNight: room.price,
    guests: d.guests,
    checkIn: d.checkIn,
    checkOut: d.checkOut,
    nights,
    extras: d.extras,
    arrivalTime: d.arrivalTime || undefined,
    notes: d.notes || undefined,
    total: room.price * nights,
  };

  // attach the logo inside the email so it always shows
  let logoSrc: string | undefined;
  let attachments: { content: Buffer; filename: string; contentId: string }[] | undefined;
  try {
    const logo = await readFile(path.join(process.cwd(), "public", "logo.png"));
    attachments = [{ content: logo, filename: "logo.png", contentId: "pita-logo" }];
    logoSrc = "cid:pita-logo";
  } catch {
    // falls back to the hosted logo link (works once the site is deployed)
  }

  const resend = new Resend(apiKey);
  const from = process.env.MAIL_FROM || "Pita Hotel <onboarding@resend.dev>";

  const hotel = bookingEmail(data, "hotel", logoSrc);
  const { error } = await resend.emails.send({
    from,
    to: [to],
    replyTo: data.email,
    subject: `New booking ${ref}: ${data.name}, ${room.name}, ${d.checkIn} to ${d.checkOut}`,
    html: hotel.html,
    text: hotel.text,
    attachments,
  });

  if (error) {
    console.error("Resend error:", error);
    return NextResponse.json(
      {
        error: "We could not send your booking. Please try again.",
        detail: process.env.NODE_ENV !== "production" ? error.message : undefined,
      },
      { status: 502 }
    );
  }

  // optional confirmation copy to the guest (needs a verified domain in Resend)
  if (process.env.SEND_GUEST_COPY === "true" && data.email) {
    try {
      const guest = bookingEmail(data, "guest", logoSrc);
      await resend.emails.send({
        from,
        to: [data.email],
        subject: `Your Pita Hotel booking request (${ref})`,
        html: guest.html,
        text: guest.text,
        attachments,
      });
    } catch (e) {
      console.error("Guest copy failed:", e);
    }
  }

  return NextResponse.json({ ok: true, ref });
}