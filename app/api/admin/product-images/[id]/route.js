import { one } from '@/lib/db';
import { admin, idParam } from '@/lib/api';
import { deleteImage } from '@/lib/media';

export const DELETE = admin(async (_req, { params }) => {
  const row = await one('DELETE FROM product_images WHERE id = $1 RETURNING image', [await idParam(params)]);
  if (row) await deleteImage(row.image);
  return Response.json({ ok: true });
});
