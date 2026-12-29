// Copyright (c) 2026 Juan Vega. All rights reserved.
// Shows on a phone that its team goes next, with the page closed too. At the short address and at the app's own (server/index.js gives it
// from here). No page is at /team, which is what it looks after, so it gets in nobody's way.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  const { title = "You're next", body = '', tag } = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(title, { body, tag, renotify: Boolean(tag), requireInteraction: Boolean(tag), vibrate: [300, 120, 300] }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((open) => {
      const page = open.find((c) => new URL(c.url).pathname === '/');
      return page ? page.focus() : self.clients.openWindow('/'); // it knows by itself who they are
    }),
  );
});
