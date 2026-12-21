import { createRoot } from 'react-dom/client';
import Landing from '@/components/landing/Landing';
import { SERVICES, SETTINGS } from '@/lib/seed-data';
import { SEED_MEDIA } from '@/lib/seed-media';

// نسخة محلية: الصفحة الرئيسية بصور الأعمال مدمجة داخل الملف
const SLOTS = { h1: 'cups-tumblers', h2: 'shield-ribbon', h3: 'packaging-sevra', h4: 'gifts-sorrah-set', c: 'shield-hackathon', b1: 'shield-acrylic-clear', b2: 'cups-alhilal-mug', s1: 'shield-wood-gold', s2: 'gifts-desk-flags', s3: 'packaging-hackathon' };
const photos = {};
for (const [slot, file] of Object.entries(SLOTS)) {
  const m = SEED_MEDIA.find((x) => x.file === file);
  photos[slot] = { src: require(`../seed/media/${file}-sm.webp`), alt: m ? m.title : '' };
}
const cups = { burgundy: require('../public/cut/cup-burgundy.webp'), cream: require('../public/cut/cup-cream.webp'), olive: require('../public/cut/cup-olive.webp') };

createRoot(document.getElementById('root')).render(<Landing settings={SETTINGS} photos={photos} serviceCount={SERVICES.length} nav="sections" cups={cups} />);
