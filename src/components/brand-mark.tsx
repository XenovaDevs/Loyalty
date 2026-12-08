/* eslint-disable @next/next/no-img-element -- logo chico servido por /api/logo */

/**
 * Logo del comercio: la imagen que subió el dueño o, si no tiene, la inicial
 * en un recuadro (lo de siempre).
 */
export function BrandMark({ name, logoUrl }: { name: string; logoUrl?: string | null }) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={name}
        className="h-10 w-auto max-w-[7.5rem] shrink-0 rounded-[var(--radius)] object-contain"
      />
    );
  }
  return (
    <div className="grid size-9 shrink-0 place-items-center rounded-[var(--radius)] border border-ink font-display text-lg font-semibold">
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

/** Encabezado de marca: logo + nombre (+ subtítulo). */
export function BrandHeader({
  name,
  sub,
  logoUrl,
}: {
  name: string;
  sub?: string | null;
  logoUrl?: string | null;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <BrandMark name={name} logoUrl={logoUrl} />
      <div className="min-w-0">
        <div className="truncate font-display text-base font-semibold leading-tight">{name}</div>
        {sub && <div className="truncate text-[11px] text-faint">{sub}</div>}
      </div>
    </div>
  );
}
