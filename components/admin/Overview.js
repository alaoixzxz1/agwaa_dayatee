'use client';
import { useEffect, useState } from 'react';
import { api } from './ui';

const DEV = { mobile: 'جوال', desktop: 'حاسوب', tablet: 'جهاز لوحي' };

export default function Overview({ go }) {
  const [s, setS] = useState(null);
  useEffect(() => { api('/api/admin/stats').then(setS).catch(() => {}); }, []);
  if (!s) return <div className="panel">جارٍ التحميل…</div>;
  const max = Math.max(1, ...s.series.map((d) => d.views));
  return (
    <>
      <div className="kpis">
        <div className="kpi"><small>زيارات اليوم</small><b>{s.today}</b><small>{s.todayVisitors} زائر</small></div>
        <div className="kpi"><small>آخر 7 أيام</small><b>{s.week}</b><small>مشاهدة صفحة</small></div>
        <div className="kpi"><small>إجمالي الزيارات</small><b>{s.total}</b><small>{s.visitors} زائر فريد</small></div>
        <div className="kpi" style={{ cursor: 'pointer' }} onClick={() => go('orders')}><small>طلبات جديدة</small><b>{s.newOrders}</b><small>من {s.counts.orders} طلب</small></div>
        <div className="kpi" style={{ cursor: 'pointer' }} onClick={() => go('whatsapp')}><small>محادثات تحتاجك</small><b>{s.needsStaff}</b><small>حوّلها البوت لك</small></div>
        <div className="kpi" style={{ cursor: 'pointer' }} onClick={() => go('messages')}><small>رسائل جديدة</small><b>{s.unread}</b><small>من {s.counts.messages} رسالة</small></div>
      </div>
      <div className="panel">
        <h2>الزيارات خلال 30 يوماً</h2>
        <div className="chart">{s.series.map((d) => <div key={d.day} style={{ height: `${(d.views / max) * 100}%` }} data-t={`${d.day}: ${d.views} مشاهدة / ${d.visitors} زائر`} />)}</div>
        <div className="hint" style={{ display: 'flex', justifyContent: 'space-between', direction: 'ltr', marginTop: 6 }}><span>{s.series[0].day}</span><span>{s.series.at(-1).day}</span></div>
      </div>
      <div className="grid2" style={{ marginTop: 18 }}>
        <div className="panel">
          <h2>أكثر الصفحات زيارة</h2>
          <table className="tbl"><tbody>
            {s.pages.length ? s.pages.map((p) => <tr key={p.path}><td dir="ltr" style={{ textAlign: 'right' }}>{decodeURIComponent(p.path)}</td><td style={{ textAlign: 'left' }}>{p.c}</td></tr>) : <tr><td className="hint">لا توجد بيانات بعد</td></tr>}
          </tbody></table>
        </div>
        <div className="panel">
          <h2>الأجهزة ومصادر الزيارات</h2>
          <table className="tbl"><tbody>
            {s.devices.map((d) => <tr key={d.device}><td>{DEV[d.device] || d.device}</td><td style={{ textAlign: 'left' }}>{d.c}</td></tr>)}
            {s.referrers.map((d) => <tr key={d.referrer}><td dir="ltr" style={{ textAlign: 'right' }}>{d.referrer}</td><td style={{ textAlign: 'left' }}>{d.c}</td></tr>)}
          </tbody></table>
        </div>
      </div>
      <div className="panel" style={{ marginTop: 18 }}>
        <h2>حالة المحتوى</h2>
        <p>{s.counts.services} خدمة · {s.counts.portfolio} عمل بصور حقيقية في المعرض</p>
        {s.counts.placeholders > 0 && <p className="hint" style={{ marginTop: 8 }}>يوجد {s.counts.placeholders} عنصر مؤقت في معرض الأعمال بدون صور حقيقية — <button className="abtn" onClick={() => go('portfolio')}>إدارة المعرض</button></p>}
      </div>
    </>
  );
}
