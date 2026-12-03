"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { placeOrder } from "@/app/actions/order";
import { formatARS, unitPrice, type PaymentMethod } from "@/lib/pricing";
import type { CatalogProduct, StoreSettings } from "@/lib/types";
import { useCart, type CartItem } from "./CartProvider";
import { QtyStepper } from "./QtyStepper";
import { WhatsAppIcon } from "../WhatsAppIcon";

const field =
  "w-full border border-hierro/25 bg-crema px-4 py-3 text-hierro placeholder:text-grafito/60 focus:border-oxido focus:outline-none";
const legend = "text-xs font-semibold uppercase tracking-[0.16em] text-hierro";

export function CheckoutForm({ catalog, settings }: { catalog: CatalogProduct[]; settings: StoreSettings }) {
  const { items, ready, setQty, remove, replace, clear } = useCart();
  const [delivery, setDelivery] = useState<"retiro" | "envio">("retiro");
  const [payment, setPayment] = useState<PaymentMethod>("efectivo");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState<{ orderId: number | null; waUrl: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const reconciled = useRef(false);

  // Sincroniza el carrito guardado con precios y stock actuales.
  useEffect(() => {
    if (!ready || reconciled.current) return;
    reconciled.current = true;
    let changed = false;
    const next: CartItem[] = [];
    for (const it of items) {
      const p = catalog.find((x) => x.variants.some((v) => v.id === it.variantId));
      const v = p?.variants.find((x) => x.id === it.variantId);
      if (!p || !v) {
        changed = true;
        continue;
      }
      const qty = v.stock === null ? it.qty : Math.min(it.qty, v.stock);
      if (qty !== it.qty || v.cash !== it.cash) changed = true;
      next.push({ ...it, name: p.name, label: v.label, cash: v.cash, max: v.stock, qty });
    }
    if (changed) {
      replace(next);
      setNotice("Actualizamos tu carrito con los precios y el stock disponibles hoy.");
    }
  }, [ready, items, catalog, replace]);

  const shipping = delivery === "envio" ? settings.shippingCost : 0;
  const subtotal = items.reduce((s, i) => s + unitPrice(i.cash, payment) * i.qty, 0);
  const total = subtotal + shipping;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await placeOrder({
        items: items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
        name: String(fd.get("name") ?? ""),
        phone: String(fd.get("phone") ?? ""),
        address: String(fd.get("address") ?? ""),
        notes: String(fd.get("notes") ?? ""),
        website: String(fd.get("website") ?? ""),
        delivery,
        payment,
      });
      if (res.ok) {
        clear();
        setDone({ orderId: res.orderId, waUrl: res.waUrl });
        window.scrollTo({ top: 0, behavior: "smooth" });
        setTimeout(() => {
          window.location.href = res.waUrl;
        }, 1200);
      } else {
        setError(res.error);
        for (const s of res.stockIssues ?? []) {
          if (s.available > 0) setQty(s.variantId, s.available);
          else remove(s.variantId);
        }
      }
    });
  }

  if (done) {
    return (
      <div className="mt-10 max-w-xl border border-oxido bg-ceniza p-8">
        <p className="font-serif text-3xl italic text-oxido">¡Gracias por tu compra!</p>
        {done.orderId && (
          <p className="display mt-2 text-4xl font-extrabold text-hierro">Pedido #{done.orderId}</p>
        )}
        <p className="mt-4 text-grafito">
          Te estamos llevando a WhatsApp con el detalle del pedido. <b>Envianos ese mensaje</b> para confirmar el pago y
          coordinar la entrega.
        </p>
        <a
          href={done.waUrl}
          className="mt-6 inline-flex items-center gap-2 bg-[#25D366] px-5 py-3 font-semibold text-white hover:brightness-95"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Enviar pedido por WhatsApp
        </a>
        <div className="mt-6">
          <Link href="/#catalogo" className="text-sm font-semibold text-grafito underline underline-offset-4 hover:text-oxido">
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  if (!ready) return <p className="mt-10 text-grafito">Cargando tu carrito…</p>;

  if (items.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-start gap-4">
        <p className="font-serif text-2xl italic text-grafito">Tu carrito está vacío.</p>
        <Link href="/#catalogo" className="bg-oxido px-5 py-3 text-sm font-semibold text-ceniza hover:bg-oxido-profundo">
          Ver el catálogo
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
      <div className="flex flex-col gap-8">
        {notice && <p className="border-l-4 border-cobre bg-ceniza px-4 py-3 text-sm text-hierro">{notice}</p>}

        <fieldset className="flex flex-col gap-3">
          <legend className={legend}>1 · Tus datos</legend>
          <input name="name" required minLength={2} maxLength={80} autoComplete="name" placeholder="Nombre y apellido" className={field} />
          <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="Teléfono / WhatsApp" className={field} />
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className={legend}>2 · Entrega</legend>
          <Option checked={delivery === "retiro"} onChange={() => setDelivery("retiro")} title="Retiro en el taller" right="Gratis">
            {settings.pickupNote}
          </Option>
          {settings.shippingEnabled && (
            <Option
              checked={delivery === "envio"}
              onChange={() => setDelivery("envio")}
              title="Envío a domicilio · Córdoba Capital"
              right={settings.shippingCost ? formatARS(settings.shippingCost) : "A coordinar"}
            >
              Te lo llevamos a tu casa dentro de Córdoba Capital.
            </Option>
          )}
          {delivery === "envio" && (
            <input name="address" required minLength={5} maxLength={200} autoComplete="street-address" placeholder="Calle, número, barrio" className={field} />
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className={legend}>3 · Forma de pago</legend>
          <Option checked={payment === "efectivo"} onChange={() => setPayment("efectivo")} title="Efectivo" right="10% OFF">
            Pagás al retirar o al recibir.
          </Option>
          <Option checked={payment === "lista"} onChange={() => setPayment("lista")} title="Transferencia / Mercado Pago" right="Precio de lista">
            Te pasamos los datos por WhatsApp.
          </Option>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className={legend}>4 · Notas (opcional)</legend>
          <textarea name="notes" maxLength={500} rows={3} placeholder="¿Es para regalo? ¿Algún horario de entrega?" className={field} />
        </fieldset>
      </div>

      <aside className="h-fit border border-arena bg-ceniza p-6 lg:sticky lg:top-28">
        <h2 className="display text-3xl font-extrabold text-hierro">Tu pedido</h2>
        <ul className="mt-4 divide-y divide-hierro/10">
          {items.map((i) => (
            <li key={i.variantId} className="flex gap-3 py-3">
              <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-arena">
                {i.image && <Image src={i.image} alt={i.name} fill sizes="56px" className="object-cover" />}
              </div>
              <div className="flex flex-1 flex-col gap-1">
                <p className="text-sm font-semibold leading-tight text-hierro">
                  {i.name}
                  {i.label && <span className="font-normal text-grafito"> · {i.label}</span>}
                </p>
                <div className="flex items-center justify-between">
                  <QtyStepper small value={i.qty} max={i.max} onChange={(n) => setQty(i.variantId, n)} />
                  <span className="text-sm font-semibold text-hierro">{formatARS(unitPrice(i.cash, payment) * i.qty)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <dl className="mt-4 flex flex-col gap-1 border-t border-hierro/10 pt-4 text-sm">
          <div className="flex justify-between text-grafito">
            <dt>Subtotal {payment === "efectivo" ? "(efectivo)" : "(lista)"}</dt>
            <dd>{formatARS(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-grafito">
            <dt>Envío</dt>
            <dd>{delivery === "retiro" ? "Gratis" : shipping ? formatARS(shipping) : "A coordinar"}</dd>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-hierro">Total</dt>
            <dd className="font-serif text-3xl italic text-oxido">{formatARS(total)}</dd>
          </div>
        </dl>

        {error && <p role="alert" className="mt-4 border-l-4 border-rojo bg-crema px-3 py-2 text-sm text-rojo">{error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="mt-5 flex w-full items-center justify-center gap-2 bg-oxido px-4 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-ceniza hover:bg-oxido-profundo disabled:opacity-60"
        >
          <WhatsAppIcon className="h-4 w-4" />
          {pending ? "Enviando…" : "Confirmar pedido"}
        </button>
        <p className="mt-3 text-xs leading-relaxed text-grafito">
          Al confirmar reservamos el stock y te llevamos a WhatsApp con el detalle para coordinar el pago y la entrega.
        </p>
      </aside>
    </form>
  );
}

function Option({
  checked,
  onChange,
  title,
  right,
  children,
}: {
  checked: boolean;
  onChange: () => void;
  title: string;
  right: string;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`flex cursor-pointer gap-3 border px-4 py-3 transition-colors ${
        checked ? "border-oxido bg-crema" : "border-hierro/20 hover:border-cobre"
      }`}
    >
      <input type="radio" checked={checked} onChange={onChange} className="mt-1 accent-[#a0461e]" />
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="font-semibold text-hierro">{title}</span>
          <span className="text-sm font-semibold text-oxido">{right}</span>
        </span>
        <span className="text-sm text-grafito">{children}</span>
      </span>
    </label>
  );
}
