import { brandCss, type Brand, type BrandAssets } from "@/lib/brand";

/**
 * Aplica la marca del comercio a toda la página (fondo del body, diálogos,
 * etc.) pisando las variables del tema. El CSS sale de valores validados.
 */
export function BrandStyle({ brand, assets }: { brand: Brand; assets: BrandAssets }) {
  const css = brandCss(brand, assets);
  if (!css) return null;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
