"""Two more original montage tracks for the banner loop, made from scratch with numpy (synth.py): nothing is sampled.

    python3 sound/styles.py edm  out.wav     house / EDM that builds to a drop at the summit
    python3 sound/styles.py rock out.wav     driving progressive rock with guitars

Both run at 130.8 BPM so that beat 12 is Week 3's cut (5.5 s), beat 32 is the summit (14.68 s) and beat 40 is the
moment he points at you (18.35 s). The last 3 s ring out and wrap into the start, so the video loops without a seam.
"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import *

LOOP, POINT = 21.3, 18.35
BEAT = POINT / 40
def B(b): return b * BEAT


def lowpass_sweep(x, curve):
    """time-varying low-pass: crossfade copies filtered at fixed cutoffs. curve(t) -> cutoff in Hz"""
    cuts = [200, 400, 800, 1600, 3200, 6400, 20000]
    fx = [np.stack([filt(x[:, c].copy(), hi=f, order=2) for c in range(2)], 1) for f in cuts]
    t = np.arange(len(x)) / SR; lc = np.clip(np.log2(np.maximum(curve(t), 200) / 200), 0, len(cuts) - 1 - 1e-6)
    i = lc.astype(int); w = (lc - i)[:, None]; out = np.zeros_like(x)
    for k in range(len(cuts) - 1):
        m = (i == k)[:, None]; out += m * (fx[k] * (1 - w) + fx[k + 1] * w)
    return out


def supersaw(f, dur, vel=1.0, cut=5000, att=.005, rel=.08):
    t = tarr(dur + rel); out = np.zeros_like(t)
    for dc in (-22, -13, -6, 0, 6, 13, 22):
        ff = f * 2 ** (dc / 1200); ph = TAU * ff * t + dc
        for k in range(1, 40):
            if k * ff > 12000: break
            out += np.sin(k * ph) / k / np.sqrt(1 + (k * ff / cut) ** 2)
    n = len(t); env = np.clip(t / att, 0, 1); nr = int(rel * SR); env[n - nr:] *= np.linspace(1, 0, nr)
    return out * env * vel * .07


def sub(f, dur, vel=1.0):
    t = tarr(dur + .03); s = np.sin(TAU * f * t) + .25 * np.sin(2 * TAU * f * t)
    return fade(s * vel * .55, .004, .03)


def riser(dur, vel=1.0):
    t = tarr(dur); x = noise(len(t), 300, 14000, 2, seed=7) * (t / dur) ** 2
    s = np.sin(phase(200 * 2 ** (3 * t / dur), t)) * (t / dur) ** 1.5 * .4
    return fade((x * .5 + s) * vel * .35, .05, .01)


def impact(vel=1.0):
    t = tarr(2.5); f = 40 + 80 * np.exp(-t / .06)
    s = np.sin(phase(f, t)) * np.exp(-t / .6) + .6 * noise(len(t), 100, 6000, seed=9) * np.exp(-t / .25)
    return fade(s * vel * .8, .001, .3)


def guitar(fs, dur, vel=1.0, mute=False, drive=7.0):
    """distorted electric guitar: plucked strings through a clipping amp and a speaker cabinet"""
    t = tarr(dur + (.03 if mute else .12)); s = np.zeros_like(t)
    for f in fs:
        ph = TAU * f * t * (1 + .0006 * np.sin(TAU * 4.5 * t))
        for k in range(1, 24):
            if k * f > 9000: break
            s += np.sin(k * ph + k * f) / k ** .9 * np.exp(-t * k * (.9 if not mute else 6) / 2.2)
    s *= np.exp(-t / (.09 if mute else 1.6))
    s = np.tanh(s * drive) / np.tanh(drive)
    s = filt(s, lo=90, hi=1500 if mute else 4200, order=2) + .25 * filt(s, lo=1800, hi=3200)      # cabinet with a little bite
    n = len(t); env = np.ones(n); nr = int(.02 * SR); env[n - nr:] = np.linspace(1, 0, nr)
    return fade(s * env * vel * .32, .002, .01)


def gtr_lead(f, dur, vel=1.0, bend=0.0):
    t = tarr(dur + .1); ff = f * 2 ** (bend * np.clip(t / .12, 0, 1) / 12)
    ph = phase(ff, t, (5.8, .009, .18)); s = sum(np.sin(k * ph) / k ** .8 for k in range(1, 20))
    s = np.tanh(s * 5) * np.clip(t / .01, 0, 1)
    s = filt(s, lo=150, hi=3800)
    n = len(t); nr = int(.08 * SR); s[n - nr:] *= np.linspace(1, 0, nr)
    return s * vel * .3


def wrap(mix):
    n = int(round(LOOP * SR)); out = mix[:n].copy(); tail = mix[n:]; out[:len(tail)] += tail[:n]
    return out / (np.abs(out).max() + 1e-9) * .95


# ---------------------------------------------------------------- EDM / house
def edm(path):
    pump, dry = Desk(LOOP + 4), Desk(LOOP + 4)          # 'pump' ducks under the kick (sidechain)
    prog = [(57, 'm'), (53, 'M'), (48, 'M'), (55, 'M')]  # Am F C G, one chord per 2 beats in the build, per 4 in the drop
    def chord(r, q): return [r, r + (3 if q == 'm' else 4), r + 7]
    kicks = []
    for b in range(40):
        r, q = prog[(b // 2) % 4] if b < 32 else prog[((b - 32) // 2) % 4]
        # plucked arpeggio from the start, filtered open over the build
        for k, m in enumerate(chord(r, q) + [r + 12]):
            pump.add(pluck(m2f(m + 12), BEAT / 4, .8, .1), B(b + k / 4), .45, (-.4, .4, -.2, .2)[k], .35)
        if b % 2 == 0: pump.add(pad(m2f(r), BEAT * 2 + .1, .8, 1800, .05, .2), B(b), .35, 0, .4)
        if 8 <= b < 30 or b >= 32:
            kicks.append(B(b)); dry.add(kick(1.0, 130, 45, .3), B(b), .85, 0, .02)
            dry.add(hat(1.0, True), B(b + .5), .5, .3, .05)
            for k in (0, .25, .75): dry.add(hat(.6), B(b + k), .3, -.3, .02)
            pump.add(sub(m2f(r - 24), BEAT * .45, 1.0), B(b + .5), .45, 0, 0)
            pump.add(sawbass(m2f(r - 12), BEAT * .2, .8, 700), B(b + .5), .3, 0, .05)
        if 16 <= b < 30 and b % 2 == 1: dry.add(clap(1.0), B(b), .6, 0, .25)
        if b >= 32:
            if b % 2 == 1: dry.add(clap(1.2), B(b), .75, 0, .3); dry.add(snare(.8), B(b), .4, 0, .2)
            if b % 2 == 0:
                for m in chord(r, q) + [r + 12, r + 19]:
                    pump.add(supersaw(m2f(m + 12), BEAT * 2, 1.0, 6000), B(b), .55, ((m % 5) - 2) / 2.5, .4)
            # the lead hook in the drop
    hook = [(0, 76, 1), (1, 74, .5), (1.5, 72, .5), (2, 76, 1.5), (3.5, 79, .5), (4, 77, 1), (5, 76, .5), (5.5, 74, .5), (6, 72, 2)]
    for rep in (0,):
        for b, m, ln in hook: pump.add(supersaw(m2f(m + 12), BEAT * ln * .9, 1.0, 7000), B(32 + rep * 8 + b), .5, .1, .4)
    # the build: a snare roll that speeds up, a riser, and the kick drops out for the last two beats
    x = 24.0
    while x < 32:
        step = .5 if x < 28 else (.25 if x < 30 else .125); v = .3 + .7 * (x - 24) / 8
        dry.add(snare(v, 200 + (x - 24) * 25), B(x), .55, 0, .25); x += step
    dry.add(riser(B(8)), B(24), .8, 0, .2)
    dry.add(impact(1.0), B(32), .9, 0, .3); dry.add(crash(1.0, 2.6), B(32), .7, 0, .3)
    for wk in (0, 12, 32 - 32):
        pass
    dry.add(crash(.6, 2.0), B(8), .45, .3, .3); dry.add(crash(.6, 2.0), B(16), .45, -.3, .3)
    # he points at you: one huge chord, an impact, and it rings into the loop
    for m in (45, 57, 60, 64, 69, 72, 76):
        pump.add(supersaw(m2f(m), 2.6, 1.0, 5000, .005, 1.2), POINT, .6, ((m % 5) - 2) / 2.5, .6)
    dry.add(impact(1.2), POINT, 1.0, 0, .4); dry.add(crash(1.0, 3.0), POINT, .8, 0, .4); dry.add(kick(1.0), POINT, 1.0, 0, .05)
    dry.add(sub(m2f(33), 2.2, 1.0), POINT, .8, 0, 0)
    # sidechain: duck the pump bus after every kick
    n = pump.n; t = np.arange(n) / SR; g = np.ones(n)
    for kt in kicks:
        i = int(kt * SR); j = min(n, i + int(BEAT * SR)); tt = t[i:j] - kt; g[i:j] = np.minimum(g[i:j], 1 - .75 * np.exp(-tt / .09) * (tt < BEAT))
    pmix = (pump.dry + convolve(pump.wet, room(1.8, .03, 6000))[:n] * .8) * g[:, None]
    # filter the music bus closed at the start and open it over the build
    pmix = lowpass_sweep(pmix, lambda tt: np.where(tt < B(32), 900 * 2 ** (np.clip(tt / B(32), 0, 1) * 4.5), 20000))
    mix = pmix + dry.dry + convolve(dry.wet, room(1.2, .015, 7000))[:n] * .6
    write_wav(path, wrap(mix))


# ---------------------------------------------------------------- progressive rock
def rock(path):
    D = Desk(LOOP + 4)
    E = 40                                                # low E string, midi 40
    prog = [40, 36, 43, 38]                               # Em C G D (power chords)
    pw = lambda r: [m2f(r), m2f(r + 7), m2f(r + 12)]
    # 0-8: clean guitar arpeggio with an echo
    arp = [52, 59, 64, 67, 71, 67, 64, 59]
    for b in range(8):
        r = prog[(b // 2) % 4]
        for k in range(2):
            m = arp[(b * 2 + k) % 8] + (r - 40)
            for e, g in ((0, .5), (.75, .22), (1.5, .1)): D.add(pluck(m2f(m), BEAT * .5, .8, .25), B(b + k / 2 + e), .9 * g / .5, (.3, -.3)[k] * (1 if e == 0 else -1), .3)
    # drums
    for b in range(8, 40):
        D.add(kick(1.0, 120, 50), B(b), .75, 0, .05)
        if b % 2 == 1: D.add(snare(1.1, 190), B(b), .75, 0, .3)
        for k in (0, .5): D.add(hat(.8 if k else 1.0), B(b + k), .35, .3, .05)
        if b >= 24 and b % 4 == 3: D.add(kick(.8), B(b + .5), .6, 0, .05)
    for b in (8, 16, 24, 32): D.add(crash(.9, 2.4), B(b), .55, (-.3, .3)[b % 16 == 0], .3)
    # 8-24: palm-muted eighths, bass locked to them; 16-24 add open power chords on the downbeats
    for b in range(8, 24):
        r = prog[(b // 2) % 4]
        for k in (0, .5): D.add(guitar(pw(r), BEAT * .45, .9, True), B(b + k), .6, -.6, .1); D.add(guitar(pw(r), BEAT * .45, .9, True), B(b + k) + .012, .6, .6, .1)
        D.add(bass(m2f(r - 12 + 12 * 0), BEAT * .45, 1.0, .7), B(b), .45, 0, 0); D.add(bass(m2f(r - 12), BEAT * .45, .8, .7), B(b + .5), .45, 0, 0)
        if b >= 16 and b % 2 == 0: D.add(guitar(pw(r + 12), BEAT * 1.8, .7), B(b), .35, 0, .25)
    # 24-32: the prog riff, accents grouped 3+3+2 against the beat, with tom fills
    for bar in range(2):
        for rep in range(2):
            base = 24 + bar * 4 + rep * 2
            r = (40, 43)[rep] if bar == 0 else (45, 47)[rep]
            for k, acc in enumerate([1, 0, 0, 1, 0, 0, 1, 0]):
                v = 1.0 if acc else .75; dur = BEAT * (.45 if not acc else .9)
                D.add(guitar(pw(r), dur, v, not acc), B(base + k / 4 * 2 / 2) if False else B(base + k * .25), .6, -.6, .12)
                D.add(guitar(pw(r), dur, v, not acc), B(base + k * .25) + .012, .6, .6, .12)
                D.add(bass(m2f(r - 12), BEAT * .22, v, .7), B(base + k * .25), .6, 0, 0)
                if acc: D.add(snare(.7), B(base + k * .25), .35, 0, .2)
    for k, f in enumerate((200, 170, 140, 115, 95, 80, 70, 62)): D.add(tom(1.0, f), B(31 + k / 8), .7, .5 - k / 7, .25)
    # 32-40: the chorus, wide open power chords and a lead guitar melody
    chorus = [40, 36, 43, 38]
    for b in range(32, 40):
        r = chorus[((b - 32) // 2) % 4]
        if b % 2 == 0:
            D.add(guitar(pw(r + 12), BEAT * 1.9, 1.0), B(b), .5, -.6, .3); D.add(guitar(pw(r + 12), BEAT * 1.9, 1.0), B(b) + .014, .5, .6, .3)
        for k in (0, .5): D.add(bass(m2f(r - 12 + (12 if k else 0)), BEAT * .45, 1.0, .7), B(b + k), .6, 0, 0)
    lead = [(32, 71, 1.5, 2), (33.5, 74, .5, 0), (34, 76, 1, 0), (35, 74, .5, 0), (35.5, 71, .5, 0), (36, 79, 1.5, 0), (37.5, 78, .5, 0), (38, 76, 1, 0), (39, 78, 1, 2)]
    for b, m, ln, bend in lead: D.add(gtr_lead(m2f(m) / 2 ** (bend / 12), BEAT * ln * .95, 1.0, bend), B(b), .45, .15, .45)
    # he points at you: a huge E chord rings out, kick and crash, then fades into the loop
    for d in (0, .015, .03): D.add(guitar(pw(40) + [m2f(55), m2f(59)], 2.8, 1.0), POINT + d, .45, (-.6, .6, 0)[int(d / .015)], .4)
    D.add(bass(m2f(28), 2.4, 1.0, .3), POINT, .8, 0, 0); D.add(kick(1.0), POINT, 1.0, 0, .05); D.add(crash(1.0, 3.0), POINT, .8, -.2, .4); D.add(crash(.9, 3.0, .3), POINT, .6, .3, .4)
    D.add(snare(1.0), POINT, .8, 0, .4); D.add(timpani(m2f(40), 1.0, 2.0), POINT, .7, 0, .3)
    mix = D.dry + convolve(D.wet, room(1.4, .02, 6500))[:D.n] * .7
    write_wav(path, wrap(mix))


if __name__ == '__main__':
    {'edm': edm, 'rock': rock}[sys.argv[1]](sys.argv[2])
