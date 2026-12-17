/* オフライン用キャッシュ
   ファイルを更新したら CACHE の数字を1つ上げると確実に入れ替わります。
   （上げ忘れても、次回オンラインで開いたときに裏で更新されます） */
const CACHE = 'mpc-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './rules.js',
  './calc.js',
  './app.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// キャッシュを即返し、裏でネットから最新版を取り直す
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  const network = fetch(req).then((res) => {
    if (res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
    }
    return res;
  });

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (hit) => hit || network.catch(() => caches.match('./index.html'))
    )
  );
  e.waitUntil(network.catch(() => {}));
});
