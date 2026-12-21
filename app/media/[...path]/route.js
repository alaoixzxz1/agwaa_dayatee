import fs from 'node:fs/promises';
import path from 'node:path';
import { UPLOAD_DIR } from '@/lib/media';

// يخدم الصور المرفوعة محلياً فقط (في الإنتاج الصور على Vercel Blob)
const TYPES = { webp: 'image/webp', png: 'image/png' };
const NAME = /^[a-z0-9-]{4,80}\.(webp|png)$/;

export async function GET(_req, { params }) {
  const { path: parts } = await params;
  const name = path.basename(parts.join('/'));
  if (!NAME.test(name)) return new Response('Not found', { status: 404 });
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(data, {
      headers: {
        'Content-Type': TYPES[name.split('.').pop()],
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
