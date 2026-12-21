import { one } from '@/lib/db';
import { parse, handleError, fail } from '@/lib/api';
import { siteOrderSchema } from '@/lib/schemas';
import { orderCode, getSettings } from '@/lib/data';
import { waLink } from '@/lib/links';
import { clientKey, rateLimited, tooMany } from '@/lib/security';

/**
 * عند ضغط «اطلب عبر واتساب»: يُسجل الطلب برمز قصير، ويرجع رابط واتساب برسالة جاهزة فيها الرمز.
 * لا نطلب من الزائر اسمه أو رقمه هنا — رقمه يصلنا تلقائياً عندما يرسل رسالة الواتساب.
 */
export async function POST(req) {
  try {
    if (await rateLimited(`order:${clientKey(req)}`, 10, 600)) return tooMany();
    const d = parse(siteOrderSchema, await req.json().catch(() => ({})));
    const p = await one('SELECT id, name, slug, options, min_qty, unit FROM products WHERE slug = $1 AND visible = 1', [d.product]);
    if (!p) fail('المنتج غير متوفر');
    // نقبل فقط الخيارات والقيم المعرّفة في المنتج نفسه
    const opts = {};
    for (const o of p.options || []) {
      const v = d.options[o.name];
      if (v == null || v === '') continue;
      if (o.type === 'select' && !o.values.includes(v)) fail(`اختيار غير صالح: ${o.name}`);
      opts[o.name] = v;
    }
    const code = orderCode();
    await one(`INSERT INTO orders(code, product_id, product_name, qty, options, details, source) VALUES ($1,$2,$3,$4,$5::jsonb,$6,'site') RETURNING id`,
      [code, p.id, p.name, d.qty ?? null, JSON.stringify(opts), d.details || '']);
    const s = await getSettings();
    const lines = [`السلام عليكم، أبي أطلب:`, `• ${p.name}`];
    if (d.qty) lines.push(`• الكمية: ${d.qty}${p.unit ? ' ' + p.unit : ''}`);
    for (const [k, v] of Object.entries(opts)) lines.push(`• ${k}: ${v}`);
    if (d.details) lines.push(`• ملاحظات: ${d.details}`);
    lines.push(`رقم الطلب: ${code}`);
    return Response.json({ code, url: waLink(s.whatsapp, lines.join('\n')) });
  } catch (e) { return handleError(e); }
}
