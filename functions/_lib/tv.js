// تحكم عن بعد بشاشات التلفاز: لكل شاشة (screen, screen2, screen3...) وضع العرض (المنيو أو بنر ثابت) ونوع المنيو (الكل/أكل/مشروبات).
// محفوظ بـD1 بجدول tv_state (صف واحد) وجدول tv_banners (الصور المرفوعة كـbase64)، فيسري التغيير على الشاشات خلال ثواني بدون نشر.
export const SHOW = ['all', 'food', 'drinks'];
export const MODES = ['menu', 'banner'];
const SCREEN_ID = /^[a-z0-9]{1,12}$/;
const BANNER_ID = /^(?:[a-f0-9]{12}|s-[a-z0-9]{3,20})$/;
const UPLOADED_ID = /^[a-f0-9]{12}$/;
// بنرات جاهزة بالمشروع (assets/banners) بتظهر بالمكتبة دايمًا وما بتنحذف
export const BUILTIN = [
  { id: 's-tabbouleh', name: 'تبولة 1 دينار', url: '/assets/banners/tabbouleh.webp' },
  { id: 's-boneless', name: 'بونلس 8 قطع', url: '/assets/banners/boneless.webp' },
  { id: 's-shawarma', name: 'شاورما لحم 2.50', url: '/assets/banners/shawarma.webp' }
];
export function bannerUrl(id) {
  const b = BUILTIN.find((x) => x.id === id);
  return b ? b.url : '/api/tv-banner?id=' + id;
}
const MAX_DATA_URL = 1_800_000; // ~1.3MB صورة، تحت حد صف D1 (2MB)
// الفيديو: بيتخزّن قطع (كل قطعة 512KB) بجدول tv_banner_chunks لأن صف D1 أقصاه 2MB. أقصى حجم 12MB.
export const CHUNK = 512 * 1024;
export const MAX_VIDEO = 12 * 1024 * 1024;
const VIDEO_MIMES = ['video/mp4', 'video/webm'];
const B64 = /^[A-Za-z0-9+/=]+$/;

let ready = false;
async function ensure(db) {
  if (ready) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS tv_state (id INTEGER PRIMARY KEY CHECK (id = 1), json TEXT NOT NULL, updated_at TEXT NOT NULL)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS tv_banners (id TEXT PRIMARY KEY, name TEXT NOT NULL, mime TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS tv_banner_chunks (banner_id TEXT NOT NULL, idx INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY (banner_id, idx))').run();
  ready = true;
}

export function cleanScreens(raw) {
  const out = {};
  for (const [id, s] of Object.entries(raw || {})) {
    if (!SCREEN_ID.test(id)) continue;
    const mode = MODES.includes(s?.mode) ? s.mode : 'menu';
    const show = SHOW.includes(s?.show) ? s.show : 'all';
    const e = { mode, show };
    if (mode === 'banner') { if (!BANNER_ID.test(String(s?.banner || ''))) throw new Error('اختر صورة البنر للشاشة ' + id); e.banner = s.banner; }
    out[id] = e;
  }
  return out;
}

// لو قاعدة البيانات فشلت لحظيًا بنرمي خطأ (بدل ما نرجّع "ما في إعدادات")، حتى ما تغيّر الشاشات عرضها بالغلط
export async function loadState(db) {
  if (!db) return { screens: {}, updatedAt: null };
  await ensure(db);
  const row = await db.prepare('SELECT json, updated_at FROM tv_state WHERE id = 1').first();
  if (!row) return { screens: {}, updatedAt: null };
  let screens = {};
  try { screens = cleanScreensLoose(JSON.parse(row.json).screens); } catch { /* json تالف */ }
  return { screens, updatedAt: row.updated_at };
}
function cleanScreensLoose(raw) { try { return cleanScreens(raw); } catch { return {}; } }

export async function saveScreens(db, raw) {
  const screens = cleanScreens(raw);
  await ensure(db);
  for (const s of Object.values(screens)) {
    if (s.banner && !BUILTIN.some((b) => b.id === s.banner)) {
      const ok = await db.prepare('SELECT id FROM tv_banners WHERE id = ?1').bind(s.banner).first();
      if (!ok) throw new Error('صورة البنر غير موجودة');
    }
  }
  const at = new Date().toISOString();
  await db.prepare('INSERT INTO tv_state (id, json, updated_at) VALUES (1, ?1, ?2) ON CONFLICT(id) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at')
    .bind(JSON.stringify({ screens }), at).run();
  return { screens, updatedAt: at };
}

export async function listBanners(db) {
  if (!db) return BUILTIN.map((b) => ({ ...b, builtin: true }));
  await ensure(db);
  // فيديو لسا بيترفع (data فاضي) ما بيظهر بالمكتبة
  const { results } = await db.prepare("SELECT id, name, mime, created_at FROM tv_banners WHERE data != '' ORDER BY created_at DESC").all();
  return [...BUILTIN.map((b) => ({ ...b, builtin: true })), ...(results || []).map((b) => ({ id: b.id, name: b.name, url: '/api/tv-banner?id=' + b.id, type: b.mime.startsWith('video/') ? 'video' : 'image', createdAt: b.created_at }))];
}

export async function addBanner(db, name, dataUrl) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!m) throw new Error('الصورة لازم تكون JPEG أو PNG أو WebP');
  if (String(dataUrl).length > MAX_DATA_URL) throw new Error('الصورة كبيرة، صغّرها');
  await ensure(db);
  const id = Array.from(crypto.getRandomValues(new Uint8Array(6))).map((b) => b.toString(16).padStart(2, '0')).join('');
  const nm = String(name || 'بنر').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 60) || 'بنر';
  await db.prepare('INSERT INTO tv_banners (id, name, mime, data, created_at) VALUES (?1, ?2, ?3, ?4, ?5)').bind(id, nm, m[1], m[2], new Date().toISOString()).run();
  return { id, name: nm, url: '/api/tv-banner?id=' + id };
}

function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(6))).map((b) => b.toString(16).padStart(2, '0')).join('');
}

// رفع فيديو على دفعات: start (بيرجّع id) ثم chunk لكل قطعة ثم finish
export async function startVideo(db, name, mime, size) {
  if (!VIDEO_MIMES.includes(mime)) throw new Error('الفيديو لازم يكون MP4 أو WebM');
  if (!Number.isInteger(size) || size < 1 || size > MAX_VIDEO) throw new Error('الفيديو كبير: الحد الأقصى 12 ميجا. صغّره أو قصّه.');
  await ensure(db);
  // نظّف رفعات ناقصة قديمة (أكثر من ساعتين)
  const old = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
  await db.prepare("DELETE FROM tv_banner_chunks WHERE banner_id IN (SELECT id FROM tv_banners WHERE data = '' AND created_at < ?1)").bind(old).run();
  await db.prepare("DELETE FROM tv_banners WHERE data = '' AND created_at < ?1").bind(old).run();
  const id = newId();
  const nm = String(name || 'فيديو').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 60) || 'فيديو';
  await db.prepare("INSERT INTO tv_banners (id, name, mime, data, created_at) VALUES (?1, ?2, ?3, '', ?4)").bind(id, nm, mime, new Date().toISOString()).run();
  return { id, name: nm, chunks: Math.ceil(size / CHUNK), size };
}

export async function addVideoChunk(db, id, idx, data) {
  if (!UPLOADED_ID.test(String(id))) throw new Error('رقم غير صحيح');
  if (!Number.isInteger(idx) || idx < 0 || idx >= MAX_VIDEO / CHUNK + 1) throw new Error('رقم القطعة غير صحيح');
  if (typeof data !== 'string' || !data || data.length > 800_000 || !B64.test(data)) throw new Error('قطعة الفيديو غير صالحة');
  await ensure(db);
  const row = await db.prepare("SELECT id FROM tv_banners WHERE id = ?1 AND data = ''").bind(id).first();
  if (!row) throw new Error('الرفع غير موجود أو خلص');
  await db.prepare('INSERT OR REPLACE INTO tv_banner_chunks (banner_id, idx, data) VALUES (?1, ?2, ?3)').bind(id, idx, data).run();
}

export async function finishVideo(db, id, size) {
  if (!UPLOADED_ID.test(String(id))) throw new Error('رقم غير صحيح');
  await ensure(db);
  const n = Math.ceil(size / CHUNK);
  const { results } = await db.prepare('SELECT idx, length(data) AS len FROM tv_banner_chunks WHERE banner_id = ?1 ORDER BY idx').bind(id).all();
  if (!results || results.length !== n || results.some((r, i) => r.idx !== i)) throw new Error('الفيديو وصل ناقص، أعد الرفع');
  await db.prepare("UPDATE tv_banners SET data = ?2 WHERE id = ?1 AND data = ''").bind(id, 'v:' + size).run();
  return { id, url: '/api/tv-banner?id=' + id };
}

export async function bannerType(db, id) {
  if (!db || !UPLOADED_ID.test(String(id))) return 'image';
  await ensure(db);
  const r = await db.prepare('SELECT mime FROM tv_banners WHERE id = ?1').bind(id).first();
  return r && r.mime.startsWith('video/') ? 'video' : 'image';
}

export async function deleteBanner(db, id) {
  if (!UPLOADED_ID.test(String(id))) throw new Error('رقم صورة غير صحيح');
  await ensure(db);
  await db.prepare('DELETE FROM tv_banner_chunks WHERE banner_id = ?1').bind(id).run();
  await db.prepare('DELETE FROM tv_banners WHERE id = ?1').bind(id).run();
  // أي شاشة كانت عارضة هالصورة بترجع للمنيو
  const st = await loadState(db);
  let changed = false;
  for (const s of Object.values(st.screens)) if (s.banner === id) { s.mode = 'menu'; delete s.banner; changed = true; }
  if (changed) await saveScreens(db, st.screens);
}

export async function getBanner(db, id) {
  if (!db || !UPLOADED_ID.test(String(id))) return null;
  await ensure(db);
  return db.prepare("SELECT mime, data FROM tv_banners WHERE id = ?1 AND data != ''").bind(id).first();
}

// قطع الفيديو اللي بتغطي المدى [start, end] (بايت)
export async function getVideoBytes(db, id, start, end) {
  const a = Math.floor(start / CHUNK), b = Math.floor(end / CHUNK);
  const { results } = await db.prepare('SELECT idx, data FROM tv_banner_chunks WHERE banner_id = ?1 AND idx BETWEEN ?2 AND ?3 ORDER BY idx').bind(id, a, b).all();
  const parts = (results || []).map((r) => Uint8Array.from(atob(r.data), (c) => c.charCodeAt(0)));
  const buf = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { buf.set(p, o); o += p.length; }
  return buf.subarray(start - a * CHUNK, end - a * CHUNK + 1);
}
