import { after } from 'next/server';
import { q, one } from '@/lib/db';
import { verifySignature, verifyChallenge, sendText, markRead } from '@/lib/whatsapp';
import { generateReply } from '@/lib/bot';
import { cleanText } from '@/lib/security';

export const maxDuration = 60;

/** ربط الـ Webhook من لوحة Meta (يتحقق من WHATSAPP_VERIFY_TOKEN) */
export async function GET(req) {
  const challenge = verifyChallenge(new URL(req.url).searchParams);
  if (!challenge) return new Response('Forbidden', { status: 403 });
  return new Response(String(challenge).slice(0, 200), { headers: { 'Content-Type': 'text/plain' } });
}

const MEDIA = { image: '[أرسل العميل صورة]', document: '[أرسل العميل ملف]', audio: '[أرسل العميل رسالة صوتية]', video: '[أرسل العميل فيديو]', sticker: '[ملصق]', location: '[أرسل العميل موقعه]' };
const textOf = (m) => cleanText(m.text?.body || m.button?.text || m.interactive?.button_reply?.title || m.interactive?.list_reply?.title || (m.image?.caption ? `${MEDIA.image} ${m.image.caption}` : '') || MEDIA[m.type] || '', 2000);
const validId = (x) => typeof x === 'string' && /^\d{6,20}$/.test(x);

export async function POST(req) {
  const raw = await req.text();
  // التحقق من التوقيع الرقمي — أي طلب ليس من Meta يُرفض
  if (!verifySignature(raw, req.headers.get('x-hub-signature-256'))) return new Response('Invalid signature', { status: 401 });
  let body;
  try { body = JSON.parse(raw); } catch { return new Response('Bad request', { status: 400 }); }

  const toAnswer = new Map();
  for (const entry of body.entry || []) {
    for (const change of entry.changes || []) {
      const v = change.value || {};
      // رسائل العملاء
      if (change.field === 'messages') {
        const names = Object.fromEntries((v.contacts || []).map((c) => [c.wa_id, cleanText(c.profile?.name, 80)]));
        for (const m of v.messages || []) {
          if (!validId(m.from)) continue;
          const text = textOf(m);
          await q(`INSERT INTO wa_contacts(wa_id, name, last_at, unread) VALUES ($1,$2,now(),1)
            ON CONFLICT (wa_id) DO UPDATE SET name = COALESCE(NULLIF(EXCLUDED.name,''), wa_contacts.name), last_at = now(), unread = wa_contacts.unread + 1`, [m.from, names[m.from] || '']);
          const ins = await one(`INSERT INTO wa_messages(wa_id, msg_id, direction, author, body) VALUES ($1,$2,'in','customer',$3)
            ON CONFLICT (msg_id) DO NOTHING RETURNING id`, [m.from, cleanText(m.id, 200), text]);
          if (!ins) continue; // رسالة مكررة (Meta يعيد الإرسال أحياناً)
          // ربط رقم الطلب القادم من الموقع بالعميل
          const code = text.match(/رقم الطلب:\s*([A-Z0-9]{6})/)?.[1];
          if (code) await q("UPDATE orders SET wa_id = $1, customer_name = COALESCE(NULLIF(customer_name,''), $2) WHERE code = $3 AND wa_id = ''", [m.from, names[m.from] || '', code]);
          toAnswer.set(m.from, { lastId: ins.id, msgId: m.id });
        }
      }
      // ردود صاحب المحل من تطبيق واتساب أعمال (Coexistence): نسجلها ونوقف البوت لهذه المحادثة
      if (change.field === 'smb_message_echoes') {
        for (const m of v.message_echoes || []) {
          if (!validId(m.to)) continue;
          await q("INSERT INTO wa_contacts(wa_id, last_at) VALUES ($1, now()) ON CONFLICT (wa_id) DO UPDATE SET last_at = now()", [m.to]);
          await q("INSERT INTO wa_messages(wa_id, msg_id, direction, author, body) VALUES ($1,$2,'out','staff',$3) ON CONFLICT (msg_id) DO NOTHING",
            [m.to, cleanText(m.id, 200), textOf(m)]);
          await q("UPDATE wa_contacts SET bot_paused_until = GREATEST(COALESCE(bot_paused_until, now()), now() + interval '12 hours') WHERE wa_id = $1", [m.to]);
        }
      }
    }
  }

  // نرد على Meta فوراً (200) ونكمل الرد الذكي بعدها
  after(async () => {
    for (const [waId, { lastId, msgId }] of toAnswer) {
      try {
        await markRead(msgId);
        // ننتظر لحظات: إذا أرسل العميل عدة رسائل ورا بعض، نرد مرة وحدة على آخرها
        await new Promise((r) => setTimeout(r, 3000));
        const latest = await one("SELECT id FROM wa_messages WHERE wa_id = $1 AND author = 'customer' ORDER BY id DESC LIMIT 1", [waId]);
        if (latest?.id !== lastId) continue;
        const c = await one('SELECT (bot_paused_until IS NOT NULL AND bot_paused_until > now()) AS paused FROM wa_contacts WHERE wa_id = $1', [waId]);
        if (!c || c.paused) continue;
        const reply = await generateReply(waId);
        if (!reply) continue;
        const id = await sendText(waId, reply);
        await q("INSERT INTO wa_messages(wa_id, msg_id, direction, author, body) VALUES ($1,$2,'out','bot',$3) ON CONFLICT (msg_id) DO NOTHING", [waId, id, cleanText(reply, 4000)]);
      } catch (e) { console.error('bot reply failed', e?.message); }
    }
    // تنظيف دوري: الرسائل الأقدم من 180 يوم وحدود الطلبات المنتهية
    if (Math.random() < 0.02) {
      await q("DELETE FROM wa_messages WHERE created_at < now() - interval '180 days'").catch(() => {});
      await q('DELETE FROM rate_limits WHERE reset_at < now()').catch(() => {});
    }
  });
  return new Response('OK');
}
