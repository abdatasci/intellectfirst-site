// Which addresses may open which screen. Links carry only an opaque id: they never sign anyone in and never accept anything by themselves.
const HOSTS = ['intellectfirst.com', 'www.intellectfirst.com'];
export function route(url) {
  let u; try { u = new URL(url); } catch { return null; }
  let path; if (u.protocol === 'ifgames:') path = '/' + u.host + u.pathname; else if (u.protocol === 'https:' && HOSTS.includes(u.host)) path = u.pathname; else return null;
  let m = /^(?:\/live)?\/challenge\/i\/([a-z0-9-]{8,60})\/?$/.exec(path); if (m) return { screen: 'invite', id: m[1] };
  m = /^\/play\/([a-z]{2,12})\/?$/.exec(path); if (m && u.protocol === 'ifgames:') return { screen: 'game', id: m[1] };
  m = /^\/tab\/(play|challenge|progress|settings)\/?$/.exec(path); if (m && u.protocol === 'ifgames:') return { screen: m[1] };
  return null;
}
