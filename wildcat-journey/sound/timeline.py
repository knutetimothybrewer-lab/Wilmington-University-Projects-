"""The film's timeline for the soundtrack: when each scene starts, and the film time at which a scene reaches a moment
of its own story. The numbers come from timeline.json, which is copied from the page itself (see the README), so the
sound can never drift from the picture's clocks."""
import bisect, json, os

_TL = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'timeline.json')))
TOTAL, WIPE = _TL['total'], _TL['wipe']
SC = {s['id']: s for s in _TL['scenes']}
ORDER = [s['id'] for s in _TL['scenes']]
START = {k: s['start'] for k, s in SC.items()}
LEN = {k: s['dur'] for k, s in SC.items()}
END = {k: s['start'] + s['dur'] for k, s in SC.items()}


def path(t, keys):
    """the same monotone curve the film uses (src/kit.js path)"""
    n = len(keys)
    if t <= keys[0][0]: return keys[0][1]
    if t >= keys[n - 1][0]: return keys[n - 1][1]
    i = 1
    while t > keys[i][0]: i += 1
    val = lambda k: keys[k][1]
    sec = lambda k: (val(k + 1) - val(k)) / max(1e-6, keys[k + 1][0] - keys[k][0])

    def slope(k):
        if k == 0: return sec(0)
        if k == n - 1: return sec(n - 2)
        a, b = sec(k - 1), sec(k)
        if a * b <= 0: return 0.0
        h0 = keys[k][0] - keys[k - 1][0]; h1 = keys[k + 1][0] - keys[k][0]; w1 = 2 * h1 + h0; w2 = h1 + 2 * h0
        return (w1 + w2) / (w1 / a + w2 / b)
    t0 = keys[i - 1][0]; h = keys[i][0] - t0; x = (t - t0) / h; x2 = x * x; x3 = x2 * x
    p0, p1 = val(i - 1), val(i); m0 = slope(i - 1) * h; m1 = slope(i) * h
    return (2 * x3 - 3 * x2 + 1) * p0 + (x3 - 2 * x2 + x) * m0 + (-2 * x3 + 3 * x2) * p1 + (x3 - x2) * m1


_inv = {}


def ft(sid, st):
    """film time (s) at which scene `sid` reaches story time `st`"""
    s = SC[sid]
    if sid not in _inv:
        c = s['clock']; n = int(c[-1][0] * 2000) + 1
        xs = [i / 2000 for i in range(n + 1)]; _inv[sid] = (xs, [path(x, c) for x in xs])
    xs, ys = _inv[sid]
    j = bisect.bisect_left(ys, st)
    if j <= 0: return s['start'] + s['lead']
    if j >= len(ys): return s['start'] + s['dur']
    y0, y1 = ys[j - 1], ys[j]; f = 0 if y1 == y0 else (st - y0) / (y1 - y0)
    return s['start'] + s['lead'] + xs[j - 1] + (xs[j] - xs[j - 1]) * f


# the story moments the soundtrack answers to, in each scene's own story seconds (read from src/sets/*.js)
EVENTS = {
    'arrive': dict(title=.35, bus=.4, cut_reverse=3.7, stop=5.0, wave=5.2, jump=6.6, cut_behind=7.5, doors=8.3, doors_open=9.2, through=10.17),
    'hall': dict(cut_behind=1.9, door=3.0, door_open=4.0, turn=4.25),
    'w1': dict(type0=.7, step1=.9, step2=1.45, bubble=1.5, step3=2.0, step4=2.55, type1=2.6, tokens=2.7, think0=4.0, chart=4.3, bars=4.7, fly=5.75, land=6.7, bulb=6.85),
    'w2': dict(route1=1.0, route2=1.45, route3=1.9, check1=2.0, check2=2.42, check3=2.84, check4=3.26, check5=3.68, cut_run=4.3, run=4.35, kick=5.72, cut_wide=6.35, good=7.0, lands=7.55),
    'w3': dict(land1=1.1, land2=1.7, land3=2.3, land4=2.9, stop=4.3, toss=5.0, land5=5.75, sign=6.0),
    'w4': dict(wr1a=.9, wr1b=1.9, holoA=1.95, wr2a=2.3, wr2b=3.25, holoB=3.3, hood0=3.64, hood=4.06, lights=4.1, rev0=4.15, door0=4.3, spin=4.9, burn=4.92, door1=5.0, go=5.3, bumpF=5.92, bumpR=6.23, exit=6.772, away=8.2),
    'w5': dict(down=1.5, scan=1.6, bottom=2.65, alarm=3.3, cardAI=3.32, turn=3.42, cut_close=4.95, cut_wide=6.38, lockout=6.55, flip=6.78, cardOK=6.8, droop=6.95, banner=7.7, thumbs=7.8),
    'w6': dict(swing=.8, land=5.4, cheer=5.8, hook=5.9, banner=6.6),
    'w7': dict(three=.9, two=1.6, one=2.3, press=3.0, lift=3.75, joy=6.2),
    'grad': dict(doors=.3, out=.7, cut_close=3.45, badge1=3.9, badge1_land=4.85, badge7_land=6.65, crouch=6.95, toss=7.45, cut_wide=8.0, card=8.8, card_full=9.5, catch=9.95),
}
E = {sid: {k: ft(sid, v) for k, v in ev.items()} for sid, ev in EVENTS.items()}

if __name__ == '__main__':
    print('TOTAL %.3f  WIPE %.1f' % (TOTAL, WIPE))
    for sid in ORDER:
        print('%-7s %8.3f to %8.3f | ' % (sid, START[sid], END[sid]) + '  '.join('%s %.2f' % (k, v) for k, v in E[sid].items()))
