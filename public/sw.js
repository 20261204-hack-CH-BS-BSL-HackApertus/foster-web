const CACHE_PREFIX = 'foster-public-offline-';
const CACHE = CACHE_PREFIX + '92642ca20444eeea';
const FALLBACK = '/offline/index.500d49dc8acbdb36.html';
const ASSETS = {
  "/offline/index.500d49dc8acbdb36.html": "sha256-UA1J3IrL2zb1ujm6dkuhQma2lbrwMoqJaU6Np6wMvyA=",
  "/offline/screen.66f611add8072d14.css": "sha256-ZvYRrdgHLRQ8t3kZv/+pQeRdcxMvKVt5A1IQQk2HCVw=",
  "/offline/language.cb8785af25a9b46c.js": "sha256-y4eFryWptGxL/wskubDs4sUB4OxLWnJEznNSl81hswA=",
  "/offline/mark.33826394820a392a.png": "sha256-M4JjlIIKOSp4wH4V9zrt2R7vP5sB6DaVGrKgRUDdZEY="
};

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(Object.entries(ASSETS).map(([path, integrity]) =>
      new Request(path, { credentials: 'omit', redirect: 'error', cache: 'reload', integrity })
    ));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function navigate(request) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(CACHE);
    const page = await cache.match(FALLBACK);
    if (!page) return Response.error();
    return new Response(page.body, { status: 503, headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; script-src 'sha256-y4eFryWptGxL/wskubDs4sUB4OxLWnJEznNSl81hswA='; style-src 'self'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff'
    }});
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.method !== 'GET') return;
  if (!url.search && Object.hasOwn(ASSETS, url.pathname)) {
    event.respondWith(caches.open(CACHE).then(async (cache) => (await cache.match(url.pathname)) || fetch(request)));
  } else if (request.mode === 'navigate' && !url.pathname.startsWith('/api/') && url.pathname !== '/api') {
    event.respondWith(navigate(request));
  }
});
