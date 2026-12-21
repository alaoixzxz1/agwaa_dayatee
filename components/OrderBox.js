'use client';
import { useState } from 'react';
import { WhatsApp } from './Icons';
import { waLink } from '@/lib/links';

/** يختار العميل الخيارات، ثم يفتح واتساب برسالة جاهزة مباشرة. ما يُخزَّن أي شيء في الموقع. */
export default function OrderBox({ product, whatsapp }) {
  const [opts, setOpts] = useState({});
  const [qty, setQty] = useState('');
  const [details, setDetails] = useState('');
  const clip = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);
  const message = () => {
    const lines = ['السلام عليكم، حاب أطلب:', `• المنتج: ${product.name}`];
    for (const [k, v] of Object.entries(opts)) if (clip(v, 60)) lines.push(`• ${k}: ${clip(v, 60)}`);
    if (clip(qty, 12)) lines.push(`• الكمية: ${clip(qty, 12)}`);
    if (clip(details, 600)) lines.push(`• ملاحظات: ${clip(details, 600)}`);
    if (product.url) lines.push('', product.url);
    return lines.join('\n');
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
      {!(product.options || []).some((o) => o.name.includes('الكمية')) && <div className="field">
        <label htmlFor="ord-qty">الكمية التقريبية (اختياري)</label>
        <input id="ord-qty" inputMode="numeric" maxLength={12} value={qty} onChange={(e) => setQty(e.target.value)} placeholder="مثلاً: 50" />
      </div>}
      <div className="field">
        <label htmlFor="ord-notes">ملاحظات (اختياري)</label>
        <textarea id="ord-notes" rows={2} maxLength={600} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="النص اللي تبيه، الألوان، متى تحتاجه" />
      </div>
      <a className="btn order-btn" href={waLink(whatsapp, message())} target="_blank" rel="noopener"><WhatsApp /> اطلب عبر واتساب</a>
      <p className="order-note">يفتح لك واتساب برسالة فيها تفاصيل طلبك، تقدر تعدّلها قبل ما ترسلها، ونرد عليك بالسعر والموعد.</p>
    </div>
  );
}
