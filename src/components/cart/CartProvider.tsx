"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from "react";

export type CartItem = {
  variantId: string;
  productId: string;
  name: string;
  label: string | null;
  cash: number; // precio efectivo unitario
  image: string | null;
  qty: number;
  max: number | null; // stock disponible (null = sin control)
};

type CartCtx = {
  items: CartItem[];
  count: number;
  subtotalCash: number;
  ready: boolean;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  replace: (items: CartItem[]) => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "adh_cart_v1";

const clamp = (qty: number, max: number | null) =>
  Math.max(0, Math.min(qty, max ?? 99, 99));

// ---- Store del carrito (localStorage, sincronizado entre pestañas) ----
let current: CartItem[] | null = null;
const listeners = new Set<() => void>();

function load(): CartItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed)
      ? parsed.filter((i) => i && typeof i.variantId === "string" && i.qty > 0)
      : [];
  } catch {
    return [];
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      current = load();
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

const getSnapshot = () => (current ??= load());
const getServerSnapshot = () => null;

function setItems(update: (prev: CartItem[]) => CartItem[]) {
  current = update(getSnapshot());
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {}
  listeners.forEach((l) => l());
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ready = snapshot !== null;
  const items = useMemo(() => snapshot ?? [], [snapshot]);
  const [open, setOpen] = useState(false);

  const add = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.variantId === item.variantId);
      if (found)
        return prev.map((i) =>
          i.variantId === item.variantId ? { ...i, ...item, qty: clamp(i.qty + qty, item.max) } : i
        );
      return [...prev, { ...item, qty: clamp(qty, item.max) }].filter((i) => i.qty > 0);
    });
    setOpen(true);
  }, []);

  const setQty = useCallback((variantId: string, qty: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.variantId === variantId ? { ...i, qty: clamp(qty, i.max) } : i))
        .filter((i) => i.qty > 0)
    );
  }, []);

  const remove = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  }, []);

  const clear = useCallback(() => setItems(() => []), []);
  const replace = useCallback((next: CartItem[]) => setItems(() => next.filter((i) => i.qty > 0)), []);

  const value = useMemo<CartCtx>(
    () => ({
      items,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotalCash: items.reduce((s, i) => s + i.cash * i.qty, 0),
      ready,
      open,
      setOpen,
      add,
      setQty,
      remove,
      clear,
      replace,
    }),
    [items, ready, open, add, setQty, remove, clear, replace]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
