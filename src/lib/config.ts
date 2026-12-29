// Hotel's WhatsApp number: digits only, with country code, no + (example: 2348012345678)
export const HOTEL_WHATSAPP = "2340000000000";

export const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

export const PLACEHOLDER_EMAIL = "reservations@pitahotel.com";

// true when a value is a real detail and not one of the dummy placeholders
export const isReal = (s: string) =>
  !!s &&
  !/0{5,}/.test(s.replace(/\D/g, "")) &&
  !/goes here/i.test(s) &&
  s !== PLACEHOLDER_EMAIL;

const ADDRESS = ["12 Cooperative Villas Estate Rd", "Lambasa, Lekki 106104", "Lagos, Nigeria"];
const ADDRESS_QUERY = encodeURIComponent(
  "12 Cooperative Villas Estate Rd, Lambasa, Lekki, Lagos, Nigeria"
);

// TODO: replace every placeholder below with the hotel's real details
export const HOTEL = {
  name: "Pita Hotel",
  address: ADDRESS,
  // The map is found from the address. For an exact pin, open the hotel on Google Maps,
  // choose Share, Embed a map, and paste the link from src="..." into mapEmbedUrl.
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${ADDRESS_QUERY}`,
  mapEmbedUrl: `https://maps.google.com/maps?q=${ADDRESS_QUERY}&output=embed`,
  phones: ["+234 800 000 0000", "+234 800 000 0001"],
  email: PLACEHOLDER_EMAIL,
  whatsapp: HOTEL_WHATSAPP,
  // Add opening hours when the owners confirm them, for example "Open daily, 8am to 8pm"
  pool: { hours: "" },
  // Things the chatbot can tell guests. Only add what the owners have confirmed.
  facts: [
    "The hotel has a swimming pool.",
    // "Check-in is from 2:00 PM and check-out is by 12:00 noon.",
    // "Free Wi-Fi is available.",
    // "Free parking is available on site.",
    // "Breakfast is available in the restaurant.",
    // "Airport pickup can be arranged on request.",
    // "Payment is accepted by cash, card and bank transfer.",
  ],
  socials: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    tiktok: "https://tiktok.com",
    x: "https://x.com",
    youtube: "https://youtube.com",
  },
};