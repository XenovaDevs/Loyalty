import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isJoinToken } from "@/lib/ids";
import { readDeviceCustomer } from "@/lib/device";
import { JoinForm } from "./join-form";
import { AutoStamp } from "./auto-stamp";
import { BrandHeader } from "@/components/brand-mark";
import { BrandStyle } from "@/components/brand-style";
import { parseBrand, assetUrls } from "@/lib/brand";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Barra del navegador (Android) del color de fondo del comercio. */
export async function generateViewport({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Viewport> {
  const { token } = await params;
  const b = isJoinToken(token)
    ? await prisma.business.findUnique({ where: { joinToken: token }, select: { brand: true } })
    : null;
  return { themeColor: parseBrand(b?.brand).page };
}

/**
 * QR único del local. Primer escaneo → alta (nombre, apellido, teléfono) y
 * tarjeta con el primer sello. Escaneos siguientes (el celular ya tiene la
 * cookie de la tarjeta) → suma el sello del día.
 *
 * El sello lo suma una Server Action disparada desde el cliente, nunca el GET:
 * las vistas previas de links (WhatsApp, navegadores) abren la URL solas.
 */
export default async function QrPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isJoinToken(token)) notFound();

  const business = await prisma.business.findUnique({
    where: { joinToken: token },
    select: {
      id: true,
      name: true,
      city: true,
      brand: true,
      assets: { select: { kind: true, updatedAt: true } },
    },
  });
  if (!business) notFound();

  const program = await prisma.program.findFirst({
    where: { businessId: business.id, type: "STAMPS", active: true },
    orderBy: { createdAt: "asc" },
    select: { rewardText: true, stampsRequired: true },
  });

  const assets = assetUrls(business.id, business.assets);
  const customerId = await readDeviceCustomer(business.id);
  const customer = customerId
    ? await prisma.customer.findFirst({
        where: { id: customerId, businessId: business.id },
        select: { name: true },
      })
    : null;


  return (
    <main className="relative z-10 mx-auto flex min-h-dvh max-w-md flex-col px-6 py-10">
      <BrandStyle brand={parseBrand(business.brand)} assets={assets} />
      <header className="mb-6 border-b border-line pb-4">
        <BrandHeader name={business.name} sub={business.city} logoUrl={assets.logo} />
      </header>

      {!program ? (
        <p className="border border-line p-4 text-sm text-ink-2">
          Este local todavía no tiene una tarjeta de sellos activa.
        </p>
      ) : customer ? (
        <AutoStamp token={token} firstName={customer.name.split(" ")[0]} />
      ) : (
        <JoinForm
          token={token}
          reward={program.rewardText}
          stampsRequired={program.stampsRequired ?? 10}
        />
      )}
    </main>
  );
}
