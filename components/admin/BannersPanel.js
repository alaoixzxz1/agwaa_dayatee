'use client';
import { useEffect, useState } from 'react';
import { api, useAction, Modal, move } from './ui';
import { thumb } from '@/lib/links';

export default function BannersPanel() {
  const [list, setList] = useState([]);
  const [edit, setEdit] = useState(null);
  const [run, busy] = useAction();
  const load = () => api('/api/admin/banners').then(setList).catch(() => {});
  useEffect(() => { load(); }, []);
  async function save(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget); fd.set('active', e.currentTarget.active.checked ? '1' : '0');
    const isNew = !edit.id;
    await run(() => api(isNew ? '/api/admin/banners' : `/api/admin/banners/${edit.id}`, { method: isNew ? 'POST' : 'PATCH', form: fd }));
    setEdit(null); load();
  }
  const del = async (b) => { if (!confirm('حذف البانر؟')) return; await run(() => api(`/api/admin/banners/${b.id}`, { method: 'DELETE' }), 'تم الحذف'); load(); };
  const reorder = async (i, d) => { const a = move(list, i, d); setList(a); await run(() => api('/api/admin/reorder', { method: 'POST', body: { table: 'banners', ids: a.map((x) => x.id) } }), null); };
  return (
    <div className="panel">
      <h2>البانرات المتحركة <button className="abtn primary" onClick={() => setEdit({})}>+ إضافة بانر</button></h2>
      <p className="hint" style={{ marginBottom: 12 }}>تظهر كشرائح سينمائية متحركة أسفل الافتتاحية. يُفضل صور أفقية بعرض 1920 بكسل.</p>
      <table className="tbl">
        <thead><tr><th>الصورة</th><th>العنوان</th><th>الحالة</th><th /></tr></thead>
        <tbody>
          {list.map((b, i) => (
            <tr key={b.id}>
              <td style={{ width: 110 }}>{b.image ? <img src={thumb(b.image)} alt="" style={{ width: 96, height: 54, objectFit: 'cover', borderRadius: 8 }} /> : <span className="pill">خلفية بالهوية</span>}</td>
              <td><b>{b.title}</b><div className="hint">{b.subtitle}</div></td>
              <td>{b.active ? <span className="pill gold">مفعل</span> : <span className="pill off">متوقف</span>}</td>
              <td><div className="row-actions">
                <button className="abtn" onClick={() => reorder(i, -1)} disabled={i === 0}>↑</button>
                <button className="abtn" onClick={() => reorder(i, 1)} disabled={i === list.length - 1}>↓</button>
                <button className="abtn" onClick={() => setEdit(b)}>تعديل</button>
                <button className="abtn danger" onClick={() => del(b)}>حذف</button>
              </div></td>
            </tr>
          ))}
        </tbody>
      </table>
      {edit && (
        <Modal title={edit.id ? 'تعديل البانر' : 'بانر جديد'} onClose={() => setEdit(null)}>
          <form className="form" onSubmit={save}>
            <div className="field"><label>العنوان</label><input name="title" defaultValue={edit.title} required /></div>
            <div className="field"><label>النص الفرعي</label><input name="subtitle" defaultValue={edit.subtitle} /></div>
            <div className="field"><label>الرابط عند الضغط (مثال: /services/shields أو #contact)</label><input name="link" defaultValue={edit.link} dir="ltr" /></div>
            <div className="field"><label>صورة الخلفية {edit.image && '(ارفع لاستبدالها)'}</label><input type="file" name="image" accept="image/*" /></div>
            {edit.image && <label className="check"><input type="checkbox" name="removeImage" value="1" /> حذف الصورة الحالية</label>}
            <label className="check"><input type="checkbox" name="active" defaultChecked={edit.id ? !!edit.active : true} /> مفعل</label>
            <div style={{ display: 'flex', gap: 8 }}><button className="abtn primary" disabled={busy}>حفظ</button><button type="button" className="abtn" onClick={() => setEdit(null)}>إلغاء</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}
