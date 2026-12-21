'use client';
import SettingsForm from './SettingsForm';

export default function ContentPanel() {
  return (
    <>
      <SettingsForm title="الافتتاحية (Hero)" fields={[
        ['hero_kicker', 'سطر صغير فوق العنوان (اختياري)', 'text', { help: 'اتركه فاضي إذا ما تبيه يظهر' }],
        ['hero_title', 'العنوان الرئيسي'],
        ['hero_subtitle', 'العبارة التعريفية', 'area'],
        ['hero_primary', 'نص الزر الرئيسي'],
        ['hero_secondary', 'نص الزر الثانوي'],
      ]} />
      <SettingsForm title="شريط العملاء" fields={[['clients', 'أسماء العملاء (كل اسم في سطر)', 'area', { help: 'تظهر تحت الواجهة. اتركه فاضي لإخفاء الشريط' }]]} />
      <SettingsForm title="قسم من نحن" fields={[['about_title', 'العنوان'], ['about_text', 'النص التعريفي', 'area']]} />
      <SettingsForm title="قسم التواصل الختامي" fields={[['contact_title', 'العنوان'], ['contact_text', 'النص', 'area']]} />
      <SettingsForm title="تحسين محركات البحث (SEO)" fields={[['seo_description', 'وصف الموقع في نتائج البحث', 'area']]} />
    </>
  );
}
