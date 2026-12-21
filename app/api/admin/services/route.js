import { q, one } from '@/lib/db';
import { admin, readBody, parse, fail, slugify } from '@/lib/api';
import { serviceSchema } from '@/lib/schemas';
import { getServices } from '@/lib/data';
import { saveImage } from '@/lib/media';

export const GET = admin(async () => {
  const list = await getServices({ all: true });
  const imgs = await q('SELECT * FROM service_images ORDER BY sort, id');
  return Response.json(list.map((s) => ({ ...s, images: imgs.filter((i) => i.service_id === s.id) })));
});

export const POST = admin(async (req) => {
  const { fields, files } = await readBody(req);
  const f = parse(serviceSchema, fields);
  if (!f.title) fail('عنوان الخدمة مطلوب');
  let slug = slugify(f.slug || f.title);
  if (await one('SELECT 1 FROM services WHERE slug = $1', [slug])) slug += '-' + Date.now().toString(36);
  const cover = files.cover?.[0] ? (await saveImage(files.cover[0])).src : '';
  const { m } = await one('SELECT COALESCE(MAX(sort),0)+1 AS m FROM services');
  const row = await one(`INSERT INTO services(slug,title,kicker,short,description,icon,scene,cover,sort,visible)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`, [slug, f.title, f.kicker || '', f.short || '', f.description || '',
    f.icon || 'print', f.scene ?? null, cover, m, f.visible ?? 1]);
  return Response.json(row);
});
