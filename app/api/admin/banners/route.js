import { q, one } from '@/lib/db';
import { admin, readBody, parse, fail } from '@/lib/api';
import { bannerSchema } from '@/lib/schemas';
import { getBanners } from '@/lib/data';
import { saveImage } from '@/lib/media';

export const GET = admin(async () => Response.json(await getBanners({ all: true })));
export const POST = admin(async (req) => {
  const { fields, files } = await readBody(req);
  const f = parse(bannerSchema, fields);
  if (!f.title) fail('عنوان البانر مطلوب');
  const image = files.image?.[0] ? (await saveImage(files.image[0])).src : '';
  const { m } = await one('SELECT COALESCE(MAX(sort),0)+1 AS m FROM banners');
  await q('INSERT INTO banners(title, subtitle, image, link, sort, active) VALUES ($1,$2,$3,$4,$5,$6)',
    [f.title, f.subtitle || '', image, f.link || '', m, f.active ?? 1]);
  return Response.json({ ok: true });
});
