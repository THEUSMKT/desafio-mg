/* Service worker: rede primeiro, sempre revalidando com o servidor (nunca usa cópia velha do navegador) e cache só como reserva sem internet. */
var V = 'mg-v17';
var SHELL = ['./', 'index.html', 'app.css', 'app.js', 'content.js', 'config.js', 'manifest.webmanifest', 'icon-192.png',
  '../assets/mg.css', '../assets/logo-mg.png',
  '../assets/fonts/montserrat-900.woff', '../assets/fonts/montserrat-700.woff', '../assets/fonts/dmsans-400.woff', '../assets/fonts/dmsans-700.woff',
  '../assets/fonts/crimson-400.woff', '../assets/fonts/crimson-400i.woff', '../assets/fonts/crimson-600.woff'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(function (res) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); return res; }).catch(function () { return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || caches.match('index.html'); }); }));
});

/* lembrete do fim do dia (notificação push) */
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Desafio MG', {
    body: d.body || 'Como foi o teu dia? Marca o que fez e conta pra fechar o dia.',
    icon: 'icon-192.png', badge: 'icon-192.png', tag: 'fim-do-dia', data: { url: './#/hoje' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || './#/hoje', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) { if (l[i].url.indexOf(self.registration.scope) === 0) { if ('navigate' in l[i]) l[i].navigate(url); return l[i].focus(); } }
    return clients.openWindow(url);
  }));
});
