import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Logo del comercio (público: se ve en la tarjeta del cliente y en los avisos).
 * Con ?v=<fecha del logo> la URL cambia cada vez que se sube uno nuevo, así
 * que se puede cachear para siempre.
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/logo/[id]">) {
  const { id } = await ctx.params;
  if (!/^[a-z0-9]{10,40}$/i.test(id)) return new Response(null, { status: 404 });

  const logo = await prisma.businessLogo.findUnique({ where: { businessId: id } });
  if (!logo) return new Response(null, { status: 404 });

  const versioned = req.nextUrl.searchParams.get("v") === String(logo.updatedAt.getTime());
  return new Response(new Uint8Array(logo.data), {
    headers: {
      // Solo tipos de imagen "inertes" (nunca SVG: podría llevar scripts).
      "Content-Type": logo.mime,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
      "Cache-Control": versioned
        ? "public, max-age=31536000, immutable"
        : "public, max-age=300",
    },
  });
}
