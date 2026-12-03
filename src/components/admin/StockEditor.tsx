"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleActive, updateStock } from "@/app/admin/actions";

export function StockEditor({ variantId, stock }: { variantId: string; stock: number }) {
  const [value, setValue] = useState(String(stock));
  const [saved, setSaved] = useState(stock);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const dirty = Number(value) !== saved;

  function save() {
    start(async () => {
      const r = await updateStock(variantId, Number(value));
      if (r.ok) {
        setSaved(Number(value));
        setMsg("✓");
      } else setMsg(r.error);
    });
  }

  return (
    <div className="flex items-center gap-2">
      <span className={`text-xs font-semibold ${saved === 0 ? "text-rojo" : "text-grafito"}`}>
        {saved === 0 ? "Sin stock" : "Stock"}
      </span>
      <button type="button" onClick={() => setValue(String(Math.max(0, Number(value) - 1)))} className="h-8 w-8 border border-hierro/20" aria-label="Restar">
        −
      </button>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
        inputMode="numeric"
        className="h-8 w-14 border border-hierro/20 bg-white text-center tabular-nums"
        aria-label="Stock"
      />
      <button type="button" onClick={() => setValue(String(Number(value) + 1))} className="h-8 w-8 border border-hierro/20" aria-label="Sumar">
        +
      </button>
      <button
        type="button"
        onClick={save}
        disabled={!dirty || pending || value === ""}
        className="h-8 bg-oxido px-3 text-xs font-semibold text-ceniza disabled:bg-grafito/30"
      >
        {pending ? "…" : "Guardar"}
      </button>
      {msg && !dirty && <span className="w-4 text-xs text-pino">{msg}</span>}
      {msg && dirty && msg !== "✓" && <span className="text-xs text-rojo">{msg}</span>}
    </div>
  );
}

export function ActiveToggle({ productId, active }: { productId: string; active: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await toggleActive(productId, !active);
          router.refresh();
        })
      }
      className="mt-1 text-xs font-semibold text-oxido underline underline-offset-4"
    >
      {active ? "Visible en la tienda · ocultar" : "Oculto · mostrar en la tienda"}
    </button>
  );
}
