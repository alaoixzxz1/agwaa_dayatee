'use client';
import { useEffect, useState } from 'react';
import { api, useAction, Modal, move } from './ui';
import ServiceArt from '../ServiceArt';
import { thumb } from '@/lib/links';

const ICONS = ['sign', 'shield', 'box', 'banner', 'card', 'cup', 'booth', 'print', 'gift', 'tshirt', 'sticker'];

function Editor({ svc, onClose, onSaved }) {
  const [run, busy] = useAction();
  const [images, setImages] = useState(svc?.images || []);
  const isNew = !svc?.id;
  async function save(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set('visible', e.currentTarget.visible.checked ? '1' : '0');
    await run(async () => {
      await api(isNew ? '/api/admin/services' : `/api/admin/services/${svc.id}`, { method: isNew ? 'POST' : 'PATCH', form: fd });
      onSaved(); onClose();
    }, isNew ? 'تمت إضافة الخدمة' : 'تم حفظ التعديلات');
  }
  async function upload(e) {
    const fd = new FormData(); [...e.target.files].forEach((f) => fd.append('images', f));
    const list = await run(() => api(`/api/admin/services/${svc.id}/images`, { method: 'POST', form: fd }), 'تم رفع الصور');
    if (list) { setImages(list); onSaved(); }
    e.target.value = '';
  }
  async function delImg(id) {
    if (!confirm('حذف الصورة؟')) return;
    await run(() => api(`/api/admin/service-images/${id}`, { method: 'DELETE' }), 'تم الحذف');
    setImages((l) => l.filter((x) => x.id !== id)); onSaved();
  }
  return (
    <Modal title={isNew ? 'إضافة خدمة' : `تعديل: ${svc.title}`} onClose={onClose}>
      <form className="form" onSubmit={save}>
        <div className="grid2">
          <div className="field"><label>عنوان الخدمة</label><input name="title" defaultValue={svc?.title} required /></div>
          <div className="field"><label>عنوان فرعي (إنجليزي)</label><input name="kicker" defaultValue={svc?.kicker} dir="ltr" /></div>
        </div>
        <div className="field"><label>وصف مختصر (يظهر في البطاقة)</label><textarea name="short" defaultValue={svc?.short} style={{ minHeight: 80 }} /></div>
        <div className="field"><label>الوصف التفصيلي (صفحة الخدمة)</label><textarea name="description" defaultValue={svc?.description} /></div>
        <div className="grid2">
          <div className="field"><label>الأيقونة/الرسم المؤقت</label><select name="icon" defaultValue={svc?.icon || 'print'}>{ICONS.map((i) => <option key={i} value={i}>{i}</option>)}</select></div>
        </div>
        <div className="grid2">
          <div className="field"><label>رابط الصفحة (slug)</label><input name="slug" defaultValue={svc?.slug} dir="ltr" placeholder="يُولد تلقائياً" /></div>
          <div className="field"><label>الصورة الرئيسية {svc?.cover && '(موجودة — ارفع لاستبدالها)'}</label><input type="file" name="cover" accept="image/*" /></div>
        </div>
        {svc?.cover && <label className="check"><input type="checkbox" name="removeCover" value="1" /> حذف الصورة الرئيسية الحالية</label>}
        <label className="check"><input type="checkbox" name="visible" defaultChecked={svc ? !!svc.visible : true} /> ظاهرة في الموقع</label>
        <div style={{ display: 'flex', gap: 8 }}><button className="abtn primary" disabled={busy}>حفظ</button><button type="button" className="abtn" onClick={onClose}>إلغاء</button></div>
      </form>
      {!isNew && (
        <div style={{ marginTop: 26 }}>
          <h3 style={{ fontSize: 16 }}>معرض صور الخدمة</h3>
          <p className="hint" style={{ marginBottom: 10 }}>تظهر في صفحة الخدمة. تُحوَّل تلقائياً إلى WebP بجودة مناسبة.</p>
          <input type="file" accept="image/*" multiple onChange={upload} disabled={busy} />
          <div className="thumbs" style={{ marginTop: 12 }}>
            {images.map((im) => <div className="thumb" key={im.id}><img src={thumb(im.image)} alt="" /><button className="x" onClick={() => delImg(im.id)} aria-label="حذف">×</button></div>)}
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function ServicesPanel() {
  const [list, setList] = useState([]);
  const [edit, setEdit] = useState(null);
  const [run] = useAction();
  const load = () => api('/api/admin/services').then(setList).catch(() => {});
  useEffect(() => { load(); }, []);
  const reorder = async (i, d) => { const a = move(list, i, d); setList(a); await run(() => api('/api/admin/reorder', { method: 'POST', body: { table: 'services', ids: a.map((x) => x.id) } }), 'تم تحديث الترتيب'); };
  const toggle = async (s) => { await run(() => api(`/api/admin/services/${s.id}`, { method: 'PATCH', body: { visible: s.visible ? 0 : 1 } })); load(); };
  const del = async (s) => { if (!confirm(`حذف خدمة "${s.title}" وجميع صورها؟`)) return; await run(() => api(`/api/admin/services/${s.id}`, { method: 'DELETE' }), 'تم حذف الخدمة'); load(); };
  return (
    <div className="panel">
      <h2>الخدمات ({list.length}) <button className="abtn primary" onClick={() => setEdit({})}>+ إضافة خدمة</button></h2>
      {list.map((s, i) => (
        <div className="svc-row" key={s.id}>
          <div className="pic">{s.cover ? <img src={thumb(s.cover)} alt="" /> : <ServiceArt icon={s.icon} showBadge={false} />}</div>
          <div>
            <b>{s.title}</b> {!s.visible && <span className="pill off">مخفية</span>}
            <div className="hint">{s.images.length} صورة في المعرض · /services/{s.slug}</div>
          </div>
          <div className="row-actions">
            <button className="abtn" onClick={() => reorder(i, -1)} disabled={i === 0} aria-label="أعلى">↑</button>
            <button className="abtn" onClick={() => reorder(i, 1)} disabled={i === list.length - 1} aria-label="أسفل">↓</button>
            <button className="abtn" onClick={() => toggle(s)}>{s.visible ? 'إخفاء' : 'إظهار'}</button>
            <button className="abtn" onClick={() => setEdit(s)}>تعديل</button>
            <button className="abtn danger" onClick={() => del(s)}>حذف</button>
          </div>
        </div>
      ))}
      {edit && <Editor svc={edit.id ? edit : null} onClose={() => setEdit(null)} onSaved={load} />}
    </div>
  );
}
