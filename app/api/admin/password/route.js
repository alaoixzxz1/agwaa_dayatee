import bcrypt from 'bcryptjs';
import { q, one, BCRYPT_ROUNDS } from '@/lib/db';
import { admin, parse, fail } from '@/lib/api';
import { passwordSchema } from '@/lib/schemas';
import { rateLimited, tooMany } from '@/lib/security';
import { createSession } from '@/lib/auth';

export const POST = admin(async (req, _ctx, session) => {
  if (await rateLimited(`pw:${session.id}`, 5, 900)) return tooMany('محاولات كثيرة، حاول بعد 15 دقيقة');
  const body = await req.json().catch(() => ({}));
  const { current, next } = parse(passwordSchema, body);
  const row = await one('SELECT * FROM admins WHERE id = $1', [session.id]);
  if (!row || !(await bcrypt.compare(current, row.password_hash))) fail('كلمة المرور الحالية غير صحيحة');
  // تغيير كلمة المرور يلغي كل الجلسات القديمة (token_version)
  const upd = await one('UPDATE admins SET password_hash = $1, token_version = token_version + 1 WHERE id = $2 RETURNING id, display_name, token_version',
    [await bcrypt.hash(next, BCRYPT_ROUNDS), row.id]);
  await createSession(upd);
  return Response.json({ ok: true });
});
