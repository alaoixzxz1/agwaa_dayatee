import { q } from '@/lib/db';
import { admin } from '@/lib/api';
export const GET = admin(async () => Response.json(await q('SELECT * FROM messages ORDER BY id DESC LIMIT 500')));
