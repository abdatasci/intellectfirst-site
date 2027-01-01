// Build the separate Russian tutoring information page AFTER shared navigation,
// voice and Telegram scripts have been added to the existing site. No PII in repo.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
export function writeRussianTutoringPage() {
const html = readFileSync(new URL('../tools/ru-tutoring/template.html', import.meta.url), 'utf8');
const live = process.env.CONTEXT === 'production' && process.env.IF_RU_TUTORING_PUBLIC === '1';
if (!live && process.env.CONTEXT !== 'deploy-preview' && process.env.IF_RU_TUTORING_PREVIEW !== '1') return false;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const fields = ['NAME','INN','CITY','EMAIL','PHONE','OFFER_DATE'];
const d = live ? Object.fromEntries(fields.map(k=>[k,process.env[`IF_RU_TUTORING_${k}`]?.trim()])) : { NAME:'Демонстрационный преподаватель', INN:'не опубликован', CITY:'не опубликован', EMAIL:'не опубликован', PHONE:'не опубликован', OFFER_DATE:'предпросмотр' };
if(live && (fields.some(k=>!d[k]) || !/^\d{12}$/.test(d.INN) || !/^\d{4}-\d{2}-\d{2}$/.test(d.OFFER_DATE) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.EMAIL))) throw new Error('Russian tutoring offer details not ready');
const tokens = { ...Object.fromEntries(fields.filter(k=>k!=='OFFER_DATE').map(k=>[`PROVIDER_${k}`,d[k]])), OFFER_DATE:d.OFFER_DATE, STATUS:live?'Информация об услуге · Онлайн-оплата временно недоступна':'Предпросмотр · Оплата и запись отключены', FOOTER_STATUS:live?'Условия описаны в оферте.':'Не является действующей офертой.' };
const output = html.replace(/\{\{([A-Z_]+)\}\}/g, (_,k)=>{if(!(k in tokens))throw Error('Unknown template token');return esc(tokens[k])});
if(/<\s*(script|form|input|iframe|object|embed)\b/i.test(output) || /\{\{[A-Z_]+\}\}/.test(output))throw Error('Unexpected collecting control or token');
mkdirSync('dist/ru-tutoring',{recursive:true});writeFileSync('dist/ru-tutoring/index.html',output);
console.log(`Russian independent tutoring ${live?'information page':'preview'} generated (no forms or checkout)`);
return true;
}
