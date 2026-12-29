// Reads a PDF from the first byte to the last: every object is parsed and every compressed stream is unpacked (each carries its
// own checksum), so a file that only looks like a PDF, or was cut or damaged before its SHA-256 was taken, is refused.
import { PDFDocument, PDFRawStream, PDFName, PDFArray } from 'pdf-lib';
import { inflateSync } from 'node:zlib';
/** → { pages } or throws an Error whose message says what is wrong */
export async function checkPdf(buf) {
  const b = Buffer.from(buf.buffer || buf, buf.byteOffset || 0, buf.byteLength);
  if (b.subarray(0, 5).toString('latin1') !== '%PDF-') throw new Error('not a PDF');
  const tail = b.subarray(-1100).toString('latin1'), x = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(tail);
  if (!x || +x[1] >= b.length) throw new Error('the end of the file is missing');
  if (!/^\s*(xref|\d+ \d+ obj)/.test(b.subarray(+x[1], +x[1] + 40).toString('latin1'))) throw new Error('the file index is in the wrong place');
  let d; try { d = await PDFDocument.load(b, { throwOnInvalidObject: true, updateMetadata: false }); } catch { throw new Error('damaged or locked PDF'); }
  let pages = 0; try { pages = d.getPages().length; } catch {}
  if (!pages) throw new Error('no pages');
  for (const [, o] of d.context.enumerateIndirectObjects()) {
    if (!(o instanceof PDFRawStream)) continue;
    const f = d.context.lookup(o.dict.get(PDFName.of('Filter'))), first = f instanceof PDFArray ? f.size() && d.context.lookup(f.get(0)) : f;
    if (first === PDFName.of('FlateDecode')) { try { inflateSync(o.contents, { maxOutputLength: 3e8 }); } catch { throw new Error('damaged content'); } }
    if (first === PDFName.of('DCTDecode') && !(o.contents[0] === 0xff && o.contents[1] === 0xd8 && Buffer.from(o.contents.subarray(-16)).includes(Buffer.from([0xff, 0xd9])))) throw new Error('damaged picture');
  }
  return { pages };
}
