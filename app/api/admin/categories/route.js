import { one } from '@/lib/db';
import { admin, parse, slugify } from '@/lib/api';
import { categorySchema } from '@/lib/schemas';
import { getCategories } from '@/lib/data';

export const GET = admin(async () => Response.json(await getCategories({ all: true })));
export const POST = admin(async (req) => {
  const f = parse(categorySchema, await req.json().catch(() => ({})));
  let slug = slugify(f.slug || f.name);
  if (await one('SELECT 1 FROM categories WHERE slug = $1', [slug])) slug += '-' + Date.now().toString(36);
  const { m } = await one('SELECT COALESCE(MAX(sort),0)+1 AS m FROM categories');
  return Response.json(await one('INSERT INTO categories(slug, name, sort, visible) VALUES ($1,$2,$3,$4) RETURNING *', [slug, f.name, m, f.visible ?? 1]));
});
