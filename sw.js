// 审片 App 的后台：只管收推送、点推送打开对应那一天。不缓存任何东西（片子和资料都在私有仓库，要用你的钥匙读）。
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = {body: e.data && e.data.text()}; }
  e.waitUntil(self.registration.showNotification(d.title || "日更审片", {
    body: d.body || "", tag: d.tag || "daily", renotify: true,
    icon: "icon-192.png", badge: "badge.png", data: {url: d.url || "./"}
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "./", self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({type: "window", includeUncontrolled: true});
    for (const c of all) { if (c.url.startsWith(self.registration.scope)) { await c.focus(); c.postMessage({open: url}); return; } }
    await self.clients.openWindow(url);
  })());
});
