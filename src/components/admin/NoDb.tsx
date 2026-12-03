export function NoDb() {
  return (
    <div className="border-l-4 border-rojo bg-crema p-5">
      <p className="font-semibold">Falta conectar la base de datos.</p>
      <p className="mt-1 text-sm text-grafito">
        Cargá <code>SUPABASE_URL</code> y <code>SUPABASE_SERVICE_ROLE_KEY</code> en Vercel (ver <code>TIENDA.md</code>).
      </p>
    </div>
  );
}
