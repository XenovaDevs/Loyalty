"use client";

/* eslint-disable @next/next/no-img-element -- vista previa local del logo (blob:) */
import { useActionState, useRef, useState } from "react";
import { updateBrand, type FormResult } from "./actions";
import { buttonCls } from "@/components/ui";
import { BrandHeader } from "@/components/brand-mark";
import { StampCard } from "@/components/stamp-card";
import { StampMark } from "@/components/stamp-mark";
import {
  DEFAULT_BRAND,
  PALETTES,
  STAMP_ICONS,
  autoTextFor,
  brandVars,
  contrast,
  MIN_TEXT_CONTRAST,
  MIN_ACCENT_CONTRAST,
  type Brand,
  type BrandFont,
  type StampIcon,
} from "@/lib/brand";

type Props = {
  brand: Brand;
  logoUrl: string | null;
  businessName: string;
  city: string | null;
  reward: string;
  stampsRequired: number;
  owner: boolean;
};

const labelCls = "mb-2 block font-mono text-[10px] uppercase tracking-[0.14em] text-faint";

const STAMP_LABEL: Record<StampIcon, string> = {
  star: "Estrella",
  heart: "Corazón",
  coffee: "Café",
  check: "Tilde",
  bolt: "Rayo",
  initial: "Inicial",
};

const FONT_OPTS: { id: BrandFont; label: string; family: string }[] = [
  { id: "serif", label: "Clásica", family: "var(--font-fraunces)" },
  { id: "sans", label: "Moderna", family: "var(--font-hanken)" },
  { id: "mono", label: "Técnica", family: "var(--font-jetbrains)" },
];

const LOGO_MAX_PX = 512;
const LOGO_MAX_BYTES = 400 * 1024;

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob | null>((res) => canvas.toBlob(res, type, quality));
}

/**
 * Achica el logo en el navegador (máx. 512 px) y lo pasa a WebP/PNG. También
 * acepta SVG: al dibujarlo en un canvas queda como imagen común (sin scripts).
 */
async function shrinkLogo(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w0 = img.naturalWidth || LOGO_MAX_PX;
    const h0 = img.naturalHeight || LOGO_MAX_PX;
    const scale = Math.min(1, LOGO_MAX_PX / Math.max(w0, h0));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w0 * scale));
    canvas.height = Math.max(1, Math.round(h0 * scale));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);

    // WebP mantiene la transparencia y pesa poco; Safari viejo devuelve PNG.
    let blob = await toBlob(canvas, "image/webp", 0.9);
    if (!blob || blob.type !== "image/webp") blob = await toBlob(canvas, "image/png");
    if (!blob || blob.size > LOGO_MAX_BYTES) blob = await toBlob(canvas, "image/jpeg", 0.85);
    if (!blob || blob.size > LOGO_MAX_BYTES) throw new Error("too big");
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function ColorField({
  label,
  name,
  value,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block min-w-0">
      <span className={labelCls}>{label}</span>
      <span className="flex items-center gap-2.5 border-b border-ink py-1.5">
        <input
          type="color"
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-10 shrink-0 cursor-pointer rounded-[2px] border border-line bg-transparent p-0.5"
        />
        <span className="truncate font-mono text-[13px] uppercase">{value}</span>
      </span>
    </label>
  );
}

/**
 * Marca del comercio: logo, colores, ícono del sello, tipografía y esquinas.
 * Se ve en la tarjeta del cliente y en la página del QR del local.
 */
export function BrandForm(initial: Props) {
  const [brand, setBrand] = useState<Brand>(initial.brand);
  const set = (patch: Partial<Brand>) => setBrand((b) => ({ ...b, ...patch }));

  // Logo: el archivo ya achicado va en un ref y se suma al enviar el formulario.
  const logoBlob = useRef<Blob | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const shownLogo = removeLogo ? null : (logoPreview ?? initial.logoUrl);

  const [state, action, pending] = useActionState<FormResult, FormData>(
    async (prev, fd) => {
      if (logoBlob.current) fd.set("logo", logoBlob.current, "logo");
      const r = await updateBrand(prev, fd);
      if (r?.ok) {
        logoBlob.current = null;
        setRemoveLogo(false);
        setLogoPreview((old) => {
          if (old) URL.revokeObjectURL(old);
          return null;
        });
      }
      return r;
    },
    undefined,
  );

  async function onLogoFile(file: File | undefined) {
    setLogoError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLogoError("Elegí una imagen (PNG, JPG, WebP o SVG).");
      return;
    }
    setProcessing(true);
    try {
      const blob = await shrinkLogo(file);
      logoBlob.current = blob;
      setRemoveLogo(false);
      setLogoPreview((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(blob);
      });
    } catch {
      setLogoError("No pudimos leer esa imagen. Probá con otra.");
    } finally {
      setProcessing(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function quitarLogo() {
    logoBlob.current = null;
    setLogoPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    setRemoveLogo(initial.logoUrl != null);
  }

  // Al cambiar el fondo, si el texto deja de leerse lo pasamos a claro/oscuro.
  function setBg(bg: string) {
    setBrand((b) => ({
      ...b,
      bg,
      text: contrast(b.text, bg) < MIN_TEXT_CONTRAST ? autoTextFor(bg) : b.text,
    }));
  }

  const textOk = contrast(brand.text, brand.bg) >= MIN_TEXT_CONTRAST;
  const accentOk = contrast(brand.accent, brand.bg) >= MIN_ACCENT_CONTRAST;
  const previewFilled = Math.min(4, Math.max(1, initial.stampsRequired - 2));

  return (
    <form
      action={action}
      className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] xl:gap-10"
    >
      <div className="flex min-w-0 flex-col gap-7">
        {/* Logo */}
        <div>
          <span className={labelCls}>Logo</span>
          <div className="flex flex-wrap items-center gap-4">
            <div className="grid h-16 w-28 shrink-0 place-items-center border border-dashed border-line bg-paper-2 p-1.5">
              {shownLogo ? (
                <img src={shownLogo} alt="Logo" className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                  Sin logo
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={processing}
                className={buttonCls("ghost")}
              >
                {processing ? "Procesando…" : shownLogo ? "Cambiar logo" : "Subir logo"}
              </button>
              {shownLogo && (
                <button type="button" onClick={quitarLogo} className={buttonCls("ghost")}>
                  Quitar
                </button>
              )}
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
              onChange={(e) => onLogoFile(e.target.files?.[0])}
            />
            <input type="hidden" name="removeLogo" value={removeLogo ? "1" : ""} />
          </div>
          <p className="mt-2 text-[12px] text-faint">
            Mejor con fondo transparente (PNG o SVG). Se usa en la tarjeta y en
            los avisos al cliente.
          </p>
          {logoError && <p className="mt-1.5 text-sm text-spot">{logoError}</p>}
        </div>

        {/* Paletas */}
        <div>
          <span className={labelCls}>Paletas</span>
          <div className="flex flex-wrap gap-2">
            {PALETTES.map((p) => {
              const on = p.accent === brand.accent && p.bg === brand.bg && p.text === brand.text;
              return (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => set({ accent: p.accent, bg: p.bg, text: p.text })}
                  className={`flex items-center gap-2 rounded-[var(--radius)] border px-2.5 py-1.5 text-[13px] ${
                    on ? "border-spot text-spot" : "border-line text-ink-2 hover:border-ink"
                  }`}
                >
                  <span
                    className="flex h-4 w-7 overflow-hidden rounded-[2px] border border-line"
                    aria-hidden
                  >
                    <span className="flex-1" style={{ background: p.bg }} />
                    <span className="flex-1" style={{ background: p.accent }} />
                    <span className="flex-1" style={{ background: p.text }} />
                  </span>
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Colores */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <ColorField
            label="Color principal"
            name="accent"
            value={brand.accent}
            onChange={(accent) => set({ accent })}
          />
          <ColorField label="Fondo" name="bg" value={brand.bg} onChange={setBg} />
          <ColorField
            label="Texto"
            name="text"
            value={brand.text}
            onChange={(text) => set({ text })}
          />
        </div>
        {(!textOk || !accentOk) && (
          <p className="-mt-3 text-[13px] text-spot">
            {!textOk
              ? "El texto casi no se lee sobre ese fondo."
              : "El color principal casi no se distingue del fondo."}
          </p>
        )}

        {/* Ícono del sello */}
        <div>
          <span className={labelCls}>Ícono del sello</span>
          <input type="hidden" name="stamp" value={brand.stamp} />
          <div className="flex flex-wrap gap-2">
            {STAMP_ICONS.map((icon) => {
              const on = brand.stamp === icon;
              return (
                <button
                  key={icon}
                  type="button"
                  onClick={() => set({ stamp: icon })}
                  aria-pressed={on}
                  className={`flex flex-col items-center gap-1 rounded-[var(--radius)] border px-2.5 py-2 text-[11px] ${
                    on ? "border-spot text-spot" : "border-line text-ink-2 hover:border-ink"
                  }`}
                >
                  <StampMark
                    icon={icon}
                    initial={initial.businessName.charAt(0).toUpperCase()}
                    className="size-6"
                  />
                  {STAMP_LABEL[icon]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tipografía y esquinas */}
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <span className={labelCls}>Tipografía de títulos</span>
            <input type="hidden" name="font" value={brand.font} />
            <div className="flex flex-wrap gap-2">
              {FONT_OPTS.map((f) => {
                const on = brand.font === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => set({ font: f.id })}
                    aria-pressed={on}
                    className={`flex flex-col items-center rounded-[var(--radius)] border px-3 py-1.5 text-[11px] ${
                      on ? "border-spot text-spot" : "border-line text-ink-2 hover:border-ink"
                    }`}
                  >
                    <span className="text-lg font-semibold leading-tight" style={{ fontFamily: f.family }}>
                      Aa
                    </span>
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <span className={labelCls}>Esquinas</span>
            <input type="hidden" name="corners" value={brand.corners} />
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["square", "Rectas", "3px"],
                  ["round", "Redondeadas", "10px"],
                ] as const
              ).map(([id, label, r]) => {
                const on = brand.corners === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => set({ corners: id })}
                    aria-pressed={on}
                    className={`flex flex-col items-center gap-1 rounded-[var(--radius)] border px-3 py-2 text-[11px] ${
                      on ? "border-spot text-spot" : "border-line text-ink-2 hover:border-ink"
                    }`}
                  >
                    <span
                      className="h-5 w-8 border-2 border-current"
                      style={{ borderRadius: r }}
                      aria-hidden
                    />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {!initial.owner && (
          <p className="text-[13px] text-faint">Solo el dueño puede cambiar la marca.</p>
        )}
        {state?.error && <p className="text-sm text-spot">{state.error}</p>}
        {state?.ok && <p className="text-sm text-spot">✓ Marca guardada.</p>}
        <div className="flex flex-wrap gap-2">
          <button
            disabled={pending || processing || !textOk || !initial.owner}
            className={buttonCls("spot")}
          >
            {pending ? "Guardando…" : "Guardar marca"}
          </button>
          <button
            type="button"
            onClick={() => setBrand(DEFAULT_BRAND)}
            className={buttonCls("ghost")}
          >
            Volver a la original
          </button>
        </div>
      </div>

      {/* Vista previa: la tarjeta tal como la ve el cliente */}
      <div className="min-w-0 xl:sticky xl:top-6 xl:self-start">
        <span className={labelCls}>Vista previa</span>
        <div
          className="border border-line bg-paper p-4 text-ink sm:p-5"
          style={brandVars(brand) as React.CSSProperties}
        >
          <div className="mb-4 border-b border-line pb-3">
            <BrandHeader
              name={initial.businessName}
              sub={initial.city ? `Tu tarjeta · ${initial.city}` : null}
              logoUrl={shownLogo}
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
            logoUrl={shownLogo}
            stampIcon={brand.stamp}
            reward={initial.reward}
            filled={previewFilled}
            required={initial.stampsRequired}
            who="Sofía Martínez"
            code="#K7Q2MD"
          />
          <span className={`${buttonCls("spot")} mt-3 w-full py-3`}>Canjear premio</span>
        </div>
      </div>
    </form>
  );
}
