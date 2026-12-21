'use client';
import { useEffect, useState } from 'react';
import { api, useAction, fmtDate } from './ui';
import { waLink } from '@/lib/links';

export default function MessagesPanel({ onUnread }) {
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState('all');
  const [run] = useAction();
  const load = () => api('/api/admin/messages').then((l) => { setList(l); onUnread?.(l.filter((m) => !m.is_read).length); }).catch(() => {});
  useEffect(() => { load(); }, []);
  const mark = async (m) => { await run(() => api(`/api/admin/messages/${m.id}`, { method: 'PATCH', body: { is_read: m.is_read ? 0 : 1 } }), null); load(); };
  const del = async (m) => { if (!confirm('حذف الرسالة؟')) return; await run(() => api(`/api/admin/messages/${m.id}`, { method: 'DELETE' }), 'تم الحذف'); load(); };
  if (!list) return <div className="panel">جارٍ التحميل…</div>;
  const shown = filter === 'unread' ? list.filter((m) => !m.is_read) : list;
  return (
    <div className="panel">
      <h2>رسائل التواصل ({list.length})
        <span style={{ display: 'flex', gap: 6 }}>
          <button className={`abtn ${filter === 'all' ? 'primary' : ''}`} onClick={() => setFilter('all')}>الكل</button>
          <button className={`abtn ${filter === 'unread' ? 'primary' : ''}`} onClick={() => setFilter('unread')}>غير المقروءة</button>
        </span>
      </h2>
      {shown.length === 0 && <p className="hint">لا توجد رسائل.</p>}
      {shown.map((m) => (
        <div key={m.id} className={`msg ${m.is_read ? '' : 'unread'}`}>
          <div className="msg-head">
            <div><b>{m.name}</b> {m.service && <span className="pill gold">{m.service}</span>} {!m.is_read && <span className="pill">جديدة</span>}</div>
            <span className="hint" dir="ltr">{fmtDate(m.created_at)}</span>
          </div>
          <p style={{ whiteSpace: 'pre-wrap' }}>{m.message}</p>
          <div className="hint" style={{ margin: '8px 0' }} dir="ltr">{[m.phone, m.email].filter(Boolean).join(' · ')}</div>
          <div className="row-actions" style={{ justifyContent: 'flex-start' }}>
            {m.phone && <a className="abtn primary" href={waLink(m.phone, `مرحباً ${m.name}، شكراً لتواصلك مع أجواء دعايتي`)} target="_blank" rel="noopener">رد عبر واتساب</a>}
            {m.phone && <a className="abtn" href={`tel:${m.phone}`}>اتصال</a>}
            {m.email && <a className="abtn" href={`mailto:${m.email}?subject=${encodeURIComponent('رد من أجواء دعايتي')}`}>رد بالبريد</a>}
            <button className="abtn" onClick={() => mark(m)}>{m.is_read ? 'تعيين كغير مقروءة' : 'تعيين كمقروءة'}</button>
            <button className="abtn danger" onClick={() => del(m)}>حذف</button>
          </div>
        </div>
      ))}
    </div>
  );
}
