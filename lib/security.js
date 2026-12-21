import 'server-only';
import crypto from 'node:crypto';
import { one } from './db';

/** عنوان العميل كما يمرره Vercel (لا يُخزَّن، يُستخدم فقط كمفتاح مُجزّأ لحدود الطلبات) */
export function clientKey(req) {
  const ip = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 24);
}

/**
 * حد للطلبات مخزّن في قاعدة البيانات حتى يعمل عبر كل نسخ السيرفر (Serverless).
 * يعيد true إذا تجاوز الحد.
 */
export async function rateLimited(bucket, limit, windowSec) {
  const r = await one(`INSERT INTO rate_limits(bucket, hits, reset_at) VALUES ($1, 1, now() + ($2::int * interval '1 second'))
    ON CONFLICT (bucket) DO UPDATE SET
      hits = CASE WHEN rate_limits.reset_at < now() THEN 1 ELSE rate_limits.hits + 1 END,
      reset_at = CASE WHEN rate_limits.reset_at < now() THEN now() + ($2::int * interval '1 second') ELSE rate_limits.reset_at END
    RETURNING hits`, [bucket, windowSec]);
  return r.hits > limit;
}

export async function clearRateLimit(bucket) {
  await one('DELETE FROM rate_limits WHERE bucket = $1 RETURNING bucket', [bucket]);
}

export const tooMany = (msg = 'طلبات كثيرة، حاول بعد قليل') => Response.json({ error: msg }, { status: 429 });

/** يزيل رموز التحكم والأحرف الخفية (التي تُستخدم لإخفاء تعليمات) ويقص الطول */
export function cleanText(s, max = 2000) {
  return String(s ?? '')
    .normalize('NFKC')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, '')
    .trim()
    .slice(0, max);
}

/** مقارنة ثابتة الزمن (لمنع هجمات التوقيت) */
export function safeEqual(a, b) {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

/** يكتشف نوع الصورة الحقيقي من أول البايتات (Magic Bytes) — لا يُعتمد على الامتداد أو نوع المتصفح */
export function sniffImage(buf) {
  const b = buf.subarray(0, 16);
  const hex = b.toString('hex');
  if (hex.startsWith('ffd8ff')) return 'jpeg';
  if (hex.startsWith('89504e470d0a1a0a')) return 'png';
  if (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'webp';
  if (b.subarray(0, 6).toString() === 'GIF87a' || b.subarray(0, 6).toString() === 'GIF89a') return 'gif';
  if (b.subarray(4, 8).toString() === 'ftyp') {
    const brand = b.subarray(8, 12).toString();
    if (['avif', 'avis'].includes(brand)) return 'avif';
    if (['heic', 'heix', 'hevc', 'mif1', 'msf1'].includes(brand)) return 'heic';
  }
  return null;
}

/** خطأ رسالته آمنة للعرض للمستخدم (بدون تفاصيل السيرفر) */
export class UserError extends Error {}
