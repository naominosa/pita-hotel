import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import BookingModal from "@/components/BookingModal";
import ChatWidget from "@/components/ChatWidget";

const montserrat = Montserrat({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pita Hotel",
  description: "Luxury rooms, fine dining and calm in the heart of Lagos.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${montserrat.className} bg-sand text-espresso antialiased`}>
        <Navbar />
        {children}
        <BookingModal />
        <ChatWidget />
      </body>
    </html>
  );
}