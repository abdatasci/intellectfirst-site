export const sent = globalThis.__sent ||= [];
export const tg = async (method, body) => { sent.push({ method, ...body }); return { ok: true }; };
export const tgToken = () => 'test-token';
export const tgSend = (chatId, text) => tg('sendMessage', { chat_id: chatId, text });
export const getLinks = async () => globalThis.__links || {};
export const getProfile = async () => null;
export const doc = async () => null;
export const DIRECTOR_TID = 't-director';
export const SCHOOL = { telegram: '@x', whatsapp: '0' };
