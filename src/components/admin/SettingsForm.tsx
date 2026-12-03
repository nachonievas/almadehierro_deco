"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/admin/actions";

const input = "w-full border border-hierro/25 bg-white px-3 py-2.5 focus:border-oxido focus:outline-none";

export function SettingsForm({
  initial,
}: {
  initial: { shipping_enabled: boolean; shipping_cost: number; pickup_note: string };
}) {
  const [state, action, pending] = useActionState(saveSettings, {});
  return (
    <form action={action} className="mt-6 flex max-w-xl flex-col gap-5 border border-arena bg-crema p-6">
      <label className="flex items-center gap-2">
        <input type="checkbox" name="shipping_enabled" defaultChecked={initial.shipping_enabled} className="h-4 w-4 accent-[#a0461e]" />
        <span className="font-semibold">Ofrecer envío a domicilio en Córdoba Capital</span>
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-[0.14em]">Costo del envío ($)</span>
        <input name="shipping_cost" defaultValue={initial.shipping_cost} inputMode="numeric" className={input} />
        <span className="text-xs text-grafito">Poné 0 para que diga &quot;A coordinar&quot;.</span>
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-[0.14em]">Texto del retiro en el taller</span>
        <textarea name="pickup_note" defaultValue={initial.pickup_note} rows={3} maxLength={300} className={input} />
      </label>
      {state?.error && <p className="text-sm text-rojo">{state.error}</p>}
      {state?.ok && <p className="text-sm text-pino">Guardado ✓</p>}
      <button disabled={pending} className="self-start bg-oxido px-5 py-2.5 font-semibold text-ceniza hover:bg-oxido-profundo disabled:opacity-60">
        {pending ? "Guardando…" : "Guardar"}
      </button>
    </form>
  );
}
