// In-memory stand-ins for Netlify Blobs and the Telegram API (no network, no real bot).
export const mem = new Map();
const store = { get: async (k, o) => { const v = mem.get(k); return v === undefined ? null : (o?.type === 'json' ? JSON.parse(v) : v); }, set: async (k, v) => mem.set(k, String(v)), setJSON: async (k, v) => mem.set(k, JSON.stringify(v)), delete: async k => mem.delete(k) };
export const S = () => store; export const getStore = () => store;
export const calls = [];   // every Telegram call: [method, body]
export const noDm = new Set();
export async function tg(m, b) {
  calls.push([m, b]);
  if (m === 'sendMessage') { if (b.chat_id === -999) throw new Error('Forbidden: bot was kicked'); if (noDm.has(b.chat_id)) throw new Error("Forbidden: bot can't initiate conversation with a user"); return { message_id: calls.length }; }
  if (m === 'getMe') return { username: 'IF_Academy_bot' };
  return true;
}
export const tgSend = (c, t, x = {}) => tg('sendMessage', { chat_id: c, text: t, ...x });
export let LINKS = {}; export let PROFILES = {}; export let CLASSES = []; export let STUDENTS = [];
export const setData = d => { LINKS = d.links; PROFILES = d.profiles; CLASSES = d.classes; STUDENTS = d.students; };
export const getLinks = async () => LINKS;
export const getProfile = async u => PROFILES[u] || null;
export const doc = async n => n === 'students' ? STUDENTS : n === 'classes' ? CLASSES : [];
export const inClass = (c, s) => !!c && !!s && (Array.isArray(c.studentIds) && c.studentIds.length ? c.studentIds.includes(s.id) : (s.classes || []).includes(c.label));
export const isIndividualClass = c => !!c && (c.private === true || /^c-pv-/.test(c.id || '') || c.kind === 'individual' || /^c-ind/.test(c.id || '') || /\(individual/i.test(c.label || ''));
