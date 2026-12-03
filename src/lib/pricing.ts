// Precios: se guarda el precio en EFECTIVO; el de lista es +10%.
export const RECARGO = 0.1;

export const listPrice = (cash: number) => Math.round(cash * (1 + RECARGO));

export function formatARS(n: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(n);
}

export type PaymentMethod = "efectivo" | "lista";

export const unitPrice = (cash: number, payment: PaymentMethod) =>
  payment === "efectivo" ? cash : listPrice(cash);
