import bcrypt from 'bcryptjs';
import { q, one, BCRYPT_ROUNDS } from '@/lib/db';
import { createSession } from '@/lib/auth';
import { parse, handleError } from '@/lib/api';
import { loginSchema } from '@/lib/schemas';
import { clientKey, rateLimited, clearRateLimit, tooMany } from '@/lib/security';

// هاش ثابت لمقارنة وهمية حتى يكون زمن الرد متساوياً سواء وُجد المستخدم أو لا
let DUMMY;
const dummy = async () => (DUMMY ||= await bcrypt.hash(crypto.randomUUID(), BCRYPT_ROUNDS));

export async function POST(req) {
  try {
    const ip = clientKey(req);
    if (await rateLimited(`login:${ip}`, 8, 900)) return tooMany('محاولات كثيرة، حاول بعد 15 دقيقة');
    const { username, password } = parse(loginSchema, await req.json().catch(() => ({})));
    if (await rateLimited(`login-user:${username}`, 20, 3600)) return tooMany('محاولات كثيرة، حاول لاحقاً');
    const admin = await one('SELECT * FROM admins WHERE username = $1', [username]);
    const ok = await bcrypt.compare(password, admin?.password_hash || await dummy());
    if (!admin || !ok) return Response.json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' }, { status: 401 });
    // ترقية الهاش القديم (أقل من 12 جولة) تلقائياً
    if (bcrypt.getRounds(admin.password_hash) < BCRYPT_ROUNDS) {
      await q('UPDATE admins SET password_hash = $1 WHERE id = $2', [await bcrypt.hash(password, BCRYPT_ROUNDS), admin.id]);
    }
    await clearRateLimit(`login:${ip}`);
    await createSession(admin);
    return Response.json({ ok: true });
  } catch (e) { return handleError(e); }
}
