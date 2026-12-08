// Marca del comercio: cómo se ven la tarjeta del cliente (/t) y la página del
// QR (/q). Todo lo elige el comercio: un color por elemento, fondo (color,
// degradé o imagen + textura), el sello (ícono, emoji, imagen propia, logo o
// inicial), tipografías y esquinas.
//
// Se usa en el server y en el navegador (vista previa de Ajustes): sin
// dependencias del server ni de React.

// ─── Opciones ───────────────────────────────────────────────────────────────

export const ASSET_KINDS = ["logo", "stamp", "page", "card"] as const;
export type AssetKind = (typeof ASSET_KINDS)[number];
/** URLs de las imágenes que subió el comercio. */
export type BrandAssets = Partial<Record<AssetKind, string>>;

/** Íconos para el sello (los dibuja src/components/stamp-face.tsx). */
export const STAMP_ICONS = {
  sello: "Estrella",
  Coffee: "Café",
  CupSoda: "Bebida",
  IceCreamCone: "Helado",
  Pizza: "Pizza",
  Croissant: "Medialuna",
  CakeSlice: "Torta",
  Cake: "Cumpleaños",
  Cookie: "Galleta",
  Donut: "Dona",
  Candy: "Caramelo",
  Popcorn: "Pochoclo",
  Sandwich: "Sándwich",
  Beef: "Carne",
  Drumstick: "Pollo",
  Ham: "Fiambre",
  Fish: "Pescado",
  Egg: "Huevo",
  Salad: "Ensalada",
  Soup: "Sopa",
  Utensils: "Cubiertos",
  ChefHat: "Chef",
  Wine: "Vino",
  Beer: "Cerveza",
  Martini: "Trago",
  Apple: "Manzana",
  Cherry: "Cerezas",
  Citrus: "Cítrico",
  Grape: "Uvas",
  Banana: "Banana",
  Carrot: "Zanahoria",
  Heart: "Corazón",
  Star: "Estrella fina",
  Sparkles: "Brillos",
  Crown: "Corona",
  Gem: "Diamante",
  Gift: "Regalo",
  Trophy: "Trofeo",
  Medal: "Medalla",
  Flower: "Flor",
  Flower2: "Flor 2",
  Leaf: "Hoja",
  Sprout: "Brote",
  Sun: "Sol",
  Moon: "Luna",
  Flame: "Fuego",
  Zap: "Rayo",
  Droplet: "Gota",
  Smile: "Sonrisa",
  ThumbsUp: "Like",
  PawPrint: "Huellita",
  Dog: "Perro",
  Cat: "Gato",
  Scissors: "Tijera",
  Brush: "Pincel",
  Palette: "Paleta",
  Glasses: "Anteojos",
  Shirt: "Remera",
  ShoppingBag: "Bolsa",
  ShoppingCart: "Carrito",
  Dumbbell: "Pesas",
  Bike: "Bici",
  Footprints: "Pasos",
  Car: "Auto",
  Fuel: "Nafta",
  Wrench: "Llave",
  Hammer: "Martillo",
  Pill: "Remedio",
  Stethoscope: "Salud",
  Baby: "Bebé",
  Book: "Libro",
  Music: "Música",
  Headphones: "Auriculares",
  Gamepad2: "Juegos",
  Camera: "Cámara",
  Plane: "Viaje",
  Tent: "Camping",
  Anchor: "Ancla",
  Rocket: "Cohete",
} as const;
export type StampIconName = keyof typeof STAMP_ICONS;

/** Tipografías (las carga src/app/fonts.ts con la variable --font-<id>). */
export const FONTS = [
  { id: "fraunces", label: "Fraunces", group: "Con serifa", body: true },
  { id: "playfair", label: "Playfair", group: "Con serifa", body: false },
  { id: "lora", label: "Lora", group: "Con serifa", body: true },
  { id: "dmserif", label: "DM Serif", group: "Con serifa", body: false },
  { id: "abril", label: "Abril", group: "Con serifa", body: false },
  { id: "hanken", label: "Hanken", group: "Sin serifa", body: true },
  { id: "montserrat", label: "Montserrat", group: "Sin serifa", body: true },
  { id: "poppins", label: "Poppins", group: "Sin serifa", body: true },
  { id: "nunito", label: "Nunito", group: "Sin serifa", body: true },
  { id: "spacegrotesk", label: "Space Grotesk", group: "Sin serifa", body: true },
  { id: "baloo", label: "Baloo", group: "Divertidas", body: true },
  { id: "righteous", label: "Righteous", group: "Divertidas", body: false },
  { id: "bebas", label: "Bebas Neue", group: "Divertidas", body: false },
  { id: "pacifico", label: "Pacifico", group: "Manuscritas", body: false },
  { id: "lobster", label: "Lobster", group: "Manuscritas", body: false },
  { id: "caveat", label: "Caveat", group: "Manuscritas", body: false },
  { id: "jetbrains", label: "JetBrains Mono", group: "Monoespaciada", body: true },
] as const;
export type FontId = (typeof FONTS)[number]["id"];
const FONT_IDS = FONTS.map((f) => f.id) as FontId[];
const BODY_FONT_IDS = FONTS.filter((f) => f.body).map((f) => f.id) as FontId[];

export const BG_TYPES = ["color", "gradient", "image"] as const;
export const BG_DIRS = ["down", "diag", "side", "radial"] as const;
export const TEXTURES = ["none", "grain", "dots", "lines", "grid"] as const;
export const CARD_FILLS = ["clear", "color", "image"] as const;
export const STAMP_KINDS = ["icon", "emoji", "image", "logo", "initial"] as const;
export const STAMP_SHAPES = ["circle", "rounded", "none"] as const;
export const STAMP_FITS = ["contain", "cover"] as const;
export const CORNERS = ["square", "soft", "round"] as const;

export const CORNER_PX: Record<(typeof CORNERS)[number], string> = {
  square: "3px",
  soft: "10px",
  round: "20px",
};

/** Colores, uno por elemento. */
export const COLOR_FIELDS = [
  { key: "page", label: "Fondo de la página" },
  { key: "text", label: "Texto" },
  { key: "accent", label: "Destacados" },
  { key: "cardBg", label: "Fondo de la tarjeta" },
  { key: "cardText", label: "Texto de la tarjeta" },
  { key: "cardBorder", label: "Bordes de la tarjeta" },
  { key: "stamp", label: "Sello" },
  { key: "stampIcon", label: "Ícono del sello" },
  { key: "button", label: "Botones" },
  { key: "buttonText", label: "Texto de los botones" },
] as const;
export type ColorKey = (typeof COLOR_FIELDS)[number]["key"];

export type Brand = Record<ColorKey, string> & {
  bgType: (typeof BG_TYPES)[number];
  bgTo: string; // segundo color del degradé
  bgDir: (typeof BG_DIRS)[number];
  bgVeil: number; // 0-90: velo del color de fondo sobre la imagen (para que se lea)
  texture: (typeof TEXTURES)[number];
  cardFill: (typeof CARD_FILLS)[number];
  cardVeil: number; // 0-90: velo sobre la imagen de la tarjeta
  stampKind: (typeof STAMP_KINDS)[number];
  stampIconName: StampIconName;
  stampEmoji: string;
  stampShape: (typeof STAMP_SHAPES)[number];
  stampFit: (typeof STAMP_FITS)[number];
  fontTitle: FontId;
  fontBody: FontId;
  corners: (typeof CORNERS)[number];
};

/** El diseño de siempre de Loyalty (papel, tinta y rojo imprenta). */
export const DEFAULT_BRAND: Brand = {
  page: "#efede4",
  text: "#191814",
  accent: "#9e3b2b",
  cardBg: "#ffffff",
  cardText: "#191814",
  cardBorder: "#191814",
  stamp: "#9e3b2b",
  stampIcon: "#efede4",
  button: "#9e3b2b",
  buttonText: "#efede4",
  bgType: "color",
  bgTo: "#d9d4c3",
  bgDir: "down",
  bgVeil: 55,
  texture: "grain",
  cardFill: "clear",
  cardVeil: 70,
  stampKind: "icon",
  stampIconName: "sello",
  stampEmoji: "☕",
  stampShape: "circle",
  stampFit: "contain",
  fontTitle: "fraunces",
  fontBody: "hanken",
  corners: "square",
};

// ─── Color ──────────────────────────────────────────────────────────────────

const HEX = /^#[0-9a-f]{6}$/;

/** Normaliza "#ABC" / "abc123" → "#aabbcc"; null si no es un color válido. */
export function normalizeHex(input: unknown): string | null {
  if (typeof input !== "string") return null;
  let s = input.trim().toLowerCase();
  if (!s.startsWith("#")) s = `#${s}`;
  if (/^#[0-9a-f]{3}$/.test(s)) s = `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  return HEX.test(s) ? s : null;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c: number[]) =>
  `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;

/** Mezcla `a` sobre `b` (t = cuánto de `a`, 0-1). */
export function mix(a: string, b: string, t: number): string {
  const [x, y] = [rgb(a), rgb(b)];
  return toHex(x.map((v, i) => v * t + y[i] * (1 - t)));
}

/** El color con transparencia (#rrggbbaa). */
const alpha = (hex: string, a: number) =>
  `${hex}${Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, "0")}`;

function luminance(hex: string): number {
  const ch = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/** Relación de contraste entre dos colores (1 = igual, 21 = blanco/negro). */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** De los candidatos, el que más se lee sobre `bg`. */
export function readableOn(bg: string, ...candidates: string[]): string {
  const opts = [...candidates, "#191814", "#ffffff"];
  return opts.reduce((best, c) => (contrast(bg, c) > contrast(bg, best) ? c : best));
}

function hsl(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return toHex([f(0) * 255, f(8) * 255, f(4) * 255]);
}

/** Juego completo de colores a partir de fondo, texto y un color principal. */
export function colorsFrom(page: string, text: string, accent: string): Record<ColorKey, string> {
  const on = readableOn(accent, page, text);
  return {
    page,
    text,
    accent,
    cardBg: mix(text, page, 0.05),
    cardText: text,
    cardBorder: text,
    stamp: accent,
    stampIcon: on,
    button: accent,
    buttonText: on,
  };
}

/** Paletas para arrancar con un toque (después se puede tocar cada color). */
export const PALETTES: { name: string; page: string; text: string; accent: string }[] = [
  { name: "Imprenta", page: "#efede4", text: "#191814", accent: "#9e3b2b" },
  { name: "Café", page: "#f4ece1", text: "#2a1c12", accent: "#7a4a2a" },
  { name: "Bosque", page: "#eef1ea", text: "#16201a", accent: "#2f6b4f" },
  { name: "Océano", page: "#eef3f8", text: "#0f1b2a", accent: "#1f5fa8" },
  { name: "Frutal", page: "#fdf0ee", text: "#2b1418", accent: "#d2475f" },
  { name: "Lavanda", page: "#f3f0fa", text: "#1f1830", accent: "#6d4bc3" },
  { name: "Menta", page: "#ecf8f4", text: "#10241e", accent: "#0f9b7a" },
  { name: "Mostaza", page: "#fbf5e4", text: "#251d08", accent: "#c98a0c" },
  { name: "Chicle", page: "#fff0f7", text: "#2c0f1e", accent: "#e0408f" },
  { name: "Noche", page: "#18181b", text: "#f2efe6", accent: "#e2b33f" },
  { name: "Neón", page: "#0d0f1a", text: "#eef0ff", accent: "#3ee0b0" },
  { name: "Vino", page: "#2a1018", text: "#f8e9ec", accent: "#f08a9b" },
];

/** Colores al azar pero que combinan (y se leen). */
export function randomColors(): Record<ColorKey, string> {
  const h = Math.floor(Math.random() * 360);
  const dark = Math.random() < 0.3;
  const page = dark ? hsl(h, 20 + Math.random() * 25, 8 + Math.random() * 8) : hsl(h, 25 + Math.random() * 50, 93 + Math.random() * 5);
  const text = dark ? hsl(h, 20, 93) : hsl(h, 30, 10);
  const ah = (h + [0, 30, 150, 180, 210][Math.floor(Math.random() * 5)]) % 360;
  const accent = hsl(ah, 55 + Math.random() * 35, dark ? 60 : 40 + Math.random() * 10);
  const c = colorsFrom(page, text, accent);
  if (Math.random() < 0.5) c.cardBg = dark ? hsl(h, 18, 14) : "#ffffff";
  return c;
}

// ─── Lectura / validación ───────────────────────────────────────────────────

function pick<T extends string>(list: readonly T[], v: unknown, fallback: T): T {
  return list.includes(v as T) ? (v as T) : fallback;
}

function pct(v: unknown, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(Math.max(0, Math.min(90, n))) : fallback;
}

/** Primer emoji/carácter "visible" (un grafema), para el sello. */
export function firstGrapheme(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim().slice(0, 32);
  if (!s) return null;
  const seg = new Intl.Segmenter("es", { granularity: "grapheme" });
  const first = seg.segment(s)[Symbol.iterator]().next().value?.segment;
  return first && first.length <= 16 ? first : null;
}

/** Arma una marca válida desde datos sueltos (JSON guardado o formulario). */
export function toBrand(o: Partial<Record<keyof Brand, unknown>> | null | undefined): Brand {
  const d = DEFAULT_BRAND;
  const colors = Object.fromEntries(
    COLOR_FIELDS.map(({ key }) => [key, normalizeHex(o?.[key]) ?? d[key]]),
  ) as Record<ColorKey, string>;
  return {
    ...colors,
    bgType: pick(BG_TYPES, o?.bgType, d.bgType),
    bgTo: normalizeHex(o?.bgTo) ?? d.bgTo,
    bgDir: pick(BG_DIRS, o?.bgDir, d.bgDir),
    bgVeil: pct(o?.bgVeil, d.bgVeil),
    texture: pick(TEXTURES, o?.texture, d.texture),
    cardFill: pick(CARD_FILLS, o?.cardFill, d.cardFill),
    cardVeil: pct(o?.cardVeil, d.cardVeil),
    stampKind: pick(STAMP_KINDS, o?.stampKind, d.stampKind),
    stampIconName: pick(
      Object.keys(STAMP_ICONS) as StampIconName[],
      o?.stampIconName,
      d.stampIconName,
    ),
    stampEmoji: firstGrapheme(o?.stampEmoji) ?? d.stampEmoji,
    stampShape: pick(STAMP_SHAPES, o?.stampShape, d.stampShape),
    stampFit: pick(STAMP_FITS, o?.stampFit, d.stampFit),
    fontTitle: pick(FONT_IDS, o?.fontTitle, d.fontTitle),
    fontBody: pick(BODY_FONT_IDS, o?.fontBody, d.fontBody),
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

const same = (b: Brand, keys: readonly (keyof Brand)[]) =>
  keys.every((k) => b[k] === DEFAULT_BRAND[k]);

export function isDefaultBrand(b: Brand): boolean {
  return same(b, Object.keys(DEFAULT_BRAND) as (keyof Brand)[]);
}

/** Fondo real detrás del texto de la tarjeta. */
export const cardBase = (b: Brand) => (b.cardFill === "clear" ? b.page : b.cardBg);

/** Mínimo de contraste para guardar (texto normal). */
export const MIN_TEXT_CONTRAST = 4.5;

/** Problemas de legibilidad: los `errors` no dejan guardar; los `warnings` solo avisan. */
export function brandProblems(b: Brand): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (contrast(b.text, b.page) < MIN_TEXT_CONTRAST)
    errors.push("El texto casi no se lee sobre el fondo de la página.");
  if (contrast(b.cardText, cardBase(b)) < MIN_TEXT_CONTRAST)
    errors.push("El texto de la tarjeta casi no se lee sobre su fondo.");
  if (contrast(b.buttonText, b.button) < 3)
    errors.push("El texto de los botones casi no se lee.");
  if (contrast(b.accent, b.page) < 2) warnings.push("Los destacados casi no se distinguen del fondo.");
  if (b.stampShape === "none") {
    if (contrast(b.stamp, cardBase(b)) < 2) warnings.push("El sello casi no se ve sobre la tarjeta.");
  } else if (contrast(b.stampIcon, b.stamp) < 2 && ["icon", "initial"].includes(b.stampKind)) {
    warnings.push("El ícono casi no se ve sobre el sello.");
  }
  return { errors, warnings };
}

// ─── Imágenes ───────────────────────────────────────────────────────────────

/** URLs de las imágenes del comercio (la fecha en la URL permite cachearlas para siempre). */
export function assetUrls(
  businessId: string,
  assets: { kind: string; updatedAt: Date }[] | undefined,
): BrandAssets {
  const out: BrandAssets = {};
  for (const a of assets ?? []) {
    if ((ASSET_KINDS as readonly string[]).includes(a.kind))
      out[a.kind as AssetKind] = `/api/brand/${businessId}/${a.kind}?v=${a.updatedAt.getTime()}`;
  }
  return out;
}

/** Cómo se dibuja el sello lleno (con las imágenes ya resueltas). */
export type StampLook = {
  kind: Brand["stampKind"];
  icon: StampIconName;
  emoji: string;
  shape: Brand["stampShape"];
  fit: Brand["stampFit"];
  imageUrl?: string;
};

export function stampLook(b: Brand, assets: BrandAssets): StampLook {
  let kind = b.stampKind;
  let imageUrl: string | undefined;
  if (kind === "image") imageUrl = assets.stamp;
  if (kind === "logo") imageUrl = assets.logo;
  if ((kind === "image" || kind === "logo") && !imageUrl) kind = kind === "logo" ? "initial" : "icon";
  return {
    kind,
    icon: b.stampIconName,
    emoji: b.stampEmoji,
    shape: b.stampShape,
    fit: b.stampFit,
    imageUrl,
  };
}

// ─── CSS ────────────────────────────────────────────────────────────────────

const PAGE_COLOR_KEYS = ["page", "text", "accent", "stamp", "stampIcon", "button", "buttonText"] as const;

/**
 * Variables del tema para esta marca (para `style` o una regla :root). Solo
 * los grupos que cambian respecto del diseño de siempre: la marca por defecto
 * se ve exactamente igual que antes (sus tonos intermedios están elegidos a mano).
 */
export function brandVars(b: Brand): Record<string, string> {
  const vars: Record<string, string> = {};
  if (!same(b, PAGE_COLOR_KEYS)) {
    Object.assign(vars, {
      "--color-paper": b.page,
      "--color-paper-2": mix(b.text, b.page, 0.07),
      "--color-ink": b.text,
      "--color-ink-2": mix(b.text, b.page, 0.72),
      "--color-faint": mix(b.text, b.page, 0.5),
      "--color-line": mix(b.text, b.page, 0.24),
      "--color-spot": b.accent,
      "--color-spot-deep": mix(b.accent, "#000000", 0.82),
      "--color-on-spot": readableOn(b.accent, b.page, b.text),
      "--color-stamp": b.stamp,
      "--color-on-stamp": b.stampIcon,
      "--color-btn": b.button,
      "--color-on-btn": b.buttonText,
    });
  }
  if (b.fontTitle !== DEFAULT_BRAND.fontTitle) vars["--font-display"] = `var(--font-${b.fontTitle})`;
  if (b.fontBody !== DEFAULT_BRAND.fontBody) vars["--font-sans"] = `var(--font-${b.fontBody})`;
  if (b.corners !== DEFAULT_BRAND.corners) vars["--radius"] = CORNER_PX[b.corners];
  return vars;
}

const DIR: Record<Brand["bgDir"], (a: string, z: string) => string> = {
  down: (a, z) => `linear-gradient(180deg, ${a}, ${z})`,
  diag: (a, z) => `linear-gradient(135deg, ${a}, ${z})`,
  side: (a, z) => `linear-gradient(90deg, ${a}, ${z})`,
  radial: (a, z) => `radial-gradient(circle at 50% 0%, ${z}, ${a} 75%)`,
};

/** Fondo de la página (valor de `background`), o null si es el color liso de siempre. */
export function pageBackground(b: Brand, assets: BrandAssets): string | null {
  if (b.bgType === "gradient") return `${DIR[b.bgDir](b.page, b.bgTo)} ${b.page}`;
  if (b.bgType === "image" && assets.page) {
    const v = alpha(b.page, b.bgVeil / 100);
    return `linear-gradient(${v}, ${v}), url("${assets.page}") center / cover no-repeat ${b.page}`;
  }
  return null;
}

/** Textura sobre el fondo (null = el grano de papel de siempre). */
export function textureStyle(b: Brand): {
  backgroundImage: string;
  backgroundSize: string;
  opacity: number;
  mixBlendMode: "normal" | "multiply";
} | null {
  const c = b.text;
  switch (b.texture) {
    case "grain":
      return null;
    case "none":
      return { backgroundImage: "none", backgroundSize: "auto", opacity: 0, mixBlendMode: "normal" };
    case "dots":
      return {
        backgroundImage: `radial-gradient(${c} 1px, transparent 1.6px)`,
        backgroundSize: "18px 18px",
        opacity: 0.13,
        mixBlendMode: "normal",
      };
    case "lines":
      return {
        backgroundImage: `repeating-linear-gradient(45deg, ${c} 0 1px, transparent 1px 12px)`,
        backgroundSize: "auto",
        opacity: 0.08,
        mixBlendMode: "normal",
      };
    case "grid":
      return {
        backgroundImage: `linear-gradient(${c} 1px, transparent 1px), linear-gradient(90deg, ${c} 1px, transparent 1px)`,
        backgroundSize: "22px 22px",
        opacity: 0.06,
        mixBlendMode: "normal",
      };
  }
}

/**
 * Estilo de la tarjeta (fondo, bordes y colores de texto propios). Vacío si
 * la tarjeta usa los mismos colores que la página, como siempre.
 */
export function cardStyle(b: Brand, assets: BrandAssets): Record<string, string> {
  const s: Record<string, string> = {};
  const base = cardBase(b);
  if (b.cardFill !== "clear") {
    s.backgroundColor = b.cardBg;
    if (b.cardFill === "image" && assets.card) {
      const v = alpha(b.cardBg, b.cardVeil / 100);
      s.backgroundImage = `linear-gradient(${v}, ${v}), url("${assets.card}")`;
      s.backgroundSize = "cover";
      s.backgroundPosition = "center";
    }
  }
  if (b.cardFill !== "clear" || b.cardText !== b.text) {
    Object.assign(s, {
      "--color-ink": b.cardText,
      "--color-ink-2": mix(b.cardText, base, 0.72),
      "--color-faint": mix(b.cardText, base, 0.5),
      "--color-line": mix(b.cardText, base, 0.24),
    });
  }
  // Con colores propios el borde va explícito (si no, seguiría al texto).
  if (Object.keys(s).length || b.cardBorder !== b.text) s.borderColor = b.cardBorder;
  return s;
}

/**
 * CSS de la marca para toda la página (incluye el fondo del body y los
 * diálogos). Seguro para meter en <style>: los valores salen de listas
 * cerradas, colores ya validados (#rrggbb) y URLs armadas por nosotros.
 */
export function brandCss(b: Brand, assets: BrandAssets): string {
  const rules: string[] = [];
  const vars = Object.entries(brandVars(b));
  if (vars.length) rules.push(`:root{${vars.map(([k, v]) => `${k}:${v}`).join(";")}}`);
  const bg = pageBackground(b, assets);
  if (bg) rules.push(`body{background:${bg}}`);
  const t = textureStyle(b);
  if (t)
    rules.push(
      `body::before{background-image:${t.backgroundImage};background-size:${t.backgroundSize};opacity:${t.opacity};mix-blend-mode:${t.mixBlendMode}}`,
    );
  return rules.join("");
}
