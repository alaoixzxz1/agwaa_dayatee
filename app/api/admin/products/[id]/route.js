import { q, one } from '@/lib/db';
import { admin, readBody, parse, fail, slugify, idParam } from '@/lib/api';
import { productSchema } from '@/lib/schemas';
import { saveImage, deleteImage } from '@/lib/media';

export const PATCH = admin(async (req, { params }) => {
  const id = await idParam(params);
  const cur = await one('SELECT * FROM products WHERE id = $1', [id]);
  if (!cur) fail('المنتج غير موجود');
  const { fields, files } = await readBody(req);
  const f = parse(productSchema, fields);
  let cover = cur.cover;
  if (files.cover?.[0]) { cover = (await saveImage(files.cover[0])).src; await deleteImage(cur.cover); }
  else if (fields.removeCover === '1') { await deleteImage(cur.cover); cover = ''; }
  const slug = f.slug ? slugify(f.slug) : cur.slug;
  if (slug !== cur.slug && await one('SELECT 1 FROM products WHERE slug = $1 AND id != $2', [slug, id])) fail('الرابط مستخدم لمنتج آخر');
  const v = (k) => (f[k] === undefined ? cur[k] : f[k]);
  await q(`UPDATE products SET slug=$1, name=$2, category_id=$3, short=$4, description=$5, price=$6, price_note=$7, unit=$8,
    min_qty=$9, lead_time=$10, options=$11::jsonb, cover=$12, featured=$13, visible=$14, updated_at=now() WHERE id=$15`,
    [slug, f.name || cur.name, v('category_id'), v('short'), v('description'), v('price'), v('price_note'), v('unit'),
      v('min_qty'), v('lead_time'), JSON.stringify(f.options ?? cur.options), cover, v('featured'), v('visible'), id]);
  return Response.json({ ok: true });
});

export const DELETE = admin(async (_req, { params }) => {
  const id = await idParam(params);
  const imgs = await q('SELECT image FROM product_images WHERE product_id = $1', [id]);
  const cur = await one('DELETE FROM products WHERE id = $1 RETURNING cover', [id]);
  if (!cur) fail('المنتج غير موجود');
  await deleteImage(cur.cover);
  for (const i of imgs) await deleteImage(i.image);
  return Response.json({ ok: true });
});
