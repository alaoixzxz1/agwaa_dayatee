'use client';
import { useState } from 'react';
import { WhatsApp } from './Icons';

/** يختار العميل الخيارات، ثم يُسجل الطلب ويفتح واتساب برسالة جاهزة فيها رقم الطلب */
export default function OrderBox({ product }) {
  const [opts, setOpts] = useState({});
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const order = async () => {
    setBusy(true); setErr('');
    // نفتح النافذة مباشرة مع الضغطة حتى لا يمنعها متصفح الجوال
    const win = window.open('', '_blank');
    try {
      const r = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ product: product.slug, options: opts, details }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.url) throw new Error(j.error || 'تعذّر إرسال الطلب');
      if (win) win.location.href = j.url; else location.href = j.url;
    } catch (e) { win?.close(); setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <div className="order-box">
      {(product.options || []).map((o) => (
        <div className="field" key={o.name}>
          <label>{o.name}</label>
          {o.type === 'select' && o.values.length ? (
            <div className="chips" role="radiogroup" aria-label={o.name}>
              {o.values.map((v) => (
                <button type="button" key={v} role="radio" aria-checked={opts[o.name] === v} className={opts[o.name] === v ? 'on' : ''}
                  onClick={() => setOpts((s) => ({ ...s, [o.name]: s[o.name] === v ? '' : v }))}>{v}</button>
              ))}
            </div>
          ) : (
            <input value={opts[o.name] || ''} maxLength={60} onChange={(e) => setOpts((s) => ({ ...s, [o.name]: e.target.value }))} />
          )}
        </div>
      ))}
      <div className="field">
        <label htmlFor="ord-notes">ملاحظات (اختياري)</label>
        <textarea id="ord-notes" rows={2} maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="مثلاً: النص المطلوب، الألوان، موعد الحاجة" />
      </div>
      <button className="btn order-btn" onClick={order} disabled={busy}><WhatsApp /> {busy ? 'لحظة...' : 'اطلب عبر واتساب'}</button>
      <p className="order-note">بيفتح لك واتساب برسالة جاهزة فيها تفاصيل طلبك ورقمه، أرسلها ونرد عليك على طول.</p>
      {err && <p className="form-note" role="alert" style={{ color: 'var(--burgundy)' }}>{err}</p>}
    </div>
  );
}
