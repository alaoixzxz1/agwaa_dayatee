import { q } from '@/lib/db';
import { admin } from '@/lib/api';
import { ORDER_STATUSES } from '@/lib/schemas';

export const GET = admin(async (req) => {
  const status = new URL(req.url).searchParams.get('status');
  const where = ORDER_STATUSES.includes(status) ? 'WHERE status = $1' : '';
  return Response.json(await q(`SELECT * FROM orders ${where} ORDER BY id DESC LIMIT 300`, where ? [status] : []));
});
