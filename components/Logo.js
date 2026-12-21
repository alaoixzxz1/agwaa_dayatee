/**
 * الشعار: إذا رُفع الشعار الأصلي من لوحة التحكم يُعرض كما هو تماماً دون أي تعديل.
 * إلى حين رفعه تظهر علامة نصية مؤقتة.
 */
export default function Logo({ src, className = '', priority = false }) {
  if (src) {
    return (
      <span className={className}>
        <img src={src} alt="أجواء دعايتي — Agwa Dayati" fetchPriority={priority ? 'high' : 'auto'} />
      </span>
    );
  }
  return (
    <span className={`wordmark ${className}`} aria-label="أجواء دعايتي — Agwa Dayati" title="شعار مؤقت — ارفع الشعار الأصلي من لوحة التحكم">
      <b>أجواء دعايتي</b>
      <small>AGWA DAYATI</small>
    </span>
  );
}
