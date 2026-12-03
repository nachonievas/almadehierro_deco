import Image from "next/image";
import { site, waLink } from "@/config/site";
import { listPrice, formatARS } from "@/lib/pricing";
import { inStock, productAvailable, type CatalogProduct } from "@/lib/types";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { Garland, GiftIcon, SantaHat, Star } from "./Navidad";

// Guía de regalos navideña: agrupa el catálogo por rango de precio
// (tomando el precio en efectivo más bajo de cada pieza).

const minCash = (p: CatalogProduct) =>
  Math.min(...p.variants.filter(inStock).map((v) => v.cash));

const RANGES = [
  {
    id: "hasta-25",
    title: "Detalles",
    subtitle: `Hasta ${formatARS(25000)}`,
    hint: "Para amigo invisible y compromisos",
    test: (n: number) => n <= 25000,
  },
  {
    id: "25-50",
    title: "Regalos que quedan",
    subtitle: `${formatARS(25000)} a ${formatARS(50000)}`,
    hint: "Para la casa y el jardín de alguien especial",
    test: (n: number) => n > 25000 && n <= 50000,
  },
  {
    id: "mas-50",
    title: "Piezas de lujo",
    subtitle: `Más de ${formatARS(50000)}`,
    hint: "El regalo grande de la familia",
    test: (n: number) => n > 50000,
  },
];

export function GiftGuide({ products }: { products: CatalogProduct[] }) {
  const priced = products.filter(productAvailable);
  return (
    <section id="regalos" className="relative scroll-mt-24 overflow-hidden bg-pino text-ceniza">
      <Garland className="opacity-90" />

      <div className="mx-auto w-full max-w-6xl px-6 pb-20 pt-10 md:pt-14">
        <div className="mb-12 flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-4">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-dorado">
              <Star className="h-3 w-3" />
              Guía de regalos · Navidad
            </span>
            <h2 className="display relative text-5xl font-extrabold md:text-6xl">
              <SantaHat className="absolute -left-4 -top-6 h-9 w-auto -rotate-12 md:-left-5 md:-top-7 md:h-11" />
              Encontrá el regalo
              <br />
              <span className="font-serif text-[0.8em] font-normal normal-case italic text-dorado">
                para cada persona
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ceniza/75">
            Piezas hechas a mano en {site.location.split(",")[0]}, que duran años.
            Elegí por presupuesto y pedilo por WhatsApp: te confirmamos
            disponibilidad y coordinamos la entrega.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {RANGES.map((r) => {
            const items = priced
              .filter((p) => r.test(minCash(p)))
              .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || minCash(a) - minCash(b));
            if (!items.length) return null;
            return (
              <div key={r.id} className="flex flex-col bg-ceniza text-hierro shadow-xl shadow-black/20">
                <div className="flex items-baseline justify-between gap-3 border-b-2 border-dashed border-rojo/30 px-5 py-4">
                  <div>
                    <h3 className="display text-2xl font-extrabold">{r.title}</h3>
                    <p className="text-xs text-grafito">{r.hint}</p>
                  </div>
                  <span className="shrink-0 bg-rojo px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-ceniza">
                    {r.subtitle}
                  </span>
                </div>

                <ul className="flex flex-1 flex-col divide-y divide-arena">
                  {items.slice(0, 5).map((p) => (
                    <li key={p.id}>
                      <a
                        href={`#p-${p.id}`}
                        className="group flex items-center gap-4 px-5 py-3 transition-colors hover:bg-arena/40"
                      >
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-arena">
                          {p.images[0] && (
                            <Image src={p.images[0]} alt="" fill sizes="56px" className="object-cover" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold group-hover:text-oxido">{p.name}</p>
                          <p className="text-xs text-grafito">
                            {p.variants.length > 1 ? "Desde " : ""}
                            <span className="font-semibold text-oxido">{formatARS(minCash(p))}</span>{" "}
                            efectivo · {formatARS(listPrice(minCash(p)))} lista
                          </p>
                        </div>
                        <span aria-hidden="true" className="text-grafito/50 transition-transform group-hover:translate-x-1 group-hover:text-oxido">
                          →
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>

                <a
                  href={waLink(
                    `Hola ${site.name}! Busco un regalo de Navidad (${r.subtitle.toLowerCase()}). ¿Qué me recomendás?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="m-5 mt-2 inline-flex items-center justify-center gap-2 bg-oxido px-4 py-2.5 text-sm font-semibold text-ceniza transition-colors hover:bg-oxido-profundo"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Pedir recomendación
                </a>
              </div>
            );
          })}
        </div>

        {/* Cómo pedir: baja la fricción de la compra */}
        <ol className="mt-14 grid grid-cols-1 gap-px overflow-hidden border border-ceniza/15 bg-ceniza/15 md:grid-cols-3">
          {[
            { n: "1", t: "Elegí tu pieza", d: "Mirá el catálogo o pedinos una recomendación según tu presupuesto." },
            { n: "2", t: "Escribinos por WhatsApp", d: "Te confirmamos disponibilidad, medidas y terminación." },
            { n: "3", t: "Coordinamos pago y entrega", d: "Pagando en efectivo tenés 10% menos sobre el precio de lista." },
          ].map((s) => (
            <li key={s.n} className="flex gap-4 bg-pino p-6">
              <span className="display text-5xl font-black text-dorado">{s.n}</span>
              <div>
                <p className="font-semibold">{s.t}</p>
                <p className="mt-1 text-sm leading-relaxed text-ceniza/70">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex justify-center">
          <a
            href="#catalogo"
            className="inline-flex items-center gap-2 border border-ceniza/40 px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] transition-colors hover:border-dorado hover:text-dorado"
          >
            <GiftIcon className="h-4 w-4" />
            Ver todo el catálogo
          </a>
        </div>
      </div>
    </section>
  );
}
