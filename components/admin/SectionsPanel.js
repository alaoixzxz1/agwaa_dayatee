'use client';
import { useEffect, useState } from 'react';
import { api, useAction, move } from './ui';

export default function SectionsPanel() {
  const [list, setList] = useState([]);
  const [run, busy] = useAction();
  useEffect(() => { api('/api/admin/sections').then(setList).catch(() => {}); }, []);
  const save = async (a) => { setList(a); const r = await run(() => api('/api/admin/sections', { method: 'PUT', body: a }), 'تم حفظ ترتيب الأقسام'); if (r) setList(r); };
  return (
    <div className="panel">
      <h2>ترتيب أقسام الصفحة الرئيسية</h2>
      <p className="hint" style={{ marginBottom: 12 }}>غيّر ترتيب ظهور الأقسام أو أخفِ ما لا تريده. الافتتاحية تبقى دائماً.</p>
      <table className="tbl"><tbody>
        {list.map((s, i) => (
          <tr key={s.key}>
            <td style={{ width: 40 }} className="hint">{i + 1}</td>
            <td><b>{s.label}</b> {!s.visible && <span className="pill off">مخفي</span>}</td>
            <td><div className="row-actions">
              <button className="abtn" disabled={busy || i === 0} onClick={() => save(move(list, i, -1))}>↑</button>
              <button className="abtn" disabled={busy || i === list.length - 1} onClick={() => save(move(list, i, 1))}>↓</button>
              {s.key !== 'hero' && <button className="abtn" disabled={busy} onClick={() => save(list.map((x) => (x.key === s.key ? { ...x, visible: x.visible ? 0 : 1 } : x)))}>{s.visible ? 'إخفاء' : 'إظهار'}</button>}
            </div></td>
          </tr>
        ))}
      </tbody></table>
    </div>
  );
}
