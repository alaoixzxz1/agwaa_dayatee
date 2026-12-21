import { q, one } from '@/lib/db';
import { admin, parse, fail, idParam } from '@/lib/api';
import { orderUpdateSchema } from '@/lib/schemas';

export const PATCH = admin(async (req, { params }) => {
  const id = await idParam(params);
  const f = parse(orderUpdateSchema, await req.json().catch(() => ({})));
  const row = await one(`UPDATE orders SET status = COALESCE($1, status), staff_note = COALESCE($2, staff_note), updated_at = now()
    WHERE id = $3 RETURNING *`, [f.status ?? null, f.staff_note ?? null, id]);
  if (!row) fail('الطلب غير موجود');
  return Response.json(row);
});
export const DELETE = admin(async (_req, { params }) => {
  await q('DELETE FROM orders WHERE id = $1', [await idParam(params)]);
  return Response.json({ ok: true });
});
