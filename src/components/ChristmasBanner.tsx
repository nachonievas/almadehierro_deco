"use client";

import { useSyncExternalStore } from "react";
import { site, waLink } from "@/config/site";
import { GiftIcon, Star } from "./Navidad";

// Días que faltan para el 25/12. Se calcula en el navegador (no en el
// prerender) para que siempre muestre el número del día real.
function daysToChristmas(now: Date) {
  const year = now.getMonth() === 11 && now.getDate() > 25 ? now.getFullYear() + 1 : now.getFullYear();
  const xmas = new Date(year, 11, 25);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((xmas.getTime() - today.getTime()) / 86_400_000);
}

const noopSubscribe = () => () => {};

export function ChristmasBanner() {
  // null en el servidor; el número real recién en el navegador.
  const days = useSyncExternalStore(
    noopSubscribe,
    () => daysToChristmas(new Date()),
    () => null
  );

  const message =
    days === null || days > 60
      ? "Esta Navidad regalá hierro hecho a mano"
      : days === 0
        ? "¡Feliz Navidad!"
        : days === 1
          ? "¡Mañana es Navidad!"
          : `Faltan ${days} días para Navidad`;

  return (
    <div className="relative z-50 bg-rojo text-ceniza">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-center gap-3 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] sm:gap-4 sm:text-xs">
        <Star className="hidden h-3 w-3 shrink-0 text-dorado sm:block" />
        <span className="tabular-nums">{message}</span>
        <span className="hidden text-ceniza/50 md:inline">·</span>
        <span className="hidden md:inline">Encargá tu regalo con tiempo: trabajamos por pedido</span>
        <a
          href={waLink(`Hola ${site.name}! Quiero encargar un regalo para Navidad.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 bg-ceniza px-2.5 py-1 text-[10px] text-rojo transition-colors hover:bg-dorado hover:text-hierro sm:text-[11px]"
        >
          <GiftIcon className="h-3.5 w-3.5" />
          Encargar
        </a>
      </div>
    </div>
  );
}
