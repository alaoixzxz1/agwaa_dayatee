import { q } from '@/lib/db';
import { parse, handleError } from '@/lib/api';
import { contactSchema } from '@/lib/schemas';
import { clientKey, rateLimited, tooMany } from '@/lib/security';

export async function POST(req) {
  try {
    if (await rateLimited(`contact:${clientKey(req)}`, 5, 600)) return tooMany('تم إرسال رسائل كثيرة، حاول لاحقاً');
    const b = await req.json().catch(() => ({}));
    if (b.website) return Response.json({ ok: true }); // حقل فخ للبوتات
    const d = parse(contactSchema, b);
    await q('INSERT INTO messages(name, phone, email, service, message) VALUES ($1,$2,$3,$4,$5)', [d.name, d.phone, d.email, d.service, d.message]);
    return Response.json({ ok: true });
  } catch (e) { return handleError(e); }
}
