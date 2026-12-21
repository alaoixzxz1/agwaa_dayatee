import { q, one } from '@/lib/db';
import { admin, readBody, parse, fail, idParam } from '@/lib/api';
import { bannerSchema } from '@/lib/schemas';
import { saveImage, deleteImage } from '@/lib/media';

export const PATCH = admin(async (req, { params }) => {
  const id = await idParam(params);
  const cur = await one('SELECT * FROM banners WHERE id = $1', [id]);
  if (!cur) fail('البانر غير موجود');
  const { fields, files } = await readBody(req);
  const f = parse(bannerSchema, fields);
  let image = cur.image;
  if (files.image?.[0]) { image = (await saveImage(files.image[0])).src; await deleteImage(cur.image); }
  else if (fields.removeImage === '1') { await deleteImage(cur.image); image = ''; }
  await q('UPDATE banners SET title=$1, subtitle=$2, link=$3, active=$4, image=$5 WHERE id=$6',
    [f.title || cur.title, f.subtitle ?? cur.subtitle, f.link ?? cur.link, f.active ?? cur.active, image, id]);
  return Response.json({ ok: true });
});
export const DELETE = admin(async (_req, { params }) => {
  const id = await idParam(params);
  const cur = await one('DELETE FROM banners WHERE id = $1 RETURNING image', [id]);
  if (cur) await deleteImage(cur.image);
  return Response.json({ ok: true });
});
