"""Sound effects for the Wildcat's Journey. Like the instruments in synth.py, every one is built from sine waves and
noise with numpy: nothing is sampled or recorded."""
import numpy as np
from synth import SR, TAU, tarr, fade, noise, filt, phase, anvil


def _env(t, a, d):
    return np.clip(t / a, 0, 1) * np.exp(-np.clip(t - a, 0, None) / d)


def whoosh(dur=.6, f0=400, f1=2500, vel=1.0, seed=7, width=.9, peak=.5):
    """air rushing past: noise whose pitch sweeps from f0 to f1. peak = where in the sweep it is loudest (0 to 1)"""
    n = int(dur * SR); u = np.arange(n) / n; fc = f0 * (f1 / f0) ** u; out = np.zeros(n)
    for i, c in enumerate(150 * 2 ** np.arange(0, 7.01, .5)):
        out += noise(n, c / 1.19, c * 1.19, 2, seed=seed * 31 + i) * np.exp(-np.log2(fc / c) ** 2 / (2 * width ** 2))
    k = np.log(.5) / np.log(np.clip(peak, .05, .95))
    return out * np.sin(np.pi * u ** k) ** 2 * vel * .1


def blip(f=700, vel=1.0, dur=.09, glide=1.5):
    """a soft 'bloop' for things popping into view"""
    t = tarr(dur); s = np.sin(phase(f * glide ** (t / dur), t)) * np.exp(-t / (dur * .45))
    return fade(s * vel * .5, .002, .02)


def keyclick(vel=1.0, k=0):
    t = tarr(.03)
    s = noise(len(t), 1800, 7000, 2, seed=100 + k % 7) * np.exp(-t / .003) + .5 * np.sin(TAU * (190 + k % 5 * 12) * t) * np.exp(-t / .008)
    return fade(s * vel * .25, .0003, .01)


def thud(vel=1.0, f=62, dur=.3, click=.3):
    t = tarr(dur)
    s = np.sin(phase(f * (1 + .9 * np.exp(-t / .02)), t)) * np.exp(-t / (dur * .3)) + click * noise(len(t), 150, 1800, 2, seed=201) * np.exp(-t / .012)
    return fade(s * vel * .9, .0005, .04)


def tok(f=520, vel=1.0):
    """a hollow plastic knock: a toy brick landing"""
    t = tarr(.22)
    s = np.sin(TAU * f * t) * np.exp(-t / .035) + .5 * np.sin(TAU * f * 2.3 * t) * np.exp(-t / .015) + .5 * np.sin(phase(110 * (1 + np.exp(-t / .015)), t)) * np.exp(-t / .05)
    s += .4 * noise(len(t), 900, 5000, 2, seed=205) * np.exp(-t / .004)
    return fade(s * vel * .5, .0004, .03)


def clang(vel=1.0, f=330, ring=1.0):
    """steel on steel"""
    t = tarr(1.8 * ring)
    s = sum(a * np.sin(TAU * f * r * t + i) * np.exp(-t / (d * ring)) for i, (r, a, d) in enumerate(((1, 1, .7), (1.52, .8, .55), (2.31, .6, .4), (2.76, .5, .32), (3.64, .4, .22), (4.9, .3, .14), (6.3, .2, .09))))
    s += .8 * noise(len(t), 1500, 9000, 2, seed=211) * np.exp(-t / .006) + .6 * np.sin(phase(90 * (1 + np.exp(-t / .02)), t)) * np.exp(-t / .09)
    return fade(s * vel * .22, .0003, .2)


def ratchet(dur, rate=30.0, vel=1.0, seed=3):
    """the click-click-click of a socket wrench"""
    n = int(dur * SR) + int(.05 * SR); out = np.zeros(n); rng = np.random.default_rng(seed); x = 0.0; t = tarr(.02)
    while x < dur:
        c = (np.sin(TAU * (2300 + rng.random() * 500) * t) * .7 + np.sin(TAU * (4100 + rng.random() * 700) * t) * .4) * np.exp(-t / .0035)
        c += noise(len(t), 3000, 9000, 2, seed=int(300 + rng.integers(0, 9))) * np.exp(-t / .002) * .5
        i = int(x * SR); out[i:i + len(t)] += c * (.7 + .3 * rng.random()); x += 1 / rate * (1 + .15 * (rng.random() - .5))
    return out * vel * .2


def engine(dur, f_env, vel=1.0, rough=.25):
    """an engine note that follows f_env (a list of firing frequencies spread over dur)"""
    t = tarr(dur); f = np.interp(t, np.linspace(0, dur, len(f_env)), f_env); ph = phase(f, t); s = np.zeros_like(t)
    for k, a in ((1, 1), (2, .7), (3, .5), (4, .35), (5, .28), (6, .2), (8, .12), (10, .08)):
        s += a * np.sin(k * ph + k * .7)
    s *= 1 + rough * np.sin(.5 * ph)
    s += .25 * noise(len(t), 200, 2500, 1, seed=221) * (f / f.max()) ** 2
    return filt(s, hi=2600) * vel * .22


def zap(vel=1.0):
    """lights snapping on"""
    t = tarr(.16); ph = phase(420 * 6 ** (t / .16), t)
    s = (np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * np.sin(np.pi * t / .16) ** .7
    return fade(s * vel * .25, .002, .02)


def klaxon(dur, f1=740, f2=554, rate=3.2, vel=1.0):
    """a two-tone alarm"""
    t = tarr(dur); k = .5 + .5 * np.tanh(6 * np.sin(TAU * rate * t)); ph = phase(f2 + (f1 - f2) * k, t)
    return filt(np.tanh(2.2 * np.sin(ph)) * .6 + .22 * np.sin(2 * ph), hi=3200) * vel * .3


def scanner(dur, vel=1.0):
    """the detector's scanning beam: a soft warble with little data blips"""
    t = tarr(dur); tri = 2 * np.abs((t * 2.4) % 1 - .5); ph = phase(950 + 650 * tri, t)
    s = np.sin(ph) * (.7 + .3 * np.sin(TAU * 19 * t)) + .25 * np.sin(2 * ph)
    return s * vel * .12


def glide(f0, f1, dur, vel=1.0, curve=1.0, buzz=.3):
    """one tone sliding from f0 to f1 (power-downs, robot noises)"""
    t = tarr(dur); ph = phase(f0 * (f1 / f0) ** ((t / dur) ** curve), t)
    s = np.sin(ph) + buzz * np.sin(2 * ph) + buzz * .5 * np.sin(3 * ph)
    return fade(s * vel * .3, .005, .04)


def whistle(f_env, dur, vel=1.0, breath=.08):
    """slide whistle that follows f_env"""
    t = tarr(dur); f = np.interp(t, np.linspace(0, dur, len(f_env)), f_env)
    ph = phase(f * (1 + .004 * np.sin(TAU * 5.5 * t)), t)
    s = np.sin(ph) + .12 * np.sin(2 * ph) + .04 * np.sin(3 * ph) + breath * noise(len(t), 1500, 6000, 1, seed=231)
    return fade(s * vel * .4, .02, .05)


def reftweet(dur=.45, vel=1.0):
    """a referee's pea whistle"""
    t = tarr(dur); tr = .65 + .35 * np.sin(TAU * 36 * t)
    s = (np.sin(TAU * 2830 * t) + .8 * np.sin(TAU * 2960 * t + 1)) * tr + .25 * noise(len(t), 2500, 6000, 2, seed=241)
    return s * np.clip(t / .015, 0, 1) * np.clip((dur - t) / .05, 0, 1) * vel * .14


def crowd(dur, vel=1.0, att=.25, seed=5, woo=6, rel=.55):
    """a cheering crowd: a wash of voices and clapping with a few whoops on top"""
    n = int(dur * SR); t = np.arange(n) / SR; rng = np.random.default_rng(seed)
    lfo = 1 + .25 * np.sin(TAU * (.7 + rng.random()) * t + rng.random() * 6) + .15 * np.sin(TAU * (2.3 + rng.random()) * t)
    out = noise(n, 350, 2600, 1, seed=seed) * lfo * .5 + noise(n, 2500, 7000, 1, seed=seed + 1) * .16 * (1 + .5 * np.sin(TAU * 9 * t + 1))
    for _ in range(woo):
        t0 = rng.random() * max(.1, dur - 1.0); d = .5 + rng.random() * .6; m = min(int(d * SR), n - int(t0 * SR)); tt = np.arange(m) / SR
        ph = phase((500 + rng.random() * 350) * (1 + .5 * np.sin(np.pi * tt / d) ** 2), tt); v = np.zeros(m)
        for k, a in ((1, 1), (2, .5), (3, .35), (4, .15)): v += a * np.sin(k * ph)
        i0 = int(t0 * SR); out[i0:i0 + m] += v * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 1.5 * (1 + .08 * np.sin(TAU * 6 * tt)) * .07
    env = np.clip(t / att, 0, 1) ** 1.5 * np.clip((dur - t) / (dur * rel), 0, 1) ** 1.3
    return out * env * vel * .3


def rocket(dur):
    """rocket engines: deep rumble, roar and crackle (the caller shapes the loudness over time)"""
    n = int(dur * SR)
    s = noise(n, 25, 160, 2, seed=251) + .55 * noise(n, 160, 1400, 1, seed=252) + .16 * noise(n, 1400, 6000, 1, seed=253)
    return s * np.clip(1 + .5 * noise(n, 8, 40, 1, seed=254), .3, 2.2) * .3


def firework(vel=1.0, seed=0, crackle=1.0):
    rng = np.random.default_rng(900 + seed); n = int(1.6 * SR); t = np.arange(n) / SR
    boom = np.sin(phase(55 * (1 + 1.2 * np.exp(-t / .03)), t)) * np.exp(-t / .18) + .9 * noise(n, 60, 900, 1, seed=910 + seed % 5) * np.exp(-t / .09)
    cr = np.zeros(n); k = int(140 * crackle); idx = (rng.random(k) ** .6 * 1.2 * SR + .05 * SR).astype(int); m = int(.004 * SR); dec = np.exp(-np.arange(m) / (.001 * SR))
    for i, a in zip(idx, rng.random(k) * np.exp(-idx / SR / .5)):
        cr[i:i + m] += a * rng.standard_normal(m) * dec
    return fade(boom * .55 + filt(cr, lo=1500, hi=9000) * .5, .0005, .2) * vel * .6


def door(dur=1.0, vel=1.0, seed=1):
    """a heavy door swinging open: latch, a breath of air, a little creak, and a soft stop"""
    n = int(dur * SR) + int(.25 * SR); t = np.arange(n) / SR; out = np.zeros(n)
    c = keyclick(1.6, 3); out[:len(c)] += c
    w = whoosh(dur, 180, 500, 1.6, seed=40 + seed, width=1.1, peak=.45); out[:len(w)] += w
    m = int(dur * .7 * SR); tt = np.arange(m) / SR; ph = phase(300 + 90 * tt / (dur * .7) + 14 * np.sin(TAU * 3.1 * tt), tt)
    cr = (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * (.5 + .5 * np.sign(np.sin(TAU * 23 * tt + 2 * np.sin(TAU * 1.7 * tt)))) * np.sin(np.pi * tt / (dur * .7)) ** 2
    i0 = int(.08 * SR); out[i0:i0 + m] += filt(cr, lo=250, hi=2400) * .035
    th = thud(.35, 80, .2, .5); i1 = int(dur * SR); out[i1:i1 + len(th)] += th[:n - i1]
    return out * vel


def beep(f=880, dur=.15, vel=1.0):
    t = tarr(dur); s = np.sin(TAU * f * t) + .15 * np.sin(TAU * 2 * f * t)
    return fade(s * vel * .3, .004, .012)


def birds(dur=3.0, vel=1.0, seed=2):
    n = int(dur * SR); out = np.zeros(n); rng = np.random.default_rng(seed); x = .1
    while x < dur - .4:
        f0 = 3000 + rng.random() * 1500
        for j in range(int(2 + rng.integers(0, 3))):
            d = .05 + rng.random() * .04; tt = tarr(d); s = np.sin(phase(f0 * (1 + .35 * np.sin(np.pi * tt / d)), tt)) * np.sin(np.pi * tt / d) ** 2
            i = int((x + j * .11) * SR); out[i:i + len(s)] += s[:max(0, n - i)] * (.5 + .5 * rng.random())
        x += .7 + rng.random() * .9
    return out * vel * .1


def sizzle(dur, vel=1.0, seed=4, density=60):
    """sparks: a spray of tiny crackles"""
    n = int(dur * SR); rng = np.random.default_rng(seed); cr = np.zeros(n + 400); m = int(.003 * SR); dec = np.exp(-np.arange(m) / (.0008 * SR))
    for i in (rng.random(int(density * dur)) * n).astype(int):
        cr[i:i + m] += rng.random() * rng.standard_normal(m) * dec
    return filt(cr[:n], lo=2500, hi=11000) * vel * .5


def puff(vel=1.0, dur=.3, lo=300, hi=2200, seed=6):
    t = tarr(dur); return noise(len(t), lo, hi, 1, seed=260 + seed) * _env(t, .02, dur * .3) * vel * .2


def rattle(vel=1.0, seed=8, n=5, f=900, spread=.12):
    """iron plates rattling on a bar"""
    rng = np.random.default_rng(seed); out = np.zeros(int((spread + .75) * SR))
    for _ in range(n):
        a = anvil(.5 + .5 * rng.random(), f * (.8 + .5 * rng.random())); i = int(rng.random() * spread * SR); out[i:i + len(a)] += a[:len(out) - i]
    return out * vel * .6


def popper(vel=1.0, seed=0):
    """a party popper"""
    t = tarr(.25); s = noise(len(t), 500, 3500, 1, seed=270 + seed % 4) * np.exp(-t / .02) + .6 * np.sin(phase(260 * (1 + .8 * np.exp(-t / .01)), t)) * np.exp(-t / .03)
    return fade(s * vel * .4, .0004, .05)


def hum(dur, f=95, vel=1.0, whine=(400, 340)):
    """an electric motor under load: the crane"""
    t = tarr(dur); ph = TAU * f * t; s = sum(np.sin(k * ph + k) / k for k in range(1, 9))
    w = np.sin(phase(np.linspace(whine[0], whine[1], len(t)), t)) * .25 * (1 + .1 * np.sin(TAU * 7 * t))
    return (filt(s, hi=500) * .5 + w) * vel * .14


def screech(dur, f0=1180, f1=1420, vel=1.0, seed=3, rough=.5):
    """tyres spinning on a painted floor: a narrow, wavering squeal over torn air"""
    n = int(dur * SR); t = np.arange(n) / SR; u = t / max(dur, 1e-6)
    f = f0 + (f1 - f0) * u + 38 * np.sin(TAU * 5.3 * t) + 22 * np.sin(TAU * 11.7 * t + 1)
    ph = phase(f, t); tone = np.sin(ph) + .45 * np.sin(2 * ph + .6) + .22 * np.sin(3.02 * ph)
    grit = np.clip(1 + rough * noise(n, 25, 110, 1, seed=seed + 400), .15, 2.2)
    return (tone * .34 * grit + noise(n, 1100, 5600, 2, seed=seed + 401) * .26) * vel * .2


def rollup(dur, vel=1.0, seed=2):
    """a steel roller door winding up: the motor, the slats ticking over the drum, and the stop at the top"""
    m = int(dur * SR); n = m + int(.6 * SR); out = np.zeros(n); rng = np.random.default_rng(seed); t = tarr(.03)
    h = fade(hum(dur, 78, 1.0, (240, 330)), .06, .08); out[:len(h)] += h * 1.1
    out[:m] += noise(m, 60, 420, 2, seed=330 + seed) * np.sin(np.pi * np.arange(m) / m) ** .5 * .035
    x = .03
    while x < dur - .03:
        c = (np.sin(TAU * (1500 + rng.random() * 500) * t) * .6 + np.sin(TAU * (2900 + rng.random() * 600) * t) * .3) * np.exp(-t / .005)
        c += noise(len(t), 700, 6000, 2, seed=int(310 + rng.integers(0, 9))) * np.exp(-t / .004) * .5
        i = int(x * SR); out[i:i + len(t)] += c * (.5 + .5 * rng.random()) * .16; x += .052 * (1 + .25 * (rng.random() - .5))
    for s in (thud(.55, 74, .22, .6), clang(.22, 410, .3)): out[m:m + len(s)] += s[:n - m]
    return out * vel


def backfire(vel=1.0, seed=0):
    """flame from the tailpipes: a sharp crack with a hollow boom under it"""
    t = tarr(.5)
    s = noise(len(t), 250, 5200, 1, seed=280 + seed) * np.exp(-t / .028) + 1.1 * np.sin(phase(72 * (1 + 1.4 * np.exp(-t / .018)), t)) * np.exp(-t / .11)
    return fade(s * vel * .45, .0004, .12)
