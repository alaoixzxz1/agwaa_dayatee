// في النسخة المحلية (ملف واحد) نحوّل روابط الصفحات إلى أقسام داخل نفس الصفحة
const MAP = [[/^\/services\/?/, '#services'], [/^\/portfolio/, '#work'], [/^\/about/, '#about'], [/^\/contact/, '#contact']];
export function toLocal(href = '') {
  if (/^(https?:|mailto:|tel:)/.test(href)) return href;
  if (href.startsWith('/#')) return href.slice(1);
  if (href === '/' || href === '') return '#top';
  for (const [re, h] of MAP) if (re.test(href)) return h;
  return href;
}
export default function Link({ href, children, ...rest }) {
  return <a href={toLocal(href)} {...rest}>{children}</a>;
}
