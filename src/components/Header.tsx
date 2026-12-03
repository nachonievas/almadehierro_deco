import { site, waLink } from "@/config/site";
import Image from "next/image";
import Link from "next/link";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { HatWord } from "./Navidad";
import { CartButton } from "./cart/CartButton";

const NAV = [
  { href: "/#regalos", label: "Regalos", navidadOnly: true, tilt: -14 },
  { href: "/#catalogo", label: "Catálogo", tilt: -20 },
  { href: "/#taller", label: "Taller", tilt: -10 },
  { href: "/#contacto", label: "Contacto", tilt: -18 },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-hierro/10 bg-crema/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/#top" aria-label={site.name}>
          <Image
            src="/logo.jpg"
            alt={site.name}
            width={600}
            height={518}
            priority
            className="h-16 w-auto md:h-20"
          />
        </Link>
        <nav className="hidden items-center gap-9 pt-2 text-sm font-semibold uppercase tracking-[0.12em] md:flex">
          {NAV.filter((n) => site.navidad || !n.navidadOnly).map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`group hover:text-oxido ${n.navidadOnly ? "text-rojo" : "text-hierro"}`}
            >
              {site.navidad ? <HatWord tilt={n.tilt}>{n.label}</HatWord> : n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
        <CartButton />
        <a
          href={waLink(`Hola ${site.name}! Quería hacer una consulta.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-oxido px-4 py-2 text-sm font-semibold text-ceniza transition-colors hover:bg-oxido-profundo"
        >
          <WhatsAppIcon className="h-4 w-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
        </div>
      </div>
    </header>
  );
}
