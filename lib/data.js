import 'server-only';
import { q, one } from './db';

/** إعدادات لا يجوز إرسالها لمتصفح الزائر (تعليمات البوت الداخلية وغيرها) */
const PRIVATE_SETTINGS = new Set(['schema_version', 'bot_instructions']);

export async function getSettings({ includePrivate = false } = {}) {
  const rows = await q('SELECT key, value FROM settings');
  return Object.fromEntries(rows.filter((r) => includePrivate || (!PRIVATE_SETTINGS.has(r.key) && !r.key.startsWith('seed_'))).map((r) => [r.key, r.value]));
}

export async function setSettings(obj) {
  for (const [k, v] of Object.entries(obj)) {
    await q('INSERT INTO settings(key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value', [k, String(v ?? '')]);
  }
}

export async function getServices({ all = false } = {}) {
  return q(`SELECT * FROM services ${all ? '' : 'WHERE visible = 1'} ORDER BY sort, id`);
}

export async function getService(slug) {
  const s = await one('SELECT * FROM services WHERE slug = $1 AND visible = 1', [slug]);
  if (!s) return null;
  s.images = await q('SELECT * FROM service_images WHERE service_id = $1 ORDER BY sort, id', [s.id]);
  s.portfolio = await q('SELECT * FROM portfolio WHERE service_id = $1 AND visible = 1 ORDER BY sort, id', [s.id]);
  return s;
}

export async function getServiceImages(serviceId) {
  return q('SELECT * FROM service_images WHERE service_id = $1 ORDER BY sort, id', [serviceId]);
}

export async function getPortfolio({ all = false, limit } = {}) {
  const lim = Number.isInteger(limit) && limit > 0 ? limit : null;
  return q(`SELECT p.*, s.title AS service_title, s.slug AS service_slug, s.icon AS service_icon
    FROM portfolio p LEFT JOIN services s ON s.id = p.service_id
    ${all ? '' : 'WHERE p.visible = 1'} ORDER BY (p.image = '') ASC, p.sort, p.id ${lim ? 'LIMIT $1' : ''}`, lim ? [lim] : []);
}

export async function getBanners({ all = false } = {}) {
  return q(`SELECT * FROM banners ${all ? '' : 'WHERE active = 1'} ORDER BY sort, id`);
}

export async function getSections() {
  return q('SELECT * FROM sections ORDER BY sort');
}

export async function getSiteData() {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  return { settings, services };
}

// ---------- المتجر ----------
const num = (p) => (p ? { ...p, price: p.price == null ? null : Number(p.price) } : p);

export async function getCategories({ all = false } = {}) {
  return q(`SELECT * FROM categories ${all ? '' : 'WHERE visible = 1'} ORDER BY sort, id`);
}

/** المنتجات الظاهرة فقط للزوار. all=true للوحة التحكم */
export async function getProducts({ all = false, category } = {}) {
  const where = []; const params = [];
  if (!all) where.push('p.visible = 1');
  if (category) { params.push(category); where.push(`c.slug = $${params.length}`); }
  const rows = await q(`SELECT p.*, c.slug AS category_slug, c.name AS category_name FROM products p
    LEFT JOIN categories c ON c.id = p.category_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY p.featured DESC, p.sort, p.id`, params);
  return rows.map(num);
}

export async function getProduct(slug) {
  const p = await one(`SELECT p.*, c.slug AS category_slug, c.name AS category_name FROM products p
    LEFT JOIN categories c ON c.id = p.category_id WHERE p.slug = $1 AND p.visible = 1`, [slug]);
  if (!p) return null;
  p.images = await q('SELECT * FROM product_images WHERE product_id = $1 ORDER BY sort, id', [p.id]);
  return num(p);
}

export async function getProductImages(productId) {
  return q('SELECT * FROM product_images WHERE product_id = $1 ORDER BY sort, id', [productId]);
}

/** رمز طلب قصير وواضح للعميل، مثل A7K2Q9 */
export function orderCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const b = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(b, (x) => A[x % A.length]).join('');
}

export const ORDER_STATUS = {
  new: 'جديد', quoted: 'تم التسعير', confirmed: 'مؤكد', production: 'قيد التنفيذ',
  ready: 'جاهز للتسليم', delivered: 'تم التسليم', cancelled: 'ملغي',
};
