"use client";

import { useEffect, useState } from "react";
import { distanceMeters, isOpenNow } from "@/lib/geo";

type Props = {
  code: string; // tarjeta del cliente (a dónde lleva tocar el aviso)
  businessId: string;
  title: string; // nombre del local (título de la notificación)
  lat: number;
  lng: number;
  radiusM: number;
  startHour: number | null;
  endHour: number | null;
  messages: string[];
  icon?: string | null; // logo del comercio (si no, el de Loyalty)
};

type Position = { lat: number; lng: number; accuracy: number };

// Tiempo mínimo entre avisos del local (evita spam del navegador).
const COOLDOWN_MS = 2 * 60 * 60 * 1000;

// El GPS del celular tiene error (más bajo techo): se descuenta del cálculo,
// con tope para no avisar por una ubicación demasiado imprecisa.
const MAX_ACCURACY_MARGIN_M = 100;

// localStorage puede fallar (modo privado, almacenamiento bloqueado).
function readStore(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeStore(key: string, value: string | null) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
}

function formatDistance(m: number): string {
  return m < 1000
    ? `${Math.round(m)} m`
    : `${(m / 1000).toLocaleString("es-AR", { maximumFractionDigits: 1 })} km`;
}

/**
 * Muestra la notificación con el service worker. En Android `new Notification()`
 * no existe (tira "Illegal constructor"): solo se puede por esta vía.
 */
async function showNotice(title: string, options: NotificationOptions) {
  await navigator.serviceWorker.register("/sw.js");
  const reg = await navigator.serviceWorker.ready;
  await reg.showNotification(title, options);
}

/**
 * Aviso de cercanía del local: con la tarjeta abierta, vigila la ubicación del
 * cliente y, cuando entra en el radio (dentro de la franja horaria), muestra
 * una notificación con un mensaje al azar. La activación queda guardada en el
 * dispositivo: al volver a abrir la tarjeta sigue activa.
 */
export function ProximityNotifier({
  code,
  businessId,
  title,
  lat,
  lng,
  radiusM,
  startHour,
  endHour,
  messages,
  icon,
}: Props) {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pos, setPos] = useState<Position | null>(null);
  const [notified, setNotified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enabledKey = `near-on:${businessId}`;
  const lastKey = `near-last:${businessId}`;

  const distance = pos ? distanceMeters(pos.lat, pos.lng, lat, lng) : null;
  const near =
    pos != null &&
    distance != null &&
    distance - Math.min(pos.accuracy, MAX_ACCURACY_MARGIN_M) <= radiusM;

  // Retomar la activación guardada (si el permiso sigue dado).
  useEffect(() => {
    const id = setTimeout(() => {
      if (
        readStore(enabledKey) === "1" &&
        "Notification" in window &&
        Notification.permission === "granted"
      )
        setEnabled(true);
    }, 0);
    return () => clearTimeout(id);
  }, [enabledKey]);

  // Vigilar la ubicación. El celular la corta al bloquear la pantalla o cambiar
  // de app, así que al volver a la tarjeta se arranca de nuevo.
  useEffect(() => {
    if (!enabled) return;
    let watchId: number | null = null;

    const stop = () => {
      if (watchId != null) navigator.geolocation.clearWatch(watchId);
      watchId = null;
    };
    const start = () => {
      stop();
      watchId = navigator.geolocation.watchPosition(
        ({ coords }) => {
          setError(null);
          setPos({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy });
        },
        (err) => {
          setPos(null);
          if (err.code === err.PERMISSION_DENIED) {
            stop();
            setEnabled(false);
            setError("Permití la ubicación en el navegador para que te avisemos.");
          } else {
            // Falla pasajera del GPS: se sigue intentando.
            setError("No encontramos tu ubicación. ¿Tenés el GPS prendido?");
          }
        },
        { enableHighAccuracy: true, maximumAge: 10_000 },
      );
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") start();
    };

    start();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      stop();
    };
  }, [enabled]);

  // Avisar. Corre con cada ubicación nueva y también con cada refresco de la
  // página (`messages` llega nuevo): así, si el cliente ya estaba cerca, avisa
  // cuando empieza la franja horaria.
  useEffect(() => {
    if (!enabled || !near || messages.length === 0) return;
    if (!isOpenNow(startHour, endHour)) return;
    const previous = readStore(lastKey);
    const now = Date.now();
    if (now - Number(previous ?? 0) < COOLDOWN_MS) return;

    // Se marca antes de mostrar para no duplicar; si falla, se deshace.
    writeStore(lastKey, String(now));
    showNotice(title, {
      body: messages[Math.floor(Math.random() * messages.length)],
      icon: icon ?? "/notification-icon.png",
      badge: "/notification-badge.png",
      lang: "es",
      tag: `loyalty-near-${businessId}`,
      data: { url: `/t/${code}` },
    })
      .then(() => setNotified(true))
      .catch(() => {
        writeStore(lastKey, previous);
        setError("No pudimos mostrar el aviso en este dispositivo.");
      });
  }, [enabled, near, messages, startHour, endHour, lastKey, title, icon, businessId, code]);

  async function enable() {
    setError(null);
    if (
      !("geolocation" in navigator) ||
      !("Notification" in window) ||
      !("serviceWorker" in navigator)
    ) {
      setError("Este navegador no permite avisos de cercanía.");
      return;
    }
    setBusy(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setError("Permití las notificaciones en el navegador para que te avisemos.");
        return;
      }
      writeStore(enabledKey, "1");
      writeStore(lastKey, null); // al activar, el primer aviso sale enseguida
      setNotified(false);
      setPos(null);
      setEnabled(true);
    } catch {
      setError("No pudimos activar los avisos en este dispositivo.");
    } finally {
      setBusy(false);
    }
  }

  function disable() {
    writeStore(enabledKey, null);
    setEnabled(false);
    setPos(null);
    setError(null);
  }

  let status: string | null = null;
  if (enabled && !error) {
    if (distance == null) status = "Buscando tu ubicación…";
    else if (!near)
      status = `Estás a ${formatDistance(distance)} del local. Te avisamos a menos de ${formatDistance(radiusM)}.`;
    else if (!isOpenNow(startHour, endHour))
      status = `Estás cerca, pero los avisos son de ${startHour} a ${endHour} h.`;
    else
      status = notified
        ? "¡Estás cerca del local! Ya te mandamos el aviso."
        : "¡Estás cerca del local! Avisamos como mucho una vez cada 2 horas.";
  }

  return (
    <div className="mt-4 border border-line p-4">
      <p className="font-display text-base font-semibold">Avisos de cercanía</p>
      <p className="mb-3 mt-0.5 text-[13px] text-ink-2">
        Con la tarjeta abierta en pantalla, te avisamos cuando estés cerca del
        local.
      </p>
      <button
        onClick={enabled ? disable : enable}
        disabled={busy}
        className="w-full rounded-[var(--radius)] border border-ink py-2.5 text-sm font-semibold disabled:opacity-60"
      >
        {busy
          ? "Un momento…"
          : enabled
            ? "Desactivar avisos de cercanía"
            : "Activar avisos de cercanía"}
      </button>
      {status && <p className="mt-2.5 text-center text-[13px] text-ink-2">📍 {status}</p>}
      {error && <p className="mt-2.5 text-center text-[13px] text-spot">{error}</p>}
    </div>
  );
}
