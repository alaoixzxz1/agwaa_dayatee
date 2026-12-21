import { q } from '@/lib/db';
import { admin, parse } from '@/lib/api';
import { reorderSchema } from '@/lib/schemas';

// أسماء الجداول من قائمة ثابتة فقط (Zod enum) — لا يُدمج أي نص من المستخدم في SQL
const KEY_COL = { sections: 'key' };

export const POST = admin(async (req) => {
  const { table, ids } = parse(reorderSchema, await req.json().catch(() => ({})));
  const col = KEY_COL[table] || 'id';
  for (const [i, id] of ids.entries()) await q(`UPDATE ${table} SET sort = $1 WHERE ${col} = $2`, [i, col === 'id' ? Number(id) : String(id)]);
  return Response.json({ ok: true });
});
