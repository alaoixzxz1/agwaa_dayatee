import { q } from '@/lib/db';
import crypto from 'node:crypto';
import { clientKey, rateLimited, cleanText } from '@/lib/security';

const BOT = /bot|crawl|spider|slurp|lighthouse|headless|preview/i;

export async function POST(req) {
  try {
    const ua = req.headers.get('user-agent') || '';
    if (BOT.test(ua)) return new Response(null, { status: 204 });
    const key = clientKey(req);
    if (await rateLimited(`track:${key}`, 60, 60)) return new Response(null, { status: 204 });
    const b = await req.json().catch(() => ({}));
    const p = cleanText(b.path || '/', 200);
    if (!p.startsWith('/') || p.startsWith('/admin')) return new Response(null, { status: 204 });
    const day = new Date().toISOString().slice(0, 10);
    // معرّف زائر مجهول يتغير يومياً (لا يُخزن عنوان IP)
    const visitor = crypto.createHash('sha256').update(key + ua + day).digest('hex').slice(0, 16);
    const device = /mobile|iphone|android/i.test(ua) ? 'mobile' : /ipad|tablet/i.test(ua) ? 'tablet' : 'desktop';
    let ref = '';
    try { ref = b.referrer ? new URL(String(b.referrer)).hostname : ''; } catch {}
    await q('INSERT INTO visits(path, visitor, day, referrer, device) VALUES ($1,$2,$3,$4,$5)', [p, visitor, day, ref.slice(0, 120), device]);
  } catch (e) { console.error(e); }
  return new Response(null, { status: 204 });
}
