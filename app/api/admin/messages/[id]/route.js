import { q } from '@/lib/db';
import { admin, bool, idParam } from '@/lib/api';
export const PATCH = admin(async (req, { params }) => {
  const id = await idParam(params);
  const { is_read } = await req.json().catch(() => ({}));
  await q('UPDATE messages SET is_read = $1 WHERE id = $2', [bool(is_read), id]);
  return Response.json({ ok: true });
});
export const DELETE = admin(async (_req, { params }) => {
  await q('DELETE FROM messages WHERE id = $1', [await idParam(params)]);
  return Response.json({ ok: true });
});
