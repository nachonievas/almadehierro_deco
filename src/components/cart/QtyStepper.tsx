"use client";

export function QtyStepper({
  value,
  max,
  onChange,
  small,
}: {
  value: number;
  max: number | null;
  onChange: (n: number) => void;
  small?: boolean;
}) {
  const h = small ? "h-8 w-8" : "h-10 w-10";
  const limit = max ?? 99;
  return (
    <div className="inline-flex items-center border border-hierro/25">
      <button type="button" onClick={() => onChange(value - 1)} aria-label="Restar uno" className={`${h} text-lg text-hierro hover:bg-arena`}>
        −
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{value}</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= limit}
        aria-label="Sumar uno"
        className={`${h} text-lg text-hierro hover:bg-arena disabled:opacity-30`}
      >
        +
      </button>
    </div>
  );
}
