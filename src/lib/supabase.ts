import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cliente con la service_role key: SOLO se usa en el servidor.
// Si faltan las variables de entorno la tienda funciona con el catálogo
// estático de src/data/products.ts (sin stock ni pedidos guardados).
let client: SupabaseClient | null | undefined;

export function db(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return client;
}

export const PHOTOS_BUCKET = "productos";
