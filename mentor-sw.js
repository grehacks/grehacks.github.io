// Copyright (c) 2026 Juan Vega. All rights reserved.
// Shows on a mentor's phone that a team is calling, with the page closed too. At the short address and at the app's own (server/index.js
// gives it from here). It only looks after /mentor, and touches nothing that the page asks for.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  const { title = 'A team needs a mentor', body = '', call } = e.data ? e.data.json() : {};
  // It stays until they look: the phone may be on a table, face down.
  e.waitUntil(self.registration.showNotification(title, { body, tag: call, renotify: Boolean(call), requireInteraction: true, vibrate: [300, 120, 300, 120, 300] }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((open) => {
      const page = open.find((c) => new URL(c.url).pathname.startsWith('/mentor'));
      return page ? page.focus() : self.clients.openWindow('/mentor'); // it knows by itself who they are and their link
    }),
  );
});
