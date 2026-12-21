import 'server-only';
import { z } from 'zod';
import { cleanText } from './security';

/**
 * مخططات التحقق (Zod) لكل مدخلات السيرفر.
 * النصوص تُنظّف من رموز التحكم والأحرف الخفية، ولها حد أقصى للطول.
 * React يعرض النص كنص (escape) فلا يُنفَّذ أي HTML، والاستعلامات كلها بمعاملات — فلا يوجد مجال لـ XSS أو SQL Injection.
 */
export const text = (max = 2000, msg) => z.preprocess((v) => cleanText(v ?? '', max), z.string().max(max, msg));
export const reqText = (max, msg) => z.preprocess((v) => cleanText(v ?? '', max), z.string().min(1, msg).max(max, msg));
const flag = z.preprocess((v) => (v === true || v === 1 || v === '1' || v === 'true' || v === 'on' ? 1 : 0), z.union([z.literal(0), z.literal(1)]));
const optFlag = flag.optional();
const intIn = (min, max) => z.coerce.number().int().min(min).max(max);
const url = z.preprocess((v) => cleanText(v ?? '', 500), z.string().refine((s) => s === '' || s.startsWith('/') || s.startsWith('#') || /^https:\/\//.test(s), 'رابط غير صالح'));

export const loginSchema = z.object({
  username: z.preprocess((v) => cleanText(v, 60).toLowerCase(), z.string().min(1, 'اكتب اسم المستخدم').max(60)),
  password: z.string().min(1, 'اكتب كلمة المرور').max(200),
});

export const passwordSchema = z.object({
  current: z.string().min(1, 'اكتب كلمة المرور الحالية').max(200),
  next: z.string().min(12, 'كلمة المرور الجديدة لازم تكون 12 حرف على الأقل').max(200),
});

export const contactSchema = z.object({
  name: reqText(120, 'يرجى كتابة الاسم').refine((s) => s.length >= 2, 'يرجى كتابة الاسم'),
  phone: text(40), email: z.preprocess((v) => cleanText(v, 160), z.union([z.literal(''), z.string().email('البريد غير صحيح')])),
  service: text(120), message: reqText(4000, 'يرجى كتابة تفاصيل فكرتك').refine((s) => s.length >= 5, 'يرجى كتابة تفاصيل فكرتك'),
  website: z.any().optional(),
}).refine((d) => d.phone || d.email, 'يرجى إدخال رقم الجوال أو البريد الإلكتروني');

export const serviceSchema = z.object({
  title: text(120), slug: text(80), kicker: text(80), short: text(400), description: text(6000),
  icon: z.preprocess((v) => cleanText(v || 'print', 30), z.string().regex(/^[a-z-]+$/)),
  scene: z.preprocess((v) => (v ? cleanText(v, 30) : null), z.string().regex(/^[a-z-]+$/).nullable()),
  visible: optFlag, removeCover: z.any().optional(),
}).partial();

export const portfolioSchema = z.object({
  title: text(160), description: text(2000), service_id: z.preprocess((v) => (v === '' || v == null ? null : Number(v)), z.number().int().positive().nullable()),
  visible: optFlag, width: intIn(1, 10000), height: intIn(1, 10000),
}).partial();

export const bannerSchema = z.object({ title: text(160), subtitle: text(400), link: url, active: optFlag }).partial();

export const optionSchema = z.object({
  name: reqText(40, 'اسم الخيار مطلوب'),
  type: z.enum(['select', 'text']).default('select'),
  values: z.array(text(60)).max(30).default([]),
});

export const productSchema = z.object({
  name: text(140), slug: text(80), short: text(300), description: text(6000),
  category_id: z.preprocess((v) => (v === '' || v == null ? null : Number(v)), z.number().int().positive().nullable()),
  price: z.preprocess((v) => (v === '' || v == null ? null : Number(v)), z.number().min(0, 'السعر غير صحيح').max(1_000_000).nullable()),
  price_note: text(120), unit: text(30), min_qty: intIn(1, 1_000_000), lead_time: text(80),
  options: z.preprocess((v) => (typeof v === 'string' ? (() => { try { return JSON.parse(v); } catch { return null; } })() : v), z.array(optionSchema).max(8, 'عدد الخيارات كبير')),
  featured: optFlag, visible: optFlag, removeCover: z.any().optional(),
}).partial();

export const categorySchema = z.object({ name: reqText(60, 'اسم التصنيف مطلوب'), slug: text(60), visible: optFlag }).partial();

export const ORDER_STATUSES = ['new', 'quoted', 'confirmed', 'production', 'ready', 'delivered', 'cancelled'];
export const orderUpdateSchema = z.object({ status: z.enum(ORDER_STATUSES).optional(), staff_note: text(2000).optional() });

/** الطلب الذي يرسله زائر الموقع قبل فتح واتساب */
export const siteOrderSchema = z.object({
  product: z.preprocess((v) => cleanText(v, 80), z.string().min(1).max(80)),
  qty: z.coerce.number().int().min(1).max(1_000_000).optional(),
  options: z.record(z.string().max(40), z.preprocess((v) => cleanText(v, 60), z.string().max(60))).default({}),
  details: text(1000).optional(),
});

export const reorderSchema = z.object({
  table: z.enum(['services', 'portfolio', 'banners', 'sections', 'products', 'categories', 'service_images', 'product_images']),
  ids: z.array(z.union([z.number().int().positive(), z.string().regex(/^[a-z_]{1,40}$/)])).max(1000),
});

export const staffReplySchema = z.object({ body: reqText(3000, 'اكتب الرسالة') });
export const contactUpdateSchema = z.object({ bot: z.enum(['on', 'off']).optional(), resolve: z.boolean().optional() });
