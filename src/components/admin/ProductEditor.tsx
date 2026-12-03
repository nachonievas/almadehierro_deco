"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProduct, saveProduct, uploadImage, type ProductPayload } from "@/app/admin/actions";
import { formatARS, listPrice } from "@/lib/pricing";

const input = "w-full border border-hierro/25 bg-white px-3 py-2.5 focus:border-oxido focus:outline-none";
const lbl = "text-xs font-semibold uppercase tracking-[0.14em]";

/** Achica la foto en el navegador (máx. 1600 px, JPG) antes de subirla. */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

export function ProductEditor({ initial, categories }: { initial: ProductPayload; categories: string[] }) {
  const router = useRouter();
  const [p, setP] = useState<ProductPayload>(initial);
  const [saving, startSave] = useTransition();
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof ProductPayload>(k: K, v: ProductPayload[K]) => setP((s) => ({ ...s, [k]: v }));

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const list = Array.from(files);
    setUploading((n) => n + list.length);
    for (const f of list) {
      const fd = new FormData();
      fd.set("file", await shrink(f));
      fd.set("productId", p.id ?? p.name ?? "nuevo");
      const r = await uploadImage(fd);
      setUploading((n) => n - 1);
      if (r.ok) setP((s) => ({ ...s, images: [...s.images, r.url] }));
      else setError(r.error);
    }
  }

  function moveImg(i: number, d: -1 | 1) {
    setP((s) => {
      const imgs = [...s.images];
      const j = i + d;
      if (j < 0 || j >= imgs.length) return s;
      [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
      return { ...s, images: imgs };
    });
  }

  function setVariant(i: number, patch: Partial<ProductPayload["variants"][number]>) {
    setP((s) => ({ ...s, variants: s.variants.map((v, k) => (k === i ? { ...v, ...patch } : v)) }));
  }

  function save() {
    setError(null);
    startSave(async () => {
      const r = await saveProduct(p);
      if (!r.ok) return setError(r.error);
      router.push("/admin/productos");
      router.refresh();
    });
  }

  function remove() {
    if (!p.id || !confirm(`¿Eliminar "${p.name}" definitivamente? Si solo querés que no se vea, usá "Visible en la tienda".`)) return;
    startSave(async () => {
      const r = await deleteProduct(p.id!);
      if (!r.ok) return setError(r.error);
      router.push("/admin/productos");
      router.refresh();
    });
  }

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-5">
        <label className="flex flex-col gap-1.5">
          <span className={lbl}>Nombre</span>
          <input value={p.name} onChange={(e) => set("name", e.target.value)} className={input} maxLength={120} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={lbl}>Descripción</span>
          <textarea value={p.description} onChange={(e) => set("description", e.target.value)} rows={4} className={input} maxLength={1000} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={lbl}>Categoría</span>
          <input value={p.category} onChange={(e) => set("category", e.target.value)} list="cats" className={input} maxLength={40} />
          <datalist id="cats">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>

        <div className="flex flex-col gap-2">
          <span className={lbl}>Variantes · precio y stock</span>
          <p className="text-xs text-grafito">Cargá el precio en EFECTIVO. El de lista (+10%) se calcula solo.</p>
          {p.variants.map((v, i) => (
            <div key={v.id ?? `n${i}`} className="grid grid-cols-[1fr_1fr_80px_auto] items-end gap-2 border border-arena bg-crema p-3">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-grafito">Nombre {p.variants.length === 1 && "(opcional)"}</span>
                <input value={v.label} onChange={(e) => setVariant(i, { label: e.target.value })} placeholder="Ej: Grande" className={input} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-grafito">Efectivo · lista {formatARS(listPrice(Number(v.cash) || 0))}</span>
                <input
                  value={v.cash || ""}
                  onChange={(e) => setVariant(i, { cash: Number(e.target.value.replace(/\D/g, "")) })}
                  inputMode="numeric"
                  placeholder="0"
                  className={input}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-grafito">Stock</span>
                <input
                  value={String(v.stock)}
                  onChange={(e) => setVariant(i, { stock: Number(e.target.value.replace(/\D/g, "")) })}
                  inputMode="numeric"
                  className={input}
                />
              </label>
              <button
                type="button"
                onClick={() => setP((s) => ({ ...s, variants: s.variants.filter((_, k) => k !== i) }))}
                className="h-[46px] px-2 text-sm text-rojo hover:underline"
                aria-label="Quitar variante"
              >
                Quitar
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setP((s) => ({ ...s, variants: [...s.variants, { id: null, label: "", cash: 0, stock: 1 }] }))}
            className="self-start border border-hierro/20 px-3 py-2 text-sm font-semibold hover:border-oxido"
          >
            + Agregar variante (tamaño, color…)
          </button>
          {p.variants.length === 0 && (
            <p className="text-xs text-grafito">Sin variantes el producto se muestra con &quot;Consultar&quot; y no se puede agregar al carrito.</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <span className={lbl}>Fotos (la primera es la portada)</span>
          <div className="grid grid-cols-3 gap-2">
            {p.images.map((src, i) => (
              <div key={src} className="relative aspect-[4/5] overflow-hidden bg-arena">
                <Image src={src} alt="" fill sizes="120px" className="object-cover" />
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-hierro/70 text-ceniza">
                  <button type="button" onClick={() => moveImg(i, -1)} className="px-2 py-1" aria-label="Mover antes">‹</button>
                  <button type="button" onClick={() => set("images", p.images.filter((_, k) => k !== i))} className="px-2 py-1 text-xs" aria-label="Quitar foto">✕</button>
                  <button type="button" onClick={() => moveImg(i, 1)} className="px-2 py-1" aria-label="Mover después">›</button>
                </div>
              </div>
            ))}
            <label className="flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-1 border-2 border-dashed border-hierro/25 text-center text-xs font-semibold text-grafito hover:border-oxido">
              <span className="text-2xl">+</span>
              {uploading ? `Subiendo ${uploading}…` : "Agregar fotos"}
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
            </label>
          </div>
        </div>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={p.active} onChange={(e) => set("active", e.target.checked)} className="h-4 w-4 accent-[#a0461e]" />
          <span>Visible en la tienda</span>
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={p.featured} onChange={(e) => set("featured", e.target.checked)} className="h-4 w-4 accent-[#a0461e]" />
          <span>Destacado (&quot;Ideal para regalar&quot;)</span>
        </label>

        {error && <p role="alert" className="border-l-4 border-rojo bg-crema px-3 py-2 text-sm text-rojo">{error}</p>}

        <button
          type="button"
          onClick={save}
          disabled={saving || uploading > 0}
          className="bg-oxido px-4 py-3 font-semibold text-ceniza hover:bg-oxido-profundo disabled:opacity-60"
        >
          {saving ? "Guardando…" : "Guardar producto"}
        </button>
        {p.id && (
          <button type="button" onClick={remove} disabled={saving} className="text-sm text-rojo underline underline-offset-4">
            Eliminar producto
          </button>
        )}
      </div>
    </div>
  );
}
