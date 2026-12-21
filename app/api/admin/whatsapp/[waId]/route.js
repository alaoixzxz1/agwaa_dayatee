import { q, one } from '@/lib/db';
import { admin, parse, fail } from '@/lib/api';
import { staffReplySchema, contactUpdateSchema } from '@/lib/schemas';
import { sendText } from '@/lib/whatsapp';

const getContact = (waId) => one(`SELECT c.wa_id, c.name, c.needs_staff, c.staff_reason, c.last_at, c.unread, (c.bot_paused_until IS NOT NULL AND c.bot_paused_until > now()) AS bot_paused, (c.bot_paused_until = 'infinity') AS bot_off
  FROM wa_contacts c WHERE c.wa_id = $1`, [waId]);

const waParam = async (params) => {
  const id = String((await params).waId || '');
  if (!/^\d{6,20}$/.test(id)) fail('رقم غير صالح');
  return id;
};

export const GET = admin(async (_req, { params }) => {
  const waId = await waParam(params);
  await q('UPDATE wa_contacts SET unread = 0 WHERE wa_id = $1', [waId]);
  const contact = await getContact(waId);
  if (!contact) fail('المحادثة غير موجودة');
  const messages = (await q('SELECT * FROM wa_messages WHERE wa_id = $1 ORDER BY id DESC LIMIT 200', [waId])).reverse();
  const orders = await q('SELECT * FROM orders WHERE wa_id = $1 ORDER BY id DESC LIMIT 20', [waId]);
  return Response.json({ contact, messages, orders });
});

/** رد الموظف من لوحة التحكم: يُرسل للعميل ويوقف البوت لهذه المحادثة 12 ساعة */
export const POST = admin(async (req, { params }) => {
  const waId = await waParam(params);
  if (!await one('SELECT 1 FROM wa_contacts WHERE wa_id = $1', [waId])) fail('المحادثة غير موجودة');
  const { body } = parse(staffReplySchema, await req.json().catch(() => ({})));
  const msgId = await sendText(waId, body);
  await q("INSERT INTO wa_messages(wa_id, msg_id, direction, author, body) VALUES ($1,$2,'out','staff',$3) ON CONFLICT (msg_id) DO NOTHING", [waId, msgId, body]);
  await q("UPDATE wa_contacts SET bot_paused_until = now() + interval '12 hours', last_at = now() WHERE wa_id = $1", [waId]);
  return Response.json({ ok: true });
});

export const PATCH = admin(async (req, { params }) => {
  const waId = await waParam(params);
  const f = parse(contactUpdateSchema, await req.json().catch(() => ({})));
  if (f.bot === 'off') await q("UPDATE wa_contacts SET bot_paused_until = 'infinity' WHERE wa_id = $1", [waId]);
  if (f.bot === 'on') await q('UPDATE wa_contacts SET bot_paused_until = NULL WHERE wa_id = $1', [waId]);
  if (f.resolve) await q("UPDATE wa_contacts SET needs_staff = 0, staff_reason = '' WHERE wa_id = $1", [waId]);
  return Response.json(await getContact(waId));
});
