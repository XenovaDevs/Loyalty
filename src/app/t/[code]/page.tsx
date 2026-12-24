import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { progressOf } from "@/lib/membership";
import { parseMessages } from "@/lib/notify";
import { StampCard } from "@/components/stamp-card";
import { CouponCard } from "@/components/coupon-card";
import { NotifyToggle } from "./notify-toggle";
import { ProximityNotifier } from "./proximity-notifier";
import { QrBanner } from "./qr-banner";
import { RedeemButton } from "./redeem-button";
import { UsedStamp } from "./used-stamp";
import { dayKeyInBusinessTz } from "@/lib/geo";
import { AutoRefresh } from "@/components/auto-refresh";
import { BrandHeader } from "@/components/brand-mark";
import { BrandStyle } from "@/components/brand-style";
import { parseBrand, assetUrls, cardStyle, stampLook } from "@/lib/brand";
import type { Viewport } from "next";

/** Barra del navegador (Android) del color de fondo del comercio. */
export async function generateViewport({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Viewport> {
  const { code } = await params;
  const c = await prisma.customer.findUnique({
    where: { code: code.toUpperCase() },
    select: { business: { select: { brand: true } } },
  });
  return { themeColor: parseBrand(c?.business.brand).page };
}

export default async function CustomerCardPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  // ?r= resultado del escaneo del QR del local (lo pone /q/[token]).
  searchParams: Promise<{ r?: string; nuevo?: string }>;
}) {
  const { code } = await params;
  const { r, nuevo } = await searchParams;
  const customer = await prisma.customer.findUnique({
    where: { code: code.toUpperCase() },
    include: {
      business: { include: { assets: { select: { kind: true, updatedAt: true } } } },
      memberships: {
        include: { program: true, events: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!customer) notFound();

  // Los programas pausados no se muestran al cliente.
  const memberships = customer.memberships.filter((m) => m.program.active);

  const stampMembership = memberships.find(
    (m) => m.program.type === "STAMPS",
  );
  const prog = stampMembership ? progressOf(stampMembership) : null;

  // Cupones del cliente.
  const couponMemberships = memberships.filter(
    (m) => m.program.type === "COUPON",
  );

  // Aviso de cercanía del local (franja horaria con fallback al horario del local).
  const b = customer.business;
  const notifyMessages = parseMessages(b.notifyMessages);
  const notifyOn =
    b.notifyEnabled &&
    b.latitude != null &&
    b.longitude != null &&
    notifyMessages.length > 0;

  // Último canje de premio de HOY (para mostrarle al personal que se acaba de canjear).
  const today = dayKeyInBusinessTz();
  const rewardRedeemedToday = stampMembership?.events
    .filter((e) => e.type === "REDEEM" && dayKeyInBusinessTz(e.createdAt) === today)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];

  const firstName = customer.name.split(" ")[0];
  const brand = parseBrand(b.brand);
  const assets = assetUrls(b.id, b.assets);
  const logo = assets.logo ?? null;
  const card = cardStyle(brand, assets) as React.CSSProperties;

  return (
    <main className="relative z-10 mx-auto flex min-h-dvh max-w-md flex-col px-6 py-10">
      <BrandStyle brand={brand} assets={assets} />
      <AutoRefresh intervalMs={10000} />
      <QrBanner status={r} nuevo={nuevo === "1"} />
      <header className="mb-5 border-b border-line pb-4">
        <BrandHeader
          name={b.name}
          sub={b.city ? `Tu tarjeta · ${b.city}` : null}
          logoUrl={logo}
        />
      </header>

      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Hola, <em className="not-italic text-spot">{firstName}</em>
      </h1>
      {prog && (
        <p className="mb-5 mt-0.5 text-sm leading-relaxed text-ink-2">
          {prog.isComplete
            ? "¡Tenés un premio listo! Canjealo en el local al momento de pagar."
            : `Te faltan ${prog.remaining} sellos para tu próximo premio.`}
        </p>
      )}

      {stampMembership && prog && (
        <StampCard
          brandName={customer.business.name}
          brandSub={customer.business.city ?? undefined}
          logoUrl={logo}
          stamp={stampLook(brand, assets)}
          style={card}
          reward={stampMembership.program.rewardText}
          filled={prog.filled}
          required={prog.required}
          who={customer.name}
          code={`#${customer.code}`}
          complete={prog.isComplete}
        />
      )}
      {stampMembership && prog?.isComplete && (
        <RedeemButton
          code={customer.code}
          membershipId={stampMembership.id}
          kind="reward"
          reward={stampMembership.program.rewardText}
        />
      )}
      {rewardRedeemedToday && (
        <UsedStamp at={rewardRedeemedToday.createdAt} label="Premio canjeado" />
      )}

      {couponMemberships.map((m) => {
        const usedAt = m.events.find((e) => e.type === "REDEEM")?.createdAt;
        const expired =
          m.program.couponExpiresAt != null && m.program.couponExpiresAt < new Date();
        return (
          <div key={m.id} className={stampMembership ? "mt-6" : ""}>
            <CouponCard
              brandName={customer.business.name}
              brandSub={customer.business.city ?? undefined}
              logoUrl={logo}
              style={card}
              reward={m.program.rewardText}
              couponCode={m.program.couponCode}
              expiresAt={m.program.couponExpiresAt}
              used={usedAt != null}
              who={customer.name}
            />
            {usedAt ? (
              <UsedStamp at={usedAt} label="Cupón usado" />
            ) : expired ? (
              <p className="mt-3 text-center text-sm text-ink-2">Este cupón está vencido.</p>
            ) : (
              <RedeemButton
                code={customer.code}
                membershipId={m.id}
                kind="coupon"
                reward={m.program.rewardText}
              />
            )}
          </div>
        );
      })}

      {(stampMembership || couponMemberships.length > 0) && (
        <NotifyToggle code={customer.code} />
      )}

      {notifyOn && (
        <ProximityNotifier
          code={customer.code}
          businessId={b.id}
          title={b.name}
          lat={b.latitude!}
          lng={b.longitude!}
          radiusM={b.notifyRadiusM}
          startHour={b.notifyStartHour ?? b.openHour}
          endHour={b.notifyEndHour ?? b.closeHour}
          messages={notifyMessages}
          icon={logo}
        />
      )}

      {!stampMembership && couponMemberships.length === 0 && (
        <p className="border border-line p-4 text-sm text-ink-2">
          Todavía no estás inscripto en ningún programa.
        </p>
      )}


      <div className="mt-8 mb-5 flex items-center gap-3 text-faint">
        <span className="h-px flex-1 bg-line" />
        <span className="font-mono text-[10px] uppercase tracking-[0.14em]">
          sin apps
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <p className="text-[13px] leading-relaxed text-ink-2">
        Guardá esta página en tu pantalla de inicio y la abrís al toque. No hace
        falta instalar nada.
      </p>
    </main>
  );
}
