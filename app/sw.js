/* Service worker: rede primeiro (sempre a versão mais nova) e cache como reserva sem internet. */
var V = 'mg-v2';
var SHELL = ['./', 'index.html', 'app.css', 'app.js', 'content.js', 'config.js', 'manifest.webmanifest', 'icon-192.png',
  '../assets/mg.css', '../assets/logo.png',
  '../assets/fonts/montserrat-900.woff', '../assets/fonts/montserrat-700.woff', '../assets/fonts/dmsans-400.woff', '../assets/fonts/dmsans-700.woff',
  '../assets/fonts/crimson-400.woff', '../assets/fonts/crimson-400i.woff', '../assets/fonts/crimson-600.woff'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(function (res) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); return res; }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match('index.html'); }); }));
});
