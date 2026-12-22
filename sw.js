// Сборка 5dd4f12601b4. Файл создан при сборке, руками не правится.
const CACHE = "lbl-5dd4f12601b4";
const PREFIX = "lbl-";
const SCOPE = "/little-by-little/";
const FILES = ["/little-by-little/art/opis.json?v=09cff6484c72","/little-by-little/assets/Cache-CTROkX_m.js","/little-by-little/assets/CanvasPool-DzuCm1vb.js","/little-by-little/assets/Filter-Df5X-QNT.js","/little-by-little/assets/GCManagedHash-Bo4PzOgF.js","/little-by-little/assets/GraphicsContext-B4Vuf2rj.js","/little-by-little/assets/RenderTargetSystem-CNY34ah4.js","/little-by-little/assets/browserAll-i_gNVxuC.js","/little-by-little/assets/canvasUtils-U4WZZEj-.js","/little-by-little/assets/getTexelRangeRects-IEiH1ojj.js","/little-by-little/assets/getTextureBatchBindGroup-CEQHRttu.js","/little-by-little/assets/index-D0RuR9z9.js","/little-by-little/assets/index-DT_Rhhe0.css","/little-by-little/assets/init-C8aL04aT.js","/little-by-little/assets/nunito-cyrillic-700-normal-DP36NgGt.woff2","/little-by-little/assets/nunito-cyrillic-800-normal-D3igD7Kl.woff2","/little-by-little/assets/nunito-cyrillic-ext-700-normal-BuR0mlCG.woff2","/little-by-little/assets/nunito-cyrillic-ext-800-normal-B-cvGohL.woff2","/little-by-little/assets/nunito-latin-700-normal-Dort48En.woff2","/little-by-little/assets/nunito-latin-800-normal-Dz8SOQK_.woff2","/little-by-little/assets/nunito-latin-ext-700-normal-BWeMsAzO.woff2","/little-by-little/assets/nunito-latin-ext-800-normal-CtU8tJOV.woff2","/little-by-little/assets/pangolin-cyrillic-400-normal-DXBky3Ii.woff2","/little-by-little/assets/pangolin-cyrillic-ext-400-normal-CFvbqLpR.woff2","/little-by-little/assets/pangolin-latin-400-normal-Cx-z2UDT.woff2","/little-by-little/assets/pangolin-latin-ext-400-normal-DrUaq5ce.woff2","/little-by-little/assets/webworkerAll-Cg9W7LWr.js","/little-by-little/icons/apple-touch-icon.png","/little-by-little/icons/icon-192.png","/little-by-little/manifest.webmanifest"];
const NAV_WAIT = 3000;
// адрес с версией: содержимое по нему не меняется, его можно взять из кеша прежней сборки
const versioned = u => { u = new URL(u, location.href); return u.pathname.startsWith(SCOPE + 'assets/') || (u.pathname.startsWith(SCOPE + 'art/') && u.searchParams.has('v')); };
// прежние кеши игры, новые первыми (кеши перечисляются в порядке создания)
const prior = async () => (await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== CACHE).reverse();
async function fromPrior(r) {
  for (const k of await prior()) { const hit = await (await caches.open(k)).match(r); if (hit) return hit; }
}
// в текущий кеш: копия из прежнего, если адрес с версией, иначе из сети
async function fill(cache, u) {
  if (await cache.match(u)) return;
  const old = versioned(u) ? await fromPrior(u) : undefined;
  if (old) return cache.put(u, old);
  const res = await fetch(u);
  if (!res.ok) throw Error(u + ': ' + res.status);
  await cache.put(u, res);
}
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await fetch(new Request(SCOPE, { cache: 'reload' }));
    if (!page.ok) throw Error(SCOPE + ': ' + page.status);
    await cache.put(SCOPE, page);
    for (let i = 0; i < FILES.length; i += 6) await Promise.all(FILES.slice(i, i + 6).map(u => fill(cache, u)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    // вкладка, открытая на прежней сборке, может ещё запросить свой JS: пока такие окна есть, остаётся один прежний кеш
    const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const keep = open.some(client => new URL(client.url).pathname.startsWith(SCOPE)) ? 1 : 0;
    await Promise.all((await prior()).slice(keep).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => {
  if (e.data?.type !== 'cache-art' || !Array.isArray(e.data.urls)) return;
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const paths = e.data.urls.filter(p => typeof p === 'string' && new URL(p, location.origin).origin === location.origin
      && new URL(p, location.origin).pathname.startsWith(SCOPE + 'art/'));
    try {
      for (let i = 0; i < paths.length; i += 4) await Promise.all(paths.slice(i, i + 4).map(p => fill(cache, p)));
      e.ports[0]?.postMessage({ ok: true });
    } catch { e.ports[0]?.postMessage({ ok: false }); }
  })());
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(SCOPE) || u.pathname.startsWith(SCOPE + 'probe/')) return;
  if (u.pathname === SCOPE + 'version.json') {
    e.respondWith(fetch(r, {cache: 'no-store'}));
    return;
  }
  if (r.mode === 'navigate') {
    // ответ сети дописывает кеш и тогда, когда страница уже открылась из кеша
    const net = fetch(r).then(async res => { if (res.ok) await (await caches.open(CACHE)).put(SCOPE, res.clone()); return res; });
    e.waitUntil(net.catch(() => null));
    e.respondWith((async () => {
      const kept = await (await caches.open(CACHE)).match(SCOPE) || await fromPrior(SCOPE);
      if (!kept) return net.catch(() => Response.error());
      let timer;
      const late = new Promise(resolve => { timer = setTimeout(resolve, NAV_WAIT, null); });
      try { return await Promise.race([net, late]) || kept; } catch { return kept; } finally { clearTimeout(timer); }
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(r);
    if (hit) return hit;
    if (versioned(r.url)) {
      const old = await fromPrior(r);
      if (old) return old;
    }
    try {
      const res = await fetch(r);
      if (res.ok && res.type === 'basic') await cache.put(r, res.clone());
      return res;
    } catch {
      const old = await fromPrior(r);
      if (old) return old;
      // На ×3 общий вид запрашивает ×2. Плитки ×2 прогреваются первыми (offline.ts); если прогрев не успел, без сети берётся
      // та же клетка ×3 — она втрое тяжелее в памяти, поэтому это только запасной путь.
      if (u.pathname.startsWith(SCOPE + 'art/d2/world/')) {
        const tile = await cache.match(u.pathname.replace('/d2/world/', '/d3/world/') + u.search) || await fromPrior(u.pathname.replace('/d2/world/', '/d3/world/') + u.search);
        if (tile) return tile;
      }
      return Response.error();
    }
  })());
});
