// Decoración navideña. Se prende/apaga con `site.navidad` en src/config/site.ts.

import type { CSSProperties, ReactNode } from "react";

const PINO = "var(--color-pino)";

// Gorrito de Papá Noel para apoyar sobre palabras o botones.
export function SantaHat({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 34 26" className={className} style={style} aria-hidden="true">
      {/* Cono */}
      <path
        d="M5 19C6 10 13 3.5 21 3.5c4.5 0 7.5 2.5 8.3 6.3l-3.1.9c-.7-2.2-2.3-3.3-4.2-3.2 1 4 1.6 7.6 2 11.5z"
        fill="var(--color-rojo)"
      />
      {/* Brillo */}
      <path
        d="M10 15c1.5-4.5 4.5-7.8 8.5-9"
        stroke="#fff"
        strokeOpacity=".25"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* Borde de piel */}
      <rect x="2" y="17.5" width="25" height="6.5" rx="3.25" fill="#fbf7f2" stroke="#e4d9cc" strokeWidth=".6" />
      {/* Pompón */}
      <circle cx="29" cy="11" r="3.8" fill="#fbf7f2" stroke="#e4d9cc" strokeWidth=".6" />
    </svg>
  );
}

// Palabra con gorrito apoyado arriba a la izquierda (para el navbar).
export function HatWord({ children, tilt = -16 }: { children: ReactNode; tilt?: number }) {
  return (
    <span className="relative inline-block">
      <SantaHat
        className="pointer-events-none absolute -left-2.5 -top-[17px] h-[24px] w-auto drop-shadow-sm transition-transform duration-300 group-hover:-translate-y-1"
        style={{ rotate: `${tilt}deg` }}
      />
      {children}
    </span>
  );
}

// Esferas colgantes para el Hero. Posiciones fijas (sin random) para que
// el render del servidor y del cliente coincidan.
const ORNAMENTS = [
  { left: "60%", len: 80, size: 48, color: "var(--color-oxido)", delay: "0s" },
  { left: "69%", len: 150, size: 64, color: PINO, delay: "-1.2s" },
  { left: "78%", len: 55, size: 40, color: "var(--color-dorado)", delay: "-0.6s" },
  { left: "86%", len: 120, size: 56, color: "var(--color-ceniza)", delay: "-2s" },
  { left: "93%", len: 70, size: 42, color: "var(--color-rojo)", delay: "-0.3s" },
];

export function HeroOrnaments() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
      {ORNAMENTS.map((o, i) => (
        <div
          key={i}
          className="navidad-sway absolute top-0 flex flex-col items-center"
          style={{ left: o.left, animationDelay: o.delay }}
        >
          <div className="w-px bg-ceniza/40" style={{ height: o.len }} />
          <Ornament size={o.size} color={o.color} />
        </div>
      ))}
    </div>
  );
}

function Ornament({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 40 46">
      {/* Capuchón de hierro */}
      <rect x="15" y="0" width="10" height="7" rx="1" fill="var(--color-grafito)" />
      <circle cx="20" cy="26" r="19" fill={color} />
      {/* Calado: guarda simple, como las piezas del taller */}
      <path
        d="M4 26h32"
        stroke="var(--color-hierro)"
        strokeOpacity="0.35"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <circle cx="13" cy="18" r="4" fill="#fff" fillOpacity="0.25" />
    </svg>
  );
}

// Nieve suave. Pocos copos, CSS puro.
const FLAKES = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  size: 2 + (i % 4),
  duration: `${9 + ((i * 7) % 9)}s`,
  delay: `-${(i * 13) % 17}s`,
  drift: `${((i % 5) - 2) * 12}px`,
}));

export function Snow() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="navidad-flake absolute -top-2 rounded-full bg-ceniza/70"
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              animationDuration: f.duration,
              animationDelay: f.delay,
              "--drift": f.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

// Guirnalda de luces: cable ondulado con lamparitas que titilan.
const BULB_COLORS = ["var(--color-dorado)", "var(--color-rojo)", PINO, "var(--color-cobre)"];

export function Garland({ className = "", count = 24 }: { className?: string; count?: number }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none relative h-6 overflow-hidden ${className}`}>
      <svg className="absolute inset-x-0 top-0 h-3 w-full" preserveAspectRatio="none" viewBox="0 0 120 6">
        <path
          d={`M0 1 ${Array.from({ length: 12 }, (_, i) => `Q ${i * 10 + 5} 6 ${i * 10 + 10} 1`).join(" ")}`}
          fill="none"
          stroke="var(--color-grafito)"
          strokeWidth="0.35"
        />
      </svg>
      <div className="absolute inset-x-0 top-1.5 flex justify-around">
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className="navidad-twinkle block h-3 w-2 rounded-b-full"
            style={{
              background: BULB_COLORS[i % BULB_COLORS.length],
              animationDelay: `${(i % 6) * 0.35}s`,
              marginTop: i % 2 ? 4 : 0,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z" />
    </svg>
  );
}

export function GiftIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
    </svg>
  );
}
