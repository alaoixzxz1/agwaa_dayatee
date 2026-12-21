import { admin } from '@/lib/api';
import { getSettings, setSettings } from '@/lib/data';
import { SETTINGS } from '@/lib/seed-data';
import { normalizeSaPhone } from '@/lib/links';
import { cleanText } from '@/lib/security';

// المفاتيح المسموح تعديلها فقط (قائمة ثابتة)
const TEXT_KEYS = Object.keys(SETTINGS).filter((k) => k !== 'logo' && !k.startsWith('bg_'));
const LONG = new Set(['bot_instructions', 'about_text', 'clients', 'seo_description']);

export const GET = admin(async () => Response.json(await getSettings({ includePrivate: true })));
export const PATCH = admin(async (req) => {
  const body = await req.json().catch(() => ({}));
  const clean = {};
  for (const k of TEXT_KEYS) if (k in body) clean[k] = cleanText(body[k], LONG.has(k) ? 6000 : 600);
  if ('whatsapp' in clean) clean.whatsapp = normalizeSaPhone(clean.whatsapp);
  if ('instagram' in clean) clean.instagram = clean.instagram.replace(/^@/, '').replace(/[^\w.]/g, '');
  if ('tiktok' in clean) clean.tiktok = clean.tiktok.replace(/^@/, '').replace(/[^\w.]/g, '');
  if ('maps_url' in clean && clean.maps_url && !/^https:\/\//.test(clean.maps_url)) clean.maps_url = '';
  if ('bot_enabled' in clean) clean.bot_enabled = clean.bot_enabled === '1' ? '1' : '0';
  await setSettings(clean);
  return Response.json(await getSettings({ includePrivate: true }));
});
