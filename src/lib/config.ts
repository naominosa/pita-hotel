// Hotel's WhatsApp number: digits only, with country code, no + (example: 2348012345678)
export const HOTEL_WHATSAPP = "2340000000000";

export const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

// TODO: replace every value below with the hotel's real details
export const HOTEL = {
  name: "Pita Hotel",
  address: ["Street address goes here", "Lagos, Nigeria"],
  phones: ["+234 800 000 0000", "+234 800 000 0001"],
  email: "reservations@pitahotel.com",
  whatsapp: HOTEL_WHATSAPP,
  socials: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    tiktok: "https://tiktok.com",
    x: "https://x.com",
    youtube: "https://youtube.com",
  },
};