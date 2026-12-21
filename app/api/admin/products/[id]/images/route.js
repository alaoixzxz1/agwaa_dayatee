import { q, one } from '@/lib/db';
import { admin, readBody, fail, idParam } from '@/lib/api';
import { saveImage } from '@/lib/media';

export const POST = admin(async (req, { params }) => {
  const id = await idParam(params);
  if (!await one('SELECT 1 FROM products WHERE id = $1', [id])) fail('المنتج غير موجود');
  const { files } = await readBody(req);
  const list = (files.images || []).slice(0, 12);
  if (!list.length) fail('اختر صورة واحدة على الأقل');
  let { m: sort } = await one('SELECT COALESCE(MAX(sort),0) AS m FROM product_images WHERE product_id = $1', [id]);
  for (const f of list) { const s = await saveImage(f); await q('INSERT INTO product_images(product_id, image, width, height, sort) VALUES ($1,$2,$3,$4,$5)', [id, s.src, s.width, s.height, ++sort]); }
  return Response.json(await q('SELECT * FROM product_images WHERE product_id = $1 ORDER BY sort, id', [id]));
});
