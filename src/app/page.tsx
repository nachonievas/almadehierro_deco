import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Catalog } from "@/components/Catalog";
import { Taller } from "@/components/Taller";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { ChristmasBanner } from "@/components/ChristmasBanner";
import { GiftGuide } from "@/components/GiftGuide";
import { site } from "@/config/site";
import { getCatalog } from "@/lib/catalog";

export default async function Home() {
  const products = await getCatalog();
  return (
    <>
      {site.navidad && <ChristmasBanner />}
      <Header />
      <main className="flex-1">
        <Hero />
        {site.navidad && <GiftGuide products={products} />}
        <Catalog products={products} />
        <Taller />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
