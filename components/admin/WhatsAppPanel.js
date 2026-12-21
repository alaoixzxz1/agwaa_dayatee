'use client';
import { useEffect, useRef, useState } from 'react';
import { api, useAction, fmtDate } from './ui';
import { STATUS } from './OrdersPanel';

const AUTHOR = { customer: 'العميل', bot: 'البوت', staff: 'أنت' };

function Chat({ waId, onBack, onChanged }) {
  const [d, setD] = useState(null);
  const [text, setText] = useState('');
  const [run, busy] = useAction();
  const end = useRef(null);
  const load = () => api(`/api/admin/whatsapp/${waId}`).then(setD).catch(() => {});
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [waId]);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [d?.messages?.length]);
  if (!d) return <div className="panel">جارٍ التحميل…</div>;
  const c = d.contact;
  const send = async (e) => {
    e.preventDefault(); if (!text.trim()) return;
    if (await run(() => api(`/api/admin/whatsapp/${waId}`, { method: 'POST', body: { body: text } }), 'تم الإرسال، والبوت موقوف لهذه المحادثة 12 ساعة')) { setText(''); load(); onChanged(); }
  };
  const patch = async (body, ok) => { await run(() => api(`/api/admin/whatsapp/${waId}`, { method: 'PATCH', body }), ok); load(); onChanged(); };
  return (
    <div className="panel">
      <h2>
        <span><button className="abtn" onClick={onBack}>→ رجوع</button> {c.name || 'عميل'} <span className="hint" dir="ltr">+{c.wa_id}</span></span>
        <span className="row-actions">
          {c.bot_off || c.bot_paused
            ? <button className="abtn" onClick={() => patch({ bot: 'on' }, 'رجع البوت يرد في هذه المحادثة')}>تشغيل البوت هنا</button>
            : <button className="abtn" onClick={() => patch({ bot: 'off' }, 'تم إيقاف البوت لهذه المحادثة')}>إيقاف البوت هنا</button>}
          {!!c.needs_staff && <button className="abtn primary" onClick={() => patch({ resolve: true }, 'تم')}>تمت المتابعة</button>}
        </span>
      </h2>
      {!!c.needs_staff && <p className="wa-alert">البوت حوّل المحادثة لك: {c.staff_reason || 'العميل يحتاج موظف'}</p>}
      <p className="hint" style={{ marginBottom: 10 }}>حالة البوت هنا: {c.bot_off ? 'موقوف حتى تشغله' : c.bot_paused ? 'موقوف مؤقتاً لأنك رديت (يرجع بعد 12 ساعة)' : 'يرد تلقائياً'}</p>
      {d.orders.length > 0 && (
        <div className="order-facts" style={{ marginBottom: 12 }}>
          {d.orders.map((o) => <span key={o.id}><b dir="ltr">#{o.code}</b> {o.product_name} · {STATUS[o.status]}</span>)}
        </div>
      )}
      <div className="wa-thread">
        {d.messages.map((m) => (
          <div key={m.id} className={`wa-bubble ${m.direction === 'in' ? 'in' : 'out'} ${m.author}`}>
            <small>{AUTHOR[m.author] || m.author} · {fmtDate(m.created_at)}</small>
            <p>{m.body}</p>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form className="wa-send" onSubmit={send}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={3000} placeholder="اكتب ردك للعميل…" rows={2} />
        <button className="abtn primary" disabled={busy || !text.trim()}>إرسال</button>
      </form>
      <p className="hint" style={{ marginTop: 6 }}>واتساب يسمح بالرد من هنا خلال 24 ساعة من آخر رسالة للعميل. ردودك من تطبيق واتساب للأعمال تظهر هنا أيضاً وتوقف البوت مؤقتاً.</p>
    </div>
  );
}

export default function WhatsAppPanel({ go, onBadge }) {
  const [d, setD] = useState(null);
  const [open, setOpen] = useState(null);
  const load = () => api('/api/admin/whatsapp').then((r) => { setD(r); onBadge?.('whatsapp', r.contacts.filter((c) => c.needs_staff).length); }).catch(() => {});
  useEffect(() => {
    const w = sessionStorage.getItem('wa-open'); if (w) { sessionStorage.removeItem('wa-open'); setOpen(w); }
    load(); const t = setInterval(load, 20000); return () => clearInterval(t);
  }, []);
  if (open) return <Chat waId={open} onBack={() => { setOpen(null); load(); }} onChanged={load} />;
  if (!d) return <div className="panel">جارٍ التحميل…</div>;
  return (
    <>
      {(!d.configured || !d.ai) && (
        <div className="panel wa-setup">
          <h2>الربط غير مكتمل</h2>
          {!d.configured && <p>ربط واتساب (WhatsApp Cloud API) غير مفعّل بعد. أضف مفاتيح واتساب في إعدادات Vercel (متغيرات البيئة) كما في دليل الإعداد.</p>}
          {!d.ai && <p>مفتاح الذكاء الاصطناعي (ANTHROPIC_API_KEY) غير مضاف، فالبوت ما يقدر يرد.</p>}
          <p className="hint">طلبات المتجر تشتغل عادي حتى بدون الربط: العميل يفتح واتساب برسالة جاهزة فيها رقم الطلب.</p>
        </div>
      )}
      <div className="panel">
        <h2>محادثات واتساب ({d.contacts.length}) <button className="abtn" onClick={() => go('bot')}>إعدادات البوت</button></h2>
        {d.contacts.length === 0 && <p className="hint">ما فيه محادثات بعد. تظهر هنا أول ما يراسلك عميل على الرقم المربوط.</p>}
        {d.contacts.map((c) => (
          <button key={c.wa_id} className={`wa-row ${c.needs_staff ? 'need' : ''}`} onClick={() => setOpen(c.wa_id)}>
            <span>
              <b>{c.name || 'عميل'}</b> <span className="hint" dir="ltr">+{c.wa_id}</span>{' '}
              {!!c.needs_staff && <span className="pill">يحتاج موظف</span>}{' '}
              {c.unread > 0 && <span className="pill gold">{c.unread} جديدة</span>}{' '}
              {(c.bot_off || c.bot_paused) && <span className="pill off">البوت موقوف</span>}
              <span className="wa-last">{c.last_body}</span>
            </span>
            <span className="hint">{fmtDate(c.last_at)}</span>
          </button>
        ))}
      </div>
    </>
  );
}
