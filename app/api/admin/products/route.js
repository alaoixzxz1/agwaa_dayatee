import { q, one } from '@/lib/db';
import { admin, readBody, parse, fail, slugify } from '@/lib/api';
import { productSchema } from '@/lib/schemas';
import { getProducts } from '@/lib/data';
import { saveImage } from '@/lib/media';

export const GET = admin(async () => {
  const list = await getProducts({ all: true });
  const imgs = await q('SELECT * FROM product_images ORDER BY sort, id');
  return Response.json(list.map((p) => ({ ...p, images: imgs.filter((i) => i.product_id === p.id) })));
});

export const POST = admin(async (req) => {
  const { fields, files } = await readBody(req);
  const f = parse(productSchema, fields);
  if (!f.name) fail('اسم المنتج مطلوب');
  let slug = slugify(f.slug || f.name);
  if (await one('SELECT 1 FROM products WHERE slug = $1', [slug])) slug += '-' + Date.now().toString(36);
  const cover = files.cover?.[0] ? (await saveImage(files.cover[0])).src : '';
  const { m } = await one('SELECT COALESCE(MAX(sort),0)+1 AS m FROM products');
  const row = await one(`INSERT INTO products(slug,name,category_id,short,description,price,price_note,unit,min_qty,lead_time,options,cover,featured,visible,sort)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12,$13,$14,$15) RETURNING id`,
    [slug, f.name, f.category_id ?? null, f.short || '', f.description || '', f.price ?? null, f.price_note || '', f.unit || '',
      f.min_qty || 1, f.lead_time || '', JSON.stringify(f.options || []), cover, f.featured ?? 0, f.visible ?? 1, m]);
  return Response.json(row);
});
