import { getBanner, getVideoBytes } from '../_lib/tv.js';

// بنر مرفوع (صورة أو فيديو): الرقم عشوائي وما بيتغيّر محتواه، فبنخلي المتصفح يخزّنه.
// الفيديو لازم يدعم Range حتى يشتغل بمتصفحات التلفزيون.
export async function onRequest({ request, env }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
  const db = env.OLV_DB || null;
  const id = new URL(request.url).searchParams.get('id');
  const row = await getBanner(db, id);
  if (!row) return new Response('Not found', { status: 404 });
  const base = { 'content-type': row.mime, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' };
  if (!row.mime.startsWith('video/')) {
    const bin = Uint8Array.from(atob(row.data), (c) => c.charCodeAt(0));
    return new Response(bin, { headers: base });
  }
  const size = Number(String(row.data).slice(2));
  const h = { ...base, 'accept-ranges': 'bytes' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  let start = 0, end = size - 1, partial = false;
  if (m && (m[1] || m[2])) {
    if (m[1]) { start = Number(m[1]); if (m[2]) end = Math.min(Number(m[2]), size - 1); }
    else { start = Math.max(0, size - Number(m[2])); }
    if (start > end || start >= size) return new Response(null, { status: 416, headers: { ...h, 'content-range': 'bytes */' + size } });
    partial = true;
  }
  h['content-length'] = String(end - start + 1);
  if (partial) h['content-range'] = `bytes ${start}-${end}/${size}`;
  if (request.method === 'HEAD') return new Response(null, { status: partial ? 206 : 200, headers: h });
  const body = await getVideoBytes(db, id, start, end);
  return new Response(body, { status: partial ? 206 : 200, headers: h });
}
