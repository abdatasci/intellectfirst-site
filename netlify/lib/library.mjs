// IF Library (director, 10 Dec 2026): the IF Academy coursebooks (PDF booklets with their paired lesson slides).
//   - Teachers open the whole library, read the student's and the teacher's book, and assign books to their groups
//     and individual students (class.library = [book ids]; the paired slides become the class's book on request).
//   - Students read the student's books assigned to their classes. Teacher's books never go to students.
//   - Reading only: pages are fetched in small ranges by the reader. Downloading is off until the director turns it on
//     (school doc "librarySettings" { download: true }).
//   - The PDF files live in the private "media" blob store under library/<id>.pdf, in 4 MB pieces; never in the repository.
//     The administrator uploads them from the Library page.
import { getStore } from '@netlify/blobs';
import catalog from './library.json';

const CS = 4 * 1024 * 1024, MAX_RANGE = 2 * 1024 * 1024;
const M = () => getStore({ name: 'media', consistency: 'strong' });
const BY = Object.fromEntries(catalog.books.map(b => [b.id, b]));
const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (status, error) => json({ error }, status);
const isStaff = p => p?.role === 'teacher' || p?.role === 'admin';

/** Student's-book ids a non-staff reader may open: the books assigned to their classes. */
// (director, 11 Dec 2026) the book chosen for a class in the Classroom (deckBook) brings its student's book too
const assigned = classes => [...new Set(classes.flatMap(c => (Array.isArray(c.library) ? c.library : []).concat(catalog.books.filter(b => b.ed === 's' && (b.deck === c.deckBook || (Array.isArray(c.deckBooks) && c.deckBooks.includes(b.deck)))).map(b => b.id))))].filter(id => BY[id] && BY[id].ed === 's');

/**
 * @param ctx { path, method, req, url, profile, S, doc, save, myClasses }
 *   path: the part after "library" ('' | 'assign' | 'settings' | 'up/<id>' | 'file/<id>'); myClasses(): the caller's classes.
 * @returns a Response, or null when the path is not a library path.
 */
export async function libraryRoute({ path, method, req, url, profile, S, doc, save, myClasses }) {
  if (!profile) return fail(403, 'profile');
  const staff = isStaff(profile), admin = profile.role === 'admin';
  const settings = async () => (await S().get('librarySettings', { type: 'json' })) || { download: false };
  const files = async () => (await S().get('libraryFiles', { type: 'json' })) || {};

  if (path === '' && method === 'GET') {
    const [mine, have, st] = await Promise.all([myClasses(), files(), settings()]);
    const open = staff ? null : assigned(mine);
    const books = catalog.books.filter(b => staff || open.includes(b.id)).map(b => ({ ...b, file: admin ? b.file : undefined, ready: !!have[b.id], size: have[b.id]?.size || 0 }));
    return json({ families: catalog.families, books, staff, admin, download: !!st.download,
      classes: mine.map(c => ({ id: c.id, label: c.label, deckBook: c.deckBook || '', library: (Array.isArray(c.library) ? c.library : []).filter(id => BY[id]) })) });
  }

  // a teacher assigns books to one of their groups or individual students: { class, books: [ids], deck?: 'b-…' }
  if (path === 'assign' && method === 'POST') {
    if (!staff) return fail(403, 'staff');
    const b = await req.json().catch(() => ({})), id = String(b.class || '');
    if (!(await myClasses()).some(c => c.id === id)) return fail(404, 'class');
    const ids = [...new Set((Array.isArray(b.books) ? b.books : []).map(String))].filter(x => BY[x] && BY[x].ed === 's').slice(0, 12);
    const all = await doc('classes'), c = all.find(x => x.id === id); if (!c) return fail(404, 'class');
    if (ids.length) c.library = ids; else delete c.library;
    const deck = String(b.deck || '');
    if (deck && /^b-[a-z0-9-]{1,40}$/.test(deck) && catalog.books.some(x => x.deck === deck && ids.includes(x.id))) c.deckBook = deck;
    await save('classes', all);
    return json({ ok: true, library: c.library || [], deckBook: c.deckBook || '' });
  }

  if (path === 'settings' && method === 'PUT') {
    if (!admin) return fail(403, 'admin');
    const b = await req.json().catch(() => ({}));
    const st = { download: !!b.download };
    await S().setJSON('librarySettings', st);
    return json(st);
  }

  // the administrator uploads a book in pieces of 4 MB: PUT up/<id>?part=0, 1, … then PUT up/<id>?parts=<count>&size=<bytes>
  const up = /^up\/([a-z0-9-]{1,60})$/.exec(path);
  if (up && method === 'PUT') {
    if (!admin) return fail(403, 'admin');
    const bk = BY[up[1]]; if (!bk) return fail(404, 'book');
    const key = 'library/' + bk.id + '.pdf', part = url.searchParams.get('part'), parts = url.searchParams.get('parts');
    if (part != null) {
      if (!/^\d{1,3}$/.test(part)) return fail(400, 'part');
      const buf = await req.arrayBuffer();
      if (!buf.byteLength || buf.byteLength > CS) return fail(413, 'piece');
      if (+part === 0 && new TextDecoder().decode(buf.slice(0, 5)) !== '%PDF-') return fail(400, 'not-pdf');
      await M().set(key + '~' + part, buf);
      return json({ ok: true });
    }
    if (parts != null) {
      const n = +parts, size = +url.searchParams.get('size');
      if (!(n >= 1 && n <= 200) || !(size > 0) || Math.ceil(size / CS) !== n) return fail(400, 'parts');
      await M().setJSON(key + '~meta', { n, size, cs: CS });
      const have = await files(); have[bk.id] = { size, at: new Date().toISOString() }; await S().setJSON('libraryFiles', have);
      return json({ ok: true, id: bk.id, size });
    }
    return fail(400, 'part');
  }

  // one range of a book for the reader (never more than 2 MB a reply). Students: only assigned student's books.
  const fm = /^file\/([a-z0-9-]{1,60})$/.exec(path);
  if (fm && method === 'GET') {
    const bk = BY[fm[1]]; if (!bk) return fail(404, 'book');
    if (!staff && !(bk.ed === 's' && assigned(await myClasses()).includes(bk.id))) return fail(403, 'not-assigned');
    const key = 'library/' + bk.id + '.pdf', meta = await M().get(key + '~meta', { type: 'json' });
    if (!meta) return fail(404, 'not-uploaded');
    const rg = /^bytes=(\d+)-(\d+)$/.exec(req.headers.get('range') || url.searchParams.get('r') || '');
    if (!rg) return fail(416, 'range');
    const a = +rg[1], b = Math.min(+rg[2], meta.size - 1, a + MAX_RANGE - 1);
    if (a > b) return fail(416, 'range');
    const i0 = Math.floor(a / meta.cs), i1 = Math.floor(b / meta.cs), bufs = [];
    for (let i = i0; i <= i1; i++) { const p = await M().get(key + '~' + i, { type: 'arrayBuffer' }); if (!p) return fail(404, 'piece'); bufs.push(new Uint8Array(p)); }
    const joined = bufs.length === 1 ? bufs[0] : (() => { const u = new Uint8Array(bufs.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of bufs) { u.set(x, o); o += x.length; } return u; })();
    const body = joined.slice(a - i0 * meta.cs, b - i0 * meta.cs + 1);
    return new Response(body, { status: 206, headers: { 'Content-Type': 'application/octet-stream', 'Content-Range': `bytes ${a}-${b}/${meta.size}`, 'Content-Length': String(body.length), 'Cache-Control': 'private, max-age=3600', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' } });
  }
  return null;
}
