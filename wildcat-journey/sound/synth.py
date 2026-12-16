"""Tiny software synthesiser for the Wildcat's Journey soundtrack: every sound is made from scratch with numpy.
Nothing is sampled or recorded, so the music and effects are original."""
import numpy as np

SR = 48000
TAU = 2 * np.pi
_R = np.random.default_rng(20261215)


def m2f(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tarr(dur):
    return np.arange(max(1, int(round(dur * SR)))) / SR


def fade(sig, a=.003, r=.012):
    n = len(sig); na = min(n // 2, int(a * SR)); nr = min(n // 2, int(r * SR))
    if na > 0: sig[:na] *= .5 - .5 * np.cos(np.pi * np.arange(na) / na)
    if nr > 0: sig[n - nr:] *= .5 + .5 * np.cos(np.pi * np.arange(nr) / nr)
    return sig


def noise(n, lo=20, hi=20000, order=2, seed=None):
    """band-limited noise with unit RMS"""
    rng = np.random.default_rng(seed) if seed is not None else _R
    x = rng.standard_normal(n)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); f[0] = 1e-9
    X *= 1 / np.sqrt(1 + (lo / f) ** (2 * order)) / np.sqrt(1 + (f / hi) ** (2 * order))
    y = np.fft.irfft(X, n)
    return y / (np.sqrt(np.mean(y * y)) + 1e-12)


def filt(x, lo=None, hi=None, order=2):
    """zero-phase low/high-pass done in the frequency domain"""
    n = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); f[0] = 1e-9
    if lo: X *= 1 / np.sqrt(1 + (lo / f) ** (2 * order))
    if hi: X *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    return np.fft.irfft(X, n)


def phase(f, t, vib=None):
    """running phase for a steady or gliding pitch. f: number or array. vib: (rate Hz, depth, delay s)"""
    if vib is None and np.isscalar(f): return TAU * f * t
    ff = np.full_like(t, f) if np.isscalar(f) else f
    if vib is not None:
        rate, depth, delay = vib
        ff = ff * (1 + depth * np.clip((t - delay) / .25, 0, 1) * np.sin(TAU * rate * t))
    return TAU * np.cumsum(ff) / SR


def harm(ph, f, amps, t=None, taus=None):
    """sum of harmonics of a running phase; amps[k-1] is a number or an array; taus are per-harmonic decay times"""
    out = np.zeros_like(ph); fmax = np.max(f) if not np.isscalar(f) else f
    for k, a in enumerate(amps, start=1):
        if k * fmax > .42 * SR: break
        if np.isscalar(a) and a == 0: continue
        s = a * np.sin(k * ph)
        if taus is not None: s = s * np.exp(-t / taus[k - 1])
        out += s
    return out


# ------------------------------------------------------------------ pitched instruments (mono, peak about vel)
def marimba(f, dur, vel=1.0, bright=1.0):
    t = tarr(max(dur, .05) + .5); tau = .42 * (262 / f) ** .45
    s = np.sin(TAU * f * t) * np.exp(-t / tau)
    s += .28 * bright * np.sin(TAU * 4 * f * t) * np.exp(-t / (tau * .22))
    s += .09 * bright * np.sin(TAU * 9.2 * f * t) * np.exp(-t / (tau * .07)) * (9.2 * f < .42 * SR)
    s += .25 * noise(len(t), 600, 5000, seed=11) * np.exp(-t / .004)
    return fade(s * vel * .8, .0015, .05)


def xylo(f, dur, vel=1.0):
    t = tarr(max(dur, .05) + .3); tau = .2 * (523 / f) ** .4
    s = np.sin(TAU * f * t) * np.exp(-t / tau)
    s += .4 * np.sin(TAU * 3 * f * t) * np.exp(-t / (tau * .35))
    s += .12 * np.sin(TAU * 6.3 * f * t) * np.exp(-t / (tau * .12)) * (6.3 * f < .42 * SR)
    s += .35 * noise(len(t), 1500, 9000, seed=12) * np.exp(-t / .003)
    return fade(s * vel * .7, .001, .04)


def glock(f, dur, vel=1.0, ring=1.0):
    t = tarr(max(dur, .1) + 1.6 * ring)
    s = np.sin(TAU * f * t) * np.exp(-t / (1.1 * ring))
    for r, a, d in ((2.76, .32, .45), (5.4, .16, .22), (8.93, .06, .1)):
        if r * f < .42 * SR: s += a * np.sin(TAU * r * f * t) * np.exp(-t / (d * ring))
    s += .15 * noise(len(t), 3000, 12000, seed=13) * np.exp(-t / .002)
    return fade(s * vel * .62, .001, .12)


def pizz(f, dur, vel=1.0):
    t = tarr(max(dur, .08) + .35); ph = TAU * f * t
    amps = [1 / k ** 1.15 for k in range(1, 15)]; taus = [.34 * (196 / f) ** .3 / k ** .75 for k in range(1, 15)]
    s = harm(ph, f, amps, t, taus) + .2 * noise(len(t), 300, 3500, seed=14) * np.exp(-t / .006)
    return fade(s * vel * .55, .002, .05)


def epiano(f, dur, vel=1.0):
    t = tarr(dur + .25); idx = (1.5 * vel + .2) * np.exp(-t / .22) + .28
    s = np.sin(TAU * f * t + idx * np.sin(TAU * f * t)) * np.exp(-t / 1.4)
    s += .12 * vel * np.sin(TAU * 14 * f * t) * np.exp(-t / .04) * (14 * f < .42 * SR)
    n = len(t); rel = int(.2 * SR); env = np.ones(n); env[n - rel:] = np.linspace(1, 0, rel) ** 2
    return fade(s * env * vel * .6, .003, .02)


def bass(f, dur, vel=1.0, pluck=.5):
    """round electric bass: the overtones die away after the attack"""
    t = tarr(dur + .06); ph = TAU * f * t
    amps = [1, .55, .32, .2, .12, .08, .05, .03]; taus = [3.0] + [(.42 - .3 * pluck) / k ** .6 for k in range(2, 9)]
    s = harm(ph, f, amps, t, taus) * (.75 + .25 * np.exp(-t / .5))
    return fade(s * vel * .6, .004, .05)


def tuba(f, dur, vel=1.0):
    t = tarr(dur + .05); ph = TAU * f * t; b = np.clip(t / .05, 0, 1) * .62
    s = harm(ph, f, [b ** (k - 1) / k ** .6 for k in range(1, 10)])
    env = np.clip(t / .03, 0, 1) * (.8 + .2 * np.exp(-t / .3))
    return fade(s * env * vel * .5, .004, .06)


def sawbass(f, dur, vel=1.0, cut=900.0):
    """synth bass: a saw wave whose brightness snaps shut after each attack"""
    t = tarr(dur + .04); ph = TAU * f * t; out = np.zeros_like(t)
    for k in range(1, 40):
        if k * f > 6000: break
        fc = cut * (.35 + 2.2 * np.exp(-t / .09)); out += np.sin(k * ph) / k / np.sqrt(1 + (k * f / fc) ** 4)
    return fade(out * vel * .5, .003, .03)


def pad(f, dur, vel=1.0, bright=1600.0, att=.25, rel=.45):
    """warm string pad: three slightly detuned saws, soft attack"""
    t = tarr(dur + rel); out = np.zeros_like(t)
    for dc, ph0 in ((-7, .3), (0, 1.9), (7, 4.1)):
        ff = f * 2 ** (dc / 1200); ph = TAU * ff * t + ph0
        for k in range(1, 30):
            if k * ff > 7000: break
            out += np.sin(k * ph + k * ph0) / k / np.sqrt(1 + (k * ff / bright) ** 2)
    n = len(t); env = np.clip(t / att, 0, 1) ** 1.5; nr = int(rel * SR); env[n - nr:] *= np.linspace(1, 0, nr) ** 1.5
    return out * env * vel * .16 * (1 + .05 * np.sin(TAU * .7 * t))


def brass(f, dur, vel=1.0, soft=0.0):
    """synth brass section: overtones bloom as each note speaks, with a slow vibrato on held notes"""
    t = tarr(dur + .1); out = np.zeros_like(t)
    b = (.25 + .6 * vel * (1 - soft * .5)) * (np.clip(t / (.045 + soft * .08), 0, 1) ** .8) * (.82 + .18 * np.exp(-t / .22))
    for dc in (-6, 5):
        ff = f * 2 ** (dc / 1200); ph = phase(ff, t, (5.3, .0035, .28))
        for k in range(1, 24):
            if k * ff > 8000: break
            out += b ** (k - 1) * np.sin(k * ph) / k ** .35
    n = len(t); env = np.clip(t / (.03 + soft * .06), 0, 1); nr = int(.1 * SR); env[n - nr:] *= np.linspace(1, 0, nr)
    out *= env
    return out / (np.max(np.abs(out)) + 1e-9) * vel * .62


def lead(f, dur, vel=1.0):
    """singing synth lead for the neon garage"""
    t = tarr(dur + .12); out = np.zeros_like(t)
    for dc in (-9, 8):
        ff = f * 2 ** (dc / 1200); ph = phase(ff, t, (5.6, .005, .2))
        for k in range(1, 30):
            if k * ff > 9000: break
            out += np.sin(k * ph) / k / np.sqrt(1 + (k * ff / 3200) ** 2)
    n = len(t); env = np.clip(t / .012, 0, 1) * (.8 + .2 * np.exp(-t / .3)); nr = int(.12 * SR); env[n - nr:] *= np.linspace(1, 0, nr)
    return out * env * vel * .3


def pluck(f, dur, vel=1.0, tau=.13):
    """bright digital pluck for the arpeggios"""
    t = tarr(min(dur, .5) + .12); ph = TAU * f * t; out = np.zeros_like(t)
    for k in range(1, 20, 2):
        if k * f > 8000: break
        out += np.sin(k * ph) / k * np.exp(-t * (k - 1) / .12)
    return fade(out * np.exp(-t / tau) * vel * .55, .002, .03)


def bell(f, dur, vel=1.0):
    """a bright ding: for the moments when something clicks into place"""
    t = tarr(dur + 1.8)
    s = sum(a * np.sin(TAU * r * f * t) * np.exp(-t / d) for r, a, d in ((1, 1, 1.3), (2.0, .5, .9), (3.01, .28, .55), (4.17, .2, .4), (5.43, .12, .28), (6.8, .07, .2)) if r * f < .42 * SR)
    return fade(s * vel * .42, .001, .2)


# ------------------------------------------------------------------ drums and percussion
def kick(vel=1.0, f0=150, f1=47, dur=.32):
    t = tarr(dur); f = f1 + (f0 - f1) * np.exp(-t / .035)
    s = np.sin(phase(f, t)) * np.exp(-t / .13) + .35 * noise(len(t), 800, 5000, seed=21) * np.exp(-t / .004)
    return fade(s * vel * .95, .0005, .03)


def bassdrum(vel=1.0):
    """big marching bass drum"""
    t = tarr(.7); f = 52 + 40 * np.exp(-t / .03)
    s = np.sin(phase(f, t)) * np.exp(-t / .22) + .5 * noise(len(t), 60, 900, seed=22) * np.exp(-t / .02)
    return fade(s * vel * .9, .001, .05)


def snare(vel=1.0, tone=185, snap=1.0):
    t = tarr(.26)
    s = (.55 * np.sin(phase(tone + 60 * np.exp(-t / .02), t)) + .3 * np.sin(TAU * tone * 1.78 * t)) * np.exp(-t / .055)
    s += .85 * snap * noise(len(t), 900, 9500, seed=int(23 + _R.integers(0, 6))) * np.exp(-t / .075)
    return fade(s * vel * .6, .0005, .03)


def hat(vel=1.0, open_=False):
    t = tarr(.32 if open_ else .07)
    s = noise(len(t), 6500, 16000, 3, seed=int(31 + _R.integers(0, 6))) * np.exp(-t / (.11 if open_ else .017))
    return fade(s * vel * .22, .0005, .01)


def shaker(vel=1.0):
    t = tarr(.09); s = noise(len(t), 4500, 12000, 2, seed=int(41 + _R.integers(0, 6))) * np.sin(np.pi * np.clip(t / .07, 0, 1)) ** 2
    return s * vel * .16


def tamb(vel=1.0):
    t = tarr(.22); s = noise(len(t), 5000, 14000, 3, seed=int(51 + _R.integers(0, 4))) * np.exp(-t / .05) * (1 + .5 * np.sin(TAU * 38 * t))
    return fade(s * vel * .2, .0005, .02)


def clap(vel=1.0):
    t = tarr(.3); env = sum(np.exp(-np.clip(t - d, 0, None) / .011) * (t >= d) for d in (0, .011, .023)) + 1.6 * np.exp(-np.clip(t - .034, 0, None) / .07) * (t >= .034)
    return fade(noise(len(t), 800, 4200, 2, seed=int(61 + _R.integers(0, 4))) * env * vel * .2, .0005, .03)


def snap(vel=1.0):
    t = tarr(.12); s = noise(len(t), 1700, 5200, 3, seed=int(71 + _R.integers(0, 4))) * np.exp(-t / .013) + .3 * np.sin(TAU * 2300 * t) * np.exp(-t / .01)
    return fade(s * vel * .4, .0003, .02)


def woodblock(vel=1.0, f=1050):
    t = tarr(.12); s = np.sin(TAU * f * t) * np.exp(-t / .022) + .4 * np.sin(TAU * f * 2.42 * t) * np.exp(-t / .012)
    return fade(s * vel * .5, .0005, .02)


def rim(vel=1.0):
    t = tarr(.08); s = np.sin(TAU * 1720 * t) * np.exp(-t / .009) + .5 * np.sin(TAU * 480 * t) * np.exp(-t / .016) + .3 * noise(len(t), 2000, 9000, seed=81) * np.exp(-t / .004)
    return fade(s * vel * .45, .0003, .01)


def tom(vel=1.0, f=110):
    t = tarr(.5); s = np.sin(phase(f * (1 + .5 * np.exp(-t / .03)), t)) * np.exp(-t / .16) + .2 * noise(len(t), 300, 3000, seed=82) * np.exp(-t / .01)
    return fade(s * vel * .8, .0005, .04)


def timpani(f, vel=1.0, dur=1.6):
    t = tarr(dur); ph = phase(f * (1 + .03 * np.exp(-t / .05)), t)
    s = sum(a * np.sin(r * ph) * np.exp(-t / d) for r, a, d in ((1, 1, .75), (1.5, .5, .5), (1.99, .32, .38), (2.44, .18, .25), (2.89, .1, .2)))
    s += .5 * noise(len(t), 80, 1800, seed=83) * np.exp(-t / .018)
    return fade(s * vel * .55, .001, .1)


def crash(vel=1.0, dur=2.6, dark=0.0):
    t = tarr(dur); s = noise(len(t), 2400 - 1200 * dark, 15000 - 6000 * dark, 2, seed=int(91 + _R.integers(0, 3))) * (np.exp(-t / (.55 + dark * .3)) * .8 + .2 * np.exp(-t / 1.4))
    s *= 1 + .25 * np.sin(TAU * 7.3 * t + 1) * np.exp(-t / .5)
    return fade(s * vel * .3, .001, .3)


def swell(dur, vel=1.0):
    """cymbal swell that grows into a hit"""
    t = tarr(dur); s = noise(len(t), 2000, 14000, 2, seed=95) * (t / dur) ** 2.4
    return fade(s * vel * .26, .05, .03)


def anvil(vel=1.0, f=1240):
    t = tarr(.7)
    s = sum(a * np.sin(TAU * f * r * t) * np.exp(-t / d) for r, a, d in ((1, 1, .2), (1.47, .7, .16), (2.09, .5, .12), (2.56, .4, .09), (3.6, .3, .06)))
    s += .6 * noise(len(t), 2500, 10000, seed=97) * np.exp(-t / .004)
    return fade(s * vel * .3, .0003, .1)


def roll(dur, vel0=.2, vel1=1.0, rate=26.0, tone=185):
    """snare roll that grows from vel0 to vel1"""
    n = int(dur * SR); out = np.zeros(n + int(.3 * SR)); k = 0; x = 0.0
    while x < dur:
        v = vel0 + (vel1 - vel0) * (x / dur) ** 1.6; h = snare(v * (.8 if k % 2 else 1.0), tone, .9); i = int(x * SR); out[i:i + len(h)] += h * .62
        x += 1 / rate * (1 + .06 * (_R.random() - .5)); k += 1
    return out


# ------------------------------------------------------------------ the mixing desk
class Desk:
    def __init__(self, dur):
        self.n = int(dur * SR) + SR * 4; self.dry = np.zeros((self.n, 2)); self.wet = np.zeros((self.n, 2))

    def add(self, sig, t, gain=1.0, pan=0.0, send=.15):
        i = int(round(t * SR))
        if i < 0: sig = sig[-i:]; i = 0
        j = min(self.n, i + len(sig))
        if j <= i: return
        s = sig[:j - i] * gain; a = (pan + 1) * np.pi / 4; l, r = np.cos(a) * 1.414, np.sin(a) * 1.414
        self.dry[i:j, 0] += s * l; self.dry[i:j, 1] += s * r
        if send: self.wet[i:j, 0] += s * l * send; self.wet[i:j, 1] += s * r * send


def room(rt60=1.7, pre=.022, bright=5200, seed=5):
    """a made-up concert room: two decaying noise tails, one for each ear"""
    n = int((rt60 * 1.15 + pre) * SR); t = np.arange(n) / SR; ir = np.zeros((n, 2))
    for ch in range(2):
        x = np.random.default_rng(seed + ch).standard_normal(n) * np.exp(-6.91 * t / rt60) * np.clip(t / .012, 0, 1) ** .5
        X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); f[0] = 1e-9
        X *= 1 / np.sqrt(1 + (f / bright) ** 2) / np.sqrt(1 + (220 / f) ** 2)
        x = np.fft.irfft(X, n); d = int(pre * SR); y = np.zeros(n); y[d:] = x[:n - d]
        for k in range(7):
            y[int((.009 + .0123 * k + .0037 * ch) * SR)] += .7 * .62 ** k * (1 if (k + ch) % 2 else -1) * np.sqrt(np.sum(x * x)) * .16
        ir[:, ch] = y
    return ir / np.sqrt((ir ** 2).sum(0)).max()


def convolve(x, ir):
    n = len(x) + len(ir) - 1; N = 1 << (n - 1).bit_length(); out = np.zeros((n, 2))
    for ch in range(2):
        out[:, ch] = np.fft.irfft(np.fft.rfft(x[:, ch], N) * np.fft.rfft(ir[:, ch], N), N)[:n]
    return out


def write_wav(path, x, bits=24):
    import struct
    x = np.clip(x, -1, 1); n, ch = x.shape; bps = bits // 8
    if bits == 16: data = (x * 32767).astype('<i2').tobytes()
    else:
        v = (x * 8388607).astype('<i4'); b = v.view(np.uint8).reshape(-1, 4)[:, :3]; data = b.tobytes()
    with open(path, 'wb') as fh:
        fh.write(b'RIFF' + struct.pack('<I', 36 + len(data)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, ch, SR, SR * ch * bps, ch * bps, bits) + b'data' + struct.pack('<I', len(data)) + data)
