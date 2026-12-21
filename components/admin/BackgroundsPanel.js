'use client';
import { useEffect, useState } from 'react';
import { api, useAction } from './ui';
import { thumb } from '@/lib/links';

const ITEMS = [
  ['logo', 'الشعار الأصلي (PNG)', 'يُحفظ ويُعرض كما هو تماماً دون أي ضغط أو تعديل في الألوان أو النسب.'],
  ['bg_hero', 'خلفية الواجهة الرئيسية', 'الصورة اللي تظهر خلف الكلام في أول الموقع، وتظهر كذلك عند مشاركة رابط الموقع.'],
  ['bg_services', 'خلفية قسم الخدمات', ''],
  ['bg_about', 'خلفية قسم من نحن', ''],
  ['bg_portfolio', 'خلفية صفحة الأعمال', ''],
  ['bg_contact', 'خلفية قسم التواصل', ''],
];

export default function BackgroundsPanel() {
  const [s, setS] = useState(null);
  const [run, busy] = useAction();
  useEffect(() => { api('/api/admin/settings').then(setS).catch(() => {}); }, []);
  const upload = async (key, file, remove) => {
    const fd = new FormData(); fd.set('key', key);
    if (remove) fd.set('remove', '1'); else fd.set('file', file);
    const r = await run(() => api('/api/admin/settings/image', { method: 'POST', form: fd }), remove ? 'تم الحذف' : 'تم الرفع');
    if (r) setS(r);
  };
  if (!s) return <div className="panel">جارٍ التحميل…</div>;
  return (
    <div className="grid2">
      {ITEMS.map(([k, label, hint]) => (
        <div className="panel" key={k} style={{ marginTop: 0 }}>
          <h2>{label}</h2>
          {hint && <p className="hint" style={{ marginBottom: 10 }}>{hint}</p>}
          <div style={{ aspectRatio: k === 'logo' ? '3 / 1' : '16 / 9', borderRadius: 12, background: k === 'logo' ? 'var(--burgundy-800)' : '#2a1d16', display: 'grid', placeItems: 'center', overflow: 'hidden', marginBottom: 12 }}>
            {s[k] ? <img src={k === 'logo' ? s[k] : thumb(s[k])} alt="" style={k === 'logo' ? { maxHeight: '80%', width: 'auto' } : { width: '100%', height: '100%', objectFit: 'cover' }} /> : <span className="hint">{k === 'logo' ? 'لم يُرفع الشعار بعد — يظهر شعار نصي مؤقت' : 'لا توجد صورة'}</span>}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <label className="abtn primary" style={{ cursor: 'pointer' }}>
              {s[k] ? 'استبدال' : 'رفع'}
              <input type="file" hidden accept={k === 'logo' ? 'image/png,image/svg+xml,image/webp' : 'image/*'} disabled={busy} onChange={(e) => e.target.files[0] && upload(k, e.target.files[0])} />
            </label>
            {s[k] && <button className="abtn danger" onClick={() => confirm('حذف الصورة؟') && upload(k, null, true)}>حذف</button>}
          </div>
        </div>
      ))}
    </div>
  );
}
