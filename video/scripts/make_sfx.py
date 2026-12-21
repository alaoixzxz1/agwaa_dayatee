"""مؤثرات صوتية من صنعنا (بدون أي ملف خارجي) مركّبة على توقيت ad-timing.json.
الناتج: public/ad-sfx.wav  (ستيريو 48kHz)"""
import json, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parent.parent
T = json.loads((ROOT / 'src/ad-timing.json').read_text())
rng = np.random.default_rng(7)


def lp(x, a):
    """فلتر تمرير منخفض بمعامل متغيّر (a: 0..1 لكل عيّنة)."""
    y = np.empty_like(x); s = 0.0
    a = np.broadcast_to(a, x.shape)
    for i in range(len(x)):
        s += a[i] * (x[i] - s); y[i] = s
    return y


def env(n, att, rel):
    t = np.linspace(0, 1, n)
    return np.minimum(1, t / max(att, 1e-4)) * np.clip((1 - t) / max(rel, 1e-4), 0, 1)


def whoosh(d=0.42, up=True):
    n = int(SR * d); t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    sweep = (0.02 + 0.25 * np.sin(np.pi * t) ** 2) if up else (0.25 - 0.2 * t)
    x = lp(noise, sweep) - lp(noise, sweep * 0.15)
    e = np.sin(np.pi * t ** 0.7) ** 2
    x = x * e
    pan = np.linspace(-0.7, 0.7, n)
    return np.stack([x * (1 - pan) / 2, x * (1 + pan) / 2], 1) * 1.4


def hit(d=0.7, f0=150, f1=42, gain=1.0):
    n = int(SR * d); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 6)
    click = rng.standard_normal(n) * np.exp(-t * 180)
    click = click - lp(click, 0.08)
    x = np.tanh((body * 1.6 + click * 0.5) * 1.4) * gain
    return np.stack([x, x], 1)


def boom():
    x = hit(1.6, 120, 34, 1.1)
    tail = np.zeros_like(x)
    for k, g in [(0.09, 0.35), (0.17, 0.22), (0.29, 0.13), (0.43, 0.07)]:
        o = int(k * SR); tail[o:] += x[:-o] * g
    w = whoosh(0.5, False)[:, :] * 0.5
    out = np.zeros((max(len(x), len(w)), 2)); out[:len(x)] += x + tail; out[:len(w)] += w
    return out


def riser(d):
    n = int(SR * d); t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    x = lp(noise, 0.02 + 0.5 * t ** 2) * t ** 2.2
    f = 180 + 1400 * t ** 2
    x += 0.25 * np.sin(2 * np.pi * np.cumsum(f) / SR) * t ** 2
    return np.stack([x, x], 1) * 0.9


def pop():
    n = int(SR * 0.09); t = np.arange(n) / SR
    f = 1100 * np.exp(-t * 30) + 380
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 55)
    return np.stack([x, x], 1) * 0.55


def tick():
    n = int(SR * 0.035); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 220)
    return np.stack([x, x], 1) * 0.12


def shimmer():
    n = int(SR * 1.6); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t + i) * a for i, (f, a) in enumerate([(1318.5, .5), (1975.5, .35), (2637, .25), (3951, .12)]))
    x *= np.exp(-t * 2.6) * np.minimum(1, t / 0.005)
    return np.stack([x * 0.9, x], 1) * 0.35


def glitch_down():
    """للجملة اللي تختفي فيها الصورة: نزول نغمة + تقطيع."""
    n = int(SR * 0.6); t = np.arange(n) / SR
    f = 600 * np.exp(-t * 4)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 5) * 0.12
    x = lp(x, 0.2)
    return np.stack([x, x], 1)


total = int(SR * (T['end'] + 1))
mix = np.zeros((total, 2))


def put(sig, at, g=1.0):
    o = int(max(0, at) * SR)
    e = min(total, o + len(sig))
    mix[o:e] += sig[:e - o] * g


off = T['voiceOffset']
ph = T['phrases']
prev = None
for i, p in enumerate(ph):
    t = p['t'] + off
    fx = p.get('fx')
    if fx == 'boom':
        put(boom(), t - 0.02, 0.9)
    elif fx == 'hit':
        put(hit(0.55, 170, 48, 0.9), t - 0.01)
        put(whoosh(0.22), t - 0.2, 0.55)
    elif fx == 'pop':
        put(pop(), t + 0.1); put(shimmer(), t + 0.15, 0.5)
    elif fx == 'leave':
        put(glitch_down(), t + 0.15); put(whoosh(0.6, False), t, 0.6)
    elif fx == 'rise':
        put(whoosh(0.5), t - 0.35, 0.8); put(shimmer(), t + 0.9, 1.0)
    if p['s'] != prev and fx not in ('hit', 'boom', 'rise') and i:
        put(whoosh(0.4), t - 0.3, 0.9)
    prev = p['s']
    for k in range(len(p['text'].split())):
        put(tick(), t + k * 0.12)

first_hit = next(p['t'] for p in ph if p.get('fx') == 'hit') + off
put(riser(0.8), first_hit - 0.8, 0.55)
logo_t = next(p['t'] for p in ph if p['s'] == 'logo') + off
wall = logo_t - 12 / 30
put(riser(0.9), wall - 0.9, 0.6)
for k in range(14):
    put(tick(), wall + k * 0.03, 2.2)
put(whoosh(0.35), wall - 0.05, 0.9)
put(shimmer(), logo_t + 0.3, 0.8)

peak = np.abs(mix).max()
mix = mix / peak * 0.89
out = ROOT / 'public/ad-sfx.wav'
with wave.open(str(out), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', out, round(total / SR, 2), 's')
