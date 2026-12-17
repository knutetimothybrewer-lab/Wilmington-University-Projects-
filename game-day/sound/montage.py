"""Original training-montage music for the homepage banner loop (21.3 s), made from scratch with numpy (synth.py).
Every week's cut lands on a downbeat: one bar a week, so the tempo climbs from about 83 to 109 BPM as he trains,
then two faster bars for the summit climb and a full brass chord when he points at you (18.35 s).
The track wraps around itself (its reverb tail runs into the start), so the video can loop without a seam.

    python3 sound/montage.py out.wav
"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import *

LOOP = 21.3
WEEKS = [(0, 2.9), (2.9, 2.6), (5.5, 2.5), (8.0, 2.3), (10.3, 2.2), (12.5, 2.2)]
SUMMIT, POINT = (14.7, 3.65), 18.35
# bars: (start, length, beats, chord root midi, chord quality)
BARS = [(a, d, 4) for a, d in WEEKS] + [(SUMMIT[0], SUMMIT[1] / 2, 4), (SUMMIT[0] + SUMMIT[1] / 2, SUMMIT[1] / 2, 4)]
CHORDS = [(50, 'M'), (48, 'M'), (43, 'M'), (50, 'M'), (46, 'M'), (48, 'M'), (43, 'M'), (45, 'M')]     # D C G D Bb C G A, then D
# the trumpet line, per bar: (beat, midi, beats long)
MEL = [
    [(0, 69, 1), (1, 74, .5), (1.5, 76, .5), (2, 78, 1.5), (3.5, 76, .5)],
    [(0, 76, 1), (1, 72, .5), (1.5, 74, .5), (2, 76, 1.5), (3.5, 79, .5)],
    [(0, 74, 1.5), (1.5, 71, .5), (2, 74, .5), (2.5, 79, 1.5)],
    [(0, 78, 1), (1, 76, .5), (1.5, 74, .5), (2, 81, 2)],
    [(0, 77, 1.5), (1.5, 74, .5), (2, 77, .5), (2.5, 82, 1.5)],
    [(0, 79, 1), (1, 76, .5), (1.5, 79, .5), (2, 84, 2)],
    [(0, 83, 2), (2, 81, 1), (3, 79, 1)],
    [(0, 81, 1), (1, 85, 1), (2, 88, 2)],
]


def triad(root, q='M'):
    return [root, root + (4 if q == 'M' else 3), root + 7]


def beat_t(bar, b):
    a, d, n = BARS[bar]; return a + d * b / n


def main(path):
    D = Desk(LOOP + 4)
    for i, (a, d, n) in enumerate(BARS):
        bt = d / n; root, q = CHORDS[i]; tri = triad(root, q); full = i >= 1
        # drums: timpani pulses alone in Week 1, the full kit after that
        if i == 0:
            for b in (0, 2): D.add(timpani(m2f(root - 12) * 2, .9), beat_t(i, b), .9, 0, .25)
            D.add(roll(bt * 1.6, .1, .8), beat_t(i, 2.4), .55, .1, .2)
        else:
            for b in (0, 2, 2.5): D.add(kick(1.0 if b != 2.5 else .7), beat_t(i, b), .6, 0, .05)
            for b in (1, 3): D.add(snare(1.0), beat_t(i, b), .7, .05, .22); D.add(clap(.8), beat_t(i, b), .5, -.1, .2)
            for k in range(8): D.add(hat(.7 if k % 2 else 1.0, k == 7), beat_t(i, k / 2), .6, .35, .05)
            for k in range(16): D.add(shaker(.6 + .4 * (k % 2)), beat_t(i, k / 4), .45, -.4, .05)
        D.add(crash(.7 if i else .5, 2.2), a, .55 if i else .35, .3, .2)
        # bass: pumping eighths on the root, octave jumps on the off-beats
        for k in range(8):
            f = m2f(root - 12 + (12 if k % 2 else 0)); D.add(sawbass(f, bt * .45, .95 if k % 2 == 0 else .75, 1100), beat_t(i, k / 2), .3, 0, .03)
        # brass: a stab on each downbeat and on the 'and' of 4, then the trumpet line
        for b, v in ((0, 1.0), (3.5, .8)):
            for m in tri: D.add(brass(m2f(m + 12), bt * .35, v), beat_t(i, b), .26, -.25 + .25 * tri.index(m), .3)
        if full:
            for m in tri + [root + 12]: D.add(pad(m2f(m + 12), d + .2, .8, 2200, .15, .4), a, .28, -.5 + .33 * (m % 4), .4)
        for b, m, ln in MEL[i]:
            D.add(brass(m2f(m), bt * ln * .95, 1.0), beat_t(i, b), .75, .15, .35)
            D.add(brass(m2f(m - 12), bt * ln * .95, .7, .3), beat_t(i, b), .25, -.2, .35)     # horns an octave down
        if i in (5, 7):                                    # tom fill into the summit, snare roll into the big hit
            for k, f in enumerate((180, 150, 120, 95)): D.add(tom(.9, f), beat_t(i, 3 + k / 4), .7, .4 - .25 * k, .2)
        if i == 7:
            D.add(roll(d * .5, .2, 1.0, 30), beat_t(i, 2), .7, 0, .25); D.add(swell(d * .5, 1.0), beat_t(i, 2), .8, 0, .2)
    # he points at you: the whole band on one big D major chord, timpani and cymbals, then a two-note button
    for m in (38, 50, 54, 57, 62, 66, 69, 74):
        D.add(brass(m2f(m), 2.1, 1.0, .1), POINT, .3 if m > 45 else .25, (m % 7 - 3) / 6, .4)
    for m in (50, 54, 57, 62): D.add(pad(m2f(m + 12), 2.6, 1.0, 2600, .05, .9), POINT, .3, (m % 5 - 2) / 3, .5)
    D.add(timpani(m2f(38) * 2, 1.0, 2.4), POINT, 1.0, 0, .3); D.add(crash(1.0, 3.0), POINT, .8, -.3, .3); D.add(crash(.8, 3.0, .3), POINT + .01, .6, .3, .3)
    D.add(kick(1.0), POINT, 1.0, 0, .05); D.add(bassdrum(1.0), POINT, .8, 0, .2)
    D.add(sawbass(m2f(38), 1.6, 1.0, 600), POINT, .4, 0, .05)
    for t0, chord in ((20.15, (57, 61, 64, 69)), (20.45, (50, 54, 57, 62, 66))):
        for m in chord: D.add(brass(m2f(m + 12), .22 if t0 < 20.3 else .5, .95), t0, .28, (m % 5 - 2) / 3, .4)
        D.add(snare(1.0), t0, .7, 0, .25); D.add(kick(1.0), t0, .8, 0, .05)
    D.add(timpani(m2f(45), .8, 1.2), 20.15, .7, 0, .3); D.add(timpani(m2f(38) * 2, 1.0, 1.5), 20.45, .9, 0, .3)
    # mix: room reverb, gentle tape-style saturation, then wrap the tail around to the start
    wet = convolve(D.wet, room(1.5, .02, 5600)); mix = D.dry + wet[:len(D.dry)] * .9
    mix = filt(mix.T.copy().reshape(-1), lo=35).reshape(2, -1).T if False else mix
    n = int(round(LOOP * SR)); out = mix[:n].copy(); tail = mix[n:]; out[:len(tail)] += tail[:n]
    write_wav(path, out / (np.abs(out).max() + 1e-9) * .95)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'montage.wav')
