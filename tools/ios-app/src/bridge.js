/* Added to each bundled game: a way back to the app, taps you can feel, a play record for the Progress screen, and safe saves. */
import { buzz, keep, ready } from './native.js';
const id = document.currentScript?.dataset.game || location.pathname.split('/').at(-2), HUB = '../../index.html#play', ru = (() => { try { return JSON.parse(localStorage.getItem('ifg.v1') || '{}').lang === 'ru'; } catch { return false; } })();
let since = Date.now();
function log() { try { const L = JSON.parse(localStorage.getItem('ifg.log') || '{}'), g = L[id] ||= { n: 0, ms: 0 }; g.ms += Math.min(Date.now() - since, 3 * 36e5); g.last = Date.now(); localStorage.setItem('ifg.log', JSON.stringify(L)); } catch {} since = Date.now(); }
async function leave() { log(); await keep(); location.href = HUB; }
addEventListener('DOMContentLoaded', () => {
  try { const L = JSON.parse(localStorage.getItem('ifg.log') || '{}'), g = L[id] ||= { n: 0, ms: 0 }; g.n++; g.last = Date.now(); const d = new Date().toLocaleDateString('sv'); L.days = [...new Set([...(L.days || []), d])].slice(-60); localStorage.setItem('ifg.log', JSON.stringify(L)); } catch {}
  const b = document.createElement('button'); b.id = 'ifg-back'; b.type = 'button'; b.textContent = ru ? 'Все игры' : 'All games';
  const s = document.createElement('style'); s.textContent = '#home a[href]{display:none!important}#home .note{color:#fff!important}@media(max-width:820px) and (min-height:461px){#home{padding-top:calc(68px + env(safe-area-inset-top,0px))!important}}#ifg-back{position:fixed;z-index:60;display:none;top:calc(12px + env(safe-area-inset-top,0px));right:calc(12px + env(safe-area-inset-right,0px));min-height:44px;padding:0 18px;border-radius:22px;background:#fff;color:#0f2342;font:600 16px/1 -apple-system,system-ui,sans-serif;border:0;box-shadow:0 1px 6px rgba(0,0,0,.28)}#ifg-back.on{display:block}#ifg-back:focus-visible{outline:4px solid #ffc531;outline-offset:2px}'; document.head.append(s); document.body.append(b); b.onclick = leave;
  const home = document.querySelector('#home'), panel = document.querySelector('#panel'), load = document.querySelector('#load');
  const show = () => b.classList.toggle('on', (home?.classList.contains('on') || load?.classList.contains('on')) && !panel?.classList.contains('on')); show();
  for (const e of [home, panel, load]) if (e) new MutationObserver(show).observe(e, { attributes: true, attributeFilter: ['class'] });
  const toast = document.querySelector('#toast'); if (toast) { let was = ''; new MutationObserver(() => { const k = toast.classList.contains('on') ? toast.classList.contains('bad') ? 'bad' : toast.classList.contains('good') ? 'good' : '' : ''; if (k && k !== was) buzz(k); was = k; }).observe(toast, { attributes: true, attributeFilter: ['class'] }); }
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (a) { e.preventDefault(); leave(); } }, true);   // the games' only links lead to other pages of the website, which are not in the app
  ready();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { log(); keep(); } else since = Date.now(); });
