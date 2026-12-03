"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="mt-6 flex flex-col gap-3">
      <label className="text-xs font-semibold uppercase tracking-[0.14em]" htmlFor="password">
        Contraseña
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        className="border border-hierro/25 bg-white px-4 py-3 focus:border-oxido focus:outline-none"
      />
      {state?.error && <p className="text-sm text-rojo">{state.error}</p>}
      <button disabled={pending} className="mt-2 bg-oxido px-4 py-3 font-semibold text-ceniza hover:bg-oxido-profundo disabled:opacity-60">
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
