// Copyright (c) 2026 Juan Vega. All rights reserved.
// Shows on the host's phone that a team is calling or that a deck can't be shown, with the page closed too. At the short address and at
// the app's own (server/index.js gives it from here). It only looks after /remote, and touches nothing that the page asks for.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  const { title = 'A team needs you', body = '', tag } = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(title, { body, tag, renotify: Boolean(tag), requireInteraction: Boolean(tag), vibrate: [300, 120, 300] }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((open) => {
      const page = open.find((c) => new URL(c.url).pathname.startsWith('/remote'));
      return page ? page.focus() : self.clients.openWindow('/remote'); // it keeps what the PIN gave it
    }),
  );
});
