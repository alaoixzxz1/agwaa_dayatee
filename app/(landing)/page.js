import Landing from '@/components/landing/Landing';
import { getSettings, getServices, getPortfolio } from '@/lib/data';
import { thumb } from '@/lib/links';

// أي صورة تروح لأي مكان في الصفحة الرئيسية (بالاسم إن وُجدت، وإلا أول صورة متاحة)
const SLOTS = [
  ['h1', 'cups-tumblers'], ['h2', 'shield-ribbon'], ['h3', 'packaging-sevra', true], ['h4', 'gifts-sorrah-set'],
  ['c', 'shield-hackathon', true], ['b1', 'shield-acrylic-clear'], ['b2', 'cups-alhilal-mug'],
  ['s1', 'shield-wood-gold'], ['s2', 'gifts-desk-flags'], ['s3', 'packaging-hackathon'],
];

export default async function Home() {
  const settings = (await getSettings());
  const items = (await getPortfolio()).filter((p) => p.image);
  const used = new Set();
  const photos = {};
  for (const [slot, name, big] of SLOTS) {
    const it = items.find((p) => p.image.includes(name) && !used.has(p.id)) || items.find((p) => !used.has(p.id));
    if (!it) continue;
    used.add(it.id);
    photos[slot] = { src: big ? it.image : thumb(it.image), alt: it.title };
  }
  return <Landing settings={settings} photos={photos} serviceCount={(await getServices()).length} />;
}
