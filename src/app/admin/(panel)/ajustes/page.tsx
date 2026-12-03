import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/supabase";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { NoDb } from "@/components/admin/NoDb";

export default function AjustesPage() {
  return (
    <>
      <h1 className="display text-4xl font-extrabold">Envío y retiro</h1>
      <Suspense fallback={<p className="mt-6 text-grafito">Cargando…</p>}>
        <Content />
      </Suspense>
    </>
  );
}

async function Content() {
  await requireAdmin();
  const c = db();
  if (!c) return <NoDb />;
  const { data } = await c.from("settings").select("*").eq("id", 1).single();
  return (
    <SettingsForm
      initial={{
        shipping_enabled: data?.shipping_enabled ?? true,
        shipping_cost: data?.shipping_cost ?? 0,
        pickup_note: data?.pickup_note ?? "",
      }}
    />
  );
}
