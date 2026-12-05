/* Service worker dell'app "Gestione": la rende installabile e fa arrivare gli avvisi sul telefono
   anche ad app chiusa (come WhatsApp). Nessuna cache: i dati sono sempre aggiornati. */
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});

self.addEventListener("push", e => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (_) { m = { body: e.data && e.data.text() }; }
  const title = m.title || "Włoski z Dominiką", url = m.url || "/app/";
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, { body: m.body || "Hai una novità nella tua app", icon: "/media/app-icon-192.png", badge: "/media/app-icon-192.png", data: { url }, tag: "wzd-" + Date.now(), renotify: true }),
    self.navigator && self.navigator.setAppBadge ? self.navigator.setAppBadge().catch(() => {}) : null
  ]));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/app/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.includes("/app/")) { c.focus(); return c.navigate ? c.navigate(url) : null; }
    return self.clients.openWindow(url);
  }));
});
