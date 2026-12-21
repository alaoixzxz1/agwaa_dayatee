import { NextResponse } from 'next/server';
import { COOKIE, verifySession } from './lib/session-token';

/**
 * 1) سياسة أمان المحتوى (CSP) بـ nonce جديد لكل طلب — يمنع تشغيل أي سكربت غير سكربتات الموقع.
 * 2) حارس لوحة التحكم على مستوى السيرفر: أي طلب لـ /admin أو /api/admin بدون جلسة موقّعة صالحة
 *    يُرفض قبل الوصول للصفحة أو الـ API (والمسارات نفسها تتحقق مرة ثانية من قاعدة البيانات).
 */
const PUBLIC_ADMIN = new Set(['/admin/login', '/api/admin/login']);

function csp(nonce) {
  const dev = process.env.NODE_ENV === 'development';
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com",
    "font-src 'self'",
    "connect-src 'self'",
    "media-src 'self' https://*.public.blob.vercel-storage.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ['upgrade-insecure-requests']),
  ].join('; ');
}

export async function proxy(req) {
  const { pathname } = req.nextUrl;
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/') || pathname.startsWith('/api/admin/');
  if (isAdmin && !PUBLIC_ADMIN.has(pathname)) {
    const session = await verifySession(req.cookies.get(COOKIE)?.value);
    if (!session) {
      if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
      const url = req.nextUrl.clone();
      url.pathname = '/admin/login'; url.search = '';
      return NextResponse.redirect(url);
    }
  }
  if (pathname.startsWith('/api/')) return NextResponse.next();
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const policy = csp(nonce);
  const headers = new Headers(req.headers);
  headers.set('x-nonce', nonce);
  headers.set('Content-Security-Policy', policy);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set('Content-Security-Policy', policy);
  return res;
}

export const config = {
  // مسارات الإدارة دائماً تمر على الحارس (حتى لو الطلب prefetch)
  matcher: ['/admin', '/admin/:path*', '/api/admin/:path*', {
    source: '/((?!_next/static|_next/image|favicon.ico|seed/|fonts/|robots.txt|sitemap.xml).*)',
    missing: [{ type: 'header', key: 'next-router-prefetch' }, { type: 'header', key: 'purpose', value: 'prefetch' }],
  }],
};
