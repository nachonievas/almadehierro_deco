"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setOrderStatus, type OrderStatus } from "@/app/admin/actions";

const NEXT: Record<OrderStatus, { to: OrderStatus; label: string; style: string }[]> = {
  pendiente: [
    { to: "confirmado", label: "Confirmar pago", style: "bg-pino text-ceniza" },
    { to: "cancelado", label: "Cancelar", style: "border border-rojo/40 text-rojo" },
  ],
  confirmado: [
    { to: "entregado", label: "Marcar entregado", style: "bg-hierro text-ceniza" },
    { to: "cancelado", label: "Cancelar", style: "border border-rojo/40 text-rojo" },
  ],
  entregado: [],
  cancelado: [],
};

export function OrderActions({ id, status }: { id: number; status: OrderStatus }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const actions = NEXT[status];
  if (!actions.length) return null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {actions.map((a) => (
          <button
            key={a.to}
            disabled={pending}
            onClick={() => {
              if (a.to === "cancelado" && !confirm(`¿Cancelar el pedido #${id}? El stock vuelve a quedar disponible.`)) return;
              setError(null);
              start(async () => {
                const r = await setOrderStatus(id, a.to);
                if (!r.ok) setError(r.error);
                router.refresh();
              });
            }}
            className={`px-3 py-2 text-sm font-semibold disabled:opacity-50 ${a.style}`}
          >
            {a.label}
          </button>
        ))}
      </div>
      {error && <p className="text-sm text-rojo">{error}</p>}
    </div>
  );
}
