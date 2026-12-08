import type { StampIcon } from "@/lib/brand";

// Formas para los sellos llenos ("sello de goma"). La estrella es la de siempre;
// el comercio elige otra desde Ajustes → Marca.
const PATHS: Record<Exclude<StampIcon, "initial">, string> = {
  star: "M12 2l2.6 6.3L21 9l-5 4.2L17.5 20 12 16.4 6.5 20 8 13.2 3 9l6.4-.7z",
  heart:
    "M12 20.5S3.5 15.4 2.6 9.6C2 5.9 4.6 3.5 7.4 3.5c2 0 3.5 1.1 4.6 2.7 1.1-1.6 2.6-2.7 4.6-2.7 2.8 0 5.4 2.4 4.8 6.1C20.5 15.4 12 20.5 12 20.5z",
  coffee:
    "M3 8h14v4.5A6.5 6.5 0 0 1 10.5 19h-1A6.5 6.5 0 0 1 3 12.5zM17 9.5h1.2a3.3 3.3 0 0 1 0 6.6h-1.9l.7-2.2h1.2a1.1 1.1 0 0 0 0-2.2H17zM2.5 20.5h16V22h-16zM7 2.5h1.6v4H7zM10.5 2.5h1.6v4h-1.6z",
  check: "M9.2 16.2 4.9 11.9 2.8 14l6.4 6.4L21.2 8.4l-2.1-2.1z",
  bolt: "M13.5 2 4 14h6.5L9.5 22 20 9.5h-6.6z",
};

export function StampMark({
  className,
  icon = "star",
  initial,
}: {
  className?: string;
  icon?: StampIcon;
  /** Letra para el ícono "initial" (la inicial del comercio). */
  initial?: string;
}) {
  if (icon === "initial") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden>
        <text
          x="12"
          y="12"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="19"
          fontWeight="700"
          fill="currentColor"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {(initial ?? "★").slice(0, 1)}
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d={PATHS[icon] ?? PATHS.star} />
    </svg>
  );
}
