import { SignJWT, jwtVerify } from 'jose';

/**
 * توقيع والتحقق من توكن الجلسة (JWT موقّع HS256).
 * بدون أي اعتماد على قاعدة البيانات حتى يعمل داخل proxy.js أيضاً.
 * المفتاح من متغير البيئة SESSION_SECRET فقط — لا يوجد مفتاح داخل الكود.
 */
export const COOKIE = 'agwa_session';
export const SESSION_HOURS = 12;

export function sessionKey() {
  const s = process.env.SESSION_SECRET || '';
  if (s.length < 32) {
    // في التطوير المحلي فقط نسمح بمفتاح مؤقت عشوائي (يتغير مع كل تشغيل)
    if (process.env.NODE_ENV !== 'production') {
      globalThis.__agwaDevKey ||= crypto.getRandomValues(new Uint8Array(48));
      return globalThis.__agwaDevKey;
    }
    throw new Error('SESSION_SECRET must be set (32+ chars)');
  }
  return new TextEncoder().encode(s);
}

export async function signSession(payload) {
  return new SignJWT(payload).setProtectedHeader({ alg: 'HS256' }).setIssuedAt()
    .setIssuer('agwa-admin').setAudience('agwa-admin')
    .setExpirationTime(`${SESSION_HOURS}h`).sign(sessionKey());
}

export async function verifySession(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, sessionKey(), { algorithms: ['HS256'], issuer: 'agwa-admin', audience: 'agwa-admin' });
    return payload;
  } catch { return null; }
}
