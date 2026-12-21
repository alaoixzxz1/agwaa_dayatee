import { q, one } from '@/lib/db';
import { admin } from '@/lib/api';

export const GET = admin(async () => {
  const today = new Date().toISOString().slice(0, 10);
  const c = async (sql, p = []) => (await one(sql, p)).c;
  const days = [];
  for (let i = 29; i >= 0; i--) days.push(new Date(Date.now() - i * 864e5).toISOString().slice(0, 10));
  const rows = await q('SELECT day, COUNT(*)::int AS views, COUNT(DISTINCT visitor)::int AS visitors FROM visits WHERE day >= $1 GROUP BY day', [days[0]]);
  const map = Object.fromEntries(rows.map((r) => [r.day, r]));
  return Response.json({
    total: await c('SELECT COUNT(*)::int AS c FROM visits'),
    visitors: await c('SELECT COUNT(DISTINCT visitor)::int AS c FROM visits'),
    today: await c('SELECT COUNT(*)::int AS c FROM visits WHERE day = $1', [today]),
    todayVisitors: await c('SELECT COUNT(DISTINCT visitor)::int AS c FROM visits WHERE day = $1', [today]),
    week: await c('SELECT COUNT(*)::int AS c FROM visits WHERE day >= $1', [days[23]]),
    series: days.map((d) => ({ day: d, views: map[d]?.views || 0, visitors: map[d]?.visitors || 0 })),
    pages: await q('SELECT path, COUNT(*)::int AS c FROM visits GROUP BY path ORDER BY c DESC LIMIT 8'),
    devices: await q('SELECT device, COUNT(*)::int AS c FROM visits GROUP BY device ORDER BY c DESC'),
    referrers: await q("SELECT referrer, COUNT(*)::int AS c FROM visits WHERE referrer != '' GROUP BY referrer ORDER BY c DESC LIMIT 6"),
    unread: await c('SELECT COUNT(*)::int AS c FROM messages WHERE is_read = 0'),
    newOrders: await c("SELECT COUNT(*)::int AS c FROM orders WHERE status = 'new'"),
    needsStaff: await c('SELECT COUNT(*)::int AS c FROM wa_contacts WHERE needs_staff = 1'),
    counts: {
      services: await c('SELECT COUNT(*)::int AS c FROM services'),
      portfolio: await c("SELECT COUNT(*)::int AS c FROM portfolio WHERE image != ''"),
      placeholders: await c("SELECT COUNT(*)::int AS c FROM portfolio WHERE image = ''"),
      messages: await c('SELECT COUNT(*)::int AS c FROM messages'),
      products: await c('SELECT COUNT(*)::int AS c FROM products'),
      orders: await c('SELECT COUNT(*)::int AS c FROM orders'),
    },
  });
});
