import 'server-only';
import { requireAdmin, unauthorized } from './auth';
import { revalidatePath } from 'next/cache';
import { rateLimited, tooMany } from './security';

/** خطأ مقصود رسالته آمنة للعرض. أي خطأ آخر يُسجَّل في السيرفر ويُعرض للمستخدم برسالة عامة */
import { UserError } from './security';
export { UserError };
export const fail = (msg) => { throw new UserError(msg); };

/** يرفض الطلبات القادمة من موقع آخر (حماية إضافية فوق SameSite=Strict) */
function sameOrigin(req) {
  if (req.method === 'GET' || req.method === 'HEAD') return true;
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try { return new URL(origin).host === req.headers.get('host'); } catch { return false; }
}

export function handleError(e) {
  if (e instanceof UserError) return Response.json({ error: e.message }, { status: 400 });
  console.error(e);
  return Response.json({ error: 'حدث خطأ، حاول مرة ثانية' }, { status: 500 });
}

/** يغلف معالج API بحيث يتطلب جلسة مدير صالحة، ويحد عدد الطلبات، ويلتقط الأخطاء */
export function admin(handler) {
  return async (req, ctx) => {
    try {
      if (!sameOrigin(req)) return Response.json({ error: 'طلب مرفوض' }, { status: 403 });
      const session = await requireAdmin();
      if (!session) return unauthorized();
      if (await rateLimited(`admin:${session.id}`, 240, 60)) return tooMany();
      const res = await handler(req, ctx, session);
      if (req.method !== 'GET') revalidatePath('/', 'layout');
      return res;
    } catch (e) {
      return handleError(e);
    }
  };
}

/** يتحقق من البيانات عبر Zod ويعيد أول رسالة خطأ واضحة بدون تفاصيل داخلية */
export function parse(schema, data) {
  const r = schema.safeParse(data);
  if (!r.success) {
    const i = r.error.issues[0];
    fail(i?.message && !/^(Invalid|Expected|Too|String|Number)/.test(i.message) ? i.message : 'بيانات غير صالحة');
  }
  return r.data;
}

/** يقرأ جسم الطلب سواء JSON أو FormData */
export async function readBody(req) {
  const type = req.headers.get('content-type') || '';
  if (type.includes('multipart/form-data')) {
    const fd = await req.formData().catch(() => fail('تعذّرت قراءة البيانات'));
    const fields = {}; const files = {};
    for (const [k, v] of fd.entries()) {
      if (typeof v === 'string') fields[k] = v;
      else if (v.size > 0) (files[k] ||= []).push(v);
    }
    return { fields, files };
  }
  return { fields: await req.json().catch(() => ({})), files: {} };
}

export const bool = (v) => (v === true || v === 1 || v === '1' || v === 'true' || v === 'on' ? 1 : 0);

export function slugify(s) {
  return String(s).trim().toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item-' + Date.now().toString(36);
}

export const idParam = async (params) => {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) fail('معرّف غير صالح');
  return id;
};
