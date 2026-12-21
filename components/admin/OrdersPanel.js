'use client';
import { useEffect, useState } from 'react';
import { api, useAction, fmtDate } from './ui';
import { waLink } from '@/lib/links';

export const STATUS = {
  new: 'جديد', quoted: 'تم التسعير', confirmed: 'مؤكد', production: 'قيد التنفيذ',
  ready: 'جاهز للتسليم', delivered: 'تم التسليم', cancelled: 'ملغي',
};
const SOURCE = { site: 'من الموقع', whatsapp: 'من بوت واتساب' };

function Order({ o, reload, openChat }) {
  const [run, busy] = useAction();
  const [note, setNote] = useState(o.staff_note || '');
  const patch = (body, ok = 'تم التحديث') => run(() => api(`/api/admin/orders/${o.id}`, { method: 'PATCH', body }), ok).then((r) => r && reload());
  const del = async () => { if (!confirm(`حذف الطلب ${o.code}؟`)) return; await run(() => api(`/api/admin/orders/${o.id}`, { method: 'DELETE' }), 'تم الحذف'); reload(); };
  const opts = Object.entries(o.options || {}).filter(([, v]) => v);
  return (
    <div className={`msg ${o.status === 'new' ? 'unread' : ''}`}>
      <div className="msg-head">
        <div>
          <b dir="ltr">#{o.code}</b> · <b>{o.product_name || 'طلب عام'}</b>{' '}
          <span className={`pill ${o.status === 'cancelled' ? 'off' : 'gold'}`}>{STATUS[o.status] || o.status}</span>{' '}
          <span className="pill">{SOURCE[o.source] || o.source}</span>
        </div>
        <span className="hint">{fmtDate(o.created_at)}</span>
      </div>
      <div className="order-facts">
        {o.qty ? <span>الكمية: <b>{o.qty}</b></span> : null}
        {opts.map(([k, v]) => <span key={k}>{k}: <b>{v}</b></span>)}
        {o.customer_name && <span>العميل: <b>{o.customer_name}</b></span>}
        {o.wa_id && <span dir="ltr">+{o.wa_id}</span>}
      </div>
      {o.details && <p style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{o.details}</p>}
      {!o.wa_id && o.source === 'site' && <p className="hint" style={{ marginTop: 6 }}>ينربط رقم العميل تلقائياً أول ما يرسل رسالة الطلب في واتساب (إذا كان الربط مفعّل).</p>}
      <div className="grid2" style={{ marginTop: 10, alignItems: 'end' }}>
        <div className="field"><label>الحالة</label>
          <select value={o.status} onChange={(e) => patch({ status: e.target.value })} disabled={busy}>
            {Object.entries(STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
        <div className="field"><label>ملاحظة داخلية (لا تظهر للعميل)</label>
          <div style={{ display: 'flex', gap: 6 }}>
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} placeholder="السعر المتفق عليه، موعد التسليم…" style={{ flex: 1 }} />
            <button className="abtn" disabled={busy || note === (o.staff_note || '')} onClick={() => patch({ staff_note: note }, 'تم حفظ الملاحظة')}>حفظ</button>
          </div>
        </div>
      </div>
      <div className="row-actions" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
        {o.wa_id && <button className="abtn primary" onClick={() => openChat(o.wa_id)}>فتح المحادثة</button>}
        {o.wa_id && <a className="abtn" href={waLink(o.wa_id, `هلا ${o.customer_name || ''}، بخصوص طلبك رقم ${o.code} من أجواء دعايتي`)} target="_blank" rel="noopener">واتساب مباشر</a>}
        <button className="abtn danger" onClick={del}>حذف</button>
      </div>
    </div>
  );
}

export default function OrdersPanel({ go, onBadge }) {
  const [list, setList] = useState(null);
  const [status, setStatus] = useState('');
  const load = (s = status) => api(`/api/admin/orders${s ? `?status=${s}` : ''}`).then((l) => { setList(l); if (!s) onBadge?.('orders', l.filter((o) => o.status === 'new').length); }).catch(() => setList([]));
  useEffect(() => { load(status); }, [status]);
  const openChat = (waId) => { sessionStorage.setItem('wa-open', waId); go('whatsapp'); };
  return (
    <div className="panel">
      <h2>الطلبات {list && `(${list.length})`}
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ maxWidth: 200 }} aria-label="تصفية حسب الحالة">
          <option value="">كل الحالات</option>
          {Object.entries(STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </h2>
      {!list ? <p className="hint">جارٍ التحميل…</p> : list.length === 0 ? <p className="hint">لا توجد طلبات{status && ' بهذه الحالة'}.</p>
        : list.map((o) => <Order key={o.id + o.status + (o.staff_note || '')} o={o} reload={() => load()} openChat={openChat} />)}
    </div>
  );
}
