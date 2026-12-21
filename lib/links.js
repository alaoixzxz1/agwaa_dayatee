/** يحوّل الرقم المحلي (05xxxxxxxx) إلى الصيغة الدولية (9665xxxxxxxx) */
export function normalizeSaPhone(v) {
  let n = String(v || '').replace(/[^\d]/g, '');
  if (n.startsWith('00')) n = n.slice(2);
  if (/^05\d{8}$/.test(n)) n = '966' + n.slice(1);
  if (/^5\d{8}$/.test(n)) n = '966' + n;
  return n;
}

export function waLink(number, text = '') {
  const n = normalizeSaPhone(number);
  if (!n) return '/contact#form';
  return `https://wa.me/${n}${text ? '?text=' + encodeURIComponent(text) : ''}`;
}
export const igLink = (u) => `https://www.instagram.com/${String(u || 'agwa_dayatee').replace(/^@/, '')}/`;
export const ttLink = (u) => `https://www.tiktok.com/@${String(u || 'agwaa_dayatee').replace(/^@/, '')}`;
export const isExternal = (h) => /^https?:/.test(h || '');
/** مسار الصورة المصغّرة للصور المرفوعة */
const HAS_THUMB = /^(\/media\/|\/seed\/|https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/media\/)/;
export const thumb = (src) => (src && HAS_THUMB.test(src) && src.endsWith('.webp') && !src.endsWith('-sm.webp') ? src.replace(/\.webp$/, '-sm.webp') : src);
export const priceLabel = (p) => (p.price != null ? `${Number(p.price).toLocaleString('ar-SA')} ر.س${p.unit ? ' / ' + p.unit : ''}` : (p.price_note || 'السعر حسب الطلب'));
