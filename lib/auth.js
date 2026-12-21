import 'server-only';
import { cookies } from 'next/headers';
import { one } from './db';
import { COOKIE, SESSION_HOURS, signSession, verifySession } from './session-token';

const secureCookie = () => process.env.NODE_ENV === 'production';

export async function createSession(admin) {
  const token = await signSession({ sub: String(admin.id), name: admin.display_name, tv: admin.token_version || 0 });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: secureCookie(), sameSite: 'strict', path: '/', maxAge: 60 * 60 * SESSION_HOURS,
  });
}

export async function destroySession() {
  (await cookies()).set(COOKIE, '', { httpOnly: true, secure: secureCookie(), sameSite: 'strict', path: '/', maxAge: 0 });
}

/**
 * يتحقق من التوقيع، ثم من قاعدة البيانات أن الحساب موجود وأن الجلسة لم تُلغَ
 * (تغيير كلمة المرور يرفع token_version ويُلغي كل الجلسات القديمة).
 */
export async function getSession() {
  const payload = await verifySession((await cookies()).get(COOKIE)?.value);
  if (!payload) return null;
  const admin = await one('SELECT id, display_name, token_version FROM admins WHERE id = $1', [Number(payload.sub)]);
  if (!admin || admin.token_version !== payload.tv) return null;
  return { ...payload, id: admin.id, name: admin.display_name };
}

export async function requireAdmin() {
  return getSession();
}

export function unauthorized() {
  return Response.json({ error: 'غير مصرح' }, { status: 401 });
}
