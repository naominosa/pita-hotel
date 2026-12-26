import Hero from "@/components/Hero";
import RoomsSection from "@/components/RoomsSection";
import RestaurantSection from "@/components/RestaurantSection";
import AboutSection from "@/components/AboutSection";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <RoomsSection />
        <RestaurantSection />
        <AboutSection />
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}