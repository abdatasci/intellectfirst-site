// Test versions of the site only (Netlify deploy previews, or IF_PREVIEW=1 on a computer): /demo/one-course/ shows My account and the IF App
// signed in with made-up accounts. The pages and the server file are the real ones; the storage, sign-in and network are stand-ins inside
// the tab, so a test version never reads or changes the school's data. The live site doesn't get these pages.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
const T = 'tests/qa/ge-one/preview/', none = 'const f=async()=>null;';
const STUB = {
  '@netlify/identity': `export const getUser=async()=>globalThis.__USER||null;export const admin={getUser:async()=>null,updateUser:async()=>null,listUsers:async()=>[]};`,
  refresh: `export const refreshSession=async()=>null,userFromToken=async()=>null;`,
  tgauth: `${none}export const DEV_COOKIE='if_dev',tgAccount=f,qrLookup=f,claimQr=f,pendingQr=f,makeQr=f,makeBrowserLink=f,useBrowserLink=f,dropQr=f;`,
  classlive: `export const ablyToken=async()=>null,jaasToken=()=>'',rtcConfig=async()=>null;`,
  'ge-one.json': `export default {get on(){return !globalThis.__ONE_OFF}};`,
  'release-list': `export const RELEASE={course:'',lessons:[],pdfs:{},files:{},replaces:{}};`,
  // no slide key, codes or people go into the page
  'school-seed.json': `export default {classes:[],students:[],teachers:[],books:[]};`,
  crypto: `import sha from 'fast-sha256';import {Buffer as B} from 'stub:buffer';const u=x=>typeof x==='string'?new TextEncoder().encode(x):x,j=a=>{const n=new Uint8Array(a.reduce((s,x)=>s+x.length,0));let i=0;for(const x of a){n.set(x,i);i+=x.length}return n},H=f=>{const a=[],o={update(x){a.push(u(x));return o},digest(e){const d=B.from(f(j(a)));return e?d.toString(e):d}};return o};
export const createHash=()=>H(d=>sha.hash(d)),createHmac=(_,k)=>H(d=>sha.hmac(u(k),d)),randomUUID=()=>crypto.randomUUID(),randomBytes=n=>B.from(crypto.getRandomValues(new Uint8Array(n))),randomInt=(a,b)=>{if(b===undefined){b=a;a=0}return a+Math.floor(Math.random()*(b-a))},timingSafeEqual=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]),createSign=()=>{throw new Error('off')};export default {createHash,createHmac,randomUUID,randomBytes,randomInt,timingSafeEqual,createSign};`,
  buffer: `const b64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));export class Buffer extends Uint8Array{static from(x,e){const r=typeof x==='string'?(e==='hex'?Uint8Array.from(x.match(/../g)||[],h=>parseInt(h,16)):/^base64/.test(e||'')?b64(x):new TextEncoder().encode(x)):x instanceof ArrayBuffer?new Uint8Array(x):x;const o=new Buffer(r.length);o.set(r);return o}toString(e){if(e==='hex')return Array.from(this,x=>x.toString(16).padStart(2,'0')).join('');if(/^base64/.test(e||'')){const s=btoa(Array.from(this,x=>String.fromCharCode(x)).join(''));return e==='base64url'?s.replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,''):s}return new TextDecoder().decode(this)}}`
};
const kind = p => p === '@netlify/identity' ? p : /\/(refresh|tgauth|classlive|release-list)\.mjs$/.test(p) ? p.match(/([\w-]+)\.mjs$/)[1] : /\/(ge-one|school-seed)\.json$/.test(p) ? p.match(/[\w-]+\.json$/)[0] : /\/(codes|keys|content-key)\.json$/.test(p) ? 'empty' : /^node:crypto$/.test(p) ? 'crypto' : /^(node:|pdf-lib|@pdf-lib|@anthropic|@google|qrcode)/.test(p) ? 'off' : '';
const r = await build({ entryPoints: [T + 'server.mjs'], bundle: true, minify: true, format: 'iife', globalName: 'IFOneDemo', platform: 'browser', target: 'es2022', write: false, logLevel: 'error', alias: {}, define: { 'process.env.NODE_ENV': '"preview"' },
  banner: { js: 'globalThis.process=globalThis.process||{env:{},cwd:()=>"/"};' }, inject: [], plugins: [{ name: 'stand-ins', setup(b) {
    b.onResolve({ filter: /^@netlify\/blobs$/ }, () => ({ path: process.cwd() + '/tests/qa/online-apply-intl/stub-blobs.mjs' }));
    b.onResolve({ filter: /^stub:buffer$/ }, () => ({ path: 'buffer', namespace: 'stub' }));
    b.onResolve({ filter: /.*/ }, a => { const k = a.namespace === 'stub' ? '' : kind(a.path); return k ? { path: k + (k === 'off' ? ':' + a.path : ''), namespace: 'stub' } : null; });
    b.onLoad({ filter: /.*/, namespace: 'stub' }, a => ({ resolveDir: process.cwd(), loader: a.path.startsWith('off') || a.path === 'empty' ? 'js' : 'js', contents: a.path.startsWith('off') || a.path === 'empty' ? 'const n=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>"":k==="then"?undefined:n,apply:()=>n,construct:()=>n});module.exports=' + (a.path === 'empty' ? '{}' : 'n') : STUB[a.path] }));
  } }] });
const V = (process.env.COMMIT_REF || Date.now().toString(36)).slice(0, 10), out = 'dist/demo/one-course/';
mkdirSync(out + 'me', { recursive: true }); mkdirSync(out + 'app', { recursive: true });
writeFileSync(out + 'server.js', r.outputFiles[0].text); writeFileSync(out + 'shim.js', readFileSync(T + 'shim.js'));
const page = (from, name) => { let s = readFileSync('dist/' + from, 'utf8');
  if (name === 'me') s = s.replace(/((?:src|href)=")(?![\/#]|https?:|data:|mailto:|tel:)([^"]+")/g, '$1/me/$2');
  s = s.replace(/<html/i, `<html data-one="${name}"`).replace(/<head(\s[^>]*)?>/i, m => `${m}\n<meta name="robots" content="noindex,nofollow">\n<script src="/demo/one-course/server.js?v=${V}"></script>\n<script src="/demo/one-course/shim.js?v=${V}"></script>`);
  writeFileSync(`${out}${name}/index.html`, s); };
page('me/index.html', 'me'); page('app/general/index.html', 'app');
writeFileSync(out + 'index.html', '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>One General English course: test version</title><meta http-equiv="refresh" content="0;url=me/?as=director#/classroom/library"><a href="me/?as=director#/classroom/library">Open the test version</a>');
console.log('Test version with made-up accounts: /demo/one-course/', Math.round(r.outputFiles[0].text.length / 1024), 'KB');
