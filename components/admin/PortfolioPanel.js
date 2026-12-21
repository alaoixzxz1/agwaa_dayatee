'use client';
import { useEffect, useState } from 'react';
import { api, useAction, Modal, move } from './ui';
import ServiceArt from '../ServiceArt';
import { thumb } from '@/lib/links';

export default function PortfolioPanel() {
  const [list, setList] = useState([]);
  const [services, setServices] = useState([]);
  const [edit, setEdit] = useState(null);
  const [run, busy] = useAction();
  const load = () => api('/api/admin/portfolio').then(setList).catch(() => {});
  useEffect(() => { load(); api('/api/admin/services').then(setServices).catch(() => {}); }, []);

  async function add(e) {
    e.preventDefault();
    const form = e.currentTarget;
    await run(() => api('/api/admin/portfolio', { method: 'POST', form: new FormData(form) }), 'تمت إضافة الأعمال');
    form.reset(); load();
  }
  async function save(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget); fd.set('visible', e.currentTarget.visible.checked ? '1' : '0');
    await run(() => api(`/api/admin/portfolio/${edit.id}`, { method: 'PATCH', form: fd }));
    setEdit(null); load();
  }
  const del = async (p) => { if (!confirm(`حذف "${p.title}"؟`)) return; await run(() => api(`/api/admin/portfolio/${p.id}`, { method: 'DELETE' }), 'تم الحذف'); load(); };
  const delPlaceholders = async () => {
    const ph = list.filter((p) => !p.image);
    if (!ph.length || !confirm(`حذف ${ph.length} عنصر مؤقت بدون صور؟`)) return;
    await run(async () => { for (const p of ph) await api(`/api/admin/portfolio/${p.id}`, { method: 'DELETE' }); }, 'تم حذف العناصر المؤقتة');
    load();
  };
  const reorder = async (i, d) => { const a = move(list, i, d); setList(a); await run(() => api('/api/admin/reorder', { method: 'POST', body: { table: 'portfolio', ids: a.map((x) => x.id) } }), null); };

  return (
    <>
      <div className="panel">
        <h2>إضافة أعمال جديدة</h2>
        <form className="form" onSubmit={add}>
          <div className="grid2">
            <div className="field"><label>العنوان</label><input name="title" placeholder="مثال: لوحة محل عطور" /></div>
            <div className="field"><label>التصنيف (الخدمة)</label><select name="service_id"><option value="">بدون تصنيف</option>{services.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select></div>
          </div>
          <div className="field"><label>الوصف (اختياري)</label><input name="description" /></div>
          <div className="field"><label>الصور (يمكن اختيار عدة صور — كل صورة تصبح عملاً مستقلاً)</label><input type="file" name="images" accept="image/*" multiple required /></div>
          <div><button className="abtn primary" disabled={busy}>{busy ? 'جارٍ الرفع…' : 'رفع وإضافة'}</button></div>
        </form>
      </div>
      <div className="panel">
        <h2>الأعمال ({list.length}) {list.some((p) => !p.image) && <button className="abtn danger" onClick={delPlaceholders}>حذف كل العناصر المؤقتة</button>}</h2>
        <div className="thumbs" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
          {list.map((p, i) => (
            <div key={p.id}>
              <div className="thumb" style={{ cursor: 'pointer', opacity: p.visible ? 1 : 0.45 }} onClick={() => setEdit(p)}>
                {p.image ? <img src={thumb(p.image)} alt="" /> : <ServiceArt icon={p.service_icon} seed={i} />}
                <div className="meta">{p.title}<br /><span style={{ opacity: .7 }}>{p.service_title || 'بدون تصنيف'}</span></div>
              </div>
              <div className="row-actions" style={{ justifyContent: 'center', marginTop: 6 }}>
                <button className="abtn" onClick={() => reorder(i, -1)} disabled={i === 0}>→</button>
                <button className="abtn" onClick={() => setEdit(p)}>تعديل</button>
                <button className="abtn danger" onClick={() => del(p)}>حذف</button>
                <button className="abtn" onClick={() => reorder(i, 1)} disabled={i === list.length - 1}>←</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {edit && (
        <Modal title={`تعديل: ${edit.title}`} onClose={() => setEdit(null)}>
          <form className="form" onSubmit={save}>
            <div className="field"><label>العنوان</label><input name="title" defaultValue={edit.title} /></div>
            <div className="field"><label>التصنيف</label><select name="service_id" defaultValue={edit.service_id || ''}><option value="">بدون تصنيف</option>{services.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select></div>
            <div className="field"><label>الوصف</label><textarea name="description" defaultValue={edit.description} style={{ minHeight: 80 }} /></div>
            <div className="field"><label>{edit.image ? 'استبدال الصورة' : 'رفع الصورة الحقيقية'}</label><input type="file" name="image" accept="image/*" /></div>
            <label className="check"><input type="checkbox" name="visible" defaultChecked={!!edit.visible} /> ظاهر في الموقع</label>
            <div style={{ display: 'flex', gap: 8 }}><button className="abtn primary" disabled={busy}>حفظ</button><button type="button" className="abtn" onClick={() => setEdit(null)}>إلغاء</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}
