// Tipos compartidos entre servidor y cliente.

export type CatalogVariant = {
  id: string;
  label: string | null;
  cash: number; // precio efectivo
  stock: number | null; // null = sin control de stock (modo sin base de datos)
};

export type CatalogProduct = {
  id: string;
  name: string;
  description: string;
  category: string;
  images: string[];
  featured: boolean;
  variants: CatalogVariant[];
};

export type StoreSettings = {
  shippingEnabled: boolean;
  shippingCost: number;
  pickupNote: string;
};

export const inStock = (v: CatalogVariant) => v.stock === null || v.stock > 0;
export const productAvailable = (p: CatalogProduct) =>
  p.variants.length > 0 && p.variants.some(inStock);
