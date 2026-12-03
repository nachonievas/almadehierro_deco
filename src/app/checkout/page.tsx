import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { getCatalog, getSettings } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Finalizar compra · Alma de Hierro Deco",
  robots: { index: false },
};

export default async function CheckoutPage() {
  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()]);
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12 md:py-16">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-oxido">Checkout</span>
        <h1 className="display mt-2 text-5xl font-extrabold text-hierro md:text-6xl">Finalizar compra</h1>
        <CheckoutForm catalog={catalog} settings={settings} />
      </main>
      <Footer />
    </>
  );
}
