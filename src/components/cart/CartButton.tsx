"use client";

import { useCart } from "./CartProvider";

export function CartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 4h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2" />
      <circle cx="9.5" cy="19.5" r="1.3" />
      <circle cx="17" cy="19.5" r="1.3" />
    </svg>
  );
}

export function CartButton() {
  const { count, setOpen, ready } = useCart();
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={`Abrir carrito${count ? ` (${count} productos)` : ""}`}
      className="relative inline-flex h-10 w-10 items-center justify-center border border-hierro/20 text-hierro transition-colors hover:border-oxido hover:text-oxido"
    >
      <CartIcon className="h-5 w-5" />
      {ready && count > 0 && (
        <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-rojo px-1 text-[11px] font-bold text-ceniza">
          {count}
        </span>
      )}
    </button>
  );
}
