// Genera supabase/seed.sql a partir de src/data/products.ts.
// Uso: node scripts/generate-seed.ts > supabase/seed.sql
import { products } from "../src/data/products.ts";

const STOCK_INICIAL = 5; // ajustalo después desde /admin

const q = (s: string | null | undefined) =>
  s == null ? "null" : `'${s.replace(/'/g, "''")}'`;

const out: string[] = [
  "-- Carga inicial generada desde src/data/products.ts",
  `-- Stock inicial: ${STOCK_INICIAL} por variante (0 si estaba "sin stock"). Ajustalo en /admin.`,
  "begin;",
];
products.forEach((p, i) => {
  const imgs = `array[${p.images.map(q).join(",")}]::text[]`;
  out.push(
    `insert into products (id,name,description,category,images,featured,active,sort) values (${q(p.id)},${q(p.name)},${q(p.description)},${q(p.category)},${p.images.length ? imgs : "'{}'"},${!!p.featured},true,${i}) on conflict (id) do nothing;`
  );
  p.variants.forEach((v, j) => {
    out.push(
      `insert into variants (product_id,label,cash,stock,sort) select ${q(p.id)},${q(v.label ?? null)},${v.cash},${p.sinStock ? 0 : STOCK_INICIAL},${j} where not exists (select 1 from variants where product_id=${q(p.id)} and coalesce(label,'')=${q(v.label ?? "")});`
    );
  });
});
out.push("commit;");
console.log(out.join("\n"));
