import { getServices, getProducts } from '@/lib/data';
export const dynamic = 'force-dynamic';
export default async function sitemap() {
  const base = process.env.SITE_URL || 'http://localhost:3000';
  const now = new Date();
  const [services, products] = await Promise.all([getServices(), getProducts()]);
  return [
    ...['', '/store', '/services', '/portfolio', '/about', '/contact'].map((p) => ({ url: base + p, lastModified: now, priority: p ? 0.8 : 1 })),
    ...products.map((p) => ({ url: `${base}/store/${encodeURIComponent(p.slug)}`, lastModified: now, priority: 0.8 })),
    ...services.map((s) => ({ url: `${base}/services/${encodeURIComponent(s.slug)}`, lastModified: now, priority: 0.7 })),
  ];
}
