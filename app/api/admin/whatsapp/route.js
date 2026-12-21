import { q } from '@/lib/db';
import { admin } from '@/lib/api';
import { whatsappConfigured } from '@/lib/whatsapp';

export const GET = admin(async () => {
  const contacts = await q(`SELECT c.wa_id, c.name, c.needs_staff, c.staff_reason, c.last_at, c.unread, (c.bot_paused_until IS NOT NULL AND c.bot_paused_until > now()) AS bot_paused, (c.bot_paused_until = 'infinity') AS bot_off, (SELECT body FROM wa_messages m WHERE m.wa_id = c.wa_id ORDER BY id DESC LIMIT 1) AS last_body
    FROM wa_contacts c ORDER BY c.needs_staff DESC, c.last_at DESC LIMIT 200`);
  return Response.json({ configured: whatsappConfigured(), ai: Boolean(process.env.ANTHROPIC_API_KEY), contacts });
});
