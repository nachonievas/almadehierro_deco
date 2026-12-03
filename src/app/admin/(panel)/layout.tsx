import Link from "next/link";
import { logout } from "../actions";

const NAV = [
  { href: "/admin/pedidos", label: "Pedidos" },
  { href: "/admin/productos", label: "Productos y stock" },
  { href: "/admin/ajustes", label: "Envío y retiro" },
];

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-hierro/10 bg-hierro text-ceniza">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/admin/pedidos" className="display text-xl font-extrabold">
            Alma de Hierro · Panel
          </Link>
          <nav className="flex flex-1 flex-wrap gap-1 text-sm font-semibold">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="px-3 py-1.5 hover:bg-ceniza/10">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/" target="_blank" className="underline-offset-4 hover:underline">
              Ver tienda ↗
            </Link>
            <form action={logout}>
              <button className="border border-ceniza/30 px-3 py-1.5 hover:bg-ceniza/10">Salir</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
    </>
  );
}
