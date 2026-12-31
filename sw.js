/* Работа без сети. Версия 202612311723. При установке сохраняются все курсы; страницы сначала берутся из сети, при плохой связи из копии. */
const CACHE = 'academy-202612311723', FILES = ["./", "icon.png", "english/", "english/icon.png", "hydraulics/", "hydraulics/icon.png", "electrics/", "electrics/icon.png", "engines/", "engines/icon.png", "fuel/", "fuel/icon.png", "img/english-a.webp", "img/english-b.webp", "img/english-a-s.webp", "img/english-b-s.webp", "img/hydraulics-a.webp", "img/hydraulics-b.webp", "img/hydraulics-a-s.webp", "img/hydraulics-b-s.webp", "img/electrics-a.webp", "img/electrics-b.webp", "img/electrics-a-s.webp", "img/electrics-b-s.webp", "img/engines-a.webp", "img/engines-b.webp", "img/engines-a-s.webp", "img/engines-b-s.webp", "img/fuel-a.webp", "img/fuel-b.webp", "img/fuel-a-s.webp", "img/fuel-b-s.webp"];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(FILES.map(function (f) { return c.add(new Request(f, { cache: 'reload' })).catch(function () {}); })); }));
});
/* Удаляются только прежние версии Академии: по этому адресу живут и другие сайты. */
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('academy-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function net(req) {
  return fetch(req).then(function (res) {
    if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return res;
  });
}
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const page = req.mode === 'navigate';
  e.respondWith(caches.open(CACHE).then(function (c) { return c.match(req, { ignoreSearch: page }); }).then(function (hit) {
    if (!hit) return net(req);
    if (!page) return hit;                       /* картинки и шрифт: сразу из копии, имя версии меняется с каждой сборкой */
    return new Promise(function (ok) {
      const slow = setTimeout(function () { ok(hit); }, 2500);
      net(req).then(function (r) { clearTimeout(slow); ok(r); }, function () { clearTimeout(slow); ok(hit); });
    });
  }));
});
