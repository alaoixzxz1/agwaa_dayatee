'use client';
import { useEffect, useState } from 'react';
import { api, useAction, Modal, move } from './ui';
import { thumb } from '@/lib/links';

/** محرر الخيارات: كل خيار له اسم ونوع (قائمة اختيار أو نص حر) وقيم */
function OptionsEditor({ value, onChange }) {
  const set = (i, patch) => onChange(value.map((o, j) => (j === i ? { ...o, ...patch } : o)));
  return (
    <div className="field">
      <label>خيارات المنتج (يختارها العميل قبل الطلب)</label>
      {value.map((o, i) => (
        <div key={i} className="opt-row">
          <input placeholder="اسم الخيار، مثل: المقاس" value={o.name} onChange={(e) => set(i, { name: e.target.value })} />
          <select value={o.type} onChange={(e) => set(i, { type: e.target.value })}>
            <option value="select">اختيار من قائمة</option>
            <option value="text">نص يكتبه العميل</option>
          </select>
          {o.type === 'select' && (
            <input placeholder="القيم مفصولة بفاصلة: صغير، وسط، كبير" value={o.values.join('، ')}
              onChange={(e) => set(i, { values: e.target.value.split(/[,،]/).map((s) => s.trim()).filter(Boolean) })} />
          )}
          <button type="button" className="abtn danger" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="حذف الخيار">×</button>
        </div>
      ))}
      {value.length < 8 && <div><button type="button" className="abtn" onClick={() => onChange([...value, { name: '', type: 'select', values: [] }])}>+ إضافة خيار</button></div>}
    </div>
  );
}

function Editor({ prod, cats, onClose, onSaved }) {
  const [run, busy] = useAction();
  const [images, setImages] = useState(prod?.images || []);
  const [options, setOptions] = useState(prod?.options || []);
  const isNew = !prod?.id;
  async function save(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set('visible', e.currentTarget.visible.checked ? '1' : '0');
    fd.set('featured', e.currentTarget.featured.checked ? '1' : '0');
    fd.set('options', JSON.stringify(options.filter((o) => o.name.trim())));
    await run(async () => {
      await api(isNew ? '/api/admin/products' : `/api/admin/products/${prod.id}`, { method: isNew ? 'POST' : 'PATCH', form: fd });
      onSaved(); onClose();
    }, isNew ? 'تمت إضافة المنتج' : 'تم حفظ التعديلات');
  }
  async function upload(e) {
    const fd = new FormData(); [...e.target.files].forEach((f) => fd.append('images', f));
    const list = await run(() => api(`/api/admin/products/${prod.id}/images`, { method: 'POST', form: fd }), 'تم رفع الصور');
    if (list) { setImages(list); onSaved(); }
    e.target.value = '';
  }
  async function delImg(id) {
    if (!confirm('حذف الصورة؟')) return;
    await run(() => api(`/api/admin/product-images/${id}`, { method: 'DELETE' }), 'تم الحذف');
    setImages((l) => l.filter((x) => x.id !== id)); onSaved();
  }
  return (
    <Modal title={isNew ? 'إضافة منتج' : `تعديل: ${prod.name}`} onClose={onClose}>
      <form className="form" onSubmit={save}>
        <div className="grid2">
          <div className="field"><label>اسم المنتج</label><input name="name" defaultValue={prod?.name} required maxLength={140} /></div>
          <div className="field"><label>التصنيف</label>
            <select name="category_id" defaultValue={prod?.category_id ?? ''}>
              <option value="">بدون تصنيف</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="field"><label>وصف مختصر (يظهر في بطاقة المنتج)</label><textarea name="short" defaultValue={prod?.short} style={{ minHeight: 70 }} maxLength={300} /></div>
        <div className="field"><label>الوصف التفصيلي</label><textarea name="description" defaultValue={prod?.description} maxLength={6000} /></div>
        <div className="grid2">
          <div className="field"><label>السعر بالريال (اتركه فارغاً إذا كان حسب الطلب)</label><input name="price" type="number" min="0" step="0.01" defaultValue={prod?.price ?? ''} dir="ltr" /></div>
          <div className="field"><label>ملاحظة السعر</label><input name="price_note" defaultValue={prod?.price_note} placeholder="مثل: السعر حسب الكمية والمقاس" maxLength={120} /></div>
          <div className="field"><label>الوحدة</label><input name="unit" defaultValue={prod?.unit} placeholder="حبة، كرتون، 100 كرت…" maxLength={30} /></div>
          <div className="field"><label>أقل كمية</label><input name="min_qty" type="number" min="1" defaultValue={prod?.min_qty || 1} dir="ltr" /></div>
          <div className="field"><label>مدة التنفيذ</label><input name="lead_time" defaultValue={prod?.lead_time} placeholder="مثل: 3 إلى 5 أيام عمل" maxLength={80} /></div>
          <div className="field"><label>رابط الصفحة (slug)</label><input name="slug" defaultValue={prod?.slug} dir="ltr" placeholder="يُولد تلقائياً" /></div>
        </div>
        <OptionsEditor value={options} onChange={setOptions} />
        <div className="field"><label>الصورة الرئيسية {prod?.cover && '(موجودة، ارفع صورة جديدة لاستبدالها)'}</label><input type="file" name="cover" accept="image/jpeg,image/png,image/webp,image/avif,image/heic" /></div>
        {prod?.cover && <label className="check"><input type="checkbox" name="removeCover" value="1" /> حذف الصورة الرئيسية الحالية</label>}
        <label className="check"><input type="checkbox" name="visible" defaultChecked={prod ? !!prod.visible : true} /> ظاهر في المتجر</label>
        <label className="check"><input type="checkbox" name="featured" defaultChecked={!!prod?.featured} /> منتج مميز (يظهر أولاً)</label>
        <div style={{ display: 'flex', gap: 8 }}><button className="abtn primary" disabled={busy}>حفظ</button><button type="button" className="abtn" onClick={onClose}>إلغاء</button></div>
      </form>
      {!isNew ? (
        <div style={{ marginTop: 26 }}>
          <h3 style={{ fontSize: 16 }}>صور إضافية للمنتج</h3>
          <p className="hint" style={{ marginBottom: 10 }}>تظهر في معرض صفحة المنتج، وتُحوَّل تلقائياً إلى WebP.</p>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/heic" multiple onChange={upload} disabled={busy} />
          <div className="thumbs" style={{ marginTop: 12 }}>
            {images.map((im) => <div className="thumb" key={im.id}><img src={thumb(im.image)} alt="" /><button className="x" onClick={() => delImg(im.id)} aria-label="حذف">×</button></div>)}
          </div>
        </div>
      ) : <p className="hint" style={{ marginTop: 14 }}>بعد الحفظ تقدر تضيف صوراً إضافية للمنتج.</p>}
    </Modal>
  );
}

function Categories({ cats, reload }) {
  const [run, busy] = useAction();
  const add = async (e) => {
    e.preventDefault();
    const name = e.currentTarget.name.value.trim(); if (!name) return;
    const form = e.currentTarget;
    if (await run(() => api('/api/admin/categories', { method: 'POST', body: { name } }), 'تمت إضافة التصنيف')) { form.reset(); reload(); }
  };
  const rename = async (c) => { const name = prompt('اسم التصنيف', c.name); if (!name || name === c.name) return; await run(() => api(`/api/admin/categories/${c.id}`, { method: 'PATCH', body: { name } })); reload(); };
  const toggle = async (c) => { await run(() => api(`/api/admin/categories/${c.id}`, { method: 'PATCH', body: { visible: c.visible ? 0 : 1 } })); reload(); };
  const del = async (c) => { if (!confirm(`حذف تصنيف "${c.name}"؟ المنتجات تبقى بدون تصنيف.`)) return; await run(() => api(`/api/admin/categories/${c.id}`, { method: 'DELETE' }), 'تم الحذف'); reload(); };
  const reorder = async (i, d) => { const a = move(cats, i, d); await run(() => api('/api/admin/reorder', { method: 'POST', body: { table: 'categories', ids: a.map((x) => x.id) } }), null); reload(); };
  return (
    <div className="panel">
      <h2>التصنيفات ({cats.length})</h2>
      <form onSubmit={add} style={{ display: 'flex', gap: 8, marginBottom: 12 }} className="form">
        <input name="name" placeholder="اسم تصنيف جديد" maxLength={60} style={{ flex: 1 }} />
        <button className="abtn primary" disabled={busy}>إضافة</button>
      </form>
      <table className="tbl"><tbody>
        {cats.map((c, i) => (
          <tr key={c.id}>
            <td>{c.name} {!c.visible && <span className="pill off">مخفي</span>}</td>
            <td><div className="row-actions">
              <button className="abtn" onClick={() => reorder(i, -1)} disabled={i === 0} aria-label="أعلى">↑</button>
              <button className="abtn" onClick={() => reorder(i, 1)} disabled={i === cats.length - 1} aria-label="أسفل">↓</button>
              <button className="abtn" onClick={() => rename(c)}>تعديل الاسم</button>
              <button className="abtn" onClick={() => toggle(c)}>{c.visible ? 'إخفاء' : 'إظهار'}</button>
              <button className="abtn danger" onClick={() => del(c)}>حذف</button>
            </div></td>
          </tr>
        ))}
      </tbody></table>
    </div>
  );
}

const price = (p) => (p.price != null && p.price !== '' ? `${Number(p.price).toLocaleString('ar-SA')} ر.س` : (p.price_note || 'حسب الطلب'));

export default function ProductsPanel() {
  const [list, setList] = useState(null);
  const [cats, setCats] = useState([]);
  const [edit, setEdit] = useState(null);
  const [run] = useAction();
  const load = () => api('/api/admin/products').then(setList).catch(() => setList([]));
  const loadCats = () => api('/api/admin/categories').then(setCats).catch(() => {});
  useEffect(() => { load(); loadCats(); }, []);
  if (!list) return <div className="panel">جارٍ التحميل…</div>;
  const catName = (id) => cats.find((c) => c.id === id)?.name;
  const reorder = async (i, d) => { const a = move(list, i, d); setList(a); await run(() => api('/api/admin/reorder', { method: 'POST', body: { table: 'products', ids: a.map((x) => x.id) } }), 'تم تحديث الترتيب'); };
  const toggle = async (p) => { const fd = new FormData(); fd.set('visible', p.visible ? '0' : '1'); await run(() => api(`/api/admin/products/${p.id}`, { method: 'PATCH', form: fd })); load(); };
  const del = async (p) => { if (!confirm(`حذف منتج "${p.name}" وجميع صوره؟ الطلبات السابقة تبقى محفوظة.`)) return; await run(() => api(`/api/admin/products/${p.id}`, { method: 'DELETE' }), 'تم حذف المنتج'); load(); };
  return (
    <>
      <div className="panel">
        <h2>المنتجات ({list.length}) <button className="abtn primary" onClick={() => setEdit({})}>+ إضافة منتج</button></h2>
        {list.length === 0 && <p className="hint">لا توجد منتجات بعد.</p>}
        {list.map((p, i) => (
          <div className="svc-row" key={p.id}>
            <div className="pic">{p.cover ? <img src={thumb(p.cover)} alt="" /> : <span className="hint" style={{ display: 'grid', placeItems: 'center', height: '100%' }}>بدون صورة</span>}</div>
            <div>
              <b>{p.name}</b> {!p.visible && <span className="pill off">مخفي</span>} {!!p.featured && <span className="pill gold">مميز</span>}
              <div className="hint">{[catName(p.category_id), price(p), `${p.images.length} صورة`, `/store/${p.slug}`].filter(Boolean).join(' · ')}</div>
            </div>
            <div className="row-actions">
              <button className="abtn" onClick={() => reorder(i, -1)} disabled={i === 0} aria-label="أعلى">↑</button>
              <button className="abtn" onClick={() => reorder(i, 1)} disabled={i === list.length - 1} aria-label="أسفل">↓</button>
              <a className="abtn" href={`/store/${p.slug}`} target="_blank" rel="noopener">عرض</a>
              <button className="abtn" onClick={() => toggle(p)}>{p.visible ? 'إخفاء' : 'إظهار'}</button>
              <button className="abtn" onClick={() => setEdit(p)}>تعديل</button>
              <button className="abtn danger" onClick={() => del(p)}>حذف</button>
            </div>
          </div>
        ))}
      </div>
      <Categories cats={cats} reload={() => { loadCats(); load(); }} />
      {edit && <Editor prod={edit.id ? edit : null} cats={cats} onClose={() => setEdit(null)} onSaved={load} />}
    </>
  );
}
