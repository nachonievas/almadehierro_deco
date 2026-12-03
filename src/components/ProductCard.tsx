"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { site, waLink } from "@/config/site";
import { listPrice, formatARS } from "@/lib/pricing";
import { inStock, productAvailable, type CatalogProduct } from "@/lib/types";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { GiftIcon } from "./Navidad";
import { useCart } from "./cart/CartProvider";
import { CartIcon } from "./cart/CartButton";

export function ProductCard({ product }: { product: CatalogProduct }) {
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const images = product.images.filter(Boolean);
  const multi = images.length > 1;
  const sinStock = product.variants.length > 0 && !productAvailable(product);
  const hasPrice = product.variants.length > 0 && !sinStock;
  const multiVariant = product.variants.length > 1;
  const [selected, setSelected] = useState(() =>
    Math.max(0, product.variants.findIndex(inStock))
  );
  const variant = product.variants[selected];
  const { add, items } = useCart();
  const inCart = variant ? items.find((i) => i.variantId === variant.id)?.qty ?? 0 : 0;
  const remaining = variant?.stock == null ? null : variant.stock - inCart;
  const canAdd = !!variant && inStock(variant) && (remaining === null || remaining > 0);

  function addToCart() {
    if (!variant || !canAdd) return;
    add({
      variantId: variant.id,
      productId: product.id,
      name: product.name,
      label: variant.label,
      cash: variant.cash,
      image: images[0] ?? null,
      max: variant.stock,
    });
  }

  function scrollTo(i: number) {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(i, images.length - 1));
    track.scrollTo({ left: track.clientWidth * clamped, behavior: "smooth" });
    setActive(clamped);
  }

  function onScroll() {
    const track = trackRef.current;
    if (!track) return;
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i !== active) setActive(i);
  }

  const priceSummary = hasPrice
    ? product.variants
        .map(
          (v) =>
            `${v.label ? v.label + " " : ""}${formatARS(listPrice(v.cash))} (efectivo ${formatARS(v.cash)})`
        )
        .join(", ")
    : "a consultar";

  const msg = sinStock
    ? `Hola ${site.name}! Vi que "${product.name}" está sin stock. ¿Cuándo vuelve a estar disponible?`
    : site.navidad
    ? `Hola ${site.name}! Quiero "${product.name}" para regalar en Navidad (${priceSummary}). ¿Está disponible?`
    : `Hola ${site.name}! Me interesa "${product.name}" (${priceSummary}). ¿Me pasás más info?`;

  return (
    <article
      id={`p-${product.id}`}
      className="group flex scroll-mt-28 flex-col bg-ceniza border border-arena transition-colors hover:border-oxido target:border-rojo target:ring-2 target:ring-rojo/40"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-arena">
        {images.length ? (
          <div
            ref={trackRef}
            onScroll={onScroll}
            className="flex h-full w-full snap-x snap-mandatory overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((img, i) => (
              <div key={img} className="relative h-full w-full shrink-0 snap-center">
                <Image
                  src={img}
                  alt={`${product.name} — foto ${i + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className={`object-cover ${sinStock ? "opacity-60 grayscale" : ""}`}
                  draggable={false}
                />
              </div>
            ))}
          </div>
        ) : (
          <Placeholder />
        )}

        <span className="pointer-events-none absolute left-0 top-4 bg-hierro px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-ceniza">
          {product.category}
        </span>

        {sinStock && (
          <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-6 border-2 border-hierro bg-ceniza/90 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.2em] text-hierro">
            Sin stock
          </span>
        )}

        {site.navidad && product.featured && !sinStock && (
          <span className="pointer-events-none absolute right-0 top-4 inline-flex items-center gap-1.5 bg-rojo px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ceniza">
            <GiftIcon className="h-3.5 w-3.5" />
            Ideal para regalar
          </span>
        )}

        {multi && (
          <>
            {/* Flechas (desktop / click) */}
            <button
              onClick={() => scrollTo(active - 1)}
              disabled={active === 0}
              aria-label="Foto anterior"
              className="absolute left-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-hierro/70 text-ceniza transition-opacity hover:bg-hierro disabled:opacity-0 sm:flex"
            >
              ‹
            </button>
            <button
              onClick={() => scrollTo(active + 1)}
              disabled={active === images.length - 1}
              aria-label="Foto siguiente"
              className="absolute right-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-hierro/70 text-ceniza transition-opacity hover:bg-hierro disabled:opacity-0 sm:flex"
            >
              ›
            </button>

            {/* Puntos */}
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
              {images.map((img, i) => (
                <button
                  key={img}
                  onClick={() => scrollTo(i)}
                  aria-label={`Ver foto ${i + 1}`}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    i === active ? "bg-oxido" : "bg-ceniza/70 hover:bg-cobre"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="display text-2xl font-extrabold text-hierro">
          {product.name}
        </h3>
        <p className="flex-1 text-sm leading-relaxed text-grafito">
          {product.description}
        </p>

        <div className="pt-1">
          {hasPrice ? (
            <div className="flex flex-col gap-3">
              {product.variants.map((v, i) => {
                const agotada = !inStock(v);
                const isSel = multiVariant && i === selected;
                return (
                  <button
                    type="button"
                    key={v.id}
                    disabled={!multiVariant || agotada}
                    onClick={() => setSelected(i)}
                    aria-pressed={multiVariant ? isSel : undefined}
                    className={`flex flex-col gap-1 text-left ${
                      multiVariant ? "border px-3 py-2 transition-colors" : ""
                    } ${
                      isSel ? "border-oxido bg-crema" : multiVariant ? "border-arena hover:border-cobre" : ""
                    } ${agotada ? "opacity-50" : ""} disabled:cursor-default`}
                  >
                    {(v.label || agotada) && (
                      <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.12em] text-hierro">
                        {v.label}
                        {agotada ? (
                          <span className="text-rojo">Sin stock</span>
                        ) : v.stock !== null && v.stock <= 3 ? (
                          <span className="normal-case tracking-normal text-rojo">
                            {v.stock === 1 ? "¡Última unidad!" : `¡Últimas ${v.stock}!`}
                          </span>
                        ) : null}
                      </span>
                    )}
                    <div className="flex w-full items-baseline justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-grafito">
                        Lista de precio
                      </span>
                      <span className="font-serif text-2xl italic leading-none text-hierro">
                        {formatARS(listPrice(v.cash))}
                      </span>
                    </div>
                    <div className="flex w-full items-baseline justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-oxido-profundo">
                        Efectivo
                      </span>
                      <span className="font-serif text-2xl italic leading-none text-oxido">
                        {formatARS(v.cash)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : sinStock ? (
            <div className="flex flex-col gap-1">
              <span className="font-serif text-2xl italic text-grafito">Sin stock</span>
              <span className="text-xs text-grafito">Consultanos cuándo vuelve a estar disponible.</span>
            </div>
          ) : (
            <span className="font-serif text-2xl italic text-oxido">Consultar</span>
          )}
        </div>

        {hasPrice ? (
          <div className="mt-2 flex flex-col gap-2">
            <button
              type="button"
              onClick={addToCart}
              disabled={!canAdd}
              className="inline-flex items-center justify-center gap-2 bg-oxido px-4 py-2.5 text-sm font-semibold text-ceniza transition-colors hover:bg-oxido-profundo disabled:cursor-not-allowed disabled:bg-grafito/40"
            >
              <CartIcon className="h-4 w-4" />
              {canAdd
                ? `Agregar al carrito${multiVariant && variant?.label ? ` · ${variant.label}` : ""}`
                : "Ya tenés todo el stock en el carrito"}
            </button>
            <a
              href={waLink(msg)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 py-1 text-xs font-semibold text-grafito underline-offset-4 hover:text-oxido hover:underline"
            >
              {site.navidad ? <GiftIcon className="h-3.5 w-3.5" /> : <WhatsAppIcon className="h-3.5 w-3.5" />}
              {site.navidad ? "Consultar para regalar" : "Consultar por WhatsApp"}
            </a>
          </div>
        ) : (
          <a
            href={waLink(msg)}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
              sinStock
                ? "border border-grafito/40 text-grafito hover:border-oxido hover:text-oxido"
                : "bg-oxido text-ceniza hover:bg-oxido-profundo"
            }`}
          >
            <WhatsAppIcon className="h-4 w-4" />
            {sinStock ? "Consultar disponibilidad" : "Consultar por WhatsApp"}
          </a>
        )}
      </div>
    </article>
  );
}

function Placeholder() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <svg width="64" height="64" viewBox="0 0 150 150" aria-hidden="true" className="opacity-30">
        <circle cx="75" cy="75" r="60" fill="none" stroke="#1F1C1A" strokeWidth="2" />
        <circle cx="75" cy="75" r="34" fill="#1F1C1A" />
        <text
          x="75"
          y="90"
          textAnchor="middle"
          fontFamily="var(--font-serif), serif"
          fontStyle="italic"
          fontSize="40"
          fill="#F3EEE7"
        >
          A
        </text>
      </svg>
    </div>
  );
}
