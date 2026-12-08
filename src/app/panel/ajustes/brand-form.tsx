"use client";

/* eslint-disable @next/next/no-img-element -- vistas previas locales (blob:) */
import { useRef, useState, useTransition } from "react";
import { saveBrandAsset, removeBrandAsset, updateBrand } from "./actions";
import { buttonCls } from "@/components/ui";
import { BrandHeader } from "@/components/brand-mark";
import { StampCard } from "@/components/stamp-card";
import { StampIconGlyph } from "@/components/stamp-face";
import {
  ASSET_KINDS,
  COLOR_FIELDS,
  DEFAULT_BRAND,
  FONTS,
  PALETTES,
  STAMP_ICONS,
  brandProblems,
  brandVars,
  cardBase,
  cardStyle,
  colorsFrom,
  contrast,
  normalizeHex,
  pageBackground,
  randomColors,
  readableOn,
  stampLook,
  textureStyle,
  type AssetKind,
  type Brand,
  type BrandAssets,
  type ColorKey,
  type StampIconName,
} from "@/lib/brand";

type Props = {
  brand: Brand;
  assets: BrandAssets;
  businessName: string;
  city: string | null;
  reward: string;
  stampsRequired: number;
  owner: boolean;
};

const labelCls = "mb-2 block font-mono text-[10px] uppercase tracking-[0.14em] text-faint";

// ─── Imágenes ───────────────────────────────────────────────────────────────

/** Tamaño máximo (px del lado mayor) y peso por tipo de imagen. */
const IMG: Record<AssetKind, { px: number; bytes: number; photo: boolean }> = {
  logo: { px: 512, bytes: 400 * 1024, photo: false },
  stamp: { px: 256, bytes: 250 * 1024, photo: false },
  page: { px: 1600, bytes: 900 * 1024, photo: true },
  card: { px: 1000, bytes: 700 * 1024, photo: true },
};

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob | null>((res) => canvas.toBlob(res, type, quality));
}

/**
 * Achica la imagen en el navegador y la pasa a WebP (o PNG/JPG si el navegador
 * no sabe). Acepta SVG: al dibujarlo en un canvas queda como imagen común.
 */
async function shrinkImage(file: File, kind: AssetKind): Promise<Blob> {
  const { px, bytes, photo } = IMG[kind];
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w0 = img.naturalWidth || px;
    const h0 = img.naturalHeight || px;
    for (const max of [px, Math.round(px * 0.75), Math.round(px * 0.5)]) {
      const scale = Math.min(1, max / Math.max(w0, h0));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(w0 * scale));
      canvas.height = Math.max(1, Math.round(h0 * scale));
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      let blob = await toBlob(canvas, "image/webp", photo ? 0.8 : 0.9);
      if (!blob || blob.type !== "image/webp")
        blob = photo ? await toBlob(canvas, "image/jpeg", 0.82) : await toBlob(canvas, "image/png");
      if (blob && blob.size > bytes && !photo) blob = await toBlob(canvas, "image/jpeg", 0.85);
      if (blob && blob.size <= bytes) return blob;
    }
    throw new Error("too big");
  } finally {
    URL.revokeObjectURL(url);
  }
}

type PendingImage = { blob: Blob; url: string } | "remove";

function ImagePicker({
  label,
  url,
  onPick,
  onRemove,
  hint,
}: {
  label: string;
  url?: string;
  onPick: (f: File) => void;
  onRemove: () => void;
  hint?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <span className={labelCls}>{label}</span>
      <div className="flex flex-wrap items-center gap-3">
        <div className="grid h-16 w-24 shrink-0 place-items-center overflow-hidden border border-dashed border-line bg-paper-2 p-1">
          {url ? (
            <img src={url} alt="" className="max-h-full max-w-full object-contain" />
          ) : (
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">Vacío</span>
          )}
        </div>
        <button type="button" onClick={() => input.current?.click()} className={buttonCls("ghost")}>
          {url ? "Cambiar" : "Subir imagen"}
        </button>
        {url && (
          <button type="button" onClick={onRemove} className={buttonCls("ghost")}>
            Quitar
          </button>
        )}
        <input
          ref={input}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onPick(f);
            e.target.value = "";
          }}
        />
      </div>
      {hint && <p className="mt-1.5 text-[12px] text-faint">{hint}</p>}
    </div>
  );
}

// ─── Controles chicos ───────────────────────────────────────────────────────

function Chip({
  on,
  onClick,
  children,
  className = "",
  style,
  title,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      title={title}
      style={style}
      className={`rounded-[var(--radius)] border px-2.5 py-1.5 text-[13px] ${
        on ? "border-spot text-spot" : "border-line text-ink-2 hover:border-ink"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function Choice<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([id, label]) => (
        <Chip key={id} on={value === id} onClick={() => onChange(id)}>
          {label}
        </Chip>
      ))}
    </div>
  );
}

/**
 * Color: selector visual + código hexadecimal escribible a mano (con o sin #,
 * de 3 o 6 dígitos). El color se aplica apenas el código es válido.
 */
function ColorField({
  label,
  value,
  onChange,
  muted,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  muted?: boolean;
}) {
  // Lo que se está escribiendo (null = mostrar el color actual).
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? value;
  const digits = text.trim().replace(/^#/, "");
  const valid = (digits.length === 3 || digits.length === 6) && normalizeHex(text) != null;

  return (
    <div className={`block min-w-0 ${muted ? "opacity-45" : ""}`}>
      <span className={`${labelCls} truncate`}>{label}</span>
      <span
        className={`flex items-center gap-2 border-b py-1 ${valid ? "border-ink" : "border-spot"}`}
      >
        <input
          type="color"
          value={value}
          aria-label={`${label}: elegir color`}
          onChange={(e) => {
            setDraft(null);
            onChange(e.target.value);
          }}
          className="h-7 w-9 shrink-0 cursor-pointer rounded-[2px] border border-line bg-transparent p-0.5"
        />
        <input
          type="text"
          value={text.toUpperCase()}
          aria-label={`${label}: código hexadecimal`}
          aria-invalid={!valid}
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="#RRGGBB"
          onChange={(e) => {
            const v = e.target.value;
            setDraft(v);
            const d = v.trim().replace(/^#/, "");
            const hex = normalizeHex(v);
            if (hex && (d.length === 3 || d.length === 6)) onChange(hex);
          }}
          onBlur={() => setDraft(null)}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          className="w-full min-w-0 border-0 bg-transparent font-mono text-base outline-none md:text-[13px]"
        />
      </span>
    </div>
  );
}

function Slider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className={labelCls}>
        {label} · {value}%
      </span>
      <input
        type="range"
        min={0}
        max={90}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--color-spot)]"
      />
    </label>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-4 border-t border-line pt-5">
      <legend className="pr-2 font-display text-base font-semibold">{title}</legend>
      {children}
    </fieldset>
  );
}

/** Último emoji/carácter escrito (para el campo del sello). */
function lastGrapheme(s: string): string {
  const parts = [...new Intl.Segmenter("es", { granularity: "grapheme" }).segment(s.trim())];
  return parts.at(-1)?.segment ?? "";
}

const QUICK_EMOJIS = "☕ 🧉 🍦 🍕 🥐 🍰 🧁 🍩 🍪 🍔 🌮 🍣 🥗 🍺 🍷 🍹 💈 💅 💇 🐾 💪 🧘 🌸 🌿 🎁 ⭐ ❤️ 🔥 ✨ 👑 💎 😀".split(" ");

// Pares fondo → texto: si el fondo cambia y el texto deja de leerse, lo corregimos solos.
const PAIRS: [ColorKey, ColorKey, number][] = [
  ["page", "text", 4.5],
  ["cardBg", "cardText", 4.5],
  ["button", "buttonText", 3],
  ["stamp", "stampIcon", 2],
];

// ─── Formulario ─────────────────────────────────────────────────────────────

/**
 * Marca del comercio: logo, un color por elemento, fondo (color, degradé o
 * imagen + textura), tarjeta, sello (ícono, emoji, imagen, logo o inicial),
 * tipografías y esquinas. Se ve en la tarjeta del cliente y en el QR del local.
 */
export function BrandForm(initial: Props) {
  const [brand, setBrand] = useState<Brand>(initial.brand);
  const set = (patch: Partial<Brand>) => setBrand((b) => ({ ...b, ...patch }));

  const [images, setImages] = useState<Partial<Record<AssetKind, PendingImage>>>({});
  const [imgError, setImgError] = useState<string | null>(null);
  const [busyImg, setBusyImg] = useState(false);
  const [saving, startSaving] = useTransition();
  const [result, setResult] = useState<{ ok?: boolean; error?: string } | null>(null);

  // Imágenes tal como se ven ahora (las nuevas sin guardar incluidas).
  const shown: BrandAssets = {};
  for (const k of ASSET_KINDS) {
    const p = images[k];
    const url = p === "remove" ? undefined : (p?.url ?? initial.assets[k]);
    if (url) shown[k] = url;
  }

  function setImage(kind: AssetKind, next: PendingImage | undefined) {
    setImages((m) => {
      const old = m[kind];
      if (old && old !== "remove") URL.revokeObjectURL(old.url);
      return { ...m, [kind]: next };
    });
  }

  async function pick(kind: AssetKind, file: File) {
    setImgError(null);
    if (!file.type.startsWith("image/")) {
      setImgError("Elegí una imagen (PNG, JPG, WebP o SVG).");
      return;
    }
    setBusyImg(true);
    try {
      const blob = await shrinkImage(file, kind);
      setImage(kind, { blob, url: URL.createObjectURL(blob) });
    } catch {
      setImgError("No pudimos usar esa imagen. Probá con otra.");
    } finally {
      setBusyImg(false);
    }
  }

  const remove = (kind: AssetKind) =>
    setImage(kind, initial.assets[kind] ? "remove" : undefined);

  function setColor(key: ColorKey, value: string) {
    setBrand((b) => {
      const n = { ...b, [key]: value };
      for (const [bg, fg, min] of PAIRS) {
        if (key !== bg) continue;
        const base = fg === "cardText" ? cardBase(n) : n[bg];
        if (contrast(n[fg], base) < min) n[fg] = readableOn(base, n.text);
      }
      // Tarjeta transparente: su texto va sobre el fondo de la página.
      if (key === "page" && n.cardFill === "clear" && contrast(n.cardText, n.page) < 4.5)
        n.cardText = n.text;
      return n;
    });
  }

  function save() {
    setResult(null);
    startSaving(async () => {
      for (const k of ASSET_KINDS) {
        const p = images[k];
        if (!p) continue;
        let r;
        if (p === "remove") {
          r = await removeBrandAsset(k);
        } else {
          // Una imagen por envío: el servidor corta los envíos de más de 1 MB.
          const fd = new FormData();
          fd.set("kind", k);
          fd.set("file", p.blob, k);
          r = await saveBrandAsset(fd);
        }
        if (r?.error) {
          setResult({ error: r.error });
          return;
        }
        setImage(k, undefined);
      }
      const r = await updateBrand(brand);
      setResult(r?.error ? { error: r.error } : { ok: true });
    });
  }

  const { errors, warnings } = brandProblems(brand);
  const previewFilled = Math.min(4, Math.max(1, initial.stampsRequired - 2));
  const texture = textureStyle(brand) ?? {
    backgroundImage: "var(--grain)",
    backgroundSize: "auto",
    opacity: 0.035,
    mixBlendMode: "multiply" as const,
  };
  const previewBg = pageBackground(brand, shown);

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] xl:gap-10">
      <div className="flex min-w-0 flex-col gap-7">
        <ImagePicker
          label="Logo"
          url={shown.logo}
          onPick={(f) => pick("logo", f)}
          onRemove={() => remove("logo")}
          hint="Mejor con fondo transparente (PNG o SVG). Va en la tarjeta y en los avisos."
        />

        <Group title="Colores">
          <div className="flex flex-wrap gap-2">
            {PALETTES.map((p) => (
              <Chip
                key={p.name}
                on={p.page === brand.page && p.text === brand.text && p.accent === brand.accent}
                onClick={() => set(colorsFrom(p.page, p.text, p.accent))}
                className="flex items-center gap-2"
              >
                <span className="flex h-4 w-7 overflow-hidden rounded-[2px] border border-line" aria-hidden>
                  <span className="flex-1" style={{ background: p.page }} />
                  <span className="flex-1" style={{ background: p.accent }} />
                  <span className="flex-1" style={{ background: p.text }} />
                </span>
                {p.name}
              </Chip>
            ))}
            <Chip on={false} onClick={() => set(randomColors())}>
              🎲 Al azar
            </Chip>
          </div>
          <p className="-mt-1 text-[12px] text-faint">
            Las paletas son un punto de partida: después cambiá cada color como quieras.
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3">
            {COLOR_FIELDS.map(({ key, label }) => (
              <ColorField
                key={key}
                label={label}
                value={brand[key]}
                onChange={(v) => setColor(key, v)}
                muted={key === "cardBg" && brand.cardFill === "clear"}
              />
            ))}
          </div>
        </Group>

        <Group title="Fondo de la página">
          <Choice
            value={brand.bgType}
            onChange={(bgType) => set({ bgType })}
            options={[
              ["color", "Color liso"],
              ["gradient", "Degradé"],
              ["image", "Imagen"],
            ]}
          />
          {brand.bgType === "gradient" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <ColorField label="Segundo color" value={brand.bgTo} onChange={(bgTo) => set({ bgTo })} />
              <div>
                <span className={labelCls}>Dirección</span>
                <Choice
                  value={brand.bgDir}
                  onChange={(bgDir) => set({ bgDir })}
                  options={[
                    ["down", "↓"],
                    ["diag", "↘"],
                    ["side", "→"],
                    ["radial", "◎"],
                  ]}
                />
              </div>
            </div>
          )}
          {brand.bgType === "image" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <ImagePicker
                label="Imagen de fondo"
                url={shown.page}
                onPick={(f) => pick("page", f)}
                onRemove={() => remove("page")}
              />
              <Slider
                label="Velo (para que se lea)"
                value={brand.bgVeil}
                onChange={(bgVeil) => set({ bgVeil })}
              />
            </div>
          )}
          <div>
            <span className={labelCls}>Textura</span>
            <Choice
              value={brand.texture}
              onChange={(texture) => set({ texture })}
              options={[
                ["none", "Ninguna"],
                ["grain", "Papel"],
                ["dots", "Puntos"],
                ["lines", "Rayas"],
                ["grid", "Cuadrícula"],
              ]}
            />
          </div>
        </Group>

        <Group title="Tarjeta">
          <Choice
            value={brand.cardFill}
            onChange={(cardFill) =>
              setBrand((b) => {
                const n = { ...b, cardFill };
                if (contrast(n.cardText, cardBase(n)) < 4.5) n.cardText = readableOn(cardBase(n), n.text);
                return n;
              })
            }
            options={[
              ["clear", "Transparente"],
              ["color", "Color"],
              ["image", "Imagen"],
            ]}
          />
          {brand.cardFill === "image" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <ImagePicker
                label="Imagen de la tarjeta"
                url={shown.card}
                onPick={(f) => pick("card", f)}
                onRemove={() => remove("card")}
              />
              <Slider
                label="Velo (para que se lea)"
                value={brand.cardVeil}
                onChange={(cardVeil) => set({ cardVeil })}
              />
            </div>
          )}
          <p className="-mt-1 text-[12px] text-faint">
            Los colores de la tarjeta (fondo, texto y bordes) están arriba, en Colores.
          </p>
        </Group>

        <Group title="Sello">
          <Choice
            value={brand.stampKind}
            onChange={(stampKind) => set({ stampKind })}
            options={[
              ["icon", "Ícono"],
              ["emoji", "Emoji"],
              ["image", "Imagen propia"],
              ["logo", "Mi logo"],
              ["initial", "Inicial"],
            ]}
          />
          {brand.stampKind === "icon" && (
            <div className="grid max-h-52 grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5 overflow-y-auto pr-1">
              {(Object.keys(STAMP_ICONS) as StampIconName[]).map((name) => (
                <Chip
                  key={name}
                  on={brand.stampIconName === name}
                  onClick={() => set({ stampIconName: name })}
                  title={STAMP_ICONS[name]}
                  className="grid aspect-square place-items-center !p-0"
                >
                  <StampIconGlyph name={name} className="size-5" />
                  <span className="sr-only">{STAMP_ICONS[name]}</span>
                </Chip>
              ))}
            </div>
          )}
          {brand.stampKind === "emoji" && (
            <div className="flex flex-col gap-3">
              <label className="block max-w-40">
                <span className={labelCls}>Tu emoji (o cualquier letra)</span>
                <input
                  value={brand.stampEmoji}
                  onChange={(e) => {
                    const g = lastGrapheme(e.target.value);
                    if (g) set({ stampEmoji: g });
                  }}
                  className="w-full border-0 border-b border-ink bg-transparent py-1.5 text-2xl outline-none focus:border-spot"
                />
              </label>
              <div className="flex flex-wrap gap-1">
                {QUICK_EMOJIS.map((e) => (
                  <Chip
                    key={e}
                    on={brand.stampEmoji === e}
                    onClick={() => set({ stampEmoji: e })}
                    className="!px-1.5 !py-0.5 text-lg"
                  >
                    {e}
                  </Chip>
                ))}
              </div>
            </div>
          )}
          {brand.stampKind === "image" && (
            <ImagePicker
              label="Imagen del sello"
              url={shown.stamp}
              onPick={(f) => pick("stamp", f)}
              onRemove={() => remove("stamp")}
              hint="Cuadrada y con fondo transparente queda mejor."
            />
          )}
          {brand.stampKind === "logo" && !shown.logo && (
            <p className="text-[13px] text-spot">Subí tu logo arriba para usarlo como sello.</p>
          )}
          {(brand.stampKind === "image" || brand.stampKind === "logo") && (
            <div>
              <span className={labelCls}>Imagen</span>
              <Choice
                value={brand.stampFit}
                onChange={(stampFit) => set({ stampFit })}
                options={[
                  ["contain", "Adentro del sello"],
                  ["cover", "Llenar el sello"],
                ]}
              />
            </div>
          )}
          <div>
            <span className={labelCls}>Forma</span>
            <Choice
              value={brand.stampShape}
              onChange={(stampShape) => set({ stampShape })}
              options={[
                ["circle", "Círculo"],
                ["rounded", "Cuadrado"],
                ["none", "Solo el ícono"],
              ]}
            />
          </div>
        </Group>

        <Group title="Tipografías">
          {(
            [
              ["fontTitle", "Títulos", FONTS],
              ["fontBody", "Texto", FONTS.filter((f) => f.body)],
            ] as const
          ).map(([key, label, list]) => (
            <div key={key}>
              <span className={labelCls}>{label}</span>
              <div className="flex flex-wrap gap-1.5">
                {list.map((f) => (
                  <Chip
                    key={f.id}
                    on={brand[key] === f.id}
                    onClick={() => set({ [key]: f.id })}
                    style={{ fontFamily: `var(--font-${f.id})` }}
                    className="text-[15px]"
                  >
                    {f.label}
                  </Chip>
                ))}
              </div>
            </div>
          ))}
        </Group>

        <Group title="Esquinas">
          <Choice
            value={brand.corners}
            onChange={(corners) => set({ corners })}
            options={[
              ["square", "Rectas"],
              ["soft", "Suaves"],
              ["round", "Redondeadas"],
            ]}
          />
        </Group>

        <div className="flex flex-col gap-3 border-t border-line pt-5">
          {imgError && <p className="text-sm text-spot">{imgError}</p>}
          {[...errors, ...warnings].map((m) => (
            <p key={m} className={`text-[13px] ${errors.includes(m) ? "text-spot" : "text-ink-2"}`}>
              {errors.includes(m) ? "✕ " : "⚠ "}
              {m}
            </p>
          ))}
          {!initial.owner && (
            <p className="text-[13px] text-faint">Solo el dueño puede cambiar la marca.</p>
          )}
          {result?.error && <p className="text-sm text-spot">{result.error}</p>}
          {result?.ok && <p className="text-sm text-spot">✓ Marca guardada.</p>}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={save}
              disabled={saving || busyImg || errors.length > 0 || !initial.owner}
              className={buttonCls("spot")}
            >
              {saving ? "Guardando…" : busyImg ? "Procesando imagen…" : "Guardar marca"}
            </button>
            <button type="button" onClick={() => setBrand(DEFAULT_BRAND)} className={buttonCls("ghost")}>
              Volver a la original
            </button>
          </div>
        </div>
      </div>

      {/* Vista previa: la tarjeta tal como la ve el cliente */}
      <div className="min-w-0 xl:sticky xl:top-6 xl:self-start">
        <span className={labelCls}>Vista previa</span>
        <div
          className="relative isolate overflow-hidden border border-line bg-paper p-4 font-sans text-ink sm:p-5"
          style={{
            ...(brandVars(brand) as React.CSSProperties),
            ...(previewBg ? { background: previewBg } : {}),
          }}
        >
          <div className="pointer-events-none absolute inset-0 -z-10" style={texture} aria-hidden />
          <div className="mb-4 border-b border-line pb-3">
            <BrandHeader
              name={initial.businessName}
              sub={initial.city ? `Tu tarjeta · ${initial.city}` : null}
              logoUrl={shown.logo}
            />
          </div>
          <p className="font-display text-2xl font-semibold tracking-tight">
            Hola, <em className="not-italic text-spot">Sofía</em>
          </p>
          <p className="mb-4 mt-0.5 text-[13px] text-ink-2">
            Te faltan {initial.stampsRequired - previewFilled} sellos para tu próximo premio.
          </p>
          <StampCard
            brandName={initial.businessName}
            brandSub={initial.city ?? undefined}
            logoUrl={shown.logo}
            stamp={{ ...stampLook(brand, shown) }}
            style={cardStyle(brand, shown) as React.CSSProperties}
            reward={initial.reward}
            filled={previewFilled}
            required={initial.stampsRequired}
            who="Sofía Martínez"
            code="#K7Q2MD"
          />
          <span className={`${buttonCls("spot")} mt-3 w-full py-3`}>Canjear premio</span>
        </div>
      </div>
    </div>
  );
}
