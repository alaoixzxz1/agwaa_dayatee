"""مؤثرات مقطع القصة (فاتح): ورق، خربشة قلم، ختم، صح، ضربة الشعار — كلها مصنوعة هنا.
الناتج: public/story-sfx.wav"""
import json, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
base = (ROOT / 'scripts/make_sfx.py').read_text().split('total = int')[0]
exec(base)  # نفس دوال التوليد (whoosh, hit, boom, riser, pop, tick, shimmer, lp)
T = json.loads((ROOT / 'src/story-timing.json').read_text())
rng = np.random.default_rng(11)


def paper(d=0.45):
    n = int(SR * d); t = np.linspace(0, 1, n)
    x = rng.standard_normal(n)
    x = x - lp(x, 0.15)
    crackle = (rng.random(n) < 0.012).astype(float) * rng.standard_normal(n) * 4
    env = np.sin(np.pi * t) ** 0.6 * (0.6 + 0.4 * np.sin(t * 40))
    y = (x * 0.35 + lp(crackle, 0.5)) * env
    return np.stack([y, y * 0.9], 1) * 0.5


def scribble(d=1.2):
    n = int(SR * d); t = np.arange(n) / SR
    x = rng.standard_normal(n); x = x - lp(x, 0.3)
    strokes = (np.sin(2 * np.pi * 7.5 * t + np.sin(2 * np.pi * 1.3 * t) * 2) > 0.1).astype(float)
    strokes = lp(strokes, 0.004)
    y = x * strokes * np.minimum(1, t / 0.05) * np.clip((d - t) / 0.1, 0, 1)
    return np.stack([y, y], 1) * 0.32


def stamp():
    a = hit(0.35, 110, 55, 0.8)
    n = int(SR * 0.05); c = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 90)
    a[:n] += np.stack([c, c], 1) * 0.5
    return a


def check():
    out = np.zeros((int(SR * 0.3), 2))
    for k, f0 in enumerate([880, 1320]):
        n = int(SR * 0.12); t = np.arange(n) / SR
        y = np.sin(2 * np.pi * f0 * t) * np.exp(-t * 30)
        o = int(k * 0.07 * SR); out[o:o + n] += np.stack([y, y], 1) * 0.35
    return out


total = int(SR * (T['end'] + 1))
mix = np.zeros((total, 2))


def put(sig, at, g=1.0):
    o = int(max(0, at) * SR); e = min(total, o + len(sig)); mix[o:e] += sig[:e - o] * g


off = T['voiceOffset']; prev = None
for i, p in enumerate(T['phrases']):
    t = p['t'] + off; fx = p.get('fx')
    if fx == 'pop': put(pop(), t, 1.2)
    if fx == 'scribble': put(scribble(1.3), t + 0.1, 1.0)
    if fx == 'paper': put(paper(0.5), t, 1.0); put(paper(0.4), t + 0.45, 0.7)
    if fx == 'check': put(check(), t + 0.12, 1.0); put(pop(), t, 0.6)
    if fx == 'stamp': put(stamp(), t + 0.75, 1.0)
    if fx == 'boom': put(paper(0.35), t - 0.1, 1.2); put(hit(0.6, 140, 50, 0.8), t)
    if fx == 'rise': put(whoosh(0.45), t - 0.3, 0.6); put(shimmer(), t + 0.9, 0.7)
    if p['s'] != prev and i and fx not in ('boom', 'rise'): put(whoosh(0.35), t - 0.25, 0.55)
    prev = p['s']

peak = np.abs(mix).max(); mix = mix / peak * 0.89
out = ROOT / 'public/story-sfx.wav'
with wave.open(str(out), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', out)
