import { format, parseISO } from "date-fns";

export type BookingData = {
  ref: string;
  name: string;
  phone: string;
  email?: string;
  roomName: string;
  pricePerNight: number;
  guests: number;
  checkIn: string;
  checkOut: string;
  nights: number;
  extras: string[];
  arrivalTime?: string;
  notes?: string;
  total: number;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const naira = (n: number) => "₦" + n.toLocaleString("en-NG");
const day = (iso: string) => format(parseISO(iso), "EEE, d MMM yyyy");

const row = (label: string, value: string) => `
  <tr>
    <td style="padding:10px 0;border-bottom:1px solid #efe6da;color:#8a7565;font-size:13px;width:38%;">${label}</td>
    <td style="padding:10px 0;border-bottom:1px solid #efe6da;color:#3b2f26;font-size:15px;font-weight:600;">${value}</td>
  </tr>`;

const heading = (t: string) =>
  `<p style="margin:28px 0 4px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#c9a57a;font-weight:700;">${t}</p>`;

  export function bookingEmail(
  d: BookingData,
  audience: "hotel" | "guest",
  logoSrc: string = `${process.env.NEXT_PUBLIC_SITE_URL || ""}/logo.png`
) {const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  const title = audience === "hotel" ? "New booking request" : "Your booking request";
  const intro =
    audience === "hotel"
      ? "A guest has just booked through the website. Please contact them to confirm the stay."
      : `Thank you, ${esc(d.name.split(" ")[0])}. We have received your booking request and our team will contact you shortly to confirm it.`;

  const extras = d.extras.length
    ? d.extras
        .map(
          (x) =>
            `<span style="display:inline-block;margin:3px 6px 3px 0;padding:5px 12px;border-radius:999px;background:#f1e4d3;color:#3b2f26;font-size:13px;font-weight:600;">${esc(x)}</span>`
        )
        .join("")
    : `<span style="color:#8a7565;font-size:14px;">None</span>`;

  const html = `<!doctype html>
<html>
<body style="margin:0;padding:0;background:#f1e4d3;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1e4d3;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:20px;overflow:hidden;">
        <tr><td align="center" style="padding:28px 24px 20px;border-bottom:3px solid #c9a57a;">
          <img src="${logoSrc}"alt="PITA HOTEL" height="96" style="height:96px;width:auto;display:block;margin:0 auto;" />
        </td></tr>
        <tr><td style="padding:32px 32px 8px;">
          <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:28px;color:#3b2f26;font-weight:normal;">${title}</h1>
          <p style="margin:10px 0 0;color:#6d5d50;font-size:15px;line-height:1.6;">${intro}</p>
          <p style="margin:16px 0 0;"><span style="display:inline-block;padding:6px 14px;border-radius:8px;background:#c9a57a;color:#ffffff;font-size:13px;font-weight:700;letter-spacing:1px;">REF ${esc(d.ref)}</span></p>
        </td></tr>
        <tr><td style="padding:0 32px 8px;">
          ${heading("Guest")}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${row("Name", esc(d.name))}
            ${row("Phone", `<a href="tel:${esc(d.phone)}" style="color:#3b2f26;">${esc(d.phone)}</a>`)}
            ${row("Email", d.email ? `<a href="mailto:${esc(d.email)}" style="color:#3b2f26;">${esc(d.email)}</a>` : "-")}
          </table>
          ${heading("Stay")}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${row("Room", esc(d.roomName))}
            ${row("Check-in", day(d.checkIn))}
            ${row("Check-out", day(d.checkOut))}
            ${row("Nights", String(d.nights))}
            ${row("Guests", String(d.guests))}
          </table>
          ${heading("On arrival")}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${row("Expected arrival", d.arrivalTime ? esc(d.arrivalTime) : "-")}
          </table>
          <p style="margin:14px 0 4px;color:#8a7565;font-size:13px;">Requests</p>
          <div>${extras}</div>
          ${
            d.notes
              ? `<p style="margin:16px 0 4px;color:#8a7565;font-size:13px;">Notes</p>
                 <p style="margin:0;padding:12px 14px;background:#faf6f0;border-radius:10px;color:#3b2f26;font-size:14px;line-height:1.6;">${esc(d.notes).replace(/\n/g, "<br>")}</p>`
              : ""
          }
        </td></tr>
        <tr><td style="padding:20px 32px 32px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#3b2f26;border-radius:14px;">
            <tr>
              <td style="padding:18px 22px;color:#f1e4d3;font-size:14px;">Estimated total<br><span style="font-size:12px;color:#c9b9a6;">${naira(d.pricePerNight)} x ${d.nights} night${d.nights > 1 ? "s" : ""}</span></td>
              <td align="right" style="padding:18px 22px;color:#c9a57a;font-size:26px;font-weight:700;">${naira(d.total)}</td>
            </tr>
          </table>
        </td></tr>
        <tr><td align="center" style="padding:18px;background:#faf6f0;color:#8a7565;font-size:12px;">
          Pita Hotel &middot; Lagos, Nigeria
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    title.toUpperCase(),
    `Ref: ${d.ref}`,
    "",
    `Name: ${d.name}`,
    `Phone: ${d.phone}`,
    `Email: ${d.email || "-"}`,
    "",
    `Room: ${d.roomName}`,
    `Check-in: ${day(d.checkIn)}`,
    `Check-out: ${day(d.checkOut)}`,
    `Nights: ${d.nights}`,
    `Guests: ${d.guests}`,
    "",
    `Expected arrival: ${d.arrivalTime || "-"}`,
    `Requests: ${d.extras.length ? d.extras.join(", ") : "None"}`,
    d.notes ? `Notes: ${d.notes}` : "",
    "",
    `Estimated total: ${naira(d.total)}`,
  ]
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n");

  return { html, text };
}