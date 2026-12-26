// Which addresses may open which screen. Links carry only an opaque id: they never sign anyone in and never accept anything by themselves.
const HOSTS = ['intellectfirst.com', 'www.intellectfirst.com'];
export function route(url) {
  let u; try { u = new URL(url); } catch { return null; }
  if (u.protocol === 'https:') { const i = u.searchParams.get('i') || ''; return HOSTS.includes(u.host) && /^\/live\/challenge\/?$/.test(u.pathname) && /^[\w-]{8,60}$/.test(i) ? { screen: 'invite', id: i } : null; }
  if (u.protocol !== 'ifgames:') return null; const path = '/' + u.host + u.pathname;
  let m = /^\/challenge\/i\/([\w-]{8,60})\/?$/.exec(path); if (m) return { screen: 'invite', id: m[1] };
  m = /^\/play\/([a-z]{2,12})\/?$/.exec(path); if (m) return { screen: 'game', id: m[1] };
  m = /^\/tab\/(play|challenge|progress|settings)\/?$/.exec(path); if (m) return { screen: m[1] };
  return null;
}
