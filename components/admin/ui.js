'use client';
import { createContext, useContext, useState, useCallback } from 'react';

/**
 * يصغّر الصور قبل الرفع (حد Vercel لحجم الطلب 4.5 ميجا). الشعار يُرسل كما هو بدون أي تعديل.
 */
async function shrinkForm(form) {
  const out = new FormData();
  for (const [k, v] of form.entries()) {
    if (typeof v === 'string' || k === 'logo' || !v.type?.startsWith('image/') || v.size < 1.5 * 1024 * 1024) { out.append(k, v); continue; }
    try {
      const bmp = await createImageBitmap(v);
      const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9));
      out.append(k, blob, v.name.replace(/\.[^.]+$/, '') + '.jpg');
    } catch { out.append(k, v); }
  }
  return out;
}

export async function api(url, { method = 'GET', body, form } = {}) {
  const opts = { method };
  if (form) opts.body = await shrinkForm(form);
  else if (body !== undefined) { opts.body = JSON.stringify(body); opts.headers = { 'Content-Type': 'application/json' }; }
  const r = await fetch(url, opts);
  if (r.status === 401) { location.href = '/admin/login'; throw new Error('انتهت الجلسة'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'حدث خطأ');
  return j;
}

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [t, setT] = useState(null);
  const show = useCallback((msg, err = false) => { setT({ msg, err }); setTimeout(() => setT(null), 3200); }, []);
  return <ToastCtx.Provider value={show}>{children}{t && <div className={`toast ${t.err ? 'err' : ''}`} role="status">{t.msg}</div>}</ToastCtx.Provider>;
}

/** يغلف إجراءً غير متزامن مع رسالة نجاح/خطأ */
export function useAction() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = useCallback(async (fn, ok = 'تم الحفظ') => {
    setBusy(true);
    try { const r = await fn(); if (ok) toast(ok); return r; } catch (e) { toast(e.message, true); } finally { setBusy(false); }
  }, [toast]);
  return [run, busy];
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <h3>{title}</h3>
        {children}
      </div>
    </div>
  );
}

export const move = (arr, i, d) => { const a = [...arr]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; };

/** تاريخ ووقت بصيغة سعودية مقروءة (يقبل ISO أو Date) */
export function fmtDate(v) {
  if (!v) return '';
  const d = new Date(v);
  return isNaN(d) ? '' : d.toLocaleString('ar-SA', { dateStyle: 'medium', timeStyle: 'short' });
}
