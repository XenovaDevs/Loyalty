// Marca del comercio: colores, ícono del sello, tipografía y esquinas de la
// tarjeta del cliente (/t) y de la página del QR (/q). Se usa en el server y
// en el navegador (vista previa de Ajustes): sin dependencias del server.
//
// Los colores se aplican pisando las variables del tema (--color-*): con tres
// colores (principal, fondo, texto) se derivan los demás tonos mezclándolos.

export const STAMP_ICONS = ["star", "heart", "coffee", "check", "bolt", "initial"] as const;
export type StampIcon = (typeof STAMP_ICONS)[number];

export const FONTS = ["serif", "sans", "mono"] as const;
export type BrandFont = (typeof FONTS)[number];

export const CORNERS = ["square", "round"] as const;
export type BrandCorners = (typeof CORNERS)[number];

export type Brand = {
  accent: string; // color principal: sellos, botones, destacados
  bg: string; // fondo
  text: string; // texto
  stamp: StampIcon;
  font: BrandFont; // tipografía de los títulos
  corners: BrandCorners;
};

/** El diseño de siempre de Loyalty (papel, tinta y rojo imprenta). */
export const DEFAULT_BRAND: Brand = {
  accent: "#9e3b2b",
  bg: "#efede4",
  text: "#191814",
  stamp: "star",
  font: "serif",
  corners: "square",
};

/** Paletas listas para elegir con un toque. */
export const PALETTES: { name: string; accent: string; bg: string; text: string }[] = [
  { name: "Imprenta", accent: "#9e3b2b", bg: "#efede4", text: "#191814" },
  { name: "Café", accent: "#7a4a2a", bg: "#f4ece1", text: "#2a1c12" },
  { name: "Bosque", accent: "#2f6b4f", bg: "#eef1ea", text: "#16201a" },
  { name: "Océano", accent: "#1f5fa8", bg: "#eef3f8", text: "#0f1b2a" },
  { name: "Frutal", accent: "#d2475f", bg: "#fdf0ee", text: "#2b1418" },
  { name: "Noche", accent: "#e2b33f", bg: "#18181b", text: "#f2efe6" },
];

const HEX = /^#[0-9a-f]{6}$/;

/** Normaliza "#ABC" / "abc123" → "#aabbcc"; null si no es un color válido. */
export function normalizeHex(input: unknown): string | null {
  if (typeof input !== "string") return null;
  let s = input.trim().toLowerCase();
  if (!s.startsWith("#")) s = `#${s}`;
  if (/^#[0-9a-f]{3}$/.test(s)) s = `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  return HEX.test(s) ? s : null;
}

function pick<T extends string>(list: readonly T[], v: unknown, fallback: T): T {
  return list.includes(v as T) ? (v as T) : fallback;
}

/** Arma una marca válida desde datos sueltos (JSON guardado o formulario). */
export function toBrand(o: Partial<Record<keyof Brand, unknown>> | null | undefined): Brand {
  const d = DEFAULT_BRAND;
  return {
    accent: normalizeHex(o?.accent) ?? d.accent,
    bg: normalizeHex(o?.bg) ?? d.bg,
    text: normalizeHex(o?.text) ?? d.text,
    stamp: pick(STAMP_ICONS, o?.stamp, d.stamp),
    font: pick(FONTS, o?.font, d.font),
    corners: pick(CORNERS, o?.corners, d.corners),
  };
}

/** Deserializa Business.brand (tolerante a datos inválidos o viejos). */
export function parseBrand(raw: string | null | undefined): Brand {
  if (!raw) return DEFAULT_BRAND;
  try {
    const o = JSON.parse(raw);
    return toBrand(o && typeof o === "object" ? o : null);
  } catch {
    return DEFAULT_BRAND;
  }
}

export function isDefaultBrand(b: Brand): boolean {
  return (Object.keys(DEFAULT_BRAND) as (keyof Brand)[]).every((k) => b[k] === DEFAULT_BRAND[k]);
}

// ─── Contraste (WCAG) ───────────────────────────────────────────────────────

function luminance(hex: string): number {
  const ch = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/** Relación de contraste entre dos colores (1 = igual, 21 = blanco/negro). */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** Texto legible para un fondo: tinta oscura o papel claro. */
export function autoTextFor(bg: string): string {
  return contrast(bg, "#191814") >= contrast(bg, "#f4f1e8") ? "#191814" : "#f4f1e8";
}

/** Texto sobre el color principal (botones, sellos): el fondo o el texto, el que más se lea. */
function onAccent(b: Brand): string {
  return contrast(b.accent, b.bg) >= contrast(b.accent, b.text) ? b.bg : b.text;
}

/** Mínimos para guardar: el texto se tiene que leer sobre el fondo. */
export const MIN_TEXT_CONTRAST = 4.5;
/** Debajo de esto avisamos que el color principal casi no se ve sobre el fondo. */
export const MIN_ACCENT_CONTRAST = 2.2;

// ─── Variables CSS ──────────────────────────────────────────────────────────

const FONT_VAR: Record<BrandFont, string> = {
  serif: "var(--font-fraunces)",
  sans: "var(--font-hanken)",
  mono: "var(--font-jetbrains)",
};

/**
 * Variables del tema para esta marca (para `style` o una regla :root). Solo
 * las que cambian respecto del diseño de siempre, así la marca por defecto se
 * ve exactamente igual que antes (sus tonos intermedios están elegidos a mano).
 */
export function brandVars(b: Brand): Record<string, string> {
  const d = DEFAULT_BRAND;
  const vars: Record<string, string> = {};
  if (b.accent !== d.accent || b.bg !== d.bg || b.text !== d.text) {
    const mix = (pct: number) => `color-mix(in srgb, ${b.text} ${pct}%, ${b.bg})`;
    Object.assign(vars, {
      "--color-paper": b.bg,
      "--color-paper-2": mix(7),
      "--color-ink": b.text,
      "--color-ink-2": mix(72),
      "--color-faint": mix(50),
      "--color-line": mix(24),
      "--color-spot": b.accent,
      "--color-spot-deep": `color-mix(in srgb, ${b.accent} 82%, #000)`,
      "--color-on-spot": onAccent(b),
    });
  }
  if (b.font !== d.font) vars["--font-display"] = FONT_VAR[b.font];
  if (b.corners !== d.corners) vars["--radius"] = "14px";
  return vars;
}

/**
 * Regla CSS que aplica la marca a toda la página (incluye el fondo del body
 * y los diálogos). Seguro para meter en <style>: los valores salen de listas
 * cerradas o de colores ya validados (#rrggbb).
 */
export function brandCss(b: Brand): string {
  const body = Object.entries(brandVars(b))
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
  return body ? `:root{${body}}` : "";
}

/** URL pública del logo (o null). La fecha en la URL permite cachearlo para siempre. */
export function logoUrl(business: { id: string; logoUpdatedAt: Date | null }): string | null {
  if (!business.logoUpdatedAt) return null;
  return `/api/logo/${business.id}?v=${business.logoUpdatedAt.getTime()}`;
}
