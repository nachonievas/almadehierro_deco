import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/supabase";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { NoDb } from "@/components/admin/NoDb";
import type { ProductPayload } from "../../../actions";

export default function EditProductPage({ params }: PageProps<"/admin/productos/[id]">) {
  return (
    <>
      <Link href="/admin/productos" className="text-sm font-semibold text-grafito hover:text-oxido">
        ← Productos
      </Link>
      <Suspense fallback={<p className="mt-6 text-grafito">Cargando…</p>}>
        <Editor params={params} />
      </Suspense>
    </>
  );
}

async function Editor({ params }: { params: PageProps<"/admin/productos/[id]">["params"] }) {
  await requireAdmin();
  const { id } = await params;
  const c = db();
  if (!c) return <NoDb />;

  const { data: cats } = await c.from("products").select("category");
  const categories = Array.from(new Set((cats ?? []).map((r) => r.category as string))).sort();

  let initial: ProductPayload = {
    id: null,
    name: "",
    description: "",
    category: categories[0] ?? "Deco",
    featured: false,
    active: true,
    images: [],
    variants: [{ id: null, label: "", cash: 0, stock: 1 }],
  };

  if (id !== "nuevo") {
    const { data } = await c
      .from("products")
      .select("id,name,description,category,featured,active,images,variants(id,label,cash,stock,sort)")
      .eq("id", id)
      .maybeSingle();
    if (!data) notFound();
    initial = {
      id: data.id,
      name: data.name,
      description: data.description,
      category: data.category,
      featured: data.featured,
      active: data.active,
      images: data.images ?? [],
      variants: [...(data.variants ?? [])]
        .sort((a, b) => a.sort - b.sort)
        .map((v) => ({ id: v.id, label: v.label ?? "", cash: v.cash, stock: v.stock })),
    };
  }

  return (
    <>
      <h1 className="display mt-2 text-4xl font-extrabold">{initial.id ? initial.name : "Nuevo producto"}</h1>
      <ProductEditor initial={initial} categories={categories} />
    </>
  );
}
