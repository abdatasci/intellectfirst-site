// IF Classroom live lessons: one page with the video call and the lesson slides, the slides following the teacher.
// Slide sync goes through Ably (env ABLY_API_KEY, as for IF Live): the teacher publishes on class:<room>, students only listen.
// Video: embedded Jitsi as a Service (8x8.vc) when JAAS_APP_ID, JAAS_KID and JAAS_PRIVATE_KEY are set
// (meet.jit.si cuts embedded calls after 5 minutes, so without JaaS the call opens in its own window).
import { createHmac, createSign, randomBytes } from 'node:crypto';

const env = k => (globalThis.Netlify?.env?.get(k)) || process.env[k] || '';

export function ablyToken(clientId, capability) {
  const [keyName, secret] = env('ABLY_API_KEY').split(':');
  if (!keyName || !secret) return null;
  const cap = JSON.stringify(capability), ttl = 3 * 3600 * 1000, timestamp = Date.now(), nonce = randomBytes(16).toString('hex');
  const mac = createHmac('sha256', secret).update([keyName, ttl, cap, clientId, timestamp, nonce].join('\n') + '\n').digest('base64');
  return { keyName, ttl, capability: cap, clientId, timestamp, nonce, mac };
}

/** A private key pasted into Netlify in any shape (one line, \n written out, spaces for line breaks): back to PEM. */
function pem(k) {
  k = String(k).replace(/\\n/g, '\n').trim();
  const m = k.match(/-----BEGIN ([A-Z ]+)-----([\s\S]*?)-----END \1-----/);
  if (!m) return k;
  const body = m[2].replace(/\s+/g, '').match(/.{1,64}/g) || [];
  return `-----BEGIN ${m[1]}-----\n${body.join('\n')}\n-----END ${m[1]}-----\n`;
}
const b64u = v => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');
/** A JaaS meeting token (RS256), or null when JaaS is not set up. Teachers are moderators. */
export function jaasToken({ room, name, email, id, moderator }) {
  const appId = env('JAAS_APP_ID'), kid = env('JAAS_KID'); let key = env('JAAS_PRIVATE_KEY');
  if (!appId || !kid || !key) return null;
  key = pem(key);
  const now = Math.floor(Date.now() / 1000);
  const head = { alg: 'RS256', typ: 'JWT', kid };
  const body = { aud: 'jitsi', iss: 'chat', sub: appId, room: '*', iat: now, nbf: now - 10, exp: now + 4 * 3600,
    context: { user: { id: String(id || ''), name: name || 'IF Academy', email: email || '', moderator: moderator ? 'true' : 'false' },
      features: { livestreaming: 'false', recording: moderator ? 'true' : 'false', transcription: 'false', 'outbound-call': 'false' } } };
  const data = b64u(head) + '.' + b64u(body);
  const sig = createSign('RSA-SHA256').update(data).sign(key).toString('base64url');
  return { domain: '8x8.vc', appId, room: `${appId}/${room}`, jwt: data + '.' + sig };
}

/** IF Call (director, 11 Dec 2026): the connection settings for the browser-to-browser call that also works in Russia.
    STUN + TURN on the relay server in Kazakhstan (coturn, set up by tools/relay/setup.sh). TURN passwords are made for one
    person and expire after 6 hours (coturn "use-auth-secret": HMAC-SHA1 of "<expiry>:<user>" with TURN_SECRET). */
export function rtcConfig(id) {
  const host = env('TURN_HOST') || 'ru.intellectfirst.com', secret = env('TURN_SECRET');
  const iceServers = [{ urls: [`stun:${host}:3478`, 'stun:stun.l.google.com:19302'] }];
  if (secret) {
    const username = `${Math.floor(Date.now() / 1000) + 6 * 3600}:${String(id || 'guest').slice(0, 40)}`;
    const credential = createHmac('sha1', secret).update(username).digest('base64');
    iceServers.push({ urls: [`turn:${host}:3478?transport=udp`, `turn:${host}:3478?transport=tcp`], username, credential });
  }
  // a hosted TURN service (director, 20 Dec 2026: calls on a phone hotspot never connected without one), e.g. Metered or Cloudflare:
  // TURN_URLS = comma-separated turn:/turns: addresses, TURN_USERNAME, TURN_CREDENTIAL (Netlify environment variables)
  const urls = String(env('TURN_URLS') || '').split(',').map(x => x.trim()).filter(Boolean);
  if (urls.length && env('TURN_USERNAME') && env('TURN_CREDENTIAL')) iceServers.push({ urls, username: env('TURN_USERNAME'), credential: env('TURN_CREDENTIAL') });
  return { iceServers, turn: !!secret || urls.length > 0 };
}
