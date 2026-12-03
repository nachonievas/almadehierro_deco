"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { db, PHOTOS_BUCKET } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";
import { ADMIN_COOKIE, createSessionToken, passwordMatches } from "@/lib/session";
import { CATALOG_TAG, SETTINGS_TAG } from "@/lib/catalog";

type Result = { ok: true } | { ok: false; error: string };

function supa() {
  const c = db();
  if (!c) throw new Error("Supabase no está configurado (faltan SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).");
  return c;
}

// ---------- Sesión ----------
export async function login(_: unknown, formData: FormData): Promise<{ error?: string }> {
  const password = String(formData.get("password") ?? "");
  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SECRET)
    return { error: "Falta configurar ADMIN_PASSWORD y ADMIN_SECRET en Vercel." };
  if (!(await passwordMatches(password))) {
    await new Promise((r) => setTimeout(r, 800)); // frena intentos por fuerza bruta
    return { error: "Contraseña incorrecta." };
  }
  const { value, maxAge } = await createSessionToken();
  (await cookies()).set(ADMIN_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  redirect("/admin/pedidos");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

// ---------- Stock rápido ----------
export async function updateStock(variantId: string, stock: number): Promise<Result> {
  await requireAdmin();
  const n = Math.floor(Number(stock));
  if (!(n >= 0 && n <= 100000)) return { ok: false, error: "Stock inválido" };
  const { error } = await supa().from("variants").update({ stock: n }).eq("id", variantId);
  if (error) return { ok: false, error: error.message };
  updateTag(CATALOG_TAG);
  return { ok: true };
}

export async function toggleActive(productId: string, active: boolean): Promise<Result> {
  await requireAdmin();
  const { error } = await supa().from("products").update({ active }).eq("id", productId);
  if (error) return { ok: false, error: error.message };
  updateTag(CATALOG_TAG);
  return { ok: true };
}

// ---------- Productos ----------
export type ProductPayload = {
  id: string | null; // null = nuevo
  name: string;
  description: string;
  category: string;
  featured: boolean;
  active: boolean;
  images: string[];
  variants: { id: string | null; label: string; cash: number; stock: number }[];
};

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "producto";

export async function saveProduct(p: ProductPayload): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  await requireAdmin();
  const c = supa();

  const name = String(p.name ?? "").trim().slice(0, 120);
  if (name.length < 2) return { ok: false, error: "Poné un nombre." };
  const variants = (p.variants ?? []).map((v, i) => ({
    id: v.id,
    label: String(v.label ?? "").trim().slice(0, 60) || null,
    cash: Math.round(Number(v.cash)),
    stock: Math.floor(Number(v.stock)),
    sort: i,
  }));
  for (const v of variants) {
    if (!(v.cash >= 0)) return { ok: false, error: "Revisá los precios." };
    if (!(v.stock >= 0)) return { ok: false, error: "Revisá el stock." };
  }
  if (variants.length > 1 && variants.some((v) => !v.label))
    return { ok: false, error: "Si hay más de una variante, cada una necesita un nombre (ej: Chica, Grande)." };

  let id = p.id;
  if (!id) {
    const base = slugify(name);
    id = base;
    for (let n = 2; ; n++) {
      const { data } = await c.from("products").select("id").eq("id", id).maybeSingle();
      if (!data) break;
      id = `${base}-${n}`;
    }
  }

  const row = {
    id,
    name,
    description: String(p.description ?? "").trim().slice(0, 1000),
    category: String(p.category ?? "").trim().slice(0, 40) || "Deco",
    featured: !!p.featured,
    active: !!p.active,
    images: (p.images ?? []).filter((u) => typeof u === "string" && u).slice(0, 12),
  };
  const { error: e1 } = p.id
    ? await c.from("products").update(row).eq("id", id)
    : await c.from("products").insert({ ...row, sort: 999 });
  if (e1) return { ok: false, error: e1.message };

  const { data: existing } = await c.from("variants").select("id").eq("product_id", id);
  const keep = new Set(variants.filter((v) => v.id).map((v) => v.id));
  const toDelete = (existing ?? []).map((v) => v.id).filter((vid) => !keep.has(vid));
  if (toDelete.length) {
    const { error } = await c.from("variants").delete().in("id", toDelete);
    if (error) return { ok: false, error: error.message };
  }
  for (const v of variants) {
    const data = { product_id: id, label: v.label, cash: v.cash, stock: v.stock, sort: v.sort };
    const { error } = v.id
      ? await c.from("variants").update(data).eq("id", v.id).eq("product_id", id)
      : await c.from("variants").insert(data);
    if (error) return { ok: false, error: error.message };
  }

  updateTag(CATALOG_TAG);
  return { ok: true, id };
}

export async function deleteProduct(id: string): Promise<Result> {
  await requireAdmin();
  const { error } = await supa().from("products").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  updateTag(CATALOG_TAG);
  return { ok: true };
}

export async function uploadImage(formData: FormData): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  await requireAdmin();
  const file = formData.get("file");
  const productId = slugify(String(formData.get("productId") ?? "nuevo"));
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "No llegó la foto." };
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return { ok: false, error: "Formato no soportado (usá JPG, PNG o WEBP)." };
  if (file.size > 4 * 1024 * 1024) return { ok: false, error: "La foto pesa más de 4 MB." };
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${productId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const c = supa();
  const { error } = await c.storage.from(PHOTOS_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (error) return { ok: false, error: error.message };
  const { data } = c.storage.from(PHOTOS_BUCKET).getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}

// ---------- Pedidos ----------
const STATUSES = ["pendiente", "confirmado", "entregado", "cancelado"] as const;
export type OrderStatus = (typeof STATUSES)[number];

export async function setOrderStatus(orderId: number, status: OrderStatus): Promise<Result> {
  await requireAdmin();
  if (!STATUSES.includes(status)) return { ok: false, error: "Estado inválido" };
  const c = supa();
  const { data: order } = await c.from("orders").select("status").eq("id", orderId).single();
  if (!order) return { ok: false, error: "Pedido no encontrado" };
  if (order.status === "cancelado")
    return { ok: false, error: "Un pedido cancelado no se puede reactivar (el stock ya se devolvió). Cargalo de nuevo." };
  const { error } =
    status === "cancelado"
      ? await c.rpc("cancel_order", { o: orderId })
      : await c.from("orders").update({ status }).eq("id", orderId);
  if (error) return { ok: false, error: error.message };
  if (status === "cancelado") updateTag(CATALOG_TAG);
  return { ok: true };
}

// ---------- Ajustes ----------
export async function saveSettings(_: unknown, formData: FormData): Promise<{ ok?: boolean; error?: string }> {
  await requireAdmin();
  const cost = Math.round(Number(formData.get("shipping_cost") ?? 0));
  if (!(cost >= 0)) return { error: "Costo de envío inválido." };
  const { error } = await supa()
    .from("settings")
    .update({
      shipping_enabled: formData.get("shipping_enabled") === "on",
      shipping_cost: cost,
      pickup_note: String(formData.get("pickup_note") ?? "").trim().slice(0, 300),
    })
    .eq("id", 1);
  if (error) return { error: error.message };
  updateTag(SETTINGS_TAG);
  return { ok: true };
}
