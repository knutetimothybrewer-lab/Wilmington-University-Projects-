#!/usr/bin/env python3
"""Draws the Week 7 launch pad scene (one inline SVG) used by BOTH the Week 7 Digital Learning Module
and the Week 7 micro-lecture. Original artwork: a generic shuttle stack, tower and pad. No agency logos.

    python3 week-7-walkthrough/scene.py        # writes week-7-walkthrough/scene.html

The scene is 1920 x 1080. Everything that changes during the countdown sits within x = 600..1340 so the
tall "pad camera" crop in the module still shows it. Parts are animated by scene.css through classes on
the root <svg class="w7scene">: st1..st10 (countdown stages), ignite, liftoff, ascent, sep, meco, orbit.
"""
import math
import random
from pathlib import Path

random.seed(7)
o = []
A = o.append
CX = 1000          # centre line of the stack
BASE = 850         # top of the mobile launcher platform


def lattice(x0, x1, y0, y1, step, stroke="#8894a3", w=2.2, cls=""):
    """An open steel tower between x0..x1 from y0 (bottom) up to y1."""
    s = [f'<g class="lat {cls}" fill="none" stroke="{stroke}" stroke-width="{w}" stroke-linecap="round">']
    s.append(f'<rect x="{x0}" y="{y1}" width="{x1-x0}" height="{y0-y1}" fill="#1b2431" stroke="none" opacity=".62"/>')
    s.append(f'<path d="M{x0},{y0}V{y1}M{x1},{y0}V{y1}" stroke-width="{w+1.4}"/>')
    y = y0
    d = ""
    flip = False
    while y - step >= y1 - 1:
        a, b = (x0, x1) if flip else (x1, x0)
        d += f"M{x0},{y-step}H{x1}M{a},{y}L{b},{y-step}M{b},{y}L{a},{y-step}"
        y -= step
        flip = not flip
    s.append(f'<path d="{d}"/>')
    s.append("</g>")
    return "".join(s)


def beam(sx, sy, tx, ty, spread, ext, gid):
    """A floodlight beam from (sx,sy) through (tx,ty)."""
    ang = math.atan2(ty - sy, tx - sx)
    L = math.hypot(tx - sx, ty - sy) * ext
    p1 = (sx + L * math.cos(ang - spread), sy + L * math.sin(ang - spread))
    p2 = (sx + L * math.cos(ang + spread), sy + L * math.sin(ang + spread))
    ex, ey = sx + L * math.cos(ang), sy + L * math.sin(ang)
    grad = (f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="{sx}" y1="{sy}" x2="{ex:.0f}" y2="{ey:.0f}">'
            '<stop offset="0" stop-color="#eaf3ff" stop-opacity=".75"/><stop offset=".35" stop-color="#cfe2ff" stop-opacity=".34"/>'
            '<stop offset=".7" stop-color="#bcd6ff" stop-opacity=".13"/><stop offset="1" stop-color="#bcd6ff" stop-opacity="0"/></linearGradient>')
    poly = f'<polygon class="beam" points="{sx},{sy} {p1[0]:.0f},{p1[1]:.0f} {p2[0]:.0f},{p2[1]:.0f}" fill="url(#{gid})"/>'
    return grad, poly


A('<svg class="w7scene" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A space shuttle on the launch pad before dawn, with the launch tower beside it">')

# ------------------------------------------------------------------ defs
beams = [beam(548, 862, CX, 420, .075, 2.3, "w7-b1"), beam(548, 862, CX, 690, .085, 2.5, "w7-b2"),
         beam(1452, 862, CX, 470, .075, 2.3, "w7-b3"), beam(1452, 862, CX, 720, .085, 2.5, "w7-b4")]
A("<defs>")
A('''
<linearGradient id="w7-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030613"/><stop offset=".42" stop-color="#081431"/><stop offset=".72" stop-color="#11214a"/><stop offset="1" stop-color="#1d2f5c"/></linearGradient>
<linearGradient id="w7-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#172861"/><stop offset=".3" stop-color="#3f3f85"/><stop offset=".5" stop-color="#8a5890"/><stop offset=".64" stop-color="#d9708a"/><stop offset=".72" stop-color="#f6936c"/><stop offset=".78" stop-color="#ffc061"/><stop offset="1" stop-color="#ffd98f"/></linearGradient>
<linearGradient id="w7-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f6fc4"/><stop offset=".55" stop-color="#5fb0ea"/><stop offset="1" stop-color="#cfeafc"/></linearGradient>
<radialGradient id="w7-sun" cx="1235" cy="772" r="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffbe6"/><stop offset=".07" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset=".3" stop-color="#ffb764" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a5a" stop-opacity="0"/></radialGradient>
<radialGradient id="w7-moonglow" cx="330" cy="205" r="170" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#dfe8ff" stop-opacity=".4"/><stop offset="1" stop-color="#dfe8ff" stop-opacity="0"/></radialGradient>
<linearGradient id="w7-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22386a"/><stop offset="1" stop-color="#0b1730"/></linearGradient>
<linearGradient id="w7-sea2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc67a"/><stop offset=".5" stop-color="#c97a86"/><stop offset="1" stop-color="#54507f"/></linearGradient>
<linearGradient id="w7-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14261f"/><stop offset="1" stop-color="#070f0d"/></linearGradient>
<linearGradient id="w7-ground2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d7a45"/><stop offset="1" stop-color="#2c3b25"/></linearGradient>
<linearGradient id="w7-pad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d96a1"/><stop offset="1" stop-color="#4b525b"/></linearGradient>
<linearGradient id="w7-et" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b300d"/><stop offset=".16" stop-color="#b85c22"/><stop offset=".4" stop-color="#ec9248"/><stop offset=".56" stop-color="#dc7c33"/><stop offset=".84" stop-color="#a04c19"/><stop offset="1" stop-color="#5c2909"/></linearGradient>
<linearGradient id="w7-srb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#77818d"/><stop offset=".2" stop-color="#d5dbe2"/><stop offset=".42" stop-color="#ffffff"/><stop offset=".66" stop-color="#dfe4ea"/><stop offset="1" stop-color="#6c7682"/></linearGradient>
<linearGradient id="w7-orb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#97a1ad"/><stop offset=".22" stop-color="#e9edf2"/><stop offset=".46" stop-color="#ffffff"/><stop offset=".74" stop-color="#e3e8ee"/><stop offset="1" stop-color="#8a94a1"/></linearGradient>
<linearGradient id="w7-wing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f9"/><stop offset="1" stop-color="#c9d1da"/></linearGradient>
<linearGradient id="w7-tile" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#14171c"/><stop offset=".5" stop-color="#3a4049"/><stop offset="1" stop-color="#111318"/></linearGradient>
<linearGradient id="w7-bell" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1c1f25"/><stop offset=".45" stop-color="#6d7480"/><stop offset="1" stop-color="#15171c"/></linearGradient>
<linearGradient id="w7-fsrb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".12" stop-color="#fff6c4"/><stop offset=".4" stop-color="#ffbf45" stop-opacity=".95"/><stop offset=".75" stop-color="#ff7a26" stop-opacity=".6"/><stop offset="1" stop-color="#ff5a1c" stop-opacity="0"/></linearGradient>
<linearGradient id="w7-fme" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#bfe6ff" stop-opacity=".9"/><stop offset=".7" stop-color="#7cc4ff" stop-opacity=".45"/><stop offset="1" stop-color="#7cc4ff" stop-opacity="0"/></linearGradient>
<radialGradient id="w7-smoke"><stop offset="0" stop-color="#ffffff" stop-opacity=".96"/><stop offset=".55" stop-color="#eef1f5" stop-opacity=".85"/><stop offset="1" stop-color="#dfe4ea" stop-opacity="0"/></radialGradient>
<radialGradient id="w7-fire"><stop offset="0" stop-color="#fff7c9"/><stop offset=".4" stop-color="#ffb347" stop-opacity=".85"/><stop offset="1" stop-color="#ff6a1f" stop-opacity="0"/></radialGradient>
<radialGradient id="w7-lamp"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#dfeaff" stop-opacity=".8"/><stop offset="1" stop-color="#bcd6ff" stop-opacity="0"/></radialGradient>
<radialGradient id="w7-earth" cx="960" cy="3020" r="2240" gradientUnits="userSpaceOnUse"><stop offset=".86" stop-color="#0c2f6b"/><stop offset=".955" stop-color="#1b62b5"/><stop offset=".985" stop-color="#58a8e8"/><stop offset="1" stop-color="#c9ecff"/></radialGradient>
<radialGradient id="w7-atmo" cx="960" cy="3020" r="2300" gradientUnits="userSpaceOnUse"><stop offset=".972" stop-color="#8fd0ff" stop-opacity=".9"/><stop offset=".986" stop-color="#4c9cff" stop-opacity=".35"/><stop offset="1" stop-color="#4c9cff" stop-opacity="0"/></radialGradient>
<linearGradient id="w7-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f6ff" stop-opacity=".95"/><stop offset="1" stop-color="#bfe3ff" stop-opacity=".1"/></linearGradient>
<clipPath id="w7-earthclip"><circle cx="960" cy="3020" r="2240"/></clipPath>
''')
for g, _ in beams:
    A(g)
A("</defs>")

# ------------------------------------------------------------------ sky
A('<g class="sky">')
A('<rect class="sky-night" width="1920" height="1080" fill="url(#w7-night)"/>')
A('<rect class="sky-dawn" width="1920" height="1080" fill="url(#w7-dawn)"/>')
A('<rect class="sky-day" width="1920" height="1080" fill="url(#w7-day)"/>')
A('<rect class="sky-space" width="1920" height="1080" fill="#02040b"/>')
A("</g>")

# stars
A('<g class="stars" fill="#fff">')
for i in range(210):
    x, y = random.uniform(0, 1920), random.uniform(0, 1)
    y = (y ** 1.5) * 740
    r = random.choice([.7, .8, .9, 1, 1.1, 1.3, 1.6, 2.1])
    op = round(random.uniform(.45, 1), 2)
    tw = ' class="tw" style="animation-delay:-%.1fs"' % random.uniform(0, 6) if random.random() < .3 else ""
    A(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" opacity="{op}"{tw}/>')
for (x, y) in [(190, 120), (640, 80), (1490, 150), (1720, 330), (1180, 60), (840, 190)]:
    A(f'<path class="tw" style="animation-delay:-{random.uniform(0,5):.1f}s" d="M{x},{y-9}L{x+1.6},{y-1.6}L{x+9},{y}L{x+1.6},{y+1.6}L{x},{y+9}L{x-1.6},{y+1.6}L{x-9},{y}L{x-1.6},{y-1.6}Z"/>')
A("</g>")
# extra stars only seen in orbit (fill the lower sky)
A('<g class="stars2" fill="#fff">')
for i in range(90):
    A(f'<circle cx="{random.uniform(0,1920):.0f}" cy="{random.uniform(520,1080):.0f}" r="{random.choice([.7,.9,1.1,1.5])}" opacity="{random.uniform(.4,1):.2f}"/>')
A("</g>")

A('<g class="moon"><circle cx="330" cy="205" r="170" fill="url(#w7-moonglow)"/><path d="M344,160a47,47 0 1,0 0,90a36,46 0 1,1 0,-90Z" fill="#f4f0df"/></g>')

# ------------------------------------------------------------------ world (everything that stays on Earth)
A('<g class="world">')
A('<rect class="sunglow" width="1920" height="1080" fill="url(#w7-sun)"/>')

# horizon clouds, drawn twice: night colours and dawn colours
def cloud(cx, cy, w, h, n):
    parts = []
    for k in range(n):
        ox = (k / (n - 1) - .5) * w * .8
        rw = w * random.uniform(.22, .36)
        rh = h * random.uniform(.6, 1) * (1 - abs(k / (n - 1) - .5) * .9)
        parts.append((cx + ox, cy - rh * .25, rw, rh))
    return parts
cl = [cloud(260, 690, 560, 40, 7), cloud(900, 640, 520, 30, 6), cloud(1500, 700, 640, 44, 8), cloud(1240, 600, 360, 22, 5), cloud(560, 580, 300, 18, 5), cloud(1760, 560, 300, 20, 5)]
for cls, fill, hi in (("cl-n", "#16244c", "#22356a"), ("cl-d", "#b0577f", "#ffb27a")):
    A(f'<g class="clouds {cls}">')
    for parts in cl:
        for (x, y, rw, rh) in parts:
            A(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rw:.0f}" ry="{rh:.0f}" fill="{fill}"/>')
        for (x, y, rw, rh) in parts:
            A(f'<ellipse cx="{x:.0f}" cy="{y+rh*.45:.0f}" rx="{rw*.9:.0f}" ry="{rh*.42:.0f}" fill="{hi}" opacity=".7"/>')
    A("</g>")

# ocean
A('<rect class="sea-n" x="0" y="752" width="1920" height="58" fill="url(#w7-sea)"/>')
A('<rect class="sea-d" x="0" y="752" width="1920" height="58" fill="url(#w7-sea2)"/>')
A('<g class="glint" fill="#fff3c4">')
for k in range(9):
    yy = 756 + k * 6
    ww = 30 + k * 16 + random.uniform(-8, 8)
    A(f'<rect x="{1235-ww/2+random.uniform(-10,10):.0f}" y="{yy}" width="{ww:.0f}" height="2.2" rx="1" opacity="{.9-k*.07:.2f}"/>')
A("</g>")
A('<g class="waves" stroke="#9fb7e6" stroke-width="1.2" opacity=".28">')
for k in range(46):
    x = random.uniform(0, 1900); y = random.uniform(758, 804); w = random.uniform(14, 60)
    A(f'<path d="M{x:.0f},{y:.0f}h{w:.0f}"/>')
A("</g>")

# far shore: a second pad and a big assembly building, as silhouettes
A('<g class="far">')
A('<path d="M0,752 C200,744 420,748 640,751 L640,760 L0,760Z M1380,752 C1520,742 1760,746 1920,750 L1920,760 L1380,760Z" fill="#0b1326"/>')
A('<g fill="#0e1830"><rect x="1560" y="632" width="150" height="120"/><rect x="1710" y="690" width="90" height="62"/><rect x="1500" y="712" width="60" height="40"/></g>')
A('<g fill="#18274a"><rect x="1574" y="644" width="14" height="108"/><rect x="1604" y="644" width="14" height="108"/><rect x="1634" y="644" width="14" height="108"/><rect x="1664" y="644" width="14" height="108"/></g>')
A('<g class="farlights" fill="#ffd98a"><circle cx="1568" cy="640" r="1.6"/><circle cx="1702" cy="640" r="1.6"/><circle cx="1740" cy="700" r="1.4"/><circle cx="1790" cy="700" r="1.4"/><circle cx="1520" cy="720" r="1.4"/><circle cx="1620" cy="748" r="1.4"/><circle cx="1680" cy="748" r="1.4"/></g>')
A('<g stroke="#101b36" stroke-width="2" fill="none"><path d="M236,752V676M262,752V676M236,676H262M236,700H262M236,724H262M236,752L262,724L236,700L262,676M249,676V640"/></g>')
A('<circle class="blink" cx="249" cy="640" r="2.6" fill="#ff5a4f"/>')
A('<g fill="#ffd98a" opacity=".8"><circle cx="150" cy="749" r="1.3"/><circle cx="180" cy="750" r="1.3"/><circle cx="300" cy="749" r="1.3"/><circle cx="352" cy="750" r="1.3"/><circle cx="410" cy="750" r="1.3"/></g>')
A("</g>")

# ground
A('<path class="ground-n" d="M0,806 H1920 V1080 H0Z" fill="url(#w7-ground)"/>')
A('<path class="ground-d" d="M0,806 H1920 V1080 H0Z" fill="url(#w7-ground2)"/>')
# lagoons
A('<g class="lagoon"><path d="M40,846 C180,826 420,832 520,852 C420,874 150,878 40,846Z" fill="url(#w7-sea)"/><path d="M1470,842 C1600,826 1820,834 1900,850 C1800,870 1580,872 1470,842Z" fill="url(#w7-sea)"/><path d="M1560,968 C1700,948 1900,960 1920,972 L1920,1006 C1800,1010 1640,1000 1560,968Z" fill="url(#w7-sea)"/><path d="M0,960 C120,944 300,952 380,970 C280,992 100,996 0,984Z" fill="url(#w7-sea)"/></g>')
A('<g class="lagoon-d"><path d="M40,846 C180,826 420,832 520,852 C420,874 150,878 40,846Z" fill="url(#w7-sea2)"/><path d="M1470,842 C1600,826 1820,834 1900,850 C1800,870 1580,872 1470,842Z" fill="url(#w7-sea2)"/><path d="M1560,968 C1700,948 1900,960 1920,972 L1920,1006 C1800,1010 1640,1000 1560,968Z" fill="url(#w7-sea2)"/><path d="M0,960 C120,944 300,952 380,970 C280,992 100,996 0,984Z" fill="url(#w7-sea2)"/></g>')
# marsh grass tufts
A('<g stroke="#1f3a2c" stroke-width="2" stroke-linecap="round" opacity=".9">')
for k in range(150):
    x = random.uniform(0, 1920); y = random.uniform(830, 1075)
    if 700 < x < 1300 and y < 960: continue
    A(f'<path d="M{x:.0f},{y:.0f}l{random.uniform(-4,4):.0f},-{random.uniform(6,13):.0f}M{x+4:.0f},{y:.0f}l{random.uniform(-3,5):.0f},-{random.uniform(5,11):.0f}"/>')
A("</g>")

# crawlerway: twin gravel tracks running from the pad toward the viewer
A('<g class="crawler"><path d="M905,936 L1095,936 L1500,1080 L500,1080Z" fill="#3f4148"/><path d="M905,936 L968,936 L770,1080 L500,1080Z" fill="#8a8068"/><path d="M1032,936 L1095,936 L1500,1080 L1230,1080Z" fill="#8a8068"/><path d="M968,936 L1032,936 L1230,1080 L770,1080Z" fill="#26352b"/>')
A('<g stroke="#6f664f" stroke-width="2" opacity=".7">')
for k in range(9):
    t = k / 9
    y = 944 + t * t * 136
    f = (y - 936) / 144
    A(f'<path d="M{905-405*f:.0f},{y:.0f}L{968-198*f:.0f},{y:.0f}M{1032+198*f:.0f},{y:.0f}L{1095+405*f:.0f},{y:.0f}"/>')
A("</g></g>")

# service road for the crew van
A('<path d="M1920,958 C1600,950 1300,948 1120,944 L1120,952 C1300,958 1600,962 1920,972Z" fill="#2c3037"/>')
A('<path d="M1920,965 C1600,956 1300,953 1120,948" stroke="#c8b46a" stroke-width="1.4" stroke-dasharray="14 12" fill="none" opacity=".7"/>')

# pad hill and flame trench
A('<g class="padhill"><path d="M590,940 L716,898 L1284,898 L1410,940Z" fill="url(#w7-pad)"/><path d="M716,898 H1284" stroke="#b9c1cb" stroke-width="3"/>')
A('<g stroke="#3d444d" stroke-width="1.6" opacity=".8"><path d="M640,924H1360M676,911H1324"/></g>')
A('<path d="M918,940 L936,902 L1064,902 L1082,940Z" fill="#0d0f13"/><g stroke="#2a2f37" stroke-width="1.4"><path d="M930,914H1070M924,927H1076M968,902L960,940M1000,902V940M1032,902L1040,940"/></g>')
A('<ellipse class="trenchglow" cx="1000" cy="930" rx="130" ry="38" fill="url(#w7-fire)"/>')
A("</g>")

# pad perimeter lights
A('<g class="padlights">')
for x in (628, 690, 1310, 1372, 760, 1240):
    A(f'<path d="M{x},934V912" stroke="#5a626d" stroke-width="2"/><circle cx="{x}" cy="910" r="9" fill="url(#w7-lamp)"/><circle cx="{x}" cy="910" r="2.2" fill="#fff"/>')
A("</g>")

# floodlight banks and their beams
A('<g class="beams">')
for _, p in beams:
    A(p)
A("</g>")
for x in (548, 1452):
    A(f'<g class="flood"><path d="M{x-8},934L{x-3},862H{x+3}L{x+8},934Z" fill="#4a525c"/><path d="M{x-8},916L{x+8},898M{x+8},916L{x-8},898M{x-6},880L{x+6},868M{x+6},880L{x-6},868" stroke="#2d333b" stroke-width="1.6"/><rect x="{x-17}" y="846" width="34" height="18" rx="3" fill="#2b3139" stroke="#5a626d" stroke-width="1.5"/><g class="lampset">' + "".join(f'<circle cx="{x-11+7.3*j}" cy="{851+8*r}" r="2.7" fill="#f4f9ff"/>' for j in range(4) for r in range(2)) + f'<circle cx="{x}" cy="855" r="34" fill="url(#w7-lamp)"/></g></g>')

# water tower for the sound-suppression system
A('<g class="watertower">' + lattice(1298, 1338, 934, 600, 42, stroke="#6c7684", w=1.8))
A('<path d="M1276,600 C1276,560 1360,560 1360,600 L1352,612 H1284Z" fill="#aab3be"/><path d="M1276,600 C1276,560 1360,560 1360,600" fill="none" stroke="#dfe5ec" stroke-width="2"/><rect x="1282" y="609" width="72" height="6" fill="#6c7684"/><path d="M1318,615V934" stroke="#56606c" stroke-width="5"/>')
A('<path d="M1318,930 H1180" stroke="#56606c" stroke-width="4"/><circle class="blink b2" cx="1318" cy="566" r="3" fill="#ff5a4f"/></g>')

# tracking dish
A('<g class="dish"><path d="M1196,940 L1206,902 H1214 L1224,940Z" fill="#59626e"/><g class="dishhead"><path d="M1178,890 C1190,912 1230,912 1242,890Z" fill="#dfe5ec" stroke="#8a94a1" stroke-width="2"/><path d="M1210,890 V872" stroke="#8a94a1" stroke-width="2.4"/><circle cx="1210" cy="870" r="3.4" fill="#ffb53c"/><g class="ping" fill="none" stroke="#6fe0ff" stroke-width="2.4" stroke-linecap="round"><path d="M1196,858 C1202,850 1218,850 1224,858"/><path d="M1188,848 C1198,834 1222,834 1232,848"/><path d="M1180,838 C1194,818 1226,818 1240,838"/></g></g></g>')

# launch platform
A('<g class="mlp"><rect x="826" y="850" width="348" height="40" fill="#7c8691"/><rect x="826" y="850" width="348" height="7" fill="#aab3be"/><rect x="826" y="882" width="348" height="8" fill="#525b66"/>')
A('<g fill="#3c444e">' + "".join(f'<rect x="{x}" y="862" width="16" height="12" rx="1.5"/>' for x in range(842, 1160, 30)) + "</g>")
A('<g fill="#5d6772"><rect x="846" y="890" width="26" height="12"/><rect x="1128" y="890" width="26" height="12"/><rect x="930" y="890" width="20" height="12"/><rect x="1050" y="890" width="20" height="12"/></g>')
A('<g stroke="#ffb53c" stroke-width="3" stroke-dasharray="8 8"><path d="M826,858H1174"/></g></g>')

# fixed service structure (the launch tower)
A('<g class="tower">' + lattice(752, 812, 900, 324, 48))
A('<rect x="772" y="324" width="16" height="576" fill="#3a4350" opacity=".9"/>')
A('<g fill="#a7b0bb">' + "".join(f'<rect x="744" y="{y}" width="76" height="5"/>' for y in range(324, 900, 48)) + "</g>")
A('<g class="towerlights" fill="#ffe7a0">' + "".join(f'<circle cx="{x}" cy="{y+12}" r="2.4"/>' for y in range(324, 880, 48) for x in (758, 806)) + "</g>")
A('<path d="M778,324 L780,196 L784,196 L786,324Z" fill="#e9edf2"/><path d="M782,196V176" stroke="#cfd6de" stroke-width="2"/><circle class="blink" cx="782" cy="176" r="3.4" fill="#ff5a4f"/>')
A('<rect x="744" y="316" width="76" height="9" fill="#c3cad3"/><path d="M744,316V300H820V316" fill="none" stroke="#a7b0bb" stroke-width="2"/><path d="M754,316V300M766,316V300M778,316V300M790,316V300M802,316V300" stroke="#a7b0bb" stroke-width="1.4"/>')
A('<circle class="rangelight" cx="812" cy="336" r="5" fill="#3ddc84"/>')
A("</g>")

A("</g>")  # /world (back half)

# ================================================================== the stack (rises at liftoff)
A('<g class="stack">')
# flames sit behind the vehicle
A('<g class="flames">')
for x in (933, 1067):
    A(f'<path class="flame fsrb" d="M{x-17},852 C{x-34},980 {x-20},1150 {x},1300 C{x+20},1150 {x+34},980 {x+17},852Z" fill="url(#w7-fsrb)"/>')
    A(f'<path class="flame fsrb core" d="M{x-10},852 C{x-16},930 {x-8},1010 {x},1080 C{x+8},1010 {x+16},930 {x+10},852Z" fill="#fffbe0"/>')
for x, y in ((1000, 838), (984, 848), (1016, 848)):
    A(f'<path class="flame fme" d="M{x-8},{y} C{x-13},{y+50} {x-6},{y+110} {x},{y+150} C{x+6},{y+110} {x+13},{y+50} {x+8},{y}Z" fill="url(#w7-fme)"/>')
    A(f'<g class="flame fme" fill="#ffffff" opacity=".85"><ellipse cx="{x}" cy="{y+22}" rx="4.5" ry="7"/><ellipse cx="{x}" cy="{y+46}" rx="3.6" ry="6"/><ellipse cx="{x}" cy="{y+68}" rx="2.8" ry="5"/></g>')
A("</g>")

# external tank
A('<g class="et">')
A('<path d="M954,800 L954,404 C954,352 974,312 1000,292 C1026,312 1046,352 1046,404 L1046,800 Q1000,824 954,800Z" fill="url(#w7-et)"/>')
A('<path d="M1000,292 V278" stroke="#8a8f96" stroke-width="3" stroke-linecap="round"/>')
A('<path d="M993,300 C996,296 1004,296 1007,300 L1011,312 H989Z" fill="#7f868f"/>')
A('<g stroke="#8a4416" stroke-width="1.4" opacity=".75">' + "".join(f'<path d="M{x},472V528"/>' for x in range(958, 1046, 5)) + "</g>")
A('<path d="M954,470H1046M954,530H1046" stroke="#7a3a12" stroke-width="2.4"/>')
A('<path d="M954,404 C980,396 1020,396 1046,404" fill="none" stroke="#8f4a1c" stroke-width="1.6" opacity=".8"/>')
A('<path d="M1034,410 V790" stroke="#5c2909" stroke-width="3" opacity=".55"/><path d="M1039,410 V790" stroke="#f0a060" stroke-width="1.2" opacity=".5"/>')
A('<g fill="#f6c79a" opacity=".16"><path d="M962,420 C962,372 978,330 998,306 C984,336 976,372 976,420 V790 H962Z"/></g>')
A('<path class="frost" d="M954,560 H1046 V800 Q1000,824 954,800Z" fill="#ffffff"/>')
A("</g>")

# solid rocket boosters
def srb(x, side):
    s = [f'<g class="srb {side}">']
    s.append(f'<path d="M{x-21},812 L{x-28},848 H{x+28} L{x+21},812Z" fill="url(#w7-srb)"/><rect x="{x-28}" y="844" width="56" height="6" fill="#59626e"/>')
    s.append(f'<path d="M{x-12},850 L{x-17},862 H{x+17} L{x+12},850Z" fill="url(#w7-bell)"/>')
    s.append(f'<path d="M{x-20},812 V392 C{x-20},372 {x-8},356 {x},346 C{x+8},356 {x+20},372 {x+20},392 V812Z" fill="url(#w7-srb)"/>')
    s.append(f'<path d="M{x-6},353 C{x-3},349 {x+3},349 {x+6},353 L{x+8},360 H{x-8}Z" fill="#4c5560"/>')
    s.append(f'<g stroke="#8d97a3" stroke-width="1.5" opacity=".9"><path d="M{x-20},470H{x+20}M{x-20},560H{x+20}M{x-20},650H{x+20}M{x-20},736H{x+20}"/></g>')
    s.append(f'<rect x="{x-20}" y="396" width="40" height="9" fill="#2a3038"/><rect x="{x-20}" y="424" width="40" height="3" fill="#59626e"/>')
    s.append(f'<rect x="{x-20}" y="772" width="40" height="7" fill="#c9a24a"/><rect x="{x-20}" y="800" width="40" height="5" fill="#59626e"/>')
    s.append(f'<path d="M{x+(13 if side=="l" else -13)},400 V808" stroke="#59626e" stroke-width="2.4" opacity=".7"/>')
    s.append("</g>")
    return "".join(s)
A(srb(933, "l")); A(srb(1067, "r"))

# orbiter
A('<g class="orbiter">')
# wings (double delta), elevons, black leading edges
for sgn, nm in ((-1, "l"), (1, "r")):
    f = lambda dx: CX + sgn * dx
    A(f'<path d="M{f(27)},512 L{f(40)},606 L{f(128)},782 L{f(133)},812 L{f(27)},808Z" fill="url(#w7-wing)"/>')
    A(f'<path d="M{f(27)},512 L{f(40)},606 L{f(128)},782 L{f(133)},812" fill="none" stroke="#1d2127" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>')
    A(f'<path d="M{f(40)},790 L{f(130)},796 L{f(133)},812 L{f(40)},808Z" fill="#b6bfc9"/><path d="M{f(84)},792V810" stroke="#7f8995" stroke-width="1.4"/>')
    A(f'<path d="M{f(40)},620 L{f(112)},770" stroke="#aeb7c2" stroke-width="1.2" opacity=".8"/><path d="M{f(34)},700 H{f(84)}" stroke="#aeb7c2" stroke-width="1.2" opacity=".6"/>')
A(f'<text x="1078" y="774" font-family="Arial,Helvetica,sans-serif" font-size="9.5" font-weight="700" fill="#2a3038" text-anchor="middle" letter-spacing="1">WILDCAT</text>')
A(f'<g transform="translate(922,766)"><circle r="9" fill="#00693c" stroke="#fff" stroke-width="1"/><text y="3.4" font-family="Arial,Helvetica,sans-serif" font-size="8.5" font-weight="700" fill="#fff" text-anchor="middle">WU</text></g>')
# fuselage
A('<path d="M971,470 C971,440 986,426 1000,422 C1014,426 1029,440 1029,470 L1029,812 H971Z" fill="url(#w7-orb)"/>')
A('<path d="M978,452 C980,436 990,427 1000,424 C1010,427 1020,436 1022,452 C1010,444 990,444 978,452Z" fill="url(#w7-tile)"/>')
# cockpit windows
A('<g fill="#0f1319" stroke="#5a626d" stroke-width=".8"><path d="M981,470 L986,461 L991,460 L989,471Z"/><path d="M991.5,471 L993,460 L999,459 L999,471Z"/><path d="M1001,471 L1001,459 L1007,460 L1008.5,471Z"/><path d="M1011,471 L1009,460 L1014,461 L1019,470Z"/><rect x="992" y="477" width="6" height="5" rx="1"/><rect x="1002" y="477" width="6" height="5" rx="1"/></g>')
A('<path d="M973,486 H1027" stroke="#aeb7c2" stroke-width="1.2"/>')
# payload bay doors
A('<g class="baydoors"><rect x="976" y="500" width="48" height="236" rx="3" fill="#f7f9fb" stroke="#9aa4b0" stroke-width="1.4"/><path d="M1000,500V736M976,559H1024M976,618H1024M976,677H1024" stroke="#b4bdc8" stroke-width="1.3"/><g fill="#dfe5ec"><rect x="979" y="504" width="18" height="51"/><rect x="1003" y="504" width="18" height="51"/><rect x="979" y="563" width="18" height="51"/><rect x="1003" y="563" width="18" height="51"/></g></g>')
# open payload bay, shown in orbit: the payload is the finished lesson
A('<g class="bayopen"><rect x="976" y="500" width="48" height="236" rx="3" fill="#10151d" stroke="#59626e" stroke-width="1.4"/><g stroke="#2c3440" stroke-width="1.2"><path d="M976,559H1024M976,618H1024M976,677H1024"/></g>')
A('<rect x="986" y="566" width="28" height="100" rx="5" fill="#d9b24a" stroke="#8a6a1a" stroke-width="1.4"/><path d="M986,590H1014M986,616H1014M986,642H1014" stroke="#8a6a1a" stroke-width="1.2"/><rect x="991" y="520" width="18" height="34" rx="3" fill="#aab3be"/><circle cx="1000" cy="700" r="12" fill="#e9edf2" stroke="#8a94a1" stroke-width="1.4"/><circle cx="1000" cy="700" r="4" fill="#59626e"/>')
A('<path d="M976,500 L948,506 V730 L976,736Z" fill="#c8d0d9" stroke="#8a94a1" stroke-width="1.2"/><path d="M1024,500 L1052,506 V730 L1024,736Z" fill="#c8d0d9" stroke="#8a94a1" stroke-width="1.2"/><g stroke="#e8eef5" stroke-width="2" opacity=".8"><path d="M955,512V724M962,510V726M1045,512V724M1038,510V726"/></g></g>')
# OMS pods, tail, engines
A('<path d="M973,748 C973,738 996,738 996,750 V816 H973Z" fill="url(#w7-orb)" stroke="#9aa4b0" stroke-width="1"/><path d="M1004,750 C1004,738 1027,738 1027,748 V816 H1004Z" fill="url(#w7-orb)" stroke="#9aa4b0" stroke-width="1"/>')
A('<path d="M973,806 H996 V816 H973Z M1004,806 H1027 V816 H1004Z" fill="#2a3038"/>')
for x, y in ((984, 826), (1016, 826)):
    A(f'<path d="M{x-6},{y-8} L{x-10},{y+22} H{x+10} L{x+6},{y-8}Z" fill="url(#w7-bell)"/><ellipse cx="{x}" cy="{y+22}" rx="10" ry="2.6" fill="#0c0e12"/>')
A('<path d="M994,808 L990,838 H1010 L1006,808Z" fill="url(#w7-bell)"/><ellipse cx="1000" cy="838" rx="10" ry="2.6" fill="#0c0e12"/>')
A('<path d="M996,700 L994,826 H1006 L1004,700 C1003,694 997,694 996,700Z" fill="#eef1f5" stroke="#8a94a1" stroke-width="1"/><path d="M1000,698 V826" stroke="#1d2127" stroke-width="2.4"/><path d="M994.6,770H1005.4" stroke="#8a94a1" stroke-width="1"/>')
A('<circle class="navlight" cx="869" cy="806" r="2.6" fill="#ff5a4f"/><circle class="navlight" cx="1131" cy="806" r="2.6" fill="#3ddc84"/>')
A("</g>")
# markers used by the launch effects
A('<circle class="noz nl" cx="933" cy="862" r="1" fill="none"/><circle class="noz nr" cx="1067" cy="862" r="1" fill="none"/><circle class="noz nm" cx="1000" cy="850" r="1" fill="none"/>')
A("</g>")  # /stack

# front half of the world: everything drawn in front of the vehicle
A('<g class="world wf">')

# hold-down posts in front of the booster skirts
A('<g class="holddown" fill="#59626e"><rect x="905" y="844" width="12" height="8"/><rect x="949" y="844" width="12" height="8"/><rect x="1039" y="844" width="12" height="8"/><rect x="1083" y="844" width="12" height="8"/></g>')

# swing arms
A('<g class="arm tankarm"><path d="M812,512 L954,500 V508 L812,524Z" fill="#8894a3"/><path d="M812,518 L954,504" stroke="#c3cad3" stroke-width="1.4"/><rect x="944" y="494" width="12" height="20" rx="2" fill="#5a626d"/></g>')
A('<g class="arm crewarm"><path d="M812,458 H962 V470 H812Z" fill="#9aa4b0"/><path d="M812,458 H962" stroke="#dfe5ec" stroke-width="2"/><g stroke="#6c7684" stroke-width="1.3"><path d="M826,458L838,470M850,458L862,470M874,458L886,470M898,458L910,470M922,458L934,470M946,458L958,470"/></g><path d="M812,448 H962" stroke="#c3cad3" stroke-width="1.4"/><g stroke="#c3cad3" stroke-width="1.1"><path d="M830,448V458M860,448V458M890,448V458M920,448V458M950,448V458"/></g><rect x="950" y="440" width="26" height="36" rx="3" fill="#f4f6f9" stroke="#8a94a1" stroke-width="1.4"/><rect x="957" y="448" width="12" height="20" rx="1.5" fill="#2a3038"/><rect class="hatchlight" x="957" y="448" width="12" height="20" rx="1.5" fill="#ffe7a0"/></g>')
A('<g class="arm ventarm"><path d="M812,318 L986,302 V310 L812,332Z" fill="#8894a3"/><path d="M812,324 L986,306" stroke="#c3cad3" stroke-width="1.4"/><g class="hood"><path d="M980,296 C984,278 1016,278 1020,296 L1024,312 H976Z" fill="#dfe5ec" stroke="#8a94a1" stroke-width="1.4"/><path d="M984,300 H1016" stroke="#8a94a1" stroke-width="1.2"/></g></g>')

# crew walking the access arm
A('<g class="crew">')
for k in range(3):
    A(f'<g class="astro a{k+1}"><circle cx="820" cy="442" r="3.4" fill="#f4f6f9" stroke="#59626e" stroke-width=".8"/><rect x="817" y="445" width="6" height="8" rx="1.6" fill="#f08a24"/><path d="M818.5,453v5M821.5,453v5" stroke="#f08a24" stroke-width="2" stroke-linecap="round"/></g>')
A("</g>")

# rotating service structure (rolls back after the payload is loaded)
A('<g class="rss">')
A(lattice(552, 600, 900, 420, 48, stroke="#7b8794", w=2))
A(lattice(690, 738, 900, 700, 40, stroke="#7b8794", w=2))
A('<rect x="566" y="430" width="176" height="270" fill="#5d6772"/><rect x="566" y="430" width="176" height="270" fill="none" stroke="#a7b0bb" stroke-width="2"/>')
A('<rect x="586" y="456" width="136" height="206" fill="#dfe5ec"/><rect x="586" y="456" width="136" height="206" fill="none" stroke="#8a94a1" stroke-width="2"/><path d="M654,456V662M586,525H722M586,594H722" stroke="#aab3be" stroke-width="2"/>')
A('<g stroke="#7b8794" stroke-width="2"><path d="M566,430L742,700M742,430L566,700" opacity=".35"/></g>')
A('<rect x="560" y="420" width="188" height="12" fill="#a7b0bb"/><rect x="560" y="698" width="188" height="8" fill="#a7b0bb"/>')
A('<g fill="#ffe7a0" class="towerlights"><circle cx="576" cy="446" r="2.4"/><circle cx="732" cy="446" r="2.4"/><circle cx="576" cy="686" r="2.4"/><circle cx="732" cy="686" r="2.4"/></g>')
A('<g stroke="#ffb53c" stroke-width="4" stroke-dasharray="9 9"><path d="M566,704H742"/></g>')
A("</g>")

# vapour
A('<g class="vapor v-top">' + "".join(f'<circle class="puff" style="animation-delay:-{k*.8:.1f}s" cx="{1006+k*2}" cy="292" r="{10+k}" fill="url(#w7-smoke)"/>' for k in range(6)) + "</g>")
A('<g class="vapor v-low">' + "".join(f'<circle class="puff low" style="animation-delay:-{k*.9:.1f}s" cx="{960+k*20}" cy="846" r="{12+k%3*3}" fill="url(#w7-smoke)"/>' for k in range(5)) + "</g>")

# sound-suppression water
A('<g class="deluge">' + "".join(f'<path class="jet" style="animation-delay:-{k*.13:.2f}s" d="M{x},852 C{x+dx*.4:.0f},868 {x+dx:.0f},880 {x+dx*1.3:.0f},902" stroke="url(#w7-water)" stroke-width="5" fill="none" stroke-linecap="round"/>' for k, (x, dx) in enumerate([(880, 40), (905, 30), (1095, -30), (1120, -40), (960, 16), (1040, -16), (850, 46), (1150, -46)])) + '<ellipse cx="1000" cy="900" rx="150" ry="10" fill="#dff1ff" opacity=".35"/></g>')
A('<g class="sparks" fill="#ffd66b">' + "".join(f'<circle class="spk" style="animation-delay:-{k*.11:.2f}s" cx="{968+ (k*13)%64}" cy="{852+(k*7)%10}" r="1.8"/>' for k in range(14)) + "</g>")

# smoke bank for the lecture's CSS-only liftoff (the module adds live particles on a canvas)
A('<g class="smokebank">')
for k in range(26):
    side = -1 if k % 2 else 1
    A(f'<circle class="sb" style="--dx:{side*random.uniform(120,560):.0f}px;--dy:{random.uniform(-150,20):.0f}px;--sc:{random.uniform(2.6,6):.1f};animation-delay:{k*.07:.2f}s" cx="{1000+side*random.uniform(10,60):.0f}" cy="{random.uniform(880,930):.0f}" r="34" fill="url(#w7-smoke)"/>')
A("</g>")

# crew van
A('<g class="van"><rect x="0" y="-22" width="58" height="20" rx="5" fill="#cfd6de"/><rect x="2" y="-22" width="54" height="7" rx="3" fill="#eef1f5"/><rect x="6" y="-18" width="12" height="8" rx="1.5" fill="#22303f"/><rect x="21" y="-18" width="9" height="7" rx="1" fill="#22303f"/><rect x="33" y="-18" width="9" height="7" rx="1" fill="#22303f"/><rect x="45" y="-18" width="8" height="7" rx="1" fill="#22303f"/><rect x="0" y="-9" width="58" height="2.4" fill="#00693c"/><circle cx="13" cy="-2" r="5" fill="#15181d"/><circle cx="45" cy="-2" r="5" fill="#15181d"/><circle cx="13" cy="-2" r="1.8" fill="#8a94a1"/><circle cx="45" cy="-2" r="1.8" fill="#8a94a1"/><path class="vanlight" d="M0,-12 L-46,-20 V2 Z" fill="#fff3c4" opacity=".4"/></g>')

# countdown clock on the lawn
A('<g class="clock"><path d="M668,1022V1046M852,1022V1046" stroke="#3b424c" stroke-width="7"/><rect x="644" y="962" width="232" height="62" rx="6" fill="#0a0c10" stroke="#59626e" stroke-width="3"/><rect x="652" y="970" width="216" height="46" rx="3" fill="#120d06"/>')
A('<text class="clock-t" x="760" y="1006" text-anchor="middle" font-family="\'Share Tech Mono\',ui-monospace,Menlo,Consolas,monospace" font-size="38" fill="#ffb53c" letter-spacing="2">T-00:10:00</text>')
A('<path d="M640,1046H880" stroke="#22302a" stroke-width="5"/></g>')

# helicopter on range patrol
A('<g class="heli"><g transform="translate(0,0)"><ellipse cx="0" cy="0" rx="20" ry="9" fill="#1b2431"/><path d="M-18,-2 L-52,-5 V1 L-18,4Z" fill="#1b2431"/><path d="M-52,-12V6" stroke="#1b2431" stroke-width="3"/><path d="M4,-2 C10,-6 16,-4 18,0 H4Z" fill="#6fe0ff" opacity=".7"/><path d="M-10,12H14M-4,8V12M8,8V12" stroke="#1b2431" stroke-width="2"/><path d="M0,-9V-14" stroke="#1b2431" stroke-width="2"/><ellipse class="rotor" cx="0" cy="-14" rx="38" ry="2.4" fill="#aab3be" opacity=".6"/><circle class="blink" cx="-52" cy="-12" r="2.4" fill="#ff5a4f"/><path d="M14,6 L70,58 L24,60Z" fill="#fff3c4" opacity=".14"/></g></g>')

# birds
A('<g class="birds" fill="none" stroke="#0b1326" stroke-width="2.2" stroke-linecap="round"><path class="bird" d="M0,0 q7,-8 14,0 q7,-8 14,0"/><path class="bird b2" d="M40,16 q6,-7 12,0 q6,-7 12,0"/><path class="bird b3" d="M-34,22 q5,-6 10,0 q5,-6 10,0"/></g>')

# the viewing stand: spectators and camera flashes along the bottom edge
A('<g class="crowd">')
x = 12
heads = []
while x < 1910:
    r = random.uniform(11, 16)
    y = random.uniform(1036, 1056)
    heads.append((x, y, r))
    x += random.uniform(24, 40)
d = "M0,1080"
for (hx, hy, r) in heads:
    d += f"L{hx-r*1.5:.0f},1080 L{hx-r*1.4:.0f},{hy+r*1.7:.0f} Q{hx:.0f},{hy+r*.1:.0f} {hx+r*1.4:.0f},{hy+r*1.7:.0f} L{hx+r*1.5:.0f},1080"
A(f'<path d="{d}L1920,1080Z" fill="#05080f"/>')
for (hx, hy, r) in heads:
    A(f'<circle cx="{hx:.0f}" cy="{hy:.0f}" r="{r*.78:.1f}" fill="#05080f"/>')
    if random.random() < .3:
        A(f'<path d="M{hx+r:.0f},{hy+r*1.6:.0f} L{hx+r*1.5:.0f},{hy-r*.6:.0f}" stroke="#05080f" stroke-width="5" stroke-linecap="round"/><rect x="{hx+r*1.1:.0f}" y="{hy-r*1.2:.0f}" width="9" height="7" rx="1.5" fill="#05080f"/>')
for k in range(16):
    hx, hy, r = random.choice(heads)
    A(f'<path class="flash" style="animation-delay:-{random.uniform(0,7):.1f}s" transform="translate({hx+r*1.5:.0f},{hy-r*1.1:.0f})" d="M0,-9L2,-2L9,0L2,2L0,9L-2,2L-9,0L-2,-2Z" fill="#fff"/>')
A("</g>")
A("</g>")  # /world

# high cloud deck the shuttle punches through on the way up
A('<g class="hiclouds">')
for k in range(16):
    x = random.uniform(-100, 2000); y = random.uniform(-1500, -200); s = random.uniform(1.2, 3)
    A(f'<g transform="translate({x:.0f},{y:.0f}) scale({s:.1f})" fill="#ffffff" opacity="{random.uniform(.5,.92):.2f}"><ellipse rx="150" ry="34"/><ellipse cx="-70" cy="-16" rx="80" ry="30"/><ellipse cx="60" cy="-22" rx="96" ry="36"/><ellipse cx="10" cy="12" rx="170" ry="24" fill="#dfe9f5"/></g>')
A("</g>")

# Earth seen from orbit
A('<g class="earth"><circle cx="960" cy="3020" r="2300" fill="url(#w7-atmo)"/><circle cx="960" cy="3020" r="2240" fill="url(#w7-earth)"/><g clip-path="url(#w7-earthclip)">')
A('<g fill="#2f8f5b" opacity=".85"><path d="M420,890 C520,840 700,836 820,860 C900,880 880,930 800,950 C700,980 640,1040 520,1050 C440,1060 360,1010 380,950Z"/><path d="M1240,850 C1340,820 1500,836 1580,880 C1640,920 1600,980 1520,1000 C1440,1030 1330,1010 1290,960 C1250,920 1200,880 1240,850Z"/></g>')
A('<g fill="#d9c58a" opacity=".55"><path d="M560,900 C640,880 740,884 780,910 C720,940 620,950 560,930Z"/><path d="M1360,880 C1420,870 1490,880 1520,910 C1470,930 1400,930 1360,905Z"/></g>')
A('<g fill="#ffffff" opacity=".8"><path d="M300,870 C420,836 600,850 700,820 C820,790 960,810 1060,800 C960,836 840,826 740,860 C620,900 440,880 300,900Z"/><path d="M1020,930 C1140,900 1320,930 1460,900 C1580,880 1700,900 1780,930 C1660,930 1560,950 1440,956 C1300,964 1140,960 1020,950Z"/><path d="M200,1000 C340,980 520,1000 660,980 C600,1010 420,1030 260,1030Z"/><path d="M820,1010 C940,990 1100,1010 1220,1000 C1140,1040 940,1050 820,1036Z"/></g>')
A('</g></g>')

A("</svg>")

out = Path(__file__).resolve().parent / "scene.html"
out.write_text("\n".join(o) + "\n", encoding="utf-8")
print(f"Wrote {out} ({out.stat().st_size:,} bytes)")
