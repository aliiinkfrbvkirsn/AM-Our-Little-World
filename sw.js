self.addEventListener("push", event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) { data = { body: event.data?.text() || "Новое сообщение" }; }
  event.waitUntil(self.registration.showNotification(data.title || "A&M", {
    body: data.body || "У вас новое сообщение",
    icon: "./icon.svg",
    badge: "./icon.svg",
    tag: data.tag || "am-message",
    renotify: true,
    data: { url: data.url || "./#chat" }
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "./#chat", self.location.origin).href;
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of clientsList) {
      if (client.url.startsWith(self.location.origin) && "focus" in client) {
        await client.focus();
        client.navigate(target);
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});