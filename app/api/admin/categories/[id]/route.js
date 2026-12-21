import { q, one } from '@/lib/db';
import { admin, parse, fail, idParam } from '@/lib/api';
import { categorySchema } from '@/lib/schemas';

export const PATCH = admin(async (req, { params }) => {
  const id = await idParam(params);
  const cur = await one('SELECT * FROM categories WHERE id = $1', [id]);
  if (!cur) fail('التصنيف غير موجود');
  const f = parse(categorySchema, await req.json().catch(() => ({})));
  await q('UPDATE categories SET name=$1, visible=$2 WHERE id=$3', [f.name || cur.name, f.visible ?? cur.visible, id]);
  return Response.json({ ok: true });
});
export const DELETE = admin(async (_req, { params }) => {
  await q('DELETE FROM categories WHERE id = $1', [await idParam(params)]);
  return Response.json({ ok: true });
});
