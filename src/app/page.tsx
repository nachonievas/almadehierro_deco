import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Catalog } from "@/components/Catalog";
import { Taller } from "@/components/Taller";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { ChristmasBanner } from "@/components/ChristmasBanner";
import { GiftGuide } from "@/components/GiftGuide";
import { site } from "@/config/site";

export default function Home() {
  return (
    <>
      {site.navidad && <ChristmasBanner />}
      <Header />
      <main className="flex-1">
        <Hero />
        {site.navidad && <GiftGuide />}
        <Catalog />
        <Taller />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
