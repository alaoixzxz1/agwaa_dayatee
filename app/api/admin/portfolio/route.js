import { q, one } from '@/lib/db';
import { admin, readBody, parse, fail } from '@/lib/api';
import { portfolioSchema } from '@/lib/schemas';
import { getPortfolio } from '@/lib/data';
import { saveImage } from '@/lib/media';

export const GET = admin(async () => Response.json(await getPortfolio({ all: true })));

// يدعم رفع عدة صور دفعة واحدة: كل صورة تصبح عملاً مستقلاً
export const POST = admin(async (req) => {
  const { fields, files } = await readBody(req);
  const f = parse(portfolioSchema, fields);
  const list = (files.images || []).slice(0, 20);
  if (!list.length) fail('اختر صورة واحدة على الأقل');
  let { m: sort } = await one('SELECT COALESCE(MIN(sort),0) AS m FROM portfolio');
  const created = [];
  for (const [i, file] of list.entries()) {
    const s = await saveImage(file);
    const title = (f.title || 'عمل جديد') + (list.length > 1 ? ` ${i + 1}` : '');
    const r = await one('INSERT INTO portfolio(title, service_id, image, width, height, description, sort, visible) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id',
      [title, f.service_id ?? null, s.src, s.width, s.height, f.description || '', --sort, f.visible ?? 1]);
    created.push(r.id);
  }
  return Response.json({ ok: true, created });
});
