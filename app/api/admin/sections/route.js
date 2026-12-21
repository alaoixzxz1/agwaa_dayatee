import { q } from '@/lib/db';
import { z } from 'zod';
import { admin, parse, bool } from '@/lib/api';
import { getSections } from '@/lib/data';

const schema = z.array(z.object({ key: z.string().regex(/^[a-z_]{1,40}$/), visible: z.any() })).max(50);

export const GET = admin(async () => Response.json(await getSections()));
export const PUT = admin(async (req) => {
  const list = parse(schema, await req.json().catch(() => null));
  for (const [i, s] of list.entries()) await q('UPDATE sections SET sort = $1, visible = $2 WHERE key = $3', [i, s.key === 'hero' ? 1 : bool(s.visible), s.key]);
  return Response.json(await getSections());
});
