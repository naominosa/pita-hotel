import Hero from "@/components/Hero";
import RoomsSection from "@/components/RoomsSection";
import PoolSection from "@/components/PoolSection";
import RestaurantSection from "@/components/RestaurantSection";
import AboutSection from "@/components/AboutSection";
import FindUsSection from "@/components/FindUsSection";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <RoomsSection />
        <PoolSection />
        <RestaurantSection />
        <AboutSection />
        <FindUsSection />
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}