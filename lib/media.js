import 'server-only';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA_DIR } from './db';
import { sniffImage, UserError } from './security';

/**
 * تخزين الصور:
 * - في الإنتاج: Vercel Blob (مفتاح BLOB_READ_WRITE_TOKEN من متغيرات البيئة فقط، لا يصل للمتصفح).
 * - محلياً: data/uploads ويُخدم عبر /media/...
 * كل صورة تُفحص بالبايتات الحقيقية (Magic Bytes) ثم يُعاد ترميزها بالكامل عبر sharp إلى WebP،
 * فأي سكربت أو بيانات مخفية داخل الملف لا تُحفظ أبداً.
 */
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const MAX_BYTES = 8 * 1024 * 1024;
const RASTER = new Set(['jpeg', 'png', 'webp', 'gif', 'avif', 'heic']);
const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

async function store(name, data, contentType) {
  if (useBlob()) {
    const { put } = await import('@vercel/blob');
    const r = await put(`media/${name}`, data, { access: 'public', contentType, addRandomSuffix: false, cacheControlMaxAge: 31536000 });
    return r.url;
  }
  if (process.env.VERCEL) throw new Error('تخزين الصور غير مهيأ');
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), data);
  return `/media/${name}`;
}

async function readChecked(file) {
  if (!file || typeof file === 'string') throw new UserError('لم يتم إرفاق ملف');
  if (file.size > MAX_BYTES) throw new UserError('حجم الصورة أكبر من 8 ميجابايت');
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > MAX_BYTES) throw new UserError('حجم الصورة أكبر من 8 ميجابايت');
  return buf;
}

/** يحفظ صورة كـ WebP بحجمين (كامل + مصغّر -sm) ويعيد الرابط والأبعاد */
export async function saveImage(file, { maxWidth = 2400 } = {}) {
  const buf = await readChecked(file);
  if (!RASTER.has(sniffImage(buf))) throw new UserError('الملف ليس صورة مدعومة (JPG, PNG, WebP)');
  let full, small;
  try {
    const img = sharp(buf, { failOn: 'error', limitInputPixels: 60_000_000 }).rotate();
    full = await img.clone().resize({ width: maxWidth, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    small = await img.clone().resize({ width: 800, withoutEnlargement: true }).webp({ quality: 74 }).toBuffer();
  } catch { throw new UserError('تعذّرت قراءة الصورة'); }
  const id = crypto.randomBytes(12).toString('hex');
  const src = await store(`${id}.webp`, full.data, 'image/webp');
  await store(`${id}-sm.webp`, small, 'image/webp');
  return { src, width: full.info.width, height: full.info.height };
}

/** الشعار يُحفظ كما هو تماماً بدون أي تعديل (PNG أو WebP فقط — SVG ممنوع لأنه قد يحتوي سكربت) */
export async function saveLogo(file) {
  const buf = await readChecked(file);
  const kind = sniffImage(buf);
  if (!['png', 'webp'].includes(kind)) throw new UserError('يرجى رفع الشعار بصيغة PNG');
  try { await sharp(buf, { failOn: 'error' }).metadata(); } catch { throw new UserError('تعذّرت قراءة الشعار'); }
  const id = crypto.randomBytes(10).toString('hex');
  return store(`logo-${id}.${kind}`, buf, `image/${kind}`);
}

export async function deleteImage(src) {
  if (!src) return;
  if (/^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/media\//.test(src)) {
    if (!useBlob()) return;
    const { del } = await import('@vercel/blob');
    await del([src, src.endsWith('.webp') ? src.replace(/\.webp$/, '-sm.webp') : null].filter(Boolean)).catch(() => {});
    return;
  }
  if (!src.startsWith('/media/')) return;
  const name = path.basename(src);
  await fs.rm(path.join(UPLOAD_DIR, name), { force: true });
  if (name.endsWith('.webp')) await fs.rm(path.join(UPLOAD_DIR, name.replace('.webp', '-sm.webp')), { force: true });
}
