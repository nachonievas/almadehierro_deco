import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/supabase";
import { formatARS } from "@/lib/pricing";
import { OrderActions } from "@/components/admin/OrderActions";
import { NoDb } from "@/components/admin/NoDb";
import type { OrderStatus } from "../../actions";

const FILTERS: { key: string; label: string }[] = [
  { key: "activos", label: "Pendientes y confirmados" },
  { key: "pendiente", label: "Pendientes" },
  { key: "confirmado", label: "Confirmados" },
  { key: "entregado", label: "Entregados" },
  { key: "cancelado", label: "Cancelados" },
  { key: "todos", label: "Todos" },
];

const STATUS_STYLE: Record<OrderStatus, string> = {
  pendiente: "bg-dorado/25 text-oxido-profundo",
  confirmado: "bg-pino/15 text-pino",
  entregado: "bg-hierro/10 text-grafito",
  cancelado: "bg-rojo/10 text-rojo line-through",
};

export default function PedidosPage({ searchParams }: PageProps<"/admin/pedidos">) {
  return (
    <>
      <h1 className="display text-4xl font-extrabold">Pedidos</h1>
      <Suspense fallback={<p className="mt-6 text-grafito">Cargando pedidos…</p>}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  );
}

type OrderRow = {
  id: number;
  created_at: string;
  customer_name: string;
  phone: string;
  delivery: "retiro" | "envio";
  address: string | null;
  notes: string | null;
  payment: "efectivo" | "lista";
  shipping_cost: number;
  subtotal: number;
  total: number;
  status: OrderStatus;
  order_items: { id: number; product_name: string; variant_label: string | null; unit_price: number; qty: number }[];
};

async function Orders({ searchParams }: { searchParams: PageProps<"/admin/pedidos">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const filter = typeof sp.estado === "string" ? sp.estado : "activos";
  const c = db();
  if (!c) return <NoDb />;

  let q = c.from("orders").select("*, order_items(*)").order("id", { ascending: false }).limit(200);
  if (filter === "activos") q = q.in("status", ["pendiente", "confirmado"]);
  else if (filter !== "todos") q = q.eq("status", filter);
  const { data, error } = await q;
  if (error) return <p className="mt-6 text-rojo">Error: {error.message}</p>;
  const orders = (data ?? []) as OrderRow[];

  const fmtDate = new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Cordoba",
    dateStyle: "short",
    timeStyle: "short",
  });

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={`/admin/pedidos?estado=${f.key}`}
            className={`px-3 py-1.5 text-sm font-semibold ${
              filter === f.key ? "bg-hierro text-ceniza" : "border border-hierro/20 hover:border-oxido"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="mt-10 font-serif text-2xl italic text-grafito">No hay pedidos en esta vista.</p>
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {orders.map((o) => {
            const phoneDigits = o.phone.replace(/\D/g, "");
            const wa = `https://wa.me/${phoneDigits.startsWith("54") ? phoneDigits : `549${phoneDigits.replace(/^0/, "")}`}`;
            return (
              <li key={o.id} className="flex flex-col gap-3 border border-arena bg-crema p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="display text-3xl font-extrabold">#{o.id}</p>
                    <p className="text-xs text-grafito">{fmtDate.format(new Date(o.created_at))}</p>
                  </div>
                  <span className={`px-2.5 py-1 text-xs font-bold uppercase tracking-[0.12em] ${STATUS_STYLE[o.status]}`}>
                    {o.status}
                  </span>
                </div>
                <div className="text-sm">
                  <p className="font-semibold">{o.customer_name}</p>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="text-oxido underline underline-offset-4">
                    {o.phone} · escribir por WhatsApp
                  </a>
                  <p className="mt-1 text-grafito">
                    {o.delivery === "envio" ? `Envío a: ${o.address}` : "Retira en el taller"} ·{" "}
                    {o.payment === "efectivo" ? "Efectivo" : "Transferencia / MP"}
                  </p>
                  {o.notes && <p className="mt-1 italic text-grafito">“{o.notes}”</p>}
                </div>
                <ul className="divide-y divide-hierro/10 border-y border-hierro/10 text-sm">
                  {o.order_items.map((i) => (
                    <li key={i.id} className="flex justify-between gap-2 py-1.5">
                      <span>
                        {i.qty} × {i.product_name}
                        {i.variant_label && <span className="text-grafito"> · {i.variant_label}</span>}
                      </span>
                      <span className="tabular-nums">{formatARS(i.unit_price * i.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex justify-between text-sm">
                  <span className="text-grafito">
                    {o.shipping_cost ? `Envío ${formatARS(o.shipping_cost)}` : o.delivery === "envio" ? "Envío a coordinar" : ""}
                  </span>
                  <span className="font-serif text-2xl italic text-oxido">{formatARS(o.total)}</span>
                </div>
                <OrderActions id={o.id} status={o.status} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
