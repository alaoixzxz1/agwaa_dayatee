import { q, one } from '@/lib/db';
import { admin, readBody, parse, fail, slugify, idParam } from '@/lib/api';
import { serviceSchema } from '@/lib/schemas';
import { saveImage, deleteImage } from '@/lib/media';

export const PATCH = admin(async (req, { params }) => {
  const id = await idParam(params);
  const cur = await one('SELECT * FROM services WHERE id = $1', [id]);
  if (!cur) fail('الخدمة غير موجودة');
  const { fields, files } = await readBody(req);
  const f = parse(serviceSchema, fields);
  let cover = cur.cover;
  if (files.cover?.[0]) { cover = (await saveImage(files.cover[0])).src; await deleteImage(cur.cover); }
  else if (fields.removeCover === '1') { await deleteImage(cur.cover); cover = ''; }
  const slug = f.slug ? slugify(f.slug) : cur.slug;
  if (slug !== cur.slug && await one('SELECT 1 FROM services WHERE slug = $1 AND id != $2', [slug, id])) fail('الرابط مستخدم لخدمة أخرى');
  const row = await one(`UPDATE services SET slug=$1, title=$2, kicker=$3, short=$4, description=$5, icon=$6, scene=$7, cover=$8, visible=$9 WHERE id=$10 RETURNING *`,
    [slug, f.title || cur.title, f.kicker ?? cur.kicker, f.short ?? cur.short, f.description ?? cur.description,
      f.icon ?? cur.icon, f.scene === undefined ? cur.scene : f.scene, cover, f.visible ?? cur.visible, id]);
  return Response.json(row);
});

export const DELETE = admin(async (_req, { params }) => {
  const id = await idParam(params);
  const imgs = await q('SELECT image FROM service_images WHERE service_id = $1', [id]);
  const cur = await one('DELETE FROM services WHERE id = $1 RETURNING cover', [id]);
  if (!cur) fail('الخدمة غير موجودة');
  await deleteImage(cur.cover);
  for (const i of imgs) await deleteImage(i.image);
  return Response.json({ ok: true });
});
