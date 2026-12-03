import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/supabase";
import { formatARS } from "@/lib/pricing";
import { StockEditor, ActiveToggle } from "@/components/admin/StockEditor";
import { NoDb } from "@/components/admin/NoDb";

export default function ProductosPage() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-4xl font-extrabold">Productos y stock</h1>
        <Link href="/admin/productos/nuevo" className="bg-oxido px-4 py-2.5 text-sm font-semibold text-ceniza hover:bg-oxido-profundo">
          + Nuevo producto
        </Link>
      </div>
      <Suspense fallback={<p className="mt-6 text-grafito">Cargando productos…</p>}>
        <List />
      </Suspense>
    </>
  );
}

type Row = {
  id: string;
  name: string;
  category: string;
  images: string[];
  active: boolean;
  variants: { id: string; label: string | null; cash: number; stock: number; sort: number }[];
};

async function List() {
  await requireAdmin();
  const c = db();
  if (!c) return <NoDb />;
  const { data, error } = await c
    .from("products")
    .select("id,name,category,images,active,variants(id,label,cash,stock,sort)")
    .order("sort")
    .order("created_at");
  if (error) return <p className="mt-6 text-rojo">Error: {error.message}</p>;
  const rows = (data ?? []) as Row[];
  const lowStock = rows.flatMap((p) => p.variants.filter((v) => v.stock <= 1 && p.active)).length;

  return (
    <>
      <p className="mt-2 text-sm text-grafito">
        Cambiá el stock y tocá <b>Guardar</b>. Cuando llega a 0 el producto aparece como &quot;Sin stock&quot; en la tienda.
        {lowStock > 0 && <span className="ml-1 font-semibold text-rojo">{lowStock} variante(s) con stock 0 o 1.</span>}
      </p>
      <ul className="mt-6 flex flex-col gap-3">
        {rows.map((p) => (
          <li key={p.id} className={`flex flex-col gap-4 border border-arena bg-crema p-4 sm:flex-row sm:items-center ${p.active ? "" : "opacity-60"}`}>
            <div className="flex flex-1 items-center gap-4">
              <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-arena">
                {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="56px" className="object-cover" />}
              </div>
              <div className="min-w-0">
                <Link href={`/admin/productos/${p.id}`} className="font-semibold hover:text-oxido hover:underline">
                  {p.name}
                </Link>
                <p className="text-xs uppercase tracking-[0.12em] text-grafito">{p.category}</p>
                <ActiveToggle productId={p.id} active={p.active} />
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:w-[420px]">
              {p.variants.length === 0 && <p className="text-sm text-grafito">Sin variantes · se muestra &quot;Consultar&quot;.</p>}
              {[...p.variants]
                .sort((a, b) => a.sort - b.sort)
                .map((v) => (
                  <div key={v.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 flex-1 truncate">
                      {v.label ?? "Única"} · <span className="text-grafito">{formatARS(v.cash)} efvo.</span>
                    </span>
                    <StockEditor variantId={v.id} stock={v.stock} />
                  </div>
                ))}
            </div>
            <Link href={`/admin/productos/${p.id}`} className="self-start border border-hierro/20 px-3 py-2 text-sm font-semibold hover:border-oxido sm:self-center">
              Editar
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
