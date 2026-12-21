import { q, one } from '@/lib/db';
import { admin, readBody, parse, fail, idParam } from '@/lib/api';
import { portfolioSchema } from '@/lib/schemas';
import { saveImage, deleteImage } from '@/lib/media';

export const PATCH = admin(async (req, { params }) => {
  const id = await idParam(params);
  const cur = await one('SELECT * FROM portfolio WHERE id = $1', [id]);
  if (!cur) fail('العمل غير موجود');
  const { fields, files } = await readBody(req);
  const f = parse(portfolioSchema, fields);
  let { image, width, height } = cur;
  if (files.image?.[0]) {
    const s = await saveImage(files.image[0]);
    await deleteImage(cur.image); image = s.src; width = s.width; height = s.height;
  }
  await q('UPDATE portfolio SET title=$1, service_id=$2, description=$3, visible=$4, image=$5, width=$6, height=$7 WHERE id=$8', [
    f.title || cur.title, f.service_id === undefined ? cur.service_id : f.service_id,
    f.description ?? cur.description, f.visible ?? cur.visible, image, width, height, id]);
  return Response.json({ ok: true });
});

export const DELETE = admin(async (_req, { params }) => {
  const cur = await one('DELETE FROM portfolio WHERE id = $1 RETURNING image', [await idParam(params)]);
  if (cur) await deleteImage(cur.image);
  return Response.json({ ok: true });
});
