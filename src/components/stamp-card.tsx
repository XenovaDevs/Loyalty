import type { StampLook } from "@/lib/brand";
import { BrandHeader } from "./brand-mark";
import { StampFace } from "./stamp-face";

type StampCardProps = {
  brandName: string;
  brandSub?: string;
  logoUrl?: string | null;
  /** Cómo es el sello lleno (marca del comercio); sin esto, la estrella de siempre. */
  stamp?: StampLook;
  /** Fondo/bordes/colores propios de la tarjeta (src/lib/brand.ts → cardStyle). */
  style?: React.CSSProperties;
  reward: React.ReactNode;
  filled: number;
  required: number;
  who?: string;
  code: string;
  complete?: boolean;
};

const DEFAULT_STAMP: StampLook = {
  kind: "icon",
  icon: "sello",
  emoji: "",
  shape: "circle",
  fit: "contain",
};

// Rotaciones fijas por índice: los sellos salen "estampados a mano", no perfectos.
const ROT = [-6, 4, -3, 7, -5, 3, -4, 5, -2, 6];

export function StampCard({
  brandName,
  brandSub,
  logoUrl,
  stamp = DEFAULT_STAMP,
  style,
  reward,
  filled,
  required,
  who,
  code,
  complete,
}: StampCardProps) {
  const shape = stamp.shape === "rounded" ? "rounded-[28%]" : "rounded-full";
  const initial = brandName.charAt(0).toUpperCase();
  return (
    <div
      className="relative overflow-hidden rounded-[var(--radius)] border border-ink"
      style={style}
    >
      {complete && (
        <div className="bg-spot px-3 py-1.5 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-on-spot">
          Premio listo para canjear
        </div>
      )}

      <div className="flex items-center justify-between gap-3 p-4">
        <BrandHeader name={brandName} sub={brandSub} logoUrl={logoUrl} />
        <span className="shrink-0 rounded-[2px] border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-2">
          Sellos
        </span>
      </div>

      <hr className="border-t border-dashed" style={{ borderColor: "inherit" }} />

      <div className="p-4">
        <p className="font-display text-xl font-semibold">{reward}</p>
        <p className="mb-4 mt-0.5 font-mono text-xs text-faint">
          {complete
            ? `${required} / ${required} · completa`
            : `${filled} / ${required} · faltan ${required - filled}`}
        </p>

        <div className="grid grid-cols-5 gap-3">
          {Array.from({ length: required }).map((_, i) => {
            const on = i < filled;
            const next = i === filled && !complete;
            return (
              <div key={i} className="grid aspect-square place-items-center">
                {on ? (
                  <span
                    className={`relative grid size-full place-items-center ${
                      stamp.shape === "none"
                        ? "text-stamp"
                        : `stamp-grain overflow-hidden bg-stamp text-on-stamp ${shape}`
                    }`}
                    style={{ transform: `rotate(${ROT[i % ROT.length]}deg)` }}
                  >
                    <StampFace look={stamp} initial={initial} />
                  </span>
                ) : next ? (
                  <span
                    className={`grid size-full place-items-center border border-spot font-mono text-xs font-bold text-spot ${shape}`}
                  >
                    {i + 1}
                  </span>
                ) : (
                  <span
                    className={`grid size-full place-items-center border border-dashed border-line font-mono text-xs text-line ${shape}`}
                  >
                    {i + 1}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-line p-4">
        <span className="text-xs text-ink-2">{who}</span>
        <span className="font-mono text-xs tracking-[0.08em]">{code}</span>
      </div>
    </div>
  );
}
