const MERGED_PATHS = ["/a/taboo/","/a/vocab-movers/", "/a/kazakh-a1/", "/a/vocab-a1/", "/a/ielts-arena/", "/a/vocab-b1/", "/a/vocab-flyers/", "/a/vocab-ket/", "/a/vocab-a2/", "/a/vocab-pet/", "/a/vocab-teens-b1/", "/a/vocab-c1/", "/a/vocab-teens-b2/", "/a/vocab-b2/"];
/* IF Academy offline support: pages you have opened keep working without internet. */
/* The app's own files, /app/_v/<name>.<hash>.bin (scripts/app-split.mjs): a new version always has a new address, so a saved copy is
   never asked for again. The older version is removed only after the new one is saved; if the new one cannot be reached, the older one is used. */
function pack(r, u) {
  const same = k => new URL(k.url).pathname.replace(/\.\w+\.bin$/, '') === u.pathname.replace(/\.\w+\.bin$/, '');
  return caches.open(CACHE).then(c => c.match(u.pathname).then(m => m || fetch(r).then(async res => {
    if (res.status === 200 && /octet-stream/.test(res.headers.get('content-type') || '')) {
      const cp = res.clone(); c.put(u.pathname, cp).then(() => c.keys()).then(ks => Promise.all(ks.filter(k => same(k) && new URL(k.url).pathname !== u.pathname).map(k => c.delete(k)))).catch(() => {});
      return res;
    }
    throw new Error('http ' + res.status);
  }).catch(async e => { const old = (await c.keys()).find(same); if (old) return c.match(old); throw e; })));
}
const CACHE = 'if-original-brand-v3';
/* My account and the lesson room (/me/): a saved page can hold an older lesson player. So a failed answer gets one more try after a second,
   and if the saved page must open, it says so on top. */
const down = res => res.status >= 502 && res.status <= 504;
const twice = r => { const again = () => new Promise(ok => setTimeout(ok, 1000)).then(() => fetch(r)); return fetch(r).then(res => down(res) ? again().catch(() => res) : res, again); };
const OLD_NOTE = '<div id="swOld" role="alert" style="position:fixed;z-index:99999;left:50%;top:8px;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:calc(100% - 16px);display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:center;padding:8px 14px;border-radius:12px;background:#fff4d6;color:#0b1830;border:1px solid #e3b04b;font:600 15px/1.35 system-ui,sans-serif">'
  + '<span>The site did not answer. This is a saved copy and may be out of date.</span><button type="button" onclick="location.reload()" style="min-height:44px;padding:0 16px;border:0;border-radius:10px;background:#0b1830;color:#fff;font:inherit;cursor:pointer">Reload</button><button type="button" aria-label="Close this message" onclick="this.parentNode.remove()" style="min-width:44px;min-height:44px;border:0;background:none;color:inherit;font:inherit;font-size:22px;cursor:pointer">×</button></div>';
const marked = m => m && m.text().then(t => new Response(t.replace(/<body[^>]*>/i, b => b + OLD_NOTE), { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } }));
const CORE = ['./', 'academy.css', 'academy.js', 'academy-catalog.js', 'brand/if-shield-256.webp', 'app/index.html', 'login/index.html', 'materials/index.html', 'if-ui.css', 'if-lock.js', 'if-runtime.js', 'if-bar.js', 'keys.json', 'manifest.webmanifest', 'brand/logo-shield.png', 'brand/logo-160.png', 'brand/favicon-64.png', 'brand/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(p => new Request(p, { cache: 'reload' })))).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.open(CACHE).then(async c => { for (const r of await c.keys()) { if (MERGED_PATHS.some(p => new URL(r.url).pathname.startsWith(p))) await c.delete(r); } }).then(() => caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()))); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  /* Live data and sign-in are never cached. */
  if (u.origin === location.origin && (u.pathname.startsWith('/api/') || u.pathname.startsWith('/.netlify/') || u.pathname.startsWith('/lessons/'))) return;
  if (u.origin !== location.origin) {
    if (/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(u.host)) e.respondWith(caches.open(CACHE).then(c => c.match(r).then(m => m || fetch(r).then(res => { c.put(r, res.clone()); return res; }))));
    return;
  }
  if (u.pathname.startsWith('/app/_v/')) return e.respondWith(pack(r, u));
  if (u.pathname.startsWith('/app/content/')) return;   // plain copies, used only when a pack cannot be read
  if (r.mode === 'navigate' || r.headers.get('accept')?.includes('text/html') || u.pathname.endsWith('.json')) {
    /* Newest page first. An error page of a server on the way is never saved. An app page that takes over 6 seconds opens from its saved copy; the new one is saved for the next visit. */
    const me = r.mode === 'navigate' && /^\/me\/(index\.html)?$/.test(u.pathname);
    const net = (me ? twice(r) : fetch(r)).then(res => { if (res.ok && !res.redirected) { const cp = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(r, cp)).catch(() => {})); } return res; });
    const kept = () => caches.match(r).then(m => me ? marked(m) : m), app = r.mode === 'navigate' && u.pathname.startsWith('/app/');
    e.waitUntil(net.catch(() => {}));
    const first = app ? Promise.race([net, new Promise(ok => setTimeout(ok, 6000)).then(kept).then(m => m || net)]) : net;
    e.respondWith(first.then(res => down(res) ? kept().then(m => m || res) : res).catch(() => kept().then(m => m || caches.match('app/index.html'))));
  } else {
    /* Serve the saved copy at once, and refresh it in the background so updates arrive on the next visit. */
    e.respondWith(caches.open(CACHE).then(c => c.match(r).then(m => { const net = fetch(r).then(res => { if (res.ok && res.status === 200) c.put(r, res.clone()); return res; }); if (m) { net.catch(() => {}); return m; } return net; })));
  }
});
