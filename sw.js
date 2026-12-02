const SW_VERSION = 'edu-v2';
const CORE = [
  './',
  'index.html',
  'css/style.css',
  'js/store.js',
  'js/quiz.js',
  'js/exam.js',
  'js/dashboard.js',
  'js/mistakes.js',
  'js/flashcards.js',
  'js/playground.js',
  'js/curated.js',
  'js/ai.js',
  'js/app.js',
  'manifest.webmanifest',
  'assets/images/icon.svg',
  'assets/images/icon-maskable.svg',
  'data/index.json',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SW_VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== SW_VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.method !== 'GET') return;

  if (url.pathname.includes('/data/')) {
    e.respondWith(staleWhileRevalidate(e.request));
    return;
  }
  e.respondWith(cacheFirst(e.request));
});

async function cacheFirst(req) {
  const cached = await caches.match(req, { ignoreSearch: true });
  if (cached) return cached;
  const res = await fetch(req);
  if (res.ok) {
    const cache = await caches.open(SW_VERSION);
    cache.put(req, res.clone());
  }
  return res;
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(SW_VERSION);
  const cached = await cache.match(req, { ignoreSearch: true });
  const fresh = fetch(req).then(res => {
    if (res.ok) cache.put(req, res.clone());
    return res;
  }).catch(() => cached);
  return cached || fresh;
}
