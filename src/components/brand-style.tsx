import { brandCss, type Brand } from "@/lib/brand";

/**
 * Aplica la marca del comercio a toda la página (fondo del body, diálogos,
 * etc.) pisando las variables del tema. El CSS sale de valores validados.
 */
export function BrandStyle({ brand }: { brand: Brand }) {
  const css = brandCss(brand);
  if (!css) return null;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
