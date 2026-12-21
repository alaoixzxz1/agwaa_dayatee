"""مؤثرات مقطع الشرائح: انتقال ورق، رسم، نقاط، ضغطة التصويت، قلب، سحبة ورنّة."""
import json, wave
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parent.parent
exec((ROOT / 'scripts/make_sfx.py').read_text().split('total = int')[0])
_st = (ROOT / 'scripts/story_sfx.py').read_text()
exec(_st[_st.index('def paper'):_st.index('\ntotal = int(SR')])
T = json.loads((ROOT / 'src/slides-timing.json').read_text())
FPS = 30
total = int(SR * (T['end'] + 1)); mix = np.zeros((total, 2))
def put(sig, at, g=1.0):
    o = int(max(0, at) * SR); e = min(total, o + len(sig)); mix[o:e] += sig[:e - o] * g
def marimba(f0, d=0.55, g=1.0):
    n = int(SR * d); t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f0 * t) + 0.35 * np.sin(2 * np.pi * f0 * 4 * t) * np.exp(-t * 30) + 0.15 * np.sin(2 * np.pi * f0 * 10 * t) * np.exp(-t * 60))
    y *= np.exp(-t * 7) * np.minimum(1, t / 0.002) * g
    return np.stack([y, y * 0.95], 1)

def ringtone(dur):
    # لحن ماريمبا أصلي (مو رنة أبل نفسها)
    N = {'E5': 659.3, 'G5': 784.0, 'A5': 880.0, 'B5': 987.8, 'D6': 1174.7, 'E6': 1318.5}
    pat = [('E5', 0), ('B5', .15), ('A5', .30), ('E6', .45), ('D6', .75), ('B5', .90), ('G5', 1.05), ('B5', 1.2)]
    out = np.zeros((int(SR * dur) + SR, 2)); t0 = 0.0
    while t0 < dur:
        for nm, at in pat:
            if t0 + at < dur:
                o = int((t0 + at) * SR); m = marimba(N[nm], 0.6, 0.22); out[o:o + len(m)] += m
        t0 += 1.6
    return out[:int(SR * dur)] * np.linspace(1, 1, int(SR * dur))[:, None]

def ring():
    n = int(SR * 0.5); t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1480 * t)) * (np.sin(2 * np.pi * 20 * t) > 0) * np.exp(-t * 3) * 0.12
    return np.stack([y, y], 1)
off = T['voiceOffset']
for i, s in enumerate(T['slides']):
    t = 0 if i == 0 else s['t'] + off; L = lambda fr: t + fr / FPS
    if i: put(whoosh(0.28), t - 0.12, 0.9); put(hit(0.35, 120, 45, 0.5), t + 0.12, 0.7); put(paper(0.3), t + 0.1, 0.5)
    k = s['id']
    W = s.get('wt')
    if s.get('style') == 'lost':
        st = W[-1] + 8
        [put(paper(0.35), L(w), 0.5) for w in W]; put(whoosh(0.35), L(st - 4), 0.6); put(hit(0.3, 160, 60, 0.5), L(st + 2), 0.8); put(pop(), L(st + 11), 0.9)
    elif s.get('style') == 'foil':
        put(paper(0.3), L(W[0]), 0.4); put(whoosh(0.3), L(W[1] - 1), 0.4); put(stamp(), L(W[2]), 1.0); put(shimmer(), L(W[2] + 6), 0.6)
    elif s.get('kind') == 'kt':
        for j in range(len(s['words'])):
            at = L(W[j]); put(hit(0.3, 170, 55, 0.55), at, 0.8); put(tick(), at, 2.5)
            if j == s['hl']: put(pop(), L(W[j] + 3), 1.0)
        put(whoosh(0.3), L(W[-1] + 9), 0.4)
    if k == 'da': put(scribble(1.1), L(2), 0.7); put(pop(), L(16), 0.8); put(hit(0.4, 160, 60, 0.5), L(24))
    if k == 'idn': put(whoosh(0.5), L(10), 0.5); [put(tick(), L(28 + j * 4), 2) for j in range(5)]
    if k == 'q': put(scribble(1.0), L(0), 0.6); put(pop(), L(12), 0.9)
    if k == 'craft': put(whoosh(0.5), L(4), 0.6); put(pop(), L(28), 0.7)
    if k == 'steps': [put(pop(), L(16 + int(a * 54)), 0.8) for a in [0, .18, .41, .58, .83, 1]]
    if k == 'poll': put(pop(), L(0), 0.7); put(pop(), L(44), 1.0); put(check(), L(48), 1.0)
    if k == 'services': [put(check(), L(20 + j * 7), 0.7) for j in range(4)]; put(whoosh(0.5), L(8), 0.5)
    if k == 'post': put(pop(), L(40), 1.2); put(shimmer(), L(41), 0.4); put(tick(), L(50), 3)
    if k == 'call':
        SW = 62
        rt = ringtone((SW - 18) / FPS); fade = np.linspace(1, 0, int(SR * 0.08))
        rt[-len(fade):] *= fade[:, None]; put(rt, L(18), 1.0)
        put(whoosh(0.45), L(SW - 12), 0.8); put(tick(), L(SW), 4); put(pop(), L(SW), 0.5)
mix = mix / np.abs(mix).max() * 0.89
with wave.open(str(ROOT / 'public/slides-sfx.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('ok')
