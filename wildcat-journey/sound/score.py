"""The Wildcat's Journey: original score and sound effects, written as code.

    python3 sound/score.py [out_dir]      ->  out_dir/film.wav, mix.wav, music.wav, effects.wav  (48 kHz, 24-bit stereo)

Each scene has its own short cue, in its own style, built on one eight-bar tune (THEME) that opens the film and comes
back in full at graduation. Every cue sits on a beat grid that is pinned to the film's own clock (timeline.py), so the
hits land on the picture: the word clicking into place, the field goal, the beam landing, liftoff.
After any change to the film's timing, refresh timeline.json and run this again."""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import *          # noqa: F401,F403  (the instruments)
import sfx as X
from timeline import E, START, END, TOTAL, ORDER, ft

_PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def nn(name):
    """note name to MIDI number: 'F#5', 'Bb3'"""
    p = _PC[name[0]]; i = 1
    while name[i] in '#b': p += 1 if name[i] == '#' else -1; i += 1
    return 12 * (int(name[i:]) + 1) + p


def hz(p):
    return m2f(nn(p) if isinstance(p, str) else p)


class Grid:
    """beats to film seconds. Grid(t0, beat) is a steady tempo; Grid([(beat, time), ...]) bends between anchors."""
    def __init__(self, a, beat=None):
        self.pts = [(0, a), (1000, a + 1000 * beat)] if beat is not None else list(a)
        self.b = [p[0] for p in self.pts]; self.t = [p[1] for p in self.pts]

    def __call__(self, b):
        if b >= self.b[-1]:      # past the last anchor: keep the last tempo
            return self.t[-1] + (b - self.b[-1]) * (self.t[-1] - self.t[-2]) / (self.b[-1] - self.b[-2])
        return float(np.interp(b, self.b, self.t))


LEN = TOTAL + 3
M, S = Desk(LEN), Desk(LEN)          # two mixing desks: music and effects


def play(inst, t, p, dur, vel=1.0, gain=1.0, pan=0.0, send=.2, desk=None, **kw):
    (desk or M).add(inst(hz(p), dur, vel, **kw), t, gain, pan, send)


def put(sig, t, gain=1.0, pan=0.0, send=.12, desk=None):
    (desk or S).add(sig, t, gain, pan, send)


def steer(sig, t, gain, pans, send=.12, desk=None):
    """add a sound whose place in the stereo picture follows `pans` (a list of pan values spread evenly over the sound)"""
    d = desk or S; i = int(round(t * SR)); j = min(d.n, i + len(sig)); s = sig[:j - i] * gain
    a = (np.interp(np.arange(len(s)), np.linspace(0, len(sig) - 1, len(pans)), pans) + 1) * np.pi / 4; l, r = np.cos(a) * 1.414, np.sin(a) * 1.414
    d.dry[i:j, 0] += s * l; d.dry[i:j, 1] += s * r; d.wet[i:j, 0] += s * l * send; d.wet[i:j, 1] += s * r * send


def sweep(sig, t, gain=1.0, p0=-.7, p1=.7, send=.12, desk=None):
    """add a sound that moves across the stereo picture from p0 to p1"""
    d = desk or S; i = int(round(t * SR)); j = min(d.n, i + len(sig)); s = sig[:j - i] * gain
    a = (np.linspace(p0, p1, len(s)) + 1) * np.pi / 4; l, r = np.cos(a) * 1.414, np.sin(a) * 1.414
    d.dry[i:j, 0] += s * l; d.dry[i:j, 1] += s * r; d.wet[i:j, 0] += s * l * send; d.wet[i:j, 1] += s * r * send


def seq(inst, g, notes, gain=1.0, pan=0.0, send=.2, vel=1.0, leg=.95, up=0, **kw):
    """play a line: notes are (beat, pitch, beats long[, loudness])"""
    for nt in notes:
        b, p, ln = nt[:3]; v = nt[3] if len(nt) > 3 else 1.0
        play(inst, g(b), nn(p) + up, (g(b + ln) - g(b)) * leg, vel * v, gain, pan, send, **kw)


def chord(inst, t, ps, dur, vel=1.0, gain=1.0, pan=0.0, send=.2, spread=.0, strum=0.0, **kw):
    for i, p in enumerate(ps):
        play(inst, t + i * strum, p, dur, vel, gain, pan + (i - (len(ps) - 1) / 2) * spread, send, **kw)


def sparkle(t, dur, lo, hi, n, gain=.3, seed=1, up=None):
    """a shower of tiny bells between two pitches"""
    rng = np.random.default_rng(seed); a, b = nn(lo), nn(hi); sc = [m for m in range(a, b + 1) if (m % 12) in (0, 2, 4, 7, 9)]
    for i in range(n):
        k = i / max(1, n - 1); m = sc[int(k * (len(sc) - 1))] if up else sc[int(rng.integers(0, len(sc)))]
        M.add(glock(m2f(m), .1, .5 + .5 * rng.random(), .5), t + k * dur + rng.random() * .02, gain, rng.random() * 1.4 - .7, .35)


# The tune. D major, four beats to the bar: | D | G | Bm | A | D | G | A7 | D |
THEME = [(0, 'D5', 1), (1, 'F#5', 1), (2, 'A5', 2), (4, 'G5', 1), (5, 'F#5', .5), (5.5, 'E5', .5), (6, 'D5', 2),
         (8, 'B4', 1), (9, 'D5', 1), (10, 'F#5', 2), (12, 'E5', 1), (13, 'C#5', 1), (14, 'A4', 2),
         (16, 'D5', 1), (17, 'F#5', 1), (18, 'A5', 2), (20, 'B5', 1), (21, 'A5', 1), (22, 'G5', 2),
         (24, 'A5', 1), (25, 'G5', .5), (25.5, 'F#5', .5), (26, 'E5', 1), (27, 'C#5', 1), (28, 'D5', 4)]
CH = {'D': ['D4', 'F#4', 'A4'], 'G': ['D4', 'G4', 'B4'], 'Bm': ['D4', 'F#4', 'B4'], 'A': ['C#4', 'E4', 'A4'], 'A7': ['C#4', 'E4', 'G4', 'A4'],
      'C': ['C4', 'E4', 'G4'], 'F': ['C4', 'F4', 'A4'], 'G7': ['B3', 'D4', 'F4', 'G4'], 'Am': ['C4', 'E4', 'A4'], 'Em': ['B3', 'E4', 'G4'],
      'Bb': ['Bb3', 'D4', 'F4'], 'Eb': ['Bb3', 'Eb4', 'G4'], 'Fmaj': ['A3', 'C4', 'F4']}


# ---------------------------------------------------------------------------------------------- the wipes between scenes
CHIME = {'hall': ['C6', 'E6', 'G6'], 'w1': ['A5', 'C6', 'E6'], 'w2': ['Bb5', 'D6', 'F6'], 'w3': ['C6', 'E6', 'G6'], 'w4': ['A5', 'C6', 'E6'],
         'w5': ['C6', 'Eb6', 'G6'], 'w6': ['E6', 'G6', 'B6'], 'w7': ['A5', 'D6', 'E6'], 'grad': ['D6', 'F#6', 'A6'], 'arrive': ['D6', 'F#6', 'A6']}


UNDER = {'hall': ['C3', 'G3', 'E4'], 'w1': ['A2', 'E3', 'C4'], 'w2': ['Bb2', 'F3', 'D4'], 'w3': ['C3', 'G3', 'E4'], 'w4': ['A2', 'E3', 'C4'],
         'w5': ['C3', 'G3', 'Eb4'], 'w6': ['E3', 'B3', 'G4'], 'w7': ['A2', 'E3', 'D4'], 'grad': ['A2', 'E3', 'C#4']}


def wipes(loop=False):
    """each wipe: air in, three bells in the key of the scene to come over a soft held chord, a rise, air out.
    loop=True plays only the extra wipe that carries the end of the film back to its start on the looping page."""
    for sid in (['arrive'] if loop else ORDER[1:]):
        B = START[sid] if sid != 'arrive' else TOTAL
        sweep(X.whoosh(.6, 300, 2400, 1.0, seed=7, peak=.62), B - 1.52, .8, -.8, .6, .2)
        for i, p in enumerate(CHIME[sid]):
            play(glock, B - .92 + i * .13, p, .3, .8, .34, -.3 + .3 * i, .4)
        play(bell, B - .92 + .26, CHIME[sid][2], .4, .6, .13, .2, .45)
        if sid == 'arrive': continue                                   # the loop back to the start: the film opens without a wipe
        for i, p in enumerate(UNDER[sid]): play(pad, B - 1.0, p, 1.75, .8, .13, (i - 1) * .4, .35, bright=1500, att=.45, rel=.5)
        if sid not in ('grad', 'w7'): M.add(swell(.85, .6), B + 1.0 - .85, .5, 0, .25)
        sweep(X.whoosh(.55, 2200, 350, 1.0, seed=9, peak=.38), B + .98, .6, -.4, .8, .2)


# ---------------------------------------------------------------------------------------------- arrival: the tune, light and bouncy
def arrive():
    e = E['arrive']; g = Grid(.25, .5)
    # morning: birds, the bus pulling away
    put(X.birds(4.6, 1.0, seed=2), .15, .7, -.45, .3); put(X.birds(3.2, .8, seed=5), 2.0, .55, .5, .3)
    put(X.puff(1.0, .45, 2500, 8000, 2), .42, .28, -.2)
    n = int(6.5 * SR); t = np.arange(n) / SR
    bus = X.engine(6.5, [42, 46, 66, 58, 76, 70, 66, 62, 60, 58], 1.0, .35)[:n] * np.clip(t / .3, 0, 1) * np.clip(1.15 - t / 5.6, 0, 1) ** 1.6
    sweep(bus, e['bus'] - .25, .4, -.1, -.85, .12)
    sparkle(e['title'], .7, 'A5', 'D7', 9, .22, 3, up=1)
    # the tune: bars 1 to 5 as written, then a quick turn home as the doors open
    mel = [n_ for n_ in THEME if n_[0] < 20] + [(20, 'B5', 1), (21, 'G5', 1), (22, 'A5', 1), (23, 'C#6', 1), (24, 'D6', 2)]
    seq(glock, g, mel, .34, .15, .3, leg=1.0); seq(marimba, g, mel, .32, -.15, .22, up=-12)
    seq(epiano, g, [n_ for n_ in mel if n_[0] >= 8], .2, .05, .25)
    chords = ['D', 'G', 'Bm', 'A', 'D']; roots = [('D2', 'A2'), ('G2', 'D3'), ('B2', 'F#2'), ('A2', 'E2'), ('D2', 'A2')]
    for k in range(5):
        b = 4 * k; lv = .7 if k < 2 else 1.0
        for i, p in enumerate(CH[chords[k]]): play(pad, g(b), p, 1.9, .8, .15 * lv, (i - 1) * .3, .3)
        play(bass, g(b), roots[k][0], .45, .9, .55 * lv); play(bass, g(b + 2), roots[k][1], .45, .8, .5 * lv)
        for bb in (1, 3): chord(pizz, g(b + bb), CH[chords[k]], .2, .8, .22 * lv, .1, .25, .25)
    for i, p in enumerate(CH['G']): play(pad, g(20), p, .95, .8, .15, (i - 1) * .3, .3)
    for i, p in enumerate(CH['A7']): play(pad, g(22), p, .95, .85, .15, (i - 1.5) * .25, .3)
    play(bass, g(20), 'G2', .45, .9, .55); play(bass, g(22), 'A2', .45, .9, .55)
    chord(pizz, g(21), CH['G'], .2, .8, .22, .1, .25, .25); chord(pizz, g(23), CH['A7'], .2, .85, .22, .1, .25, .25)
    for b in np.arange(8, 24, .5): M.add(shaker(.9 if b % 1 == 0 else .55), g(b), .5, .35, .1)
    for b in range(9, 24, 2): M.add(snap(.9), g(b), .5, -.25, .2)
    for b in range(16, 24, 2): M.add(kick(.7), g(b), .5, 0, .05)
    # the wave, the happy jump, the doors
    sparkle(e['wave'], .35, 'A6', 'E7', 4, .16, 4, up=1)
    M.add(crash(.55, 1.6), e['jump'], .5, .1, .25); put(X.whoosh(.3, 500, 1800, .8, seed=11), e['jump'] - .12, .5)
    put(X.thud(.5, 70, .2), e['jump'] + .52, .35)
    put(X.door(1.0, 1.0, 1), e['doors'], .5, -.1, .25)
    M.add(swell(1.0, .6), g(24) - 1.0, .6, 0, .2)
    # the lobby: home chord, bells going up
    chord(marimba, g(24), ['D4', 'F#4', 'A4', 'D5'], .8, .9, .3, 0, .25, .2, .012); chord(pizz, g(24), ['D3', 'A3', 'D4', 'F#4'], .5, .9, .26, 0, .25, .2)
    for i, p in enumerate(CH['D'] + ['D5']): play(pad, g(24), p, 1.3, .8, .14, (i - 1.5) * .25, .3)
    play(bass, g(24), 'D2', .9, .95, .6); M.add(crash(.6, 2.0), g(24), .5, -.1, .3); play(bell, g(24), 'D6', .5, .7, .16, .2, .4)
    sparkle(g(24) + .05, .55, 'D6', 'D7', 8, .22, 5, up=1)
    play(bass, g(26), 'D2', .3, .9, .55); chord(pizz, g(26), ['D4', 'F#4', 'A4', 'D5'], .2, .9, .26, 0, .25, .2); M.add(kick(.7), g(26), .5, 0, .05)


# ---------------------------------------------------------------------------------------------- hallway: a cool strut
def hall():
    e = E['hall']; g = Grid(START['hall'] + 1.0, .5)
    walk = ['C2', 'E2', 'G2', 'A2', 'F2', 'A2', 'C3', 'D3', 'G2', 'B2']
    for b, p in enumerate(walk): play(bass, g(b), p, .42, .9, .6, 0, .08, pluck=.3)
    for b in range(1, 10, 2): M.add(snap(1.0), g(b), .55, -.2, .25)
    for b in range(10):
        M.add(hat(.8), g(b), .5, .3, .08); M.add(hat(.45), g(b + .66), .5, .3, .08)
    stabs = [(1.5, 'C'), (3.5, 'C'), (5.5, 'F'), (7.5, 'F')]
    for b, c in stabs: chord(epiano, g(b), CH[c] + [{'C': 'D5', 'F': 'G5'}[c]], .22, .7, .2, .15, .25, .2)
    seq(glock, g, [(.5, 'E5', .5), (1, 'G5', .5), (1.5, 'A5', .5), (2, 'C6', 1.5), (4.5, 'A5', .5), (5, 'C6', .5), (5.5, 'D6', .5), (6, 'F6', 1.5)], .26, .2, .3)
    seq(marimba, g, [(.5, 'E4', .5), (1, 'G4', .5), (1.5, 'A4', .5), (2, 'C5', 1.5), (4.5, 'A4', .5), (5, 'C5', .5), (5.5, 'D5', .5), (6, 'F5', 1.5)], .26, -.2, .2)
    # door one swings open on a glow: a rising run, a question mark of a chord
    put(X.door(1.2, 1.0, 2), e['door'], .45, .35, .25)
    seq(glock, g, [(8, 'G5', .5), (8.5, 'B5', .5), (9, 'D6', .5), (9.5, 'F6', .5), (10, 'G6', 1.5)], .3, .3, .35)
    sweep(X.whoosh(1.3, 500, 3200, .9, seed=13, peak=.8), e['door'] + .1, .45, 0, .5, .3)
    chord(epiano, g(10), ['G3', 'B3', 'D4', 'F4', 'A4'], 1.0, .8, .22, 0, .3, .2, .012); play(bass, g(10), 'G2', .9, .95, .6); play(bell, g(10), 'D6', .4, .6, .14, .3, .4)
    M.add(crash(.45, 1.5, .3), g(10), .45, .2, .3); sparkle(g(10) + .05, .7, 'G5', 'G7', 9, .18, 6, up=1)


# ---------------------------------------------------------------------------------------------- week 1: the machine guesses the next word
def w1():
    e = E['w1']; g = Grid(START['w1'] + 1.0, .4)
    arp = {'Am': ['A3', 'E4', 'A4', 'C5', 'E5', 'C5', 'A4', 'E4'], 'F': ['F3', 'C4', 'F4', 'A4', 'C5', 'A4', 'F4', 'C4'],
           'C': ['C4', 'E4', 'G4', 'C5', 'E5', 'C5', 'G4', 'E4'], 'G': ['G3', 'D4', 'G4', 'B4', 'D5', 'B4', 'G4', 'D4']}
    for k0, c in ((0, 'Am'), (4, 'Am'), (8, 'F'), (12, 'C'), (16, 'G')):
        for i, p in enumerate(arp[c]): play(pluck, g(k0 + i * .5), p, .2, .7 + .3 * (i % 4 == 0), .3, -.5 + (i % 4) * .33, .3)
    for k0, ln, ps in ((0, 8, ['A3', 'C4', 'E4']), (8, 4, ['A3', 'C4', 'F4']), (12, 4, ['G3', 'C4', 'E4']), (16, 7, ['G3', 'B3', 'D4'])):
        for i, p in enumerate(ps): play(pad, g(k0), p, (g(k0 + ln) - g(k0)) * .97, .8, .15, (i - 1) * .35, .35, bright=2200)
    seq(epiano, g, [(0, 'E5', 2), (2, 'A5', 2), (4, 'G5', 2), (6, 'E5', 2), (8, 'F5', 2), (10, 'A5', 2), (12, 'G5', 2), (14, 'E5', 2), (16, 'D5', 1), (17, 'G5', 1), (18, 'B5', 1), (19, 'D6', 1)], .3, .1, .3)
    seq(glock, g, [(8, 'F6', 2), (10, 'A6', 2), (12, 'G6', 2), (14, 'E6', 2)], .14, .3, .35)
    for b, p in ((8, 'F2'), (10, 'F2'), (12, 'C2'), (14, 'C2'), (16, 'G2'), (18, 'G2'), (20, 'G2'), (21, 'G2'), (22, 'G2'), (22.5, 'G2')): play(bass, g(b), p, .5 if b < 20 else .3, .9, .5)
    for b in np.arange(8, 23, .5): M.add(hat(.75 if b % 1 == 0 else .4), g(b), .45, .3, .08)
    for b in (8, 10, 12, 14, 16, 18, 20, 21, 22): M.add(kick(.75), g(b), .5, 0, .04)
    # the word flies home: a run up the scale, a roll, then the ding
    seq(epiano, g, [(20, 'D5', .5), (20.5, 'E5', .5), (21, 'F5', .5), (21.5, 'G5', .5), (22, 'A5', .5), (22.5, 'B5', .5)], .32, .1, .3)
    seq(glock, g, [(20, 'D6', .5), (20.5, 'E6', .5), (21, 'F6', .5), (21.5, 'G6', .5), (22, 'A6', .5), (22.5, 'B6', .5)], .2, .25, .35)
    M.add(roll(g(23) - g(21), .12, .7, 24), g(21), .4, -.1, .15); M.add(swell(g(23) - g(20), .7), g(20), .6, 0, .25)
    hitT = e['land']
    chord(marimba, hitT, ['C4', 'E4', 'G4', 'C5'], .9, 1.0, .32, 0, .25, .25, .008); chord(pizz, hitT, ['C3', 'G3', 'E4'], .5, .9, .25, 0, .2)
    play(bass, hitT, 'C2', .8, 1.0, .6); M.add(crash(.6, 2.0), hitT, .5, .1, .3); M.add(kick(.9), hitT, .55, 0, .05)
    play(bell, hitT, 'C6', .6, 1.0, .34, .1, .45, desk=S); play(bell, hitT + .02, 'G6', .5, .7, .16, .25, .45, desk=S)
    for i, p in enumerate(['G3', 'C4', 'E4']): play(pad, hitT, p, 1.5, .8, .15, (i - 1) * .35, .35, bright=2400)
    sparkle(e['bulb'], .6, 'E6', 'C8', 10, .2, 7, up=1)
    for b, c, r in ((25, 'F', 'F2'), (26, 'G7', 'G2')):
        chord(marimba, g(b), CH[c], .18, .9, .28, 0, .25, .2); play(bass, g(b), r, .25, .9, .55); M.add(kick(.7), g(b), .5, 0, .04); M.add(snap(.9), g(b), .4, -.2, .2)
    chord(marimba, g(27), ['C4', 'E4', 'G4', 'C5'], .6, 1.0, .32, 0, .25, .25); play(bass, g(27), 'C2', .7, 1.0, .6); play(glock, g(27), 'C7', .4, .8, .26, .2, .4)
    M.add(kick(.85), g(27), .55, 0, .05); M.add(crash(.4, 1.4, .2), g(27), .4, -.1, .3)
    # effects: typing, things popping onto the board, tokens streaming to the data centre, the racks thinking
    rng = np.random.default_rng(101); t = e['type0']; k = 0
    while t < e['type1']:
        if rng.random() > .12: put(X.keyclick(.6 + .4 * rng.random(), k), t, .5, -.3 + .1 * rng.random(), .08)
        t += .134 * (1 + .25 * (rng.random() - .5)); k += 1
    for i, (key, p) in enumerate((('step1', 'E5'), ('step2', 'G5'), ('step3', 'A5'), ('step4', 'C6'))): put(X.blip(hz(p), .8, .1, 1.35), e[key], .5, -.3 + .2 * i, .25)
    put(X.blip(420, .9, .12, 1.8), e['bubble'], .5, -.2, .2)
    sweep(X.whoosh(1.3, 700, 3000, .7, seed=15, peak=.5), e['tokens'], .4, -.4, .6, .25)
    for i in range(22):
        tt = e['tokens'] + .1 + i * .1; play(pluck, tt, ['A5', 'C6', 'E6', 'G6', 'A6'][int(rng.integers(0, 5))], .08, .5 + .4 * rng.random(), .14, -.5 + i / 21 * 1.1, .35, desk=S)
    t = e['think0']
    while t < e['fly'] + .9:
        put(X.blip(hz(['E6', 'G6', 'A6', 'C7', 'D7', 'E7'][int(rng.integers(0, 6))]), .5 + .5 * rng.random(), .045, 1.0), t, .13, .35 + .5 * rng.random(), .3); t += .07 + rng.random() * .1
    put(X.blip(500, .8, .11, 1.6), e['chart'], .45, .45, .2)
    put(X.glide(320, 980, .75, .6, .6, .2), e['bars'], .28, .5, .2); put(X.blip(700, .5, .07, 1.3), e['bars'] + .22, .3, .5); put(X.blip(800, .4, .06, 1.3), e['bars'] + .43, .3, .5)
    sweep(X.whoosh(e['land'] - e['fly'], 500, 4200, 1.0, seed=17, peak=.85), e['fly'], .55, .6, -.2, .3)


# ---------------------------------------------------------------------------------------------- week 2: drumline, then the kick is good
def w2():
    e = E['w2']; beat = .651
    g = Grid([(0, e['check1'] - 4 * beat), (4, e['check1']), (5, e['check2']), (6, e['check3']), (7, e['check4']), (8, e['check5']), (12, e['kick'])])     # the drumline follows the picture
    put(X.crowd(END['w2'] - START['w2'] - 2.6, .5, 1.0, 21, 0, .2), START['w2'] + 1.0, .28, 0, .3)      # the stadium murmurs
    pat = [1, 0, .35, .35, .9, 0, .35, .35, .9, .35, .8, .35, 1, 0, .9, 0]
    for bar, lv in ((0, 1.0), (4, .85)):
        for i, v in enumerate(pat):
            if v: M.add(snare(v, 200, .8), g(bar + i * .25), .42 * lv, .15, .12)
        for b in (0, 2): M.add(bassdrum(.9), g(bar + b), .6, -.1, .08)
    play(tuba, g(0), 'Bb1', .5, .9, .5); play(tuba, g(0), 'Bb2', .5, .7, .3); play(tuba, g(2), 'F2', .5, .9, .5)
    for k_ in ('route1', 'route2', 'route3'): sweep(X.whoosh(.6, 1400, 4200, .8, seed=19, peak=.5), e[k_], .32, -.2, .3, .2)
    # five checks: C, R, A, F, T go up the scale, do re mi fa sol
    for i, (lo, hi_) in enumerate((('Bb3', 'Bb4'), ('C4', 'C5'), ('D4', 'D5'), ('Eb4', 'Eb5'), ('F4', 'F5'))):
        t = e['check%d' % (i + 1)]
        play(brass, t, lo, .3, .8, .3, -.2, .22); play(brass, t, hi_, .3, .85, .28, .2, .22); play(glock, t, nn(hi_) + 12, .2, .8, .22, .3, .35)
        put(woodblock(.9, 1300), t, .4, .3, .2); play(tuba, t, ['Bb1', 'C2', 'D2', 'Eb2', 'F2'][i], .4, .9, .5); play(tuba, t, ['Bb2', 'C3', 'D3', 'Eb3', 'F3'][i], .4, .6, .28)
    chord(brass, e['check5'], ['A3', 'C4', 'A4'], .5, .85, .2, 0, .25, .25); M.add(bassdrum(.9), e['check5'], .6, -.1, .08); M.add(crash(.4, 1.4, .2), e['check5'], .4, .2, .3)
    # the run-up: whistle, a roll that grows, the thump of the kick
    put(X.reftweet(.42, 1.0), e['cut_run'] - .1, .6, .1, .3)
    M.add(roll(e['kick'] - g(9), .14, .95, 26, 200), g(9), .5, .15, .12)
    for b in (9, 10, 11): M.add(bassdrum(.6 + .1 * (b - 9)), g(b), .55, -.1, .08); play(tuba, g(b), 'F2', .35, .8, .45)
    seq(brass, g, [(11, 'F4', .33), (11.33, 'G4', .33), (11.67, 'A4', .33)], .26, 0, .22, leg=.8)
    put(X.thud(1.0, 75, .28, .6), e['kick'], .42, .2, .1); M.add(bassdrum(1.0), e['kick'], .6, 0, .1); put(X.popper(.7, 2), e['kick'], .3, .2, .1)
    # the ball hangs in the air
    fl = e['good'] - e['kick']
    sweep(X.whistle([650, 1350, 1500, 1420], fl, .8, .1), e['kick'] + .03, .2, .1, .7, .3); M.add(swell(fl, .9), e['kick'], .7, 0, .25)
    tt = e['kick'] + .25
    while tt < e['good'] - .04:
        k = (tt - e['kick']) / fl; M.add(timpani(hz('F2'), .25 + .6 * k, .5), tt, .45, -.2, .2); tt += .1
    # IT'S GOOD: the band, the crowd
    gd = Grid(e['good'], beat)
    for b, c, r, top in ((0, 'Bb', 'Bb1', None), (1, 'Eb', 'Eb2', None), (2, 'Fmaj', 'F2', None), (3, 'Bb', 'Bb1', 'Bb4')):
        ln = .55 if b < 3 else 1.3
        chord(brass, gd(b), CH[c] + ([top] if top else []), ln * beat * 1.4 if b == 3 else ln * beat, .95, .2, 0, .25, .3)
        play(tuba, gd(b), r, ln * beat, 1.0, .55); play(tuba, gd(b), nn(r) + 12, ln * beat, .7, .3)
        M.add(bassdrum(1.0), gd(b), .65, -.1, .08)
    seq(brass, gd, [(0, 'D5', .5), (.5, 'F5', .5), (1, 'G5', .5), (1.5, 'Bb5', .5), (2, 'A5', .5), (2.5, 'F5', .25), (2.75, 'A5', .25), (3, 'Bb5', 1.8)], .3, .15, .28, leg=.9)
    seq(glock, gd, [(0, 'D6', .5), (.5, 'F6', .5), (1, 'G6', .5), (1.5, 'Bb6', .5), (2, 'A6', .5), (3, 'Bb6', 1.5)], .2, .3, .35)
    for b in np.arange(0, 3, .5): M.add(snare(.9 if b % 1 == 0 else .6, 200, .8), gd(b), .42, .15, .12)
    M.add(snare(.5, 200, .8), gd(3) - .05, .4, .15, .12); M.add(snare(1.0, 200, .9), gd(3), .45, .15, .12)
    M.add(crash(.8, 2.4), gd(0), .5, -.15, .3); M.add(crash(.7, 2.2), gd(3), .5, .15, .3)
    put(X.crowd(3.4, 1.0, .12, 23, 9, .6), e['good'] - .05, .75, 0, .3)
    for i in range(3): put(X.popper(.8, i), e['good'] + .08 + i * .13, .3, -.5 + i * .5, .2)
    put(X.thud(.5, 90, .2, .4), e['lands'], .3, .6, .2)


# ---------------------------------------------------------------------------------------------- week 3: toy bricks, xylophone and tuba
def w3():
    e = E['w3']; b1 = (e['land4'] - e['land1']) / 6
    g = Grid([(0, e['land1'] - 2 * b1), (8, e['land4']), (16, e['land5']), (24, e['land5'] + (e['land5'] - e['land4']))])
    pah = lambda b, c, lv=1.0: chord(marimba, g(b), CH[c], .15, .8, .2 * lv, .1, .2, .25)
    oom = lambda b, p, lv=1.0: (play(tuba, g(b), p, .3, .9, .5 * lv), play(tuba, g(b), nn(p) + 12, .3, .6, .25 * lv))
    oom(0, 'C2'); pah(1, 'C'); put(woodblock(.8, 1100), g(0), .4, -.3, .2); put(woodblock(.7, 820), g(1), .4, .3, .2)
    # four bricks land: do, mi, sol, do
    for i, (p, bassn, c) in enumerate((('C5', 'C2', 'C'), ('E5', 'G2', 'C'), ('G5', 'C2', 'G7'), ('C6', 'C2', 'C'))):
        t = e['land%d' % (i + 1)]; b = 2 + 2 * i
        put(X.tok(380 + 60 * i, 1.0), t, .6, .25, .2); put(X.tok(420 + 60 * i, .6), t + .27, .3, .25, .2); put(X.tok(440 + 60 * i, .4), t + .405, .18, .25, .2)
        put(X.puff(.8, .25, 400, 2500, i), t + .02, .3, .25, .2)
        play(xylo, t, p, .3, 1.0, .42, .2, .3); play(marimba, t, nn(p) - 12, .4, .9, .3, .1, .25); oom(b, bassn)
        if i < 3: pah(b + 1, c)
        for q in (b + .5, b + 1.5): put(woodblock(.5, 1100), g(q), .3, -.35, .2)
    play(glock, e['land4'], 'C7', .4, .8, .22, .3, .4)
    # the Wildcat carries the fifth brick over
    seq(xylo, g, [(9, 'E5', .5), (9.5, 'G5', .5), (10, 'B5', 1), (11, 'D5', .5), (11.5, 'F5', .5), (12, 'E5', 1)], .38, .2, .3)
    seq(marimba, g, [(9, 'E4', .5), (9.5, 'G4', .5), (10, 'B4', 1), (11, 'D4', .5), (11.5, 'F4', .5), (12, 'E4', 1)], .26, -.1, .25)
    pah(9, 'C'); oom(10, 'G2'); pah(11, 'G7'); oom(12, 'C2'); pah(12, 'C', 1.2); oom(13, 'F2'); chord(marimba, g(13), CH['F'], .15, .8, .22, .1, .2, .25)
    for q in np.arange(8.5, 12, 1): put(woodblock(.5, 1100), g(q), .3, -.35, .2)
    # wind up, toss (slide whistle), and it lands: ta-da
    M.add(roll(g(14) - g(12.2), .1, .5, 24), g(12.2), .35, -.1, .15)
    put(X.whistle([520, 1500, 1750, 1500, 820], e['land5'] - e['toss'] + .04, .9, .1), e['toss'] - .02, .3, .1, .3)
    tt = e['toss']
    while tt < e['land5'] - .05:
        for p in ('B4', 'D5', 'F5'): play(marimba, tt, p, .08, .5 + .4 * (tt - e['toss']) / (e['land5'] - e['toss']), .14, .1, .25)
        tt += .1
    t = e['land5']
    put(X.tok(620, 1.0), t, .65, .25, .2); put(X.puff(.9, .3, 400, 2500, 5), t, .3, .25, .2)
    chord(marimba, t, ['C4', 'E4', 'G4', 'C5'], .8, 1.0, .32, 0, .25, .25, .008); play(xylo, t, 'C6', .4, 1.0, .42, .2, .3); oom(16, 'C2', 1.2)
    M.add(bassdrum(.9), t, .55, 0, .08); M.add(crash(.6, 2.0), t, .5, .1, .3); play(bell, t, 'C6', .5, .8, .22, .1, .45)
    seq(glock, Grid(t + .03, .07), [(0, 'E6', 1), (1, 'G6', 1), (2, 'C7', 1), (3, 'E7', 3)], .24, .3, .4)
    sparkle(t + .25, 1.0, 'C6', 'C8', 12, .16, 9)
    put(X.blip(600, .8, .1, 1.5), e['sign'], .4, .3, .2); play(glock, e['sign'], 'G6', .3, .8, .2, .3, .4)
    # a little tag to finish: sol sol la ti DO
    seq(xylo, g, [(18, 'G5', .5), (18.5, 'G5', .5), (19, 'A5', 1), (20, 'B5', 1), (22, 'C6', 1.5)], .4, .2, .3)
    seq(marimba, g, [(18, 'G4', .5), (18.5, 'G4', .5), (19, 'A4', 1), (20, 'B4', 1), (22, 'C5', 1.5)], .28, -.1, .25)
    oom(18, 'G2'); pah(19, 'G7'); oom(20, 'G2'); pah(21, 'G7')
    chord(marimba, g(22), ['C4', 'E4', 'G4'], .5, 1.0, .28, 0, .25, .25); oom(22, 'C2', 1.2); M.add(bassdrum(.9), g(22), .55, 0, .08); M.add(crash(.45, 1.5, .2), g(22), .45, -.1, .3)
    play(glock, g(22), 'C7', .4, .8, .24, .3, .4)


# ---------------------------------------------------------------------------------------------- week 4: the neon garage
def w4():
    e = E['w4']; beat = (e['hood'] - (START['w4'] + 1.0)) / 10; g = Grid(START['w4'] + 1.0, beat)
    prog = [(0, 4, 'A2', ['A3', 'C4', 'E4'], ['A4', 'C5', 'E5', 'A5']), (4, 4, 'F2', ['A3', 'C4', 'F4'], ['A4', 'C5', 'F5', 'A5']), (8, 2, 'G2', ['G3', 'B3', 'D4'], ['G4', 'B4', 'D5', 'G5']),
            (10, 2, 'A2', ['A3', 'C4', 'E4'], ['A4', 'C5', 'E5', 'A5']), (12, 2, 'F2', ['A3', 'C4', 'F4'], ['A4', 'C5', 'F5', 'A5']), (14, 2, 'G2', ['G3', 'B3', 'D4'], ['G4', 'B4', 'D5', 'G5'])]
    for b0, ln, root, tri, ar in prog:
        for i, p in enumerate(tri): play(pad, g(b0), p, (g(b0 + ln) - g(b0)) * .98, .85, .17, (i - 1) * .4, .35, bright=2600)
        for q in np.arange(b0, b0 + ln, .5): play(sawbass, g(q), root, beat * .42, .9 if q % 1 == 0 else .7, .42, 0, .03, cut=700 if b0 < 10 else 1000)
        for q in np.arange(b0, b0 + ln, .25): play(pluck, g(q), ar[int(round(q * 4)) % 4], .1, .6, .13 if b0 < 10 else .17, -.6 + (int(round(q * 4)) % 4) * .4, .35)
    for b in np.arange(0, 16, .5): M.add(hat(.8 if b % 1 == 0 else .45, open_=(b % 4 == 3.5)), g(b), .42, .3, .08)
    for b in (0, 2, 4, 6, 8): M.add(kick(.85), g(b), .58, 0, .04)
    for b in range(10, 16): M.add(kick(.9), g(b), .6, 0, .04)
    for b in (1, 3, 5, 7, 11, 13, 15):
        M.add(snare(.9, 170, 1.1), g(b), .42, -.1, .3); M.add(X.puff(.8, .22, 700, 5000, 3), g(b), .28, -.1, .3)
    for i, q in enumerate((9, 9.25, 9.5, 9.75)): M.add(tom(.8, 170 - i * 22), g(q), .45, -.4 + i * .27, .2)
    M.add(crash(.7, 2.2), g(10), .5, .15, .3)
    # the drop: the tune's first three notes, in the minor
    ld = [(10, 'A4', 1), (11, 'C5', 1), (12, 'E5', 2), (14, 'D5', 1), (15, 'G5', 1), (16, 'A5', 2.4)]
    seq(lead, g, ld, .36, .1, .32); seq(glock, g, ld, .12, .3, .35, up=12)
    for i, p in enumerate(['A3', 'C4', 'E4', 'A4']): play(pad, g(16), p, 1.6, .9, .17, (i - 1.5) * .3, .35, bright=2600)
    play(sawbass, g(16), 'A2', 1.2, 1.0, .45, 0, .03, cut=1000); M.add(kick(1.0), g(16), .6, 0, .04); M.add(crash(.7, 2.2), g(16), .5, -.15, .3)
    # effects: the ratchet, sparks, screens lighting, hood, lights, engine, the robot
    for a, z in ((e['wr1a'], e['wr1b']), (e['wr2a'], e['wr2b'])):
        t = a + .05
        while t < z - .15:
            put(X.ratchet(.24, 34, 1.0, int(t * 10)), t, .55, -.15, .15); put(X.sizzle(.3, .8, int(t * 7), 50), t + .05, .3, -.05, .2); t += .62
    for key, ps in (('holoA', ['A5', 'E6']), ('holoB', ['C6', 'G6'])):
        for i, p in enumerate(ps): play(bell, e[key] + i * .07, p, .4, .8, .2, -.5 if key == 'holoA' else .5, .45, desk=S)
        put(X.blip(900, .6, .08, 1.4), e[key], .3, -.5 if key == 'holoA' else .5, .2)
    sweep(X.whoosh(e['hood'] - e['hood0'], 1500, 300, .9, seed=23, peak=.7), e['hood0'], .4, .1, .1, .2)
    put(X.thud(1.0, 68, .3, .7), e['hood'], .4, .05, .15); put(X.clang(.5, 230, .35), e['hood'], .45, .05, .2)
    put(X.zap(1.0), e['lights'], .4, -.2, .25)
    # the getaway: the engine catches, the door winds up, the tyres spin, and it is gone down the street
    f4 = lambda st: ft('w4', st)                         # a moment of the scene's story -> film seconds
    fit = lambda x, n: np.pad(x[:n], (0, max(0, n - len(x))))
    t0 = e['rev0']; n = int((e['away'] - t0) * SR); t = t0 + np.arange(n) / SR
    key = lambda ks, tt=None: np.interp(t if tt is None else tt, [f4(a) for a, _ in ks], [b for _, b in ks])
    away = key([(4.15, 0), (6.2, 0), (6.5, 13), (6.8, 17), (7.3, 33), (7.8, 48), (8.2, 60)])                 # how fast it is leaving us, m/s
    far = key([(4.15, 8.8), (6.3, 8.6), (6.5, 11), (6.8, 15.7), (7.2, 25.4), (7.8, 49), (8.2, 70)])            # how far away it is, m
    revs = key([(4.15, 40), (4.22, 80), (4.33, 50), (4.6, 48), (4.71, 94), (4.84, 56), (4.92, 62), (5.12, 150), (5.3, 170), (5.37, 126), (5.9, 178), (5.96, 122),
                (6.74, 174), (6.8, 132), (7.5, 182), (8.2, 172)]) * 343 / (343 + away)                          # two gear changes, and the pitch sags as it pulls away
    loud = key([(4.15, 0), (4.2, .55), (4.33, .36), (4.6, .32), (4.71, .56), (4.84, .36), (4.92, .45), (5.12, .9), (5.3, 1), (8.2, 1)]) * 8.6 / far * np.clip((e['away'] - t) / .5, 0, 1)
    eng = fit(X.engine(n / SR, revs, 1.0, .3), n); near = np.clip(1.25 - far / 34, .12, 1)                  # the further off, the duller
    steer((eng * near + filt(eng, hi=650) * 1.3 * (1 - near)) * loud, t0, .55, key([(4.15, .25), (5.3, .25), (5.9, .05), (6.3, -.3), (6.8, -.5), (8.2, -.58)]), .14)
    put(X.rollup(e['door1'] - e['door0'], 1.0), e['door0'], .5, -.5, .25)
    for a, z, fa, fz, sd, ks, pk in ((4.92, 5.95, 1050, 1420, 5, [(4.92, 0), (5.02, .45), (5.3, .85), (5.38, 1), (5.62, .5), (5.95, 0)], [(4.92, .25), (5.3, .25), (5.95, .02)]),
                                     (6.02, 6.72, 1500, 1240, 6, [(6.02, 0), (6.25, .5), (6.5, .42), (6.72, 0)], [(6.02, -.02), (6.72, -.45)])):
        m = int((f4(z) - f4(a)) * SR); tb = f4(a) + np.arange(m) / SR                                       # wheelspin on the turntable, then the tail sliding wide
        steer(fit(X.screech(m / SR, fa, fz, 1.0, sd), m) * key(ks, tb), f4(a), .5, key(pk, tb), .2)
    put(X.backfire(.8, 1), e['go'] - .02, .45, .22, .2)
    sweep(X.whoosh(f4(6.55) - f4(5.75), 240, 1300, 1.0, seed=31, peak=.5), f4(5.75), .5, .12, -.45, .15)
    put(X.thud(.7, 82, .2, .6), e['bumpF'], .4, 0, .15); put(X.thud(.8, 76, .22, .6), e['bumpR'], .4, -.12, .15)        # each axle dropping off the turntable
    put(X.backfire(.7, 2), e['exit'], .3, -.5, .3); put(X.backfire(.55, 3), e['exit'] + .1, .26, -.5, .3)
    sweep(X.whoosh(1.0, 420, 2400, .8, seed=33, peak=.25), e['exit'], .3, -.5, -.62, .25)
    # the robot: a happy spin, a yelp as the car leaves, dizzy in its wake, then two beeps goodbye
    put(X.glide(650, 1500, .42, .8, 1.0, .15), e['spin'], .22, -.45, .3)
    put(X.glide(1300, 2500, .16, .9, 1.0, .1), e['go'] + .02, .2, -.45, .3)
    put(X.glide(2100, 900, f4(6.5) - f4(5.5), .6, 1.0, .35), f4(5.5), .15, -.45, .3)
    put(X.beep(1320, .07, .8), f4(6.8), .22, -.4, .3); put(X.beep(1760, .09, .8), f4(6.8) + .13, .22, -.4, .3)


# ---------------------------------------------------------------------------------------------- week 5: the heavy squat and the false alarm
def w5():
    e = E['w5']; t0 = START['w5'] + 1.0; b = (e['bottom'] - t0) / 4                 # four slow beats down to the bottom of the squat
    iv = np.linspace(b, 2 * (e['lockout'] - e['bottom']) / 8 - b, 8)                # then eight that quicken, the last one landing on the lockout
    pts = [(i, t0 + i * b) for i in range(5)]; tt = e['bottom']
    for i, d in enumerate(iv): tt += d; pts.append((5 + i, tt))
    pts.append((13, tt + .6)); g = Grid(pts)
    lo = lambda q, p, ln=.5, lv=1.0: (play(tuba, g(q), p, (g(q + ln) - g(q)) * .9, .95, .5 * lv), play(brass, g(q), nn(p) + 12, (g(q + ln) - g(q)) * .9, .7, .16 * lv, -.2, .2, soft=.6))
    # the coach's whistle, two heavy stomps, and down he goes
    put(X.reftweet(.22, .9), t0 + .25, .45, .4, .3)
    for q in (0, 1): M.add(bassdrum(1.0), g(q), .62, 0, .1); lo(q, 'C2', .45)
    for q, p in ((2, 'C3'), (2.5, 'Bb2'), (3, 'Ab2'), (3.5, 'G2')): lo(q, p, .5)
    M.add(bassdrum(.8), g(2), .55, 0, .1)
    n = int((e['alarm'] - e['scan'] + .1) * SR); t = np.arange(n) / SR
    put(X.scanner(n / SR)[:n] * np.clip(t / .3, 0, 1) * np.clip((n / SR - t) / .1, 0, 1), e['scan'], .55, .5, .2)
    put(X.thud(1.0, 60, .32, .5), e['bottom'], .6, -.25, .12); put(X.rattle(.8, 8, 5, 950, .1), e['bottom'] + .03, .4, -.25, .2); put(X.puff(1.0, .35, 300, 2200, 7), e['bottom'], .35, -.25, .2)
    # the grind: a held low note, strings climbing a step at a time, a drum that speeds up with his heart
    climb = [(4, 2, ['G3', 'C4', 'Eb4'], 'G4', 'C3'), (6, 2, ['Ab3', 'C4', 'Eb4'], 'Ab4', 'Ab2'), (8, 2, ['Bb3', 'D4', 'F4'], 'Bb4', 'Bb2'), (10, 2, ['G3', 'B3', 'D4', 'F4'], 'B4', 'G2')]
    for q, ln, ps, top, root in climb:
        k = (q - 4) / 8; d = (g(q + ln) - g(q)) * .98
        for h in range(ln):
            kk = (q + h - 4) / 8; M.add(timpani(hz(root), .5 + .5 * kk, .8), g(q + h), .5, -.15, .2); play(tuba, g(q + h), root, .3, .8, .42 + .1 * kk); play(tuba, g(q + h + .5), root, .2, .6, .32 + .1 * kk)
        for i, p in enumerate(ps): play(pad, g(q), p, d, .9, .15 + .07 * k, (i - 1.5) * .3, .3, bright=1800 + 1500 * k, att=.08, rel=.15)
        play(brass, g(q), top, d, .5 + .4 * k, .16 + .1 * k, .2, .25, soft=.5); play(pad, g(q), top, d, .9, .13 + .06 * k, .3, .3, bright=3000, att=.06, rel=.12)
    M.add(roll(g(12) - g(10), .12, .95, 26, 190), g(10), .48, .1, .12); M.add(swell(g(12) - g(9), .8), g(9), .6, 0, .25)
    # the alarm: loud at first, then it falls behind the lift until it is switched off
    n = int((e['flip'] - e['alarm'] - .04) * SR); t = np.arange(n) / SR
    kl = X.klaxon(n / SR, 466.16, 392.0, 3.2)[:n] * np.clip(t / .02, 0, 1) * (.45 + .55 * np.clip(1 - (t - 1.1) / .8, 0, 1)) * np.clip((n / SR - t) / .03, 0, 1)
    put(kl, e['alarm'], .5, .55, .2)
    put(X.blip(300, 1.0, .12, .6), e['cardAI'], .4, .55, .2)
    for i in range(2): put(X.reftweet(.16, .9), e['turn'] + .35 + i * .3, .4, .35, .3)
    # lockout: the major chord, the plates ring, the machine gives up
    t = e['lockout']
    chord(brass, t, ['C4', 'E4', 'G4', 'C5', 'E5'], .5, 1.0, .19, 0, .3, .3); lo(12, 'C2', .9, 1.2); M.add(timpani(hz('C3'), 1.0, 1.2), t, .55, -.15, .25)
    M.add(bassdrum(1.0), t, .62, 0, .1); M.add(crash(.8, 2.4), t, .5, .1, .3); put(X.rattle(.9, 9, 6, 1000, .12), t, .4, -.25, .2); put(X.thud(.6, 70, .2, .4), t, .35, -.25, .1)
    put(X.glide(466, 85, .5, .9, .7, .35), e['flip'] - .06, .32, .55, .2)
    for i, p in enumerate(['C6', 'E6', 'G6']): play(bell, e['cardOK'] + i * .09, p, .4, .9, .26, .5, .45, desk=S)
    put(X.whistle([950, 700, 300], .5, .8, .1), e['droop'], .22, .6, .3)
    for i in range(3): put(X.puff(.7, .3, 250, 1500, i), e['droop'] + .15 + i * .4, .22, .6, .25)
    # the victory lap
    gv = Grid(e['lockout'], .6)
    for q, c, ln in ((1, 'C', .4), (1.5, 'C', .4), (2, 'F', .4), (2.5, 'F', .4), (3, 'G', 1.9), (5, 'G7', .4), (5.5, 'G7', .4)):
        chord(brass, gv(q), {'C': ['C4', 'E4', 'G4'], 'F': ['C4', 'F4', 'A4'], 'G': ['D4', 'G4', 'B4'], 'G7': ['D4', 'F4', 'G4', 'B4']}[c], ln * .6, .9, .18, 0, .3, .28)
    seq(brass, gv, [(1, 'E5', .5), (1.5, 'G5', .5), (2, 'A5', .5), (2.5, 'C6', .5), (3, 'B5', 1.9), (5, 'D6', .5), (5.5, 'B5', .5), (6, 'C6', 2.2)], .28, .15, .3, leg=.9)
    seq(glock, gv, [(1, 'E6', .5), (1.5, 'G6', .5), (2, 'A6', .5), (2.5, 'C7', .5), (3, 'B6', 1.5), (6, 'C7', 1.5)], .18, .3, .38)
    for q, p in ((1, 'C2'), (2, 'F2'), (3, 'G2'), (4, 'G2'), (5, 'G2')): play(tuba, gv(q), p, .5, .95, .5); play(tuba, gv(q), nn(p) + 12, .5, .65, .26)
    for q in range(1, 6): M.add(kick(.9), gv(q), .58, 0, .05); M.add(snare(.85, 190, 1.0), gv(q + .5), .42, .1, .15)
    for q in np.arange(1, 6, .5): M.add(hat(.7), gv(q), .4, .3, .08)
    chord(brass, gv(6), ['C4', 'E4', 'G4', 'C5'], 1.4, 1.0, .2, 0, .3, .3); play(tuba, gv(6), 'C2', 1.2, 1.0, .55); play(tuba, gv(6), 'C3', 1.2, .7, .3)
    M.add(timpani(hz('C3'), 1.0, 1.4), gv(6), .55, -.15, .25); M.add(bassdrum(1.0), gv(6), .62, 0, .1); M.add(crash(.8, 2.4), gv(6), .5, -.1, .3)
    put(X.blip(520, .8, .11, 1.5), e['banner'], .4, -.2, .2); sweep(X.whoosh(.35, 600, 2400, .7, seed=27), e['banner'] - .15, .4, -.5, 0, .2)
    put(X.reftweet(.3, 1.0), e['lockout'] + .32, .4, .35, .3)


# ---------------------------------------------------------------------------------------------- week 6: the work song and the beam
def w6():
    e = E['w6']; beat = (e['land'] - (START['w6'] + 1.0)) / 12; g = Grid(START['w6'] + 1.0, beat)
    for bar in range(3):
        b0 = 4 * bar; lv = .8 + .15 * bar
        for q, p in zip((0, 1, 1.5, 2, 3), (('E3', 'E3', 'G3', 'A3', 'B3'), ('C3', 'C3', 'E3', 'G3', 'A3'), ('D3', 'D3', 'F#3', 'A3', 'B3'))[bar]):
            play(marimba, g(b0 + q), nn(p) - 12, .25, .9, .34 * lv, -.1, .2); play(pizz, g(b0 + q), p, .25, .9, .26 * lv, .1, .2)
        for q in (0, 2): M.add(bassdrum(.85), g(b0 + q), .55 * lv, 0, .1)
        for q in (1, 3): M.add(anvil(.8, 1240 if q == 1 else 1100), g(b0 + q), .32 * lv, .35, .3)
        if bar: [M.add(shaker(.9 if q % 1 == 0 else .55), g(b0 + q), .5, -.35, .1) for q in np.arange(0, 4, .5)]
    for b0, ps in ((0, ['E3', 'G3', 'B3']), (4, ['E3', 'G3', 'C4']), (8, ['F#3', 'A3', 'D4'])):
        for i, p in enumerate(ps): play(pad, g(b0), p, (g(b0 + 4) - g(b0)) * .98, .85, .15 + .012 * b0, (i - 1) * .35, .3, bright=1500 + 150 * b0)
    seq(epiano, g, [(0, 'E4', 1.5), (1.5, 'G4', .5), (2, 'B4', 2), (4, 'C5', 1.5), (5.5, 'B4', .5), (6, 'G4', 2), (8, 'A4', 1), (9, 'B4', 1), (10, 'C5', 1), (11, 'D5', 1)], .3, .1, .3)
    seq(brass, g, [(8, 'A3', 1), (9, 'B3', 1), (10, 'C4', 1), (11, 'D4', 1)], .2, -.15, .25, soft=.5)
    for i, q in enumerate((8, 9, 10, 10.5, 11, 11.25, 11.5, 11.75)): M.add(tom(.55 + .06 * i, 150 - (i % 3) * 25), g(q), .42, -.4 + (i % 3) * .4, .2)
    M.add(swell(g(12) - g(9), .8), g(9), .6, 0, .25)
    # the crane works
    n = int((e['land'] - e['swing']) * SR); t = np.arange(n) / SR; d = n / SR
    put(X.hum(d, 92, 1.0, (430, 330))[:n] * np.clip(t / .5, 0, 1) * np.clip((d - t) / .25, 0, 1), e['swing'], .55, .3, .15)
    # the beam lands: steel rings, sparks fly, the frame glows, and the tune answers in the major
    t = e['land']
    put(X.clang(1.0, 300, 1.0), t, .5, .15, .3); put(X.thud(.9, 58, .35, .5), t, .3, .15, .12); put(X.sizzle(1.0, 1.0, 31, 90), t + .02, .4, .15, .25)
    chord(brass, t, ['G3', 'B3', 'D4', 'G4'], beat * 1.6, .95, .2, 0, .3, .3); play(glock, t, 'G6', .5, .9, .24, .3, .4); M.add(timpani(hz('G2'), 1.0, 1.2), t, .55, -.15, .25)
    M.add(bassdrum(1.0), t, .52, 0, .1); M.add(crash(.8, 2.4), t, .5, .1, .3)
    mel = [(12, 'G4', 1), (13, 'B4', 1), (14, 'D5', 2), (16, 'E5', 1), (17, 'D5', 1), (18, 'C5', 1), (19, 'A4', 1), (20, 'G5', 2.4)]
    seq(brass, g, mel, .3, .1, .3, leg=.95); seq(glock, g, mel, .16, .3, .38, up=12); seq(epiano, g, mel, .2, -.1, .3)
    for b0, ln, ps, root in ((12, 4, ['G3', 'B3', 'D4'], 'G2'), (16, 2, ['G3', 'C4', 'E4'], 'C3'), (18, 2, ['F#3', 'A3', 'C4', 'D4'], 'D3')):
        for i, p in enumerate(ps): play(pad, g(b0), p, (g(b0 + ln) - g(b0)) * .98, .9, .17, (i - 1) * .35, .3, bright=2400)
        for q in range(b0, b0 + ln, 2): play(bass, g(q), root, beat * 1.6, .9, .55); M.add(kick(.8), g(q), .55, 0, .05)
        for q in range(b0 + 1, b0 + ln, 2): M.add(snare(.7, 190, .8), g(q), .36, .1, .15)
    for i, p in enumerate(['G3', 'B3', 'D4', 'G4']): play(pad, g(20), p, 1.6, .9, .17, (i - 1.5) * .3, .3, bright=2400)
    chord(brass, g(20), ['G3', 'B3', 'D4'], 1.3, .9, .18, 0, .3, .3); play(bass, g(20), 'G2', 1.2, 1.0, .58); M.add(kick(.9), g(20), .58, 0, .05); M.add(crash(.6, 2.0), g(20), .45, -.1, .3)
    put(X.ratchet(1.1, 13, .8, 5), e['hook'], .32, .2, .2)
    put(X.blip(520, .8, .11, 1.5), e['banner'], .4, .35, .2); sweep(X.whoosh(.35, 600, 2400, .7, seed=29), e['banner'] - .15, .4, .1, .5, .2)


# ---------------------------------------------------------------------------------------------- week 7: three, two, one, liftoff
def w7():
    e = E['w7']; P = e['two'] - e['three']; c0 = e['press']
    for i, p in enumerate(['A3', 'D4', 'E4']): play(pad, e['three'] - .8, p, c0 - e['three'] + .75, .9, .2, (i - 1) * .4, .3, bright=2200, att=2.2, rel=.12)
    put(woodblock(.6, 900), e['three'] - P / 2, .35, 0, .2)
    for i, key in enumerate(('three', 'two', 'one')):
        t = e[key]; put(X.beep(880, .16, 1.0), t, .55, 0, .25); M.add(timpani(hz('A2'), .55 + .2 * i, .8), t, .5, -.1, .2)
        for dq in (.5, .68): M.add(kick(.45 + .1 * i, 110, 42, .25), t + P * dq, .5, 0, .05)
        play(pluck, t, 'A5', .1, .8, .2, .3, .3); play(pluck, t + P / 2, 'E5', .1, .6, .16, -.3, .3)
    M.add(roll(c0 - e['one'], .12, 1.0, 26, 190), e['one'], .5, .1, .12); M.add(swell(c0 - e['one'] + .4, .9), e['one'] - .4, .65, 0, .25)
    # liftoff: the long beep, the button, the engines, and the tune played broad on the brass
    put(X.beep(1760, .55, .8), c0, .4, 0, .3); put(X.thud(.6, 90, .15, .8), c0, .3, -.1, .1); put(X.keyclick(1.5, 2), c0, .3, -.1, .1)
    n = int(9.2 * SR); t = np.arange(n) / SR; lift = e['lift'] - c0
    env = np.clip(t / .18, 0, 1) * np.interp(t, [0, lift, lift + 2.2, lift + 5.2, 8.2, 9.2], [.85, 1.0, .62, .24, .06, 0])
    put(X.rocket(9.2)[:n] * env, c0, .2, .25, .2)
    q = P / 2; g = Grid(c0, q)                                      # eighth notes of the count
    chord(brass, c0, ['D4', 'F#4', 'A4', 'D5'], P * .9, 1.0, .18, 0, .3, .3); M.add(crash(.9, 2.6), c0, .5, .1, .3); M.add(bassdrum(1.0), c0, .54, 0, .1)
    mel = [(0, 'D5', 2), (2, 'F#5', 2), (4, 'A5', 4), (8, 'G5', 2), (10, 'F#5', 1), (11, 'E5', 1), (12, 'D5', 4)]
    seq(brass, g, mel, .34, .1, .32, leg=.96); seq(brass, g, mel, .18, -.2, .3, up=-12, soft=.3); seq(glock, g, mel, .14, .3, .38, up=12)
    for b0, ln, ps, root in ((0, 8, ['D4', 'F#4', 'A4'], 'D2'), (8, 8, ['D4', 'G4', 'B4'], 'G2')):
        for i, p in enumerate(ps): play(pad, g(b0), p, (g(b0 + ln) - g(b0)) * .98, .9, .18, (i - 1) * .4, .3, bright=2600)
        for b in range(b0, b0 + ln):
            play(tuba, g(b), root, q * .7, .9, .46); play(tuba, g(b), nn(root) + 12, q * .7, .6, .24)
            M.add(snare(.9 if b % 2 == 0 else .55, 195, .8), g(b), .38, .15, .12)
            if b % 4 == 3: M.add(snare(.5, 195, .8), g(b + .5), .36, .15, .12)
            if b % 2 == 0: M.add(bassdrum(.85), g(b), .55, -.1, .08)
        M.add(timpani(hz(root) * 2 if root == 'D2' else hz(root), .9, 1.0), g(b0), .5, -.15, .22)
    M.add(roll(g(16) - g(14), .15, .9, 26, 195), g(14), .45, .15, .12); M.add(swell(g(16) - g(13), .8), g(13), .6, 0, .25)
    fin = g(16)
    chord(brass, fin, ['D4', 'F#4', 'A4', 'D5', 'F#5'], 1.3, 1.0, .19, 0, .3, .32); play(brass, fin, 'D6', 1.2, .9, .16, .15, .32)
    play(tuba, fin, 'D2', 1.2, 1.0, .55); play(tuba, fin, 'D3', 1.2, .7, .3); M.add(timpani(hz('D3'), 1.0, 1.4), fin, .55, -.15, .25); M.add(bassdrum(1.0), fin, .62, 0, .1); M.add(crash(.9, 2.6), fin, .5, -.1, .3)
    sparkle(fin + .05, .6, 'D6', 'D8', 9, .2, 11, up=1)
    # joy: the crowd in mission control, party poppers
    put(X.crowd(3.6, 1.0, .15, 33, 8, .6), e['joy'] - .05, .6, 0, .3); M.add(crash(.5, 1.8), e['joy'], .4, .2, .3)
    for i in range(3): put(X.popper(.8, i + 1), e['joy'] + .2 + i * .15, .3, -.5 + i * .5, .2)


# ---------------------------------------------------------------------------------------------- graduation: the whole tune, everybody in
def grad():
    e = E['grad']; t0 = START['grad'] + 1.0; g = Grid(t0, .5)
    tt = t0 - 1.0                                                   # under the card: a drum roll into the tune
    while tt < t0 - .03:
        k = (tt - (t0 - 1.0)); M.add(timpani(hz('A2'), .3 + .6 * k, .5), tt, .45, -.15, .2); tt += .085
    M.add(swell(1.1, .9), t0 - 1.1, .65, 0, .25)
    put(X.door(.9, 1.0, 3), e['doors'], .45, 0, .25)
    seq(brass, g, THEME, .33, .1, .32, leg=.95); seq(brass, g, THEME, .16, -.2, .3, up=-12, soft=.3); seq(glock, g, THEME, .17, .3, .38, up=12, leg=1.0)
    seq(marimba, g, [n_ for n_ in THEME if n_[0] < 28], .2, -.3, .25)
    chords = ['D', 'G', 'Bm', 'A', 'D', 'G', 'A7']; roots = [('D2', 'A2'), ('G2', 'D3'), ('B2', 'F#2'), ('A2', 'E2'), ('D2', 'A2'), ('G2', 'D3'), ('A2', 'A2')]
    for k in range(7):
        b = 4 * k
        for i, p in enumerate(CH[chords[k]]): play(pad, g(b), p, 1.95, .9, .17, (i - 1) * .4, .32, bright=2600)
        for h in (0, 2):
            p = roots[k][h // 2]; play(tuba, g(b + h), p, .8, .95, .48); play(bass, g(b + h), nn(p) + 12, .8, .8, .3)
            M.add(bassdrum(.9), g(b + h), .58, -.1, .08)
        for q, v in ((0, .9), (.75, .4), (1, .7), (1.5, .5), (2, .9), (2.75, .4), (3, .7), (3.5, .5), (3.75, .4)): M.add(snare(v, 195, .8), g(b + q), .36, .15, .12)
        for q in (1, 3): chord(pizz, g(b + q), CH[chords[k]], .22, .8, .17, .2, .25, .25)
        M.add(timpani(hz(roots[k][0]) * (2 if roots[k][0] in ('D2',) else 1), .8, 1.0), g(b), .45, -.15, .22)
    M.add(crash(.85, 2.6), g(0), .5, .1, .3); M.add(crash(.8, 2.4), g(16), .5, -.1, .3)
    for q in range(24, 28): play(tuba, g(q + .5), 'A2', .2, .8, .4)
    M.add(roll(g(28) - g(26), .15, 1.0, 26, 195), g(26), .46, .15, .12); M.add(swell(g(28) - g(25), .9), g(25), .65, 0, .25)
    # seven badges, seven bells: up the scale to the top
    for i, p in enumerate(['E5', 'F#5', 'G5', 'A5', 'B5', 'C#6', 'D6']):
        t = ft('grad', 4.85 + .3 * i); play(bell, t, p, .4, .9, .25, -.6 + i * .2, .45, desk=S); play(glock, t, nn(p) + 12, .3, .8, .2, -.6 + i * .2, .4, desk=S)
        sweep(X.whoosh(.3, 800, 2600, .5, seed=40 + i), t - .28, .25, 0, -.6 + i * .2, .2)
    # the cap goes up
    sweep(X.whoosh(.6, 400, 3200, 1.0, seed=51, peak=.6), e['toss'] - .05, .5, 0, .3, .25)
    seq(glock, Grid(e['toss'], .045), [(i, m, 1) for i, m in enumerate(['D5', 'F#5', 'A5', 'D6', 'F#6', 'A6', 'D7', 'F#7', 'A7'])], .2, .3, .4)
    put(X.crowd(4.2, 1.0, .2, 41, 10, .7), e['toss'] - .1, .5, 0, .3)
    put(X.blip(480, .8, .1, 1.5), e['catch'], .4, 0, .2); play(glock, e['catch'], 'A6', .3, .8, .2, 0, .4, desk=S)
    sweep(X.whoosh(.5, 500, 2200, .7, seed=53), e['card'] - .1, .35, -.5, .3, .2)
    # fireworks
    for i in range(12):
        t = ft('grad', 5.5 + i * .58)
        if t < TOTAL - 1.2: put(X.firework(.7 + .3 * ((i * 7) % 3) / 2, i, 1.0), t, .42, [-.7, .6, 0, -.85, .8, .3][i % 6], .35)
    # the last chord, held with a roll, and one more hit to finish
    fin = g(28)
    chord(brass, fin, ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'], .9, 1.0, .17, 0, .3, .32); play(brass, fin, 'D6', .9, .95, .15, .15, .32)
    for i, p in enumerate(['D4', 'F#4', 'A4', 'D5']): play(pad, fin, p, 1.4, .9, .17, (i - 1.5) * .35, .32, bright=2800)
    play(tuba, fin, 'D2', .9, 1.0, .55); play(tuba, fin, 'D3', .9, .7, .3); M.add(bassdrum(1.0), fin, .62, 0, .1); M.add(crash(.9, 2.6), fin, .5, .1, .3)
    tt = fin
    while tt < g(30) - .04:
        M.add(timpani(hz('D3'), .55 + .3 * (tt - fin), .5), tt, .42, -.15, .22); tt += .09
    sparkle(fin + .05, .8, 'D6', 'D8', 12, .2, 13, up=1)
    st = g(30)
    chord(brass, st, ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6'], .32, 1.0, .18, 0, .3, .34); play(tuba, st, 'D2', .35, 1.0, .58); play(tuba, st, 'D3', .35, .7, .32)
    M.add(timpani(hz('D3'), 1.0, 1.5), st, .58, -.15, .28); M.add(bassdrum(1.0), st, .65, 0, .1); M.add(crash(.9, 2.8), st, .52, -.1, .32); play(glock, st, 'D7', .5, .9, .24, .3, .42)
    chord(marimba, st, ['D4', 'A4', 'D5'], .5, 1.0, .22, 0, .25, .25)
    put(X.crowd(5.6, .9, .6, 43, 12, .5), e['card_full'], .36, 0, .3)


# ---------------------------------------------------------------------------------------------- mix
GAIN_MUSIC, GAIN_FX = 1.0, 2.0


def _bounce(ir):
    """the two desks with their room sound: (music, effects)"""
    n = int(LEN * SR)
    return (M.dry + convolve(M.wet, ir)[:M.n] * .85)[:n] * GAIN_MUSIC, (S.dry + convolve(S.wet, ir)[:S.n] * .85)[:n] * GAIN_FX


def render(out):
    """film.wav ends on the last chord and rings out (for the video files). mix.wav is exactly as long as the page's
    film and loops: it has one more wipe at the end, and whatever still rings there carries over the start."""
    global M, S
    for cue in (wipes, arrive, hall, w1, w2, w3, w4, w5, w6, w7, grad): cue()
    ir = room(1.6, .02, 5200, 5); mus, fx = _bounce(ir)
    M, S = Desk(LEN), Desk(LEN); wipes(loop=True); lmus, lfx = _bounce(ir)
    hp = lambda x: np.stack([filt(x[:, ch], lo=28) for ch in range(2)], 1)            # nothing useful lives below 28 Hz
    film = hp(mus + fx)
    bal = np.sqrt(np.mean(film[:, 0] ** 2) / np.mean(film[:, 1] ** 2)); lr = np.array([bal ** -.5, bal ** .5])      # centre the picture
    pk = np.max(np.abs(film * lr)); fin = lambda x: x * lr * (.9 / pk)
    n = int(round(TOTAL * SR))

    def loop(x):
        y = x[:n].copy(); tail = x[n:]; y[:len(tail)] += tail; return y
    film = fin(film); page = loop(film + fin(hp(lmus + lfx)))
    os.makedirs(out, exist_ok=True)
    write_wav(os.path.join(out, 'film.wav'), film); write_wav(os.path.join(out, 'mix.wav'), page)
    write_wav(os.path.join(out, 'music.wav'), loop(fin(mus + lmus))); write_wav(os.path.join(out, 'effects.wav'), loop(fin(fx + lfx)))
    rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x * x)) + 1e-12)
    print('film %.2f s, page loop %.3f s | peak before scaling %.2f | music %.1f dB  effects %.1f dB  mix %.1f dB' % (len(film) / SR, len(page) / SR, pk, rms(fin(mus)), rms(fin(fx)), rms(film)))


if __name__ == '__main__':
    render(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'))
