/* IF Heist · small things every screen uses */
import { Sound } from './sound.js';
export const $ = s => document.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const S = { view: 'auto', q: 'auto', vol: .7, big: false }; try { Object.assign(S, JSON.parse(localStorage.getItem('if-heist.v1') || '{}')); } catch (e) { /* first visit */ }
export const save = () => { try { localStorage.setItem('if-heist.v1', JSON.stringify(S)); } catch (e) { /* private window */ } }, get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* full or private */ } };
export const snd = new Sound(S.vol), clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
export const ICON = { x: svg('<path d="M6 6l12 12M18 6 6 18"/>'), map: svg('<path d="M9 4 3 6.500v13L9 17l6 2.500 6-2.500V4l-6 2.500zM9 4v13M15 6.500v13"/>'), cog: svg('<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.500" cy="7" r="2.400"/><circle cx="8.500" cy="17" r="2.400"/>'), talk: svg('<path d="M4 5h16v11H11l-5 4v-4H4z"/>'), token: svg('<circle cx="12" cy="12" r="9"/><path d="M8 9h8M8 12.500h8M8 16h5"/>') };
