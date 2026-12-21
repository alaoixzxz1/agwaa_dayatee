import 'server-only';
import crypto from 'node:crypto';
import { safeEqual } from './security';

/**
 * WhatsApp Cloud API (Meta). كل المفاتيح من متغيرات البيئة فقط:
 * WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_APP_SECRET, WHATSAPP_VERIFY_TOKEN
 */
const GRAPH = `https://graph.facebook.com/${process.env.WHATSAPP_GRAPH_VERSION || 'v23.0'}`;

export const whatsappConfigured = () =>
  Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_APP_SECRET && process.env.WHATSAPP_VERIFY_TOKEN);

/** التحقق من توقيع Meta (X-Hub-Signature-256) على جسم الطلب الخام — أي طلب بدون توقيع صحيح يُرفض */
export function verifySignature(raw, header) {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret || !header?.startsWith('sha256=')) return false;
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(raw).digest('hex');
  return safeEqual(expected, header);
}

/** التحقق عند ربط الـ Webhook من لوحة Meta */
export function verifyChallenge(params) {
  const token = process.env.WHATSAPP_VERIFY_TOKEN;
  if (!token) return null;
  if (params.get('hub.mode') === 'subscribe' && safeEqual(params.get('hub.verify_token') || '', token)) return params.get('hub.challenge');
  return null;
}

/** يرسل رسالة نصية ويعيد معرّف الرسالة */
export async function sendText(to, body) {
  if (!whatsappConfigured()) throw new Error('WhatsApp is not configured');
  const r = await fetch(`${GRAPH}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to, type: 'text', text: { preview_url: false, body: String(body).slice(0, 4000) } }),
    signal: AbortSignal.timeout(15000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`WhatsApp send failed (${r.status}): ${j?.error?.code || ''}`);
  return j.messages?.[0]?.id || null;
}

/** يعلّم الرسالة كمقروءة (علامتين زرقاء) */
export async function markRead(messageId) {
  if (!whatsappConfigured() || !messageId) return;
  await fetch(`${GRAPH}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', status: 'read', message_id: messageId }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => {});
}
