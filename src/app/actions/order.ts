"use server";

import { updateTag } from "next/cache";
import { db } from "@/lib/supabase";
import { CATALOG_TAG, getCatalog, getSettings } from "@/lib/catalog";
import { formatARS, unitPrice, type PaymentMethod } from "@/lib/pricing";
import { site, waLink } from "@/config/site";

export type OrderInput = {
  items: { variantId: string; qty: number }[];
  name: string;
  phone: string;
  delivery: "retiro" | "envio";
  address?: string;
  notes?: string;
  payment: PaymentMethod;
  website?: string; // honeypot anti-bots: debe venir vacío
};

export type OrderResult =
  | { ok: true; orderId: number | null; waUrl: string }
  | {
      ok: false;
      error: string;
      stockIssues?: { variantId: string; available: number }[];
    };

type Line = { name: string; label: string | null; qty: number; unit: number };

const clean = (s: unknown, max: number) =>
  typeof s === "string" ? s.replace(/\s+/g, " ").trim().slice(0, max) : "";

export async function placeOrder(raw: OrderInput): Promise<OrderResult> {
  if (raw?.website) return { ok: false, error: "No se pudo enviar el pedido." };

  const name = clean(raw.name, 80);
  const phone = clean(raw.phone, 30);
  const address = clean(raw.address, 200);
  const notes = clean(raw.notes, 500);
  const delivery = raw.delivery === "envio" ? "envio" : "retiro";
  const payment: PaymentMethod = raw.payment === "lista" ? "lista" : "efectivo";

  if (name.length < 2) return { ok: false, error: "Ingresá tu nombre." };
  if (phone.replace(/\D/g, "").length < 8) return { ok: false, error: "Ingresá un teléfono válido." };
  if (delivery === "envio" && address.length < 5) return { ok: false, error: "Ingresá la dirección de envío." };

  // Unificar ítems repetidos y validar cantidades
  const merged = new Map<string, number>();
  for (const it of Array.isArray(raw.items) ? raw.items : []) {
    const qty = Math.floor(Number(it?.qty));
    if (typeof it?.variantId !== "string" || !(qty >= 1 && qty <= 99)) continue;
    merged.set(it.variantId, Math.min(99, (merged.get(it.variantId) ?? 0) + qty));
  }
  if (merged.size === 0 || merged.size > 40) return { ok: false, error: "Tu carrito está vacío." };

  const settings = await getSettings();
  if (delivery === "envio" && !settings.shippingEnabled)
    return { ok: false, error: "El envío no está disponible en este momento. Elegí retiro en el taller." };

  const supa = db();
  let orderId: number | null = null;
  let lines: Line[] = [];
  let shipping = delivery === "envio" ? settings.shippingCost : 0;

  if (supa) {
    const { data, error } = await supa.rpc("create_order", {
      p: {
        customer_name: name,
        phone,
        delivery,
        address: delivery === "envio" ? address : null,
        notes: notes || null,
        payment,
        items: [...merged].map(([variant_id, qty]) => ({ variant_id, qty })),
      },
    });

    if (error) {
      const msg = error.message ?? "";
      const sin = msg.match(/SIN_STOCK:([0-9a-f-]+):(\d+)/);
      const nd = msg.match(/NO_DISPONIBLE:([0-9a-f-]+)/);
      if (sin || nd) {
        updateTag(CATALOG_TAG);
        return {
          ok: false,
          error: "Uno de los productos ya no tiene stock suficiente. Actualizamos tu carrito.",
          stockIssues: [sin ? { variantId: sin[1], available: Number(sin[2]) } : { variantId: nd![1], available: 0 }],
        };
      }
      if (msg.includes("ENVIO_NO_DISPONIBLE"))
        return { ok: false, error: "El envío no está disponible. Elegí retiro en el taller." };
      if (/invalid input syntax for type uuid/.test(msg))
        return { ok: false, error: "Tu carrito tiene productos que ya no existen. Vaciá el carrito y volvé a agregarlos." };
      console.error("placeOrder", error);
      return { ok: false, error: "No pudimos registrar el pedido. Probá de nuevo o escribinos por WhatsApp." };
    }

    orderId = Number(data);
    const { data: items } = await supa
      .from("order_items")
      .select("product_name,variant_label,unit_price,qty")
      .eq("order_id", orderId)
      .order("id");
    const { data: order } = await supa.from("orders").select("shipping_cost").eq("id", orderId).single();
    lines = (items ?? []).map((i) => ({ name: i.product_name, label: i.variant_label, qty: i.qty, unit: i.unit_price }));
    shipping = order?.shipping_cost ?? shipping;
    updateTag(CATALOG_TAG);
  } else {
    // Sin base de datos: precios del catálogo estático, sin descontar stock.
    const catalog = await getCatalog();
    for (const [variantId, qty] of merged) {
      for (const p of catalog) {
        const v = p.variants.find((x) => x.id === variantId);
        if (v) {
          if (v.stock === 0) return { ok: false, error: `"${p.name}" está sin stock.`, stockIssues: [{ variantId, available: 0 }] };
          lines.push({ name: p.name, label: v.label, qty, unit: unitPrice(v.cash, payment) });
        }
      }
    }
    if (lines.length === 0) return { ok: false, error: "Tu carrito está vacío." };
  }

  const subtotal = lines.reduce((s, l) => s + l.unit * l.qty, 0);
  const text = [
    `Hola ${site.name}! ${orderId ? `Hice el pedido *#${orderId}* en la web:` : "Quiero hacer este pedido:"}`,
    "",
    ...lines.map((l) => `• ${l.qty} × ${l.name}${l.label ? ` (${l.label})` : ""} — ${formatARS(l.unit * l.qty)}`),
    "",
    `Subtotal: ${formatARS(subtotal)}`,
    delivery === "envio"
      ? `Envío Córdoba Capital: ${shipping ? formatARS(shipping) : "a coordinar"}`
      : "Retiro en el taller (sin cargo)",
    `*Total: ${formatARS(subtotal + shipping)}* · ${payment === "efectivo" ? "pago en efectivo (10% OFF)" : "transferencia / Mercado Pago (precio de lista)"}`,
    "",
    `Nombre: ${name}`,
    `Tel: ${phone}`,
    ...(delivery === "envio" ? [`Dirección: ${address}`] : []),
    ...(notes ? [`Notas: ${notes}`] : []),
  ].join("\n");

  return { ok: true, orderId, waUrl: waLink(text) };
}
