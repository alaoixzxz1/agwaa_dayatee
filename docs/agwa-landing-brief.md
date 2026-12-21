# AGWA DAYATI: print-shop landing page with section snap and strip-masked giant Arabic words

Build a four-section Arabic (RTL) landing page for **أجواء دعايتي – Agwa Dayati**, a print and advertising shop in Al-Qassim, Saudi Arabia. Every section is exactly one viewport tall. The page never scrolls natively (`html, body { overflow: hidden }`). Instead, one wheel gesture, swipe or arrow key glides the whole page by exactly one section in 1.6 s with an ease-in-out cubic curve. Three sections own a giant heavy Arabic word (أجواء، خدماتنا، تواصل) that leaves and arrives as dozens of thin vertical strips sliding through a mask at random staggers.

On load, the hero plays a short intro:
- The small word "أجواء" assembles from strips at the centre of the screen.
- It holds, then grows to full size anchored on its **right** baseline.
- Four printed photos of the shop's real work drop in on their cords from above the screen, one after another, like proofs hung on a print-shop line.
- The nav, headline, copy and buttons fade in.

The page is warm, quiet and editorial: a warm beige stage, a dark-brown ink, burgundy giant words, real product photos framed as paper prints with a small clip at the top. The last section is a burgundy finale with beige text.

Strict rules carried over from the brand brief: no prices, no cart, no payment, the original logo is never modified, only the shop's real photos (no stock or AI images), correct Arabic, every button works.

---

## 1. Fonts

| Family | Weight | Use |
|---|---|---|
| `Reem Kufi` | 700 | The giant words, the wordmark |
| `Almarai` | 400 / 700 / 800 | All UI text: nav (400), body (400), buttons and bullet titles (700), headlines (800) |

- Self-hosted woff2 (Fontsource), `font-display: swap`. In the standalone file they are embedded as data URIs.
- Wait for `document.fonts.load('700 100px "Reem Kufi"')` and the three Almarai weights before the first layout: the giant words are sized by measuring their rendered width.

## 2. Colours

| Token | Hex | Use |
|---|---|---|
| `--ld-bg` | `#F3EADC` | Stage and sections 1–3 |
| `--ld-ink` | `#2A1B14` | Text, button borders, bullet dots |
| `--burgundy` | `#6E1626` | Giant words, wordmark, section 4 background |
| `--burgundy-deep` | `#3F0C17` | Section headings |
| `--paper` | `#FBF7F0` | Print frames; text in section 4 |
| giant word on burgundy | `#E4D4BA` | Solid, never transparent (alpha shows strip seams) |
| cord | `#8A6A55` | Print cords |
| clip | `#4A3428` | The small clip on top of each print |

## 3. Image assets

The shop's own photos: 14 square studio shots (1280×1280) of products on a stone pedestal against a beige or burgundy wall. Shipped in `seed/media/` as WebP plus an 800 px `-sm` thumbnail, and seeded into the portfolio on first run. Never crop the content or alter it; `object-fit: cover` in a square frame only.

| Slot | Photo | Where |
|---|---|---|
| h1 | cups-tumblers | Hero, top |
| h2 | shield-ribbon | Hero, overlapping the end of the word |
| h3 | packaging-sevra (full size) | Hero, lowest and largest |
| h4 | gifts-sorrah-set | Hero, left |
| c | shield-hackathon (full size) | Services, the big print |
| b1, b2 | shield-acrylic-clear, cups-alhilal-mug | Services, out of focus |
| s1–s3 | shield-wood-gold, gifts-desk-flags, packaging-hackathon | Works, three prints hanging one under another |

If a slot's photo is missing, the next unused portfolio photo fills it; if there is none, a labelled line-icon placeholder shows.

### Placing a print

`[centreX, bottomY, width, blur?]` in design units:

```
w = width * S;  left = centreX * X - w/2;  top = bottomY * Y - w   (square)
padding (paper border) --p = max(3, 7*S)
filter = blur ? blur(blur*S px) : none
```

Every print gets a `::before` cord running up past the top of the screen (`bottom: calc(100% - 2px)`, `height: 3000px`, centred, `width: max(1.5px, 2*S)`) and an `::after` clip (`3.2p × 1.9p`, centred, overlapping the top edge).

## 4. Layout system

- Landscape frame 1440 × 810; portrait frame 390 × 844 when `innerWidth / innerHeight < 1.05` or `innerWidth < 820` (class `ld-port` on `<html>`).
- `X = innerWidth / W`, `Y = innerHeight / H`, `S = min(X, Y)`. x × X, y × Y, sizes × S. Re-layout on resize (debounced 80 ms). Section height = `innerHeight` px.
- **RTL:** text boxes, buttons and giant words are placed by their **right** edge: `[right, top, width, fontSize, lineHeight]`, `[right, top, w, h, fontSize]`, `[right, baseline, width]`. Prints and line art are placed by centre.
- Text: font-size `max(11, f*S)`, line-height `max(14, lh*S)`. Buttons: width `max(120, w*S)`, height `max(40, h*S)`, font `max(14, f*S)`, padding `max(14, 18*S)`, icon `max(13, 16*S)`.
- Giant words: measure the ghost at 100 px, `fontSize = 100 * width*X / w0`. Arabic needs room for hamza and descenders, so `line-height: 1.7`. The baseline offset is measured, not assumed: a zero-size inline-block probe after the word gives `bf = probe.offsetTop / 100`, then `top = baseline*Y - fontSize*bf`. Use `offset*` values, never `getBoundingClientRect` (the intro and drift transforms would skew it).

### Shared chrome (repeated in every section)

| Element | Landscape | Portrait |
|---|---|---|
| Logo (uploaded original, untouched; else wordmark "أجواء دعايتي" in Reem Kufi) | right 60, top 26, size 26 | right 20, top 18, size 20 |
| Nav: خدماتنا (/services), أعمالنا (/portfolio), من نحن (/about), تواصل (goes to section 4) | right 250, top 33, size 16, gap 34 | right 142, top 23, size 12, gap 12 |
| Social icons: Instagram, TikTok, WhatsApp | left 60, top 34, size 22, gap 18 | hidden |

## 5. Sections and exact text

### Section 1: hero (`#s0`)

| Key | Element | Landscape | Portrait |
|---|---|---|---|
| h1 | Print (cups) | [364, 262, 226] | [70, 176, 92] |
| h4 | Print (gift set) | [205, 612, 240] | [54, 330, 100] |
| w0 | Giant word **أجواء** | [52, 404, 610] | [16, 532, 350] |
| h2 | Print (ribbon shield), in front of the word | [690, 446, 236] | [190, 246, 118] |
| h3 | Print (Sevra box), lowest, largest | [560, 786, 290] | [178, 432, 150] |
| t0 | `<h1>` "فكرتك تبدأ هنا", Almarai 800 | [58, 520, 560, 38, 50] | [20, 590, 350, 25, 34] |
| c0 | "نحوّل أفكارك إلى واقع مطبوع بجودة وإبداع. دروع، أكواب، علب، لوحات، كروت وتيشيرتات، نصممها ونطبعها عندنا ونسلّمها لك جاهزة." | [58, 580, 450, 17, 28] | [20, 630, 350, 14, 22] |
| b0 | Button "استكشف خدماتنا" + left arrow, goes to section 2 | [58, 686, 214, 50, 17] | [20, 742, 176, 46, 15] |
| b0b | Button "تواصل معنا" + WhatsApp icon, opens WhatsApp 966507300162 | [288, 686, 176, 50, 17] | [208, 742, 162, 46, 15] |

### Section 2: services (`#s1`)

| Key | Element | Landscape | Portrait |
|---|---|---|---|
| bl1 | Print, blur 12 | [140, 215, 280, 12] | [330, 128, 116, 8] |
| bl2 | Print, blur 16, cut off by the bottom-left corner | [40, 900, 430, 16] | [14, 812, 190, 10] |
| cc | Big print (hackathon shields) | [1000, 560, 430] | [195, 372, 236] |
| c1 | Heading "كل اللي تحتاجه علامتك، تحت سقف واحد." + "من كرت العمل إلى بوث المعرض، نصمم ونطبع ونصنّع ونركّب. دروع تكريم، أكواب، علب وبوكسات، لوحات محلات، بنرات، تيشيرتات وستيكرات." + "نختار الخامة المناسبة لكل شغل، ونراجع كل قطعة قبل ما تطلع من عندنا." | [822, 150, 380, 17, 28] | [20, 404, 350, 14, 22] |
| k1 | Link "شوف الخدمات الإحدى عشرة" (/services) | [822, 430, 380, 16, 24] | [20, 650, 350, 14, 22] |
| w1 | Giant word **خدماتنا** | [40, 770, 840] | [14, 800, 362] |

### Section 3: works (`#s2`), no giant word

| Key | Element | Landscape | Portrait |
|---|---|---|---|
| c2 | Heading "شغل طلع من عندنا." + "درع لمركز صحي، أكواب بأسماء أصحابها، علب بخور بدرج منزلق، وطقم هدايا كامل لشركة. كل قطعة نسويها كأنها لنا." | [133, 150, 440, 18, 29] | [20, 456, 350, 14, 21] |
| b2 | Button "شوف كل أعمالنا" (/portfolio, with category tabs) | [133, 330, 204, 50, 17] | [20, 566, 176, 44, 15] |
| sl | Label "ليش أجواء", on its own row | [133, 470, 200, 18, 26] | [20, 638, 200, 15, 20] |
| q1–q3 | "جودة التنفيذ / خامات وأحبار ثابتة", "إحدى عشرة خدمة / تحت سقف واحد", "تفاصيل مضبوطة / اللون والمقاس كما اعتمدته" | right 147 / 345 / 543, top 516, w 180, 16/25 | right 34 / 154 / 274, top 670, w 104, 12/17 |
| q4–q6 | "حلول إبداعية / أفكار تناسب نشاطك", "تنفيذ احترافي / والتزام بالموعد", "تركيب في الموقع / للوحات والبوثات" | right 147 / 345 / 543, top 626 | right 34 / 154 / 274, top 742 |
| s3, s2, s1 | Three prints hanging one under another on one line (lowest first in the DOM so its cord runs behind the ones above) | cx 430, bottoms 792 / 562 / 332, w 206 | cx 132, bottoms 432 / 306 / 180, w 112 |

Each bullet's first line is bold, with a round dot on the **right**: `d = max(3, 4*S)`, `right: -3.2d`, `top: .62em`.

### Section 4: contact (`#s3`, burgundy)

| Key | Element | Landscape | Portrait |
|---|---|---|---|
| hd | "عندك فكرة؟ خلنا ننفذها.", Almarai 800 | [108, 118, 760, 46, 60] | [20, 418, 350, 27, 38] |
| sb | "<span id=tick>11</span> خدمة تحت سقف واحد، وكلها تبدأ برسالة." + contact text | [108, 190, 560, 18, 29] | [20, 462, 350, 14, 22] |
| e1–e4 | Buttons واتساب / إنستغرام (agwa_dayatee) / تيك توك (agwaa_dayatee) / موقعنا (Google Maps), each with its icon | top 300, right 108 / 314 / 506 / 690 | 2×2 grid, tops 560 / 614 |
| la | Line-art shield on a double cord, beige stroke 1.6 px | [420, 360, 250] | [96, 380, 140] |
| lb | Line-art cup on a double cord | [176, 252, 170] | [210, 230, 84] |
| w3 | Giant word **تواصل** | [44, 690, 680] | [14, 770, 350] |

## 6. Buttons

Flex row, `justify-content: space-between`, 1.5 px border in `currentColor`, transparent background, Almarai 700. Hover inverts (ink on beige; paper with burgundy text in section 4), 0.25 s. The arrow points **left** (forward in RTL): `M14 8H3M7 4 3 8l4 4`.

## 7. Section stepping

Same engine as the original brief: `#track` translated by `-pos*innerHeight`; `goTo(to)` tweens `pos` over 1600 ms with easeInOutCubic and starts the word transitions and enter effects. Hero prints leave about 1.8× faster (`translate: 0 (-0.82*clamp(pos,0,1)*innerHeight)px`).

- **Wheel:** the impulse / sustained rule, never waiting for silence; steps at most every 1650 ms with one queued pending step.
- **Keys:** ArrowDown / PageDown / Space forward, ArrowUp / PageUp back.
- **Touch:** first move past 40 px steps once (swipe up = next).
- **Tab focus:** focusing a link in another section goes to that section; the stage's own scroll is pinned at 0.
- Nav "تواصل" and the hero's "استكشف خدماتنا" jump directly; words of skipped sections switch state instantly.

## 8. Giant-word strip mask

Strip width `sw = max(6, 26*S)`, `N = ceil(width/sw) + 1`, each strip `overflow: hidden` holding the full word shifted `left: -i*sw` (Arabic shaping stays intact because every strip renders the whole word). Seeded LCG per word. States: in / out up `translateY(-105%)` / out down `translateY(105%)`. Leaving: base 400 ms, 330 ms, `cubic-bezier(.6,0,.8,.4)`. Arriving: base 1100 ms, `cubic-bezier(.22,.8,.3,1)`. Delay `base + r*260`. Words of sections above the current one are "up", below are "down".

## 9. Section-enter effects

- **Services (forward):** the word drifts up from `translateY(0.1*innerHeight)` over 2400 ms, delay 900 ms.
- **Works:** the six bullets rise in, 420 ms each, delays 1000 + i*100 ms.
- **Contact:** the service count ticks 0 → 11 (easeOutCubic, 800 ms), 1200 ms after entering. (A count, never a price.)

## 10. Load intro

Same timeline as the original: word assembles at 200 ms at 34.5% scale centred, grows at 1600 ms (origin = right baseline), chrome and buttons fade at 1600 ms, prints drop at 2000 / 2200 / 2400 / 2600 ms (cups, ribbon shield, gift set, Sevra box) from above the screen over 850 ms, text rises at 2200 ms. Input enabled at 3300 ms; failsafe at 6 s.

## 11. Reduced motion

No intro, no tween (jump), no strips, drift or stagger, count shown at once; input still steps one section per gesture.

## 12. Mobile

Portrait frame 390 × 844: prints hang in the upper half, word, headline, copy and buttons below; socials hidden; cords fade out under the nav strip (mask from `58*Y`, 50 px).

## 13. Inside the site

The landing is the home page (`app/(landing)`), with no site header or footer. Texts come from the admin (hero title, subtitle, button labels, contact title and text), photos from the portfolio. The inner pages (services, works with category tabs, about, contact form) keep the regular site layout.

## 14) إضافة: قسم «من نحن» (القسم الثاني)

- صار عدد الأقسام خمسة: الواجهة، من نحن، خدماتنا، أعمالنا، تواصل. الكلمة الكبيرة في الواجهة «أجواء دعايتي».
- قسم «من نحن» بنفس النمط: عنوان «مطبعة ودعاية، من الفكرة إلى التسليم.»، فقرتان تعرّفان بالمطبعة، ثلاث نقاط (نصمم / نطبع وننفذ / نسلّم ونركّب)، وكلمة كبيرة «من نحن».
- الإضافة: كوب حقيقي مفرّغ من صورهم (`public/cut/cup-*.webp`)، مفرّغ بنموذج BiRefNet ومكبّر ضعفين بحواف منعّمة. ينزل مع الانتقال من الواجهة بسرعة أعلى من الصفحة ويلف قليلاً، ويطلع بنفس الطريقة للقسم التالي.
- يميل مع حركة الماوس (على الأجهزة اللي فيها ماوس)، ويطفو بهدوء. أزرار الألوان (عنابي، كريمي، زيتوني) تقلبه وتغيّر لونه، والضغط على الكوب يلفه دورة كاملة.
- مع تقليل الحركة: لا ميلان ولا لف، يتبدل اللون مباشرة.
