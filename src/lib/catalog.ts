import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./supabase";
import { products as staticProducts } from "@/data/products";
import type { CatalogProduct, StoreSettings } from "./types";

export const CATALOG_TAG = "catalog";
export const SETTINGS_TAG = "settings";

type ProductRow = {
  id: string;
  name: string;
  description: string;
  category: string;
  images: string[];
  featured: boolean;
  variants: { id: string; label: string | null; cash: number; stock: number; sort: number }[];
};

function fromStatic(): CatalogProduct[] {
  return staticProducts.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    category: p.category,
    images: p.images,
    featured: !!p.featured,
    variants: p.variants.map((v, i) => ({
      id: `${p.id}--${i}`,
      label: v.label ?? null,
      cash: v.cash,
      stock: p.sinStock ? 0 : null,
    })),
  }));
}

/** Catálogo público (productos activos con sus variantes y stock). */
export async function getCatalog(): Promise<CatalogProduct[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");

  const supa = db();
  if (!supa) return fromStatic();

  const { data, error } = await supa
    .from("products")
    .select("id,name,description,category,images,featured,variants(id,label,cash,stock,sort)")
    .eq("active", true)
    .order("sort")
    .order("created_at");
  if (error) {
    console.error("getCatalog", error);
    return fromStatic();
  }
  return (data as ProductRow[]).map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    category: p.category,
    images: p.images ?? [],
    featured: p.featured,
    variants: [...(p.variants ?? [])]
      .sort((a, b) => a.sort - b.sort)
      .map((v) => ({ id: v.id, label: v.label, cash: v.cash, stock: v.stock })),
  }));
}

const DEFAULT_SETTINGS: StoreSettings = {
  shippingEnabled: true,
  shippingCost: 0,
  pickupNote: "Retiro sin cargo en nuestro taller (Córdoba). Te pasamos la dirección por WhatsApp.",
};

export async function getSettings(): Promise<StoreSettings> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("minutes");

  const supa = db();
  if (!supa) return DEFAULT_SETTINGS;
  const { data, error } = await supa.from("settings").select("*").eq("id", 1).single();
  if (error || !data) return DEFAULT_SETTINGS;
  return {
    shippingEnabled: data.shipping_enabled,
    shippingCost: data.shipping_cost,
    pickupNote: data.pickup_note,
  };
}
