// Service worker de Sello — recibe push y muestra notificaciones.
self.addEventListener("push", (event) => {
  let data = { title: "Sello", body: "", url: "/" };
  try {
    data = { ...data, ...event.data.json() };
  } catch {
    if (event.data) data.body = event.data.text();
  }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      // Logo del comercio si tiene (si no, el de Loyalty) y la silueta de
      // Loyalty para la barra de estado de Android.
      icon: data.icon || "/notification-icon.png",
      badge: "/notification-badge.png",
      lang: "es",
      // Mismo tag = reemplaza a la anterior en vez de apilar duplicados.
      ...(data.tag ? { tag: data.tag } : {}),
      data: { url: data.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if (w.url.includes(url) && "focus" in w) return w.focus();
      }
      return self.clients.openWindow(url);
    }),
  );
});
