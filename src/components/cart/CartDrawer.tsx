"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { formatARS, listPrice } from "@/lib/pricing";
import { useCart } from "./CartProvider";
import { QtyStepper } from "./QtyStepper";
import { CartIcon } from "./CartButton";

export function CartDrawer() {
  const { items, open, setOpen, setQty, remove, subtotalCash, count } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, setOpen]);

  return (
    <div className={`fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`} inert={!open}>
      <div
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-hierro/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-label="Carrito de compras"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-crema shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-hierro/10 px-6 py-5">
          <h2 className="display text-3xl font-extrabold text-hierro">
            Tu carrito {count > 0 && <span className="text-oxido">({count})</span>}
          </h2>
          <button onClick={() => setOpen(false)} aria-label="Cerrar carrito" className="h-9 w-9 text-2xl text-hierro hover:text-oxido">
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <CartIcon className="h-12 w-12 text-arena" />
            <p className="font-serif text-2xl italic text-grafito">Tu carrito está vacío</p>
            <button
              onClick={() => setOpen(false)}
              className="bg-oxido px-5 py-2.5 text-sm font-semibold text-ceniza hover:bg-oxido-profundo"
            >
              Ver el catálogo
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-hierro/10 overflow-y-auto px-6">
              {items.map((i) => (
                <li key={i.variantId} className="flex gap-4 py-4">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-arena">
                    {i.image && <Image src={i.image} alt={i.name} fill sizes="80px" className="object-cover" />}
                  </div>
                  <div className="flex flex-1 flex-col gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold leading-tight text-hierro">{i.name}</p>
                        {i.label && <p className="text-xs uppercase tracking-[0.12em] text-grafito">{i.label}</p>}
                      </div>
                      <button onClick={() => remove(i.variantId)} className="text-xs text-grafito underline hover:text-rojo">
                        Quitar
                      </button>
                    </div>
                    <p className="text-sm text-grafito">
                      <span className="font-semibold text-oxido">{formatARS(i.cash)}</span> efectivo ·{" "}
                      {formatARS(listPrice(i.cash))} lista
                    </p>
                    <div className="mt-auto flex items-center justify-between">
                      <QtyStepper small value={i.qty} max={i.max} onChange={(n) => setQty(i.variantId, n)} />
                      {i.max !== null && i.qty >= i.max && (
                        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-rojo">Máximo disponible</span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-hierro/10 bg-ceniza px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-oxido-profundo">Total efectivo</span>
                <span className="font-serif text-3xl italic text-oxido">{formatARS(subtotalCash)}</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between text-sm text-grafito">
                <span>Precio de lista</span>
                <span>{formatARS(items.reduce((s, i) => s + listPrice(i.cash) * i.qty, 0))}</span>
              </div>
              <p className="mt-2 text-xs text-grafito">El envío se calcula en el siguiente paso.</p>
              <Link
                href="/checkout"
                onClick={() => setOpen(false)}
                className="mt-4 flex w-full items-center justify-center bg-oxido px-4 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-ceniza hover:bg-oxido-profundo"
              >
                Finalizar compra
              </Link>
              <button
                onClick={() => setOpen(false)}
                className="mt-2 w-full py-2 text-sm font-semibold text-grafito underline-offset-4 hover:text-oxido hover:underline"
              >
                Seguir comprando
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
