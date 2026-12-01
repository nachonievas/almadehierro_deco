import { site, waLink } from "@/config/site";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { SantaHat } from "./Navidad";

export function FloatingWhatsApp() {
  const message = site.navidad
    ? `Hola ${site.name}! Estoy buscando un regalo de Navidad, ¿me ayudás?`
    : `Hola ${site.name}! Quería hacer una consulta.`;

  return (
    <a
      href={waLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={site.navidad ? "¿Buscás un regalo? Escribinos por WhatsApp" : "Escribinos por WhatsApp"}
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-3"
    >
      {site.navidad && (
        <span className="hidden bg-ceniza px-4 py-2 text-sm font-semibold text-hierro shadow-lg ring-1 ring-arena transition-colors group-hover:text-rojo sm:block">
          ¿Buscás un regalo? Te ayudamos
        </span>
      )}
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-oxido text-ceniza shadow-lg transition-colors group-hover:bg-oxido-profundo">
        {site.navidad && (
          <SantaHat className="pointer-events-none absolute -right-2 -top-4 h-8 w-auto rotate-[18deg]" />
        )}
        <WhatsAppIcon className="h-7 w-7" />
      </span>
    </a>
  );
}
