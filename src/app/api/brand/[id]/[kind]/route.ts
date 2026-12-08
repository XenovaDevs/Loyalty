import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ASSET_KINDS } from "@/lib/brand";

/**
 * Imágenes de la marca del comercio (logo, sello, fondos). Públicas: se ven en
 * la tarjeta del cliente y en los avisos. Con ?v=<fecha> la URL cambia cada vez
 * que se sube una nueva, así que se pueden cachear para siempre.
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/brand/[id]/[kind]">) {
  const { id, kind } = await ctx.params;
  if (!/^[a-z0-9]{10,40}$/i.test(id) || !(ASSET_KINDS as readonly string[]).includes(kind))
    return new Response(null, { status: 404 });

  const asset = await prisma.businessAsset.findUnique({
    where: { businessId_kind: { businessId: id, kind } },
  });
  if (!asset) return new Response(null, { status: 404 });

  const versioned = req.nextUrl.searchParams.get("v") === String(asset.updatedAt.getTime());
  return new Response(new Uint8Array(asset.data), {
    headers: {
      // Solo tipos de imagen "inertes" (nunca SVG: podría llevar scripts).
      "Content-Type": asset.mime,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
      "Cache-Control": versioned ? "public, max-age=31536000, immutable" : "public, max-age=300",
    },
  });
}
