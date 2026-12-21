import { admin, readBody, fail } from '@/lib/api';
import { getSettings, setSettings } from '@/lib/data';
import { saveImage, saveLogo, deleteImage } from '@/lib/media';

const KEYS = ['logo', 'bg_hero', 'bg_about', 'bg_contact', 'bg_portfolio', 'bg_services'];

export const POST = admin(async (req) => {
  const { fields, files } = await readBody(req);
  const key = fields.key;
  if (!KEYS.includes(key)) fail('مفتاح غير صالح');
  const old = (await getSettings())[key];
  let value = '';
  if (fields.remove !== '1') {
    const f = files.file?.[0];
    value = key === 'logo' ? await saveLogo(f) : (await saveImage(f)).src;
  }
  await setSettings({ [key]: value });
  if (old) await deleteImage(old);
  return Response.json(await getSettings({ includePrivate: true }));
});
