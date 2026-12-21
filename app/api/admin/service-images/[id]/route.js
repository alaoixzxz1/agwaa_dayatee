import { q, one } from '@/lib/db';
import { admin, idParam } from '@/lib/api';
import { cleanText } from '@/lib/security';
import { deleteImage } from '@/lib/media';

export const PATCH = admin(async (req, { params }) => {
  const id = await idParam(params);
  const { caption } = await req.json().catch(() => ({}));
  await q('UPDATE service_images SET caption = $1 WHERE id = $2', [cleanText(caption, 300), id]);
  return Response.json({ ok: true });
});
export const DELETE = admin(async (_req, { params }) => {
  const row = await one('DELETE FROM service_images WHERE id = $1 RETURNING image', [await idParam(params)]);
  if (row) await deleteImage(row.image);
  return Response.json({ ok: true });
});
