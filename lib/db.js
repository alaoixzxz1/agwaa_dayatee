import 'server-only';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { SERVICES, SECTIONS, BANNERS, SETTINGS, PRODUCTS, CATEGORIES } from './seed-data';
import { SEED_MEDIA } from './seed-media';

/**
 * طبقة قاعدة البيانات (PostgreSQL).
 * - في الإنتاج (Vercel): Neon عبر DATABASE_URL (متغير بيئة فقط — لا يُكتب في الكود).
 * - محلياً للتجربة فقط: PGlite داخل مجلد data/ إذا لم يوجد DATABASE_URL.
 * كل الاستعلامات تستخدم معاملات مرقمة ($1, $2 ...) — لا يتم دمج مدخلات المستخدم في نص SQL أبداً.
 */
export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const SCHEMA_VERSION = '3';
const BCRYPT_ROUNDS = 12;

const g = globalThis;

async function driver() {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { neon } = await import('@neondatabase/serverless');
    const sql = neon(url);
    return { query: (text, params) => sql.query(text, params) };
  }
  if (process.env.VERCEL || process.env.NODE_ENV === 'production' && !process.env.ALLOW_LOCAL_DB) {
    throw new Error('DATABASE_URL is not configured');
  }
  const { PGlite } = await import('@electric-sql/pglite');
  (await import('node:fs')).mkdirSync(DATA_DIR, { recursive: true });
  const pg = new PGlite(path.join(DATA_DIR, 'pg'));
  return { query: async (text, params) => (await pg.query(text, params)).rows };
}

async function init() {
  const d = await driver();
  const ready = await d.query("SELECT value FROM settings WHERE key = 'schema_version'").catch(() => []);
  if (ready[0]?.value !== SCHEMA_VERSION) {
    for (const stmt of SCHEMA) await d.query(stmt);
    await d.query("INSERT INTO settings(key, value) VALUES ('schema_version', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [SCHEMA_VERSION]);
  }
  await seed(d);
  return d;
}

function conn() {
  if (!g.__agwaDb) g.__agwaDb = init().catch((e) => { g.__agwaDb = null; throw e; });
  return g.__agwaDb;
}

/** يعيد كل الصفوف */
export async function q(text, params = []) {
  return (await conn()).query(text, params);
}
/** يعيد أول صف أو null */
export async function one(text, params = []) {
  return (await q(text, params))[0] || null;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS admins (
    id SERIAL PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL DEFAULT 'Engineer Ali', token_version INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS services (
    id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, kicker TEXT DEFAULT '',
    short TEXT DEFAULT '', description TEXT DEFAULT '', icon TEXT DEFAULT 'print', scene TEXT,
    cover TEXT DEFAULT '', sort INTEGER DEFAULT 0, visible INTEGER DEFAULT 1, created_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS service_images (
    id SERIAL PRIMARY KEY, service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    image TEXT NOT NULL, width INTEGER, height INTEGER, caption TEXT DEFAULT '', sort INTEGER DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS portfolio (
    id SERIAL PRIMARY KEY, title TEXT NOT NULL, service_id INTEGER REFERENCES services(id) ON DELETE SET NULL,
    image TEXT DEFAULT '', width INTEGER DEFAULT 4, height INTEGER DEFAULT 5, description TEXT DEFAULT '',
    sort INTEGER DEFAULT 0, visible INTEGER DEFAULT 1, created_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS banners (
    id SERIAL PRIMARY KEY, title TEXT NOT NULL, subtitle TEXT DEFAULT '', image TEXT DEFAULT '',
    link TEXT DEFAULT '', sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1)`,
  `CREATE TABLE IF NOT EXISTS sections (key TEXT PRIMARY KEY, label TEXT NOT NULL, sort INTEGER DEFAULT 0, visible INTEGER DEFAULT 1)`,
  `CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY, name TEXT NOT NULL, phone TEXT DEFAULT '', email TEXT DEFAULT '',
    service TEXT DEFAULT '', message TEXT NOT NULL, is_read INTEGER DEFAULT 0, created_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS visits (
    id SERIAL PRIMARY KEY, path TEXT NOT NULL, visitor TEXT NOT NULL, day TEXT NOT NULL,
    referrer TEXT DEFAULT '', device TEXT DEFAULT '', created_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE INDEX IF NOT EXISTS visits_day ON visits(day)`,
  // ---------- المتجر ----------
  `CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, sort INTEGER DEFAULT 0, visible INTEGER DEFAULT 1)`,
  `CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    short TEXT DEFAULT '', description TEXT DEFAULT '',
    price NUMERIC(10,2), price_note TEXT DEFAULT '', unit TEXT DEFAULT '', min_qty INTEGER DEFAULT 1,
    lead_time TEXT DEFAULT '', options JSONB NOT NULL DEFAULT '[]'::jsonb,
    cover TEXT DEFAULT '', featured INTEGER DEFAULT 0, visible INTEGER DEFAULT 1, sort INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS product_images (
    id SERIAL PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image TEXT NOT NULL, width INTEGER, height INTEGER, sort INTEGER DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY, code TEXT UNIQUE NOT NULL,
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL, product_name TEXT DEFAULT '',
    qty INTEGER, options JSONB NOT NULL DEFAULT '{}'::jsonb, details TEXT DEFAULT '',
    customer_name TEXT DEFAULT '', wa_id TEXT DEFAULT '', source TEXT NOT NULL DEFAULT 'site',
    status TEXT NOT NULL DEFAULT 'new', staff_note TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE INDEX IF NOT EXISTS orders_status ON orders(status, created_at DESC)`,
  // ---------- واتساب والذكاء الاصطناعي ----------
  `CREATE TABLE IF NOT EXISTS wa_contacts (
    wa_id TEXT PRIMARY KEY, name TEXT DEFAULT '', bot_paused_until TIMESTAMPTZ,
    needs_staff INTEGER DEFAULT 0, staff_reason TEXT DEFAULT '', last_at TIMESTAMPTZ DEFAULT now(), unread INTEGER DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS wa_messages (
    id SERIAL PRIMARY KEY, wa_id TEXT NOT NULL REFERENCES wa_contacts(wa_id) ON DELETE CASCADE,
    msg_id TEXT UNIQUE, direction TEXT NOT NULL, author TEXT NOT NULL, body TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT now())`,
  `CREATE INDEX IF NOT EXISTS wa_messages_contact ON wa_messages(wa_id, id DESC)`,
  // ---------- الحماية: حدود الطلبات (تعمل عبر كل نسخ السيرفر) ----------
  `CREATE TABLE IF NOT EXISTS rate_limits (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, reset_at TIMESTAMPTZ NOT NULL)`,
];

/** البيانات الافتراضية تُضاف مرة واحدة فقط (أول نسخة تحجز المفتاح هي التي تضيف) */
async function claim(d, key) {
  const r = await d.query("INSERT INTO settings(key, value) VALUES ($1, '1') ON CONFLICT (key) DO NOTHING RETURNING key", [key]);
  return r.length > 0;
}

async function seed(d) {
  if (await claim(d, 'seed_base_v1')) {
    for (const [k, v] of Object.entries(SETTINGS)) await d.query('INSERT INTO settings(key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING', [k, v]);
    for (const [i, [k, l]] of SECTIONS.entries()) await d.query('INSERT INTO sections(key, label, sort) VALUES ($1, $2, $3) ON CONFLICT (key) DO NOTHING', [k, l, i]);
    for (const [i, s] of SERVICES.entries()) {
      await d.query(`INSERT INTO services(slug,title,kicker,short,description,icon,scene,sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (slug) DO NOTHING`,
        [s.slug, s.title, s.kicker, s.short, s.description, s.icon, s.scene || null, i]);
    }
    for (const [i, b] of BANNERS.entries()) await d.query('INSERT INTO banners(title, subtitle, link, sort) VALUES ($1,$2,$3,$4)', [b.title, b.subtitle, '#services', i]);
    // صور الأعمال الحقيقية (ملفات ثابتة داخل public/seed)
    for (const [i, m] of SEED_MEDIA.entries()) {
      const s = (await d.query('SELECT id FROM services WHERE slug = $1', [m.service]))[0];
      if (!s) continue;
      await d.query('INSERT INTO portfolio(title, description, image, service_id, width, height, sort) VALUES ($1,$2,$3,$4,1280,1280,$5)',
        [m.title, m.description || '', `/seed/${m.file}.webp`, s.id, -100 + i]);
    }
  }
  if (await claim(d, 'seed_store_v1')) {
    for (const [i, c] of CATEGORIES.entries()) await d.query('INSERT INTO categories(slug, name, sort) VALUES ($1,$2,$3) ON CONFLICT (slug) DO NOTHING', [c.slug, c.name, i]);
    for (const [i, p] of PRODUCTS.entries()) {
      const c = (await d.query('SELECT id FROM categories WHERE slug = $1', [p.category]))[0];
      await d.query(`INSERT INTO products(slug,name,category_id,short,description,price,price_note,unit,min_qty,lead_time,options,cover,featured,sort)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12,$13,$14) ON CONFLICT (slug) DO NOTHING`,
        [p.slug, p.name, c?.id || null, p.short, p.description, p.price ?? null, p.price_note || '', p.unit || '', p.min_qty || 1,
          p.lead_time || '', JSON.stringify(p.options || []), p.cover || '', p.featured ? 1 : 0, i]);
    }
  }
  // حساب المدير الأول يُنشأ من متغيرات البيئة فقط (لا توجد كلمة مرور افتراضية داخل الكود)
  const admins = await d.query('SELECT COUNT(*)::int AS c FROM admins');
  if (admins[0].c === 0) {
    const username = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || '';
    if (username && password.length >= 12) {
      await d.query('INSERT INTO admins(username, password_hash) VALUES ($1, $2) ON CONFLICT (username) DO NOTHING',
        [username, await bcrypt.hash(password, BCRYPT_ROUNDS)]);
    }
  }
}

export { BCRYPT_ROUNDS };
