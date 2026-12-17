/* Week 2, The Game Plan: the coach draws the play, checks off C-R-A-F-T, then kicks it through the uprights. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, torus, eOut, eIO, eIn, clamp, tube, FONT_D, FONT_T, path, mesh, grass, lathe } from '../kit.js';
import { stand, mix, ARM, stroll, walk, jump } from '../cat.js';
import { ENV, wk, clock } from './index.js';

export default function w2({ cat }) {
  const g = new THREE.Group();
  /* field: 1 yard = .5 units, goal line at x = 18, end zone to x = 26 */
  const FT = ctex(4096, 2048, (c) => { c.scale(2, 2); const w = 2048, h = 1024;
    const X = x => (x + 34) / 60 * w;
    for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#2f9a48' : '#278a3f'; c.fillRect(X(-34 + i * 2.5), 0, w / 24 + 1, h); }
    c.fillStyle = '#0b5a2b'; c.fillRect(X(18), 0, X(26) - X(18), h);
    c.fillStyle = '#fff'; c.fillRect(0, 34, w, 12); c.fillRect(0, h - 46, w, 12); c.fillRect(X(26) - 6, 0, 12, h);
    for (let x = -32; x <= 18; x += 2.5) { c.fillRect(X(x) - 4, 40, 8, h - 80); for (let k = 1; k < 5; k++) { c.fillRect(X(x + k * .5) - 2, h * .36, 4, 22); c.fillRect(X(x + k * .5) - 2, h * .64 - 22, 4, 22); } }
    c.font = `110px ${FONT_D}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    [[13, '10'], [8, '20'], [3, '30'], [-2, '40'], [-7, '50'], [-12, '40'], [-17, '30'], [-22, '20']].forEach(n => { c.fillText(n[1], X(n[0]), h * .2); c.save(); c.translate(X(n[0]), h * .8); c.rotate(PI); c.fillText(n[1], 0, 0); c.restore(); });
    c.save(); c.translate(X(22), h / 2); c.rotate(-PI / 2); c.font = `170px ${FONT_D}`; c.fillStyle = '#f9c31d'; c.fillText('WILDCATS', 0, 10); c.restore();
  });
  const fieldM = mat(0xffffff, { r: .95, t: 'turf', tmk: 0, ts: .5 }); fieldM.map = FT;
  plane(60, 28, fieldM, { r: [-PI / 2, 0, 0], p: [-4, 0, 0], to: g, cast: false });
  const blades = grass(60, 28, 0xffffff, { p: [-4, .003, 0], to: g, len: .05, cell: .035, far: 26 }); blades.material.map = FT;      /* short blades that carry the field's paint */
  plane(200, 140, mat(0x1f6a35, { r: 1, t: 'turf', tmk: 0 }), { r: [-PI / 2, 0, 0], p: [0, -.02, 0], to: g, cast: false });
  [[18, 12.9], [18, -12.9], [26, 12.9], [26, -12.9]].forEach(q => rbox(.13, .46, .13, .03, mat(0xff6a3a, { r: .7 }), { p: [q[0], .23, q[1]], to: g }));       /* corner pylons */
  /* goalpost */
  const gold = mat(0xf9c31d, { r: .35, m: .5 });
  cyl(.16, .2, 3, gold, { p: [26.6, 1.5, 0], to: g }, 14); g.add(bar([26.6, 3, 0], [25, 3, 0], .14, gold));
  g.add(bar([25, 3, -2.8], [25, 3, 2.8], .12, gold)); [-2.8, 2.8].forEach(z => g.add(bar([25, 3, z], [25, 10, z], .1, gold)));
  [-2.8, 2.8].forEach(z => box(.02, .5, .3, mat(0xff6a3a, { r: .8, side: THREE.DoubleSide }), { p: [25, 9.8, z + .16], to: g, cast: false }));
  cyl(.42, .42, 1.9, mat(0x0e6b34, { r: .8, t: 'fabric', ts: 2, tl: true }), { p: [26.6, .95, 0], to: g }, 20); [.25, 1.65].forEach(y => cyl(.43, .43, .1, mat(0xf9c31d, { r: .7 }), { p: [26.6, y, 0], to: g, cast: false }, 20));   /* the post's pad */
  [[25, 3, -2.8], [25, 3, 2.8], [25, 3, 0]].forEach(q => sph(q[2] ? .13 : .16, gold, { p: q, to: g }, 12, 8));
  /* bleachers along the far side: concrete steps, aisles, a wall of banners, and a crowd of people */
  const R = rng(21), seats = [], AISLE = [-22, -6, 10, 26];
  const stepA = mat(0x2a3550, { r: .85, t: 'concrete', ts: .8 }), stepB = mat(0x232d45, { r: .85, t: 'concrete', ts: .8 });
  for (let r = 0; r < 9; r++) { box(64, .7, 1.3, r % 2 ? stepA : stepB, { p: [-2, .35 + r * .7, -17 - r * 1.3], to: g, cast: false });
    box(64, .06, .34, mat(0xb9c0c9, { r: .4, m: .6 }), { p: [-2, .7 + r * .7 + .21, -17 - r * 1.3 - .3], to: g, cast: false });                     /* the bench plank of this row */
    for (let i = 0; i < 70; i++) { const x = -33 + i * .9 + R() * .2, keep = R() > .16, q = [R(), R(), R()]; if (keep && !AISLE.some(v => Math.abs(x - v) < .8)) seats.push([x, .7 + r * .7, -17 - r * 1.3 + .1, q[0], q[1], q[2]]); } }
  AISLE.forEach(x => { const st = grp({ p: [x, 0, 0], to: g }); for (let r = 0; r < 18; r++) box(1.3, .35, .66, mat(0x59606c, { r: .8, t: 'concrete', ts: .6 }), { p: [0, .2 + r * .35, -16.4 - r * .65], to: st, cast: false });
 });
  box(64, 9, .5, mat(0x1b2338, { r: .9 }), { p: [-2, 3.2, -29.2], to: g, cast: false });
  box(64, 1.15, .25, mat(0x0b5a2b, { r: .8 }), { p: [-2, .575, -16.1], to: g, cast: false }); box(64, .06, .3, mat(0xf9c31d, { r: .4, m: .5 }), { p: [-2, 1.18, -16.1], to: g, cast: false });
  ['GO WILDCATS', 'PLAN THE PROMPT', 'HOME OF THE WILDCATS', 'CHECK THE ANSWER', 'GO WILDCATS', 'WILDCAT PRIDE', 'PLAN THE PROMPT', 'GO WILDCATS'].forEach((w, i) => g.add(sign([w], 7.2, .8, { p: [-30 + i * 8, .6, -15.965], bg: i % 2 ? '#f9c31d' : '#0e6b34', fg: i % 2 ? '#07351a' : '#f9c31d', px: 1024, radius: .08 })));
  const cc = [0x14833f, 0xf9c31d, 0xfff8e6, 0x0e6b34, 0xffd84f, 0xe9e2d2], skin = [0xf1c9a5, 0xe0ac7e, 0xc68a5c, 0x9c6a43, 0x6f4a2f], hairC = [0x2b1d14, 0x4a2f1b, 0x15120f, 0xb8863b, 0x8a8a8a, 0xf9c31d, 0x14833f];
  const N = seats.length, plain = mat(0xffffff, { r: .9, t: 0 });
  const torso = instDyn(new THREE.CapsuleGeometry(.2, .2, 4, 10), plain, N), heads = instDyn(new THREE.SphereGeometry(.15, 10, 8), mat(0xffffff, { r: .7, t: 0 }), N), hair = instDyn(new THREE.SphereGeometry(.162, 10, 6, 0, TAU, 0, PI * .5), plain, N);
  const fans = seats.map((q, i) => i).filter(i => seats[i][4] < .4), arms = instDyn(new THREE.CapsuleGeometry(.05, .26, 3, 6), mat(0xffffff, { r: .7, t: 0 }), fans.length * 2);
  g.add(torso, heads, hair, arms);
  const ccol = new THREE.Color();
  seats.forEach((q, i) => { torso.setColorAt(i, ccol.set(cc[Math.floor(q[3] * cc.length)])); heads.setColorAt(i, ccol.set(skin[Math.floor(q[5] * skin.length)])); hair.setColorAt(i, ccol.set(hairC[Math.floor(q[4] * 7.3 % 1 * hairC.length)])); });
  fans.forEach((si, k) => { ccol.set(skin[Math.floor(seats[si][5] * skin.length)]); arms.setColorAt(k * 2, ccol); arms.setColorAt(k * 2 + 1, ccol); });
  /* light towers */
  const towers = [-26, -2, 22].map(x => {
    const tw = grp({ p: [x, 0, -32], to: g });
    cyl(.3, .45, 17, mat(0x59606c, { m: .6, r: .4 }), { p: [0, 8.5, 0], to: tw, cast: false }, 10);
    box(6.4, 3.2, .5, mat(0x2a2f38, { m: .5, r: .5 }), { p: [0, 18, 0], r: [.25, 0, 0], to: tw, cast: false });
    const lamps = inst(new THREE.SphereGeometry(.42, 10, 8), glow(0xf4f8ff, 4.5), 15, (i, d) => { d.position.set(-2.4 + (i % 5) * 1.2, 17 + Math.floor(i / 5) * 1.0, .4 - Math.floor(i / 5) * .25); }, { cast: false }); tw.add(lamps);
    return tw;
  });
  /* scoreboard beyond the end zone */
  const sb = grp({ p: [32, 0, -9], r: [0, -PI / 2 + .42, 0], to: g });
  [-3.4, 3.4].forEach(x => cyl(.22, .22, 6, mat(0x59606c, { m: .6, r: .4 }), { p: [x, 3, 0], to: sb }, 10));
  rbox(9.4, 4.6, .5, .12, mat(0x10141c, { r: .5 }), { p: [0, 7.6, 0], to: sb });
  sb.add(sign(['WILDCAT STADIUM'], 8.6, .7, { p: [0, 9.35, .27], bg: '#0b5a2b', fg: '#f9c31d', px: 1024, glow: 1.1, radius: .1 }));
  const sbA = sign(['PLAN  ·  PROMPT  ·  VERIFY'], 8.6, 1.5, { p: [0, 7.6, .27], bg: '#10141c', fg: '#ffe07a', px: 1024, glow: 1.3, radius: .05 }); sb.add(sbA);
  const sbB = sign(["IT'S GOOD!"], 8.6, 2.6, { p: [0, 7.3, .28], bg: '#10141c', fg: '#ffd84f', px: 1024, glow: 2.3, radius: .05 }); sb.add(sbB);
  [[0, 9.95, 9.7, .12], [0, 5.25, 9.7, .12]].forEach(q => box(q[2], q[3], .6, gold, { p: [0, q[1], 0], to: sb })); [-4.8, 4.8].forEach(x => box(.12, 4.8, .6, gold, { p: [x, 7.6, 0], to: sb }));
  sb.add(bar([-3.4, .4, 0], [3.4, 5, 0], .07, mat(0x59606c, { m: .6, r: .4 })), bar([3.4, .4, 0], [-3.4, 5, 0], .07, mat(0x59606c, { m: .6, r: .4 })));
  const bulbM = [glow(0xffe9a8, 2.2), glow(0xffe9a8, 2.2)];
  [0, 1].forEach(k => sb.add(inst(new THREE.SphereGeometry(.09, 8, 6), bulbM[k], 26, (i, d) => { const j = i * 2 + k, top = j < 26; d.position.set(-4.5 + (j % 26) * .36, top ? 10.06 : 5.14, .22); }, { cast: false })));
  /* whiteboard on an easel */
  const wb = grp({ p: [.9, 0, 0], to: g });
  [[-1.5, 0, -.35], [1.5, 0, -.35], [0, 0, -1.1]].forEach(l => wb.add(bar([l[0], 0, l[2]], [l[0] * .8, 2.7, -.08], .045, mat(0x8b9099, { m: .7, r: .35 }))));
  rbox(3.7, 2.3, .09, .04, mat(0x8b9099, { m: .7, r: .35 }), { p: [0, 1.6, 0], to: wb });
  const BT = ctex(1024, 624, (c, w, h) => {
    c.fillStyle = '#fbfdfb'; c.fillRect(0, 0, w, h);
    c.font = `58px ${FONT_D}`; c.fillStyle = '#0e6b34'; c.textBaseline = 'middle'; c.fillText('THE GAME PLAN', 34, 54);
    c.strokeStyle = '#c9d6cc'; c.lineWidth = 3; c.beginPath(); c.moveTo(34, 96); c.lineTo(590, 96); c.stroke();
    c.lineWidth = 9; c.lineCap = 'round';
    c.strokeStyle = '#d6312a'; [[110, 170], [230, 150], [350, 170], [470, 150], [290, 250]].forEach(p => { c.beginPath(); c.moveTo(p[0] - 20, p[1] - 20); c.lineTo(p[0] + 20, p[1] + 20); c.moveTo(p[0] + 20, p[1] - 20); c.lineTo(p[0] - 20, p[1] + 20); c.stroke(); });
    c.strokeStyle = '#0e6b34'; [[110, 470], [200, 440], [290, 440], [380, 440], [470, 470], [290, 540]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], 22, 0, TAU); c.stroke(); });
    c.fillStyle = '#eef4ee'; c.fillRect(620, 0, w - 620, h); c.strokeStyle = '#0e6b34'; c.lineWidth = 5; c.beginPath(); c.moveTo(620, 0); c.lineTo(620, h); c.stroke();
    ['Context', 'Role', 'Ask', 'Format', 'Test'].forEach((wd, i) => { const y = 78 + i * 116;
      c.fillStyle = '#0e6b34'; c.beginPath(); c.roundRect(646, y - 42, 84, 84, 14); c.fill();
      c.font = `70px ${FONT_D}`; c.fillStyle = '#f9c31d'; c.textAlign = 'center'; c.fillText(wd[0], 688, y + 5);
      c.font = `700 46px ${FONT_T}`; c.fillStyle = '#1d1a16'; c.textAlign = 'left'; c.fillText(wd, 752, y + 3); });
  });
  plane(3.5, 2.13, new THREE.MeshStandardMaterial({ map: BT, roughness: .35 }), { p: [0, 1.6, .05], to: wb, cast: false });
  box(3.1, .035, .13, mat(0x8b9099, { m: .7, r: .35 }), { p: [0, .44, .1], to: wb });                                                              /* tray, markers and a wiper */
  [[-1.1, 0xd6312a, .2], [-.86, 0x0e6b34, -.15], [-.6, 0xf2a900, .1], [.2, 0x1d1a16, -.3]].forEach(q => { const mk = grp({ p: [q[0], .475, .1], r: [0, q[2], 0], to: wb }); cyl(.017, .017, .13, mat(0xfbfdfb, { r: .4 }), { r: [0, 0, PI / 2], to: mk, cast: false }, 10); cyl(.018, .018, .04, mat(q[1], { r: .4 }), { p: [.085, 0, 0], r: [0, 0, PI / 2], to: mk, cast: false }, 10); });
  box(.2, .05, .08, mat(0x2a2d33, { r: 1, t: 'fabric' }), { p: [1.05, .485, .1], to: wb, cast: false });
  [[-1.85, 2.75], [1.85, 2.75], [-1.85, .45], [1.85, .45]].forEach(q => sph(.05, mat(0x59606c, { m: .7, r: .35 }), { p: [q[0], q[1], 0], to: wb, cast: false }, 10, 8));
  const bx = x => -1.75 + x / 1024 * 3.5, by = y => 1.6 + 1.065 - y / 624 * 2.13;
  const routes = [[[110, 470], [110, 330], [60, 240]], [[470, 470], [470, 320], [560, 240], [560, 150]], [[290, 540], [290, 470], [360, 380], [400, 250], [330, 120]]].map((r, i) => {
    const m = tube(r.map(p => [bx(p[0]), by(p[1]), .07]), .024, mat(i === 2 ? 0xf2a900 : 0x0e6b34, { r: .5 }), { n: 40, rs: 6, cast: false, tension: .3 }); wb.add(m);
    const a = r[r.length - 1], b = r[r.length - 2], ah = cone(.07, .16, mat(i === 2 ? 0xf2a900 : 0x0e6b34, { r: .5 }), { p: [bx(a[0]), by(a[1]), .07], to: wb, cast: false }, 3);
    ah.rotation.z = Math.atan2(-(a[1] - b[1]), a[0] - b[0]) - PI / 2; ah.scale.z = .2;
    return { m, ah, n: m.geometry.index.count };
  });
  const checks = [0, 1, 2, 3, 4].map(i => { const s = sign(['✓'], .3, .3, { bg: null, fg: '#1f9d4d', font: FONT_T, px: 128 }); s.position.set(bx(985), by(78 + i * 116), .07); wb.add(s); return s; });
  /* ball and tee */
  const ball = grp({ s: 1.45, to: g }); sph(1, mat(0x8a4b22, { r: .55, t: 'stucco', ts: .09, tk: .5, tl: true }), { s: [.33, .2, .2], to: ball }, 32, 20);
  [-1, 1].forEach(sd => mesh(new THREE.CylinderGeometry(.148, .168, .03, 24, 1, true), mat(0xffffff, { r: .7, side: THREE.DoubleSide }), { p: [sd * .195, 0, 0], r: [0, 0, sd * PI / 2], to: ball, cast: false }));   /* the two white stripes */
  [[0, 0, 0], [PI / 2, 0, 0]].forEach(r => torus(1, .012, mat(0x5a2f14, { r: .7 }), { r, s: [.331, .201, .2], to: ball, cast: false }, TAU, 48));
  box(.26, .012, .03, mat(0xffffff), { p: [0, .2, 0], to: ball, cast: false }); [-.08, 0, .08].forEach(x => box(.02, .012, .1, mat(0xffffff), { p: [x, .2, 0], to: ball, cast: false }));
  cone(.1, .12, mat(0xff6a3a, { r: .7 }), { p: [5.2, .06, 1.6], to: g }, 10);
  /* sideline bench and cooler */
  const bn = grp({ p: [-5.2, 0, -3.2], to: g }); box(3.4, .1, .6, mat(0xd7dbe0, { m: .6, r: .4 }), { p: [0, .5, 0], to: bn }); [-1.4, 1.4].forEach(x => box(.1, .5, .5, mat(0x59606c, { m: .6 }), { p: [x, .25, 0], to: bn }));
  cyl(.3, .3, .62, mat(0xff7a1a, { r: .6 }), { p: [1.1, .86, 0], to: bn }, 16); cyl(.31, .31, .1, mat(0xffffff, { r: .5 }), { p: [1.1, 1.2, 0], to: bn }, 16);
  cyl(.035, .035, .08, mat(0xffffff, { r: .5 }), { p: [1.1, .7, .32], r: [PI / 2, 0, 0], to: bn, cast: false }, 8); [-1.4, 1.4].forEach(x => box(.1, .06, .8, mat(0x59606c, { m: .6 }), { p: [x, .03, 0], to: bn }));
  [[-.95, .3], [-.35, -.5]].forEach(q => { const hm = grp({ p: [q[0], .76, .02], r: [0, q[1], 0], to: bn });                                          /* two helmets waiting on the bench */
    sph(.21, mat(0xf9c31d, { r: .25, t: 0 }), { to: hm }, 20, 14); torus(.212, .016, mat(0x0e6b34, { r: .4 }), { r: [0, PI / 2, 0], to: hm, cast: false }, PI, 20);
    [-.06, .02, .1].forEach((y, i) => torus(.2 - i * .012, .012, mat(0x8b9099, { m: .7, r: .35 }), { p: [0, -y, .06], r: [PI / 2, 0, 0], to: hm, cast: false }, PI, 16)); });
  const crate = grp({ p: [.25, .55, 0], to: bn }); box(.5, .1, .28, mat(0x2a2f38, { r: .6 }), { p: [0, .05, 0], to: crate });
  for (let i = 0; i < 4; i++) { cyl(.045, .045, .2, mat(0x14833f, { r: .5 }), { p: [-.18 + i * .12, .17, 0], to: crate }, 10); cyl(.03, .04, .05, mat(0xffffff, { r: .5 }), { p: [-.18 + i * .12, .295, 0], to: crate, cast: false }, 10); }
  box(.5, .03, .32, mat(0xfbfdfb, { r: 1, t: 'fabric', ts: 2, tk: 3 }), { p: [-1.45, .57, 0], r: [0, .2, 0], to: bn });                                 /* a towel */
  /* celebration confetti */
  const NC = 120, CR = rng(8), cf = Array.from({ length: NC }, () => [CR(), CR(), CR(), CR()]);
  const conf = instDyn(new THREE.PlaneGeometry(.16, .1), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), NC); g.add(conf);
  cf.forEach((c, i) => conf.setColorAt(i, ccol.set(i % 2 ? 0xf9c31d : 0x2fd070)));

  const B0 = [5.2, .36, 1.6], KT = 5.72;
  return {
    id: 'w2', dur: 10.2, clock: clock(.5, [4.3, 1.55], [6.35, 1.15], [10.2, 1.22]), group: g, ...wk(2),
    env: ENV({ sky: [0x040818, 0x1b2c52, 0x0c1830], stars: 1, fog: [0x0c1830, 50, 170], hemi: [0xa9c0ff, 0x1c3a22, .5], key: [0xf2f6ff, 2.1, -.2, .85, -.5], rim: [0xbfd0ff, 1.5, .3, .6, .75], env: .2, shadow: 16, center: [4, 0, 0], bloom: .6 }),
    update(t, f) {
      cat.wear(['headset']);
      /* part 1: at the whiteboard */
      routes.forEach((r, i) => { const k = seg(t, 1.0 + i * .45, 1.9 + i * .45); r.m.geometry.setDrawRange(0, Math.floor(r.n * k / 3) * 3); r.ah.visible = k >= 1; });
      checks.forEach((c, i) => c.scale.setScalar(Math.max(.001, pop(t, 2.0 + i * .42, .3))));
      const tapY = 2.42 - clamp(Math.floor((t - 1.9) / .42), 0, 4) * .36, tapK = Math.sin(clamp((t - 2.0) / .42 % 1, 0, 1) * PI);
      const coach = { ...stand(t), pos: [-1.75, 0, .75], face: .5, armL: { to: [1.2, tapY + .1, .3 + tapK * .16], pole: [.4, -1, -.3], thumb: [0, 1, .3], curl: .15 }, armR: ARM.hip(-1), head: [0, .55 - .5 * ss(t, 2.6, 3.1) + .5 * ss(t, 3.4, 3.8), 0], look: [.5, 0], jaw: .45 + .4 * Math.max(0, Math.sin(t * 8)), mood: -.6 };
      let p = coach;
      const run0 = 4.35, hit = KT - .08;
      if (t > run0 - .25) {
        const r = stroll(t, run0, hit + .1, [-1.75, 0, .75], [4.55, 0, 1.6], { stride: 2.1, amp: 1.35, fwd: .12 });
        r.mood = .35; r.jaw = .7;
        p = mix(coach, r, ss(t, run0 - .25, run0 + .1)); p.pos = r.pos; p.face = lerp(.5, r.face, ss(t, run0 - .25, run0 + .1));
        if (t > hit - .22) {      /* plant the left foot and swing the right leg through the ball */
          const k = seg(t, hit - .22, hit + .3), sw = k < .4 ? lerp(-.9, 1.5, eIn(k / .4)) : lerp(1.5, .5, (k - .4) / .6);
          const kb = ss(t, hit - .22, hit - .13), kp = ss(t, hit - .22, hit + .02);   /* blend into the kick and glide onto the spot: no jump */
          p = mix(p, { ...p, legR: [sw, lerp(.9, .1, ss(k, .2, .32)), 0, 0], legL: [-.15, .2, 0, 0], lean: [-.18 * Math.sin(k * PI), .25, 0], bob: -.03, armL: { to: [.95, 1.7, .3], curl: .9 }, armR: { to: [-1.0, 1.5, -.3], curl: .9 } }, kb);
          p.pos = [lerp(r.pos[0], 4.6, kp), 0, lerp(r.pos[2], 1.6, kp)]; p.face = lerp(r.face, PI / 2, kp);
        }
        if (t > hit + .3) {       /* watch it fly, then celebrate */
          const up = ss(t, 7.0, 7.25), J = jump(t, 7.05, { h: .34, k: up });
          const watch = { ...stand(t), pos: [4.6, 0, 1.6], face: PI / 2, head: [-.35, 0, 0], armL: ARM.hip(1), armR: { to: [-.3, 2.15, .55], pole: [-1, -.5, 0], thumb: [1, 0, 0], curl: .1 }, mood: -.4, jaw: .5 };
          const yes = { ...stand(t), pos: [4.6, J.y, 1.6], face: lerp(PI / 2, .1, up), armL: ARM.cheer(1, t), armR: ARM.cheer(-1, t + .3), jaw: 1, mood: -1, bob: J.bob, legL: J.legL, legR: J.legR };
          p = mix(mix(p, watch, ss(t, hit + .3, hit + .6)), yes, up); p.pos = yes.pos; p.face = yes.face;
        }
      }
      cat.pose({ ...p, t });
      /* ball flight */
      const bk = seg(t, KT, 7.55);
      if (bk <= 0) { ball.position.set(B0[0], B0[1], B0[2]); ball.rotation.set(0, 0, PI / 2 - .25); }
      else { const x = lerp(B0[0], 31, bk); ball.position.set(x, B0[1] + 4 * 8.6 * bk * (1 - bk) + bk * 1.5, lerp(B0[2], -.2, bk)); ball.rotation.set(0, 0, PI / 2 - t * 14); }
      ball.visible = bk < 1;
      const good = ss(t, 7.0, 7.15);
      sbA.visible = good < .5; sbB.visible = good >= .5; sbB.material.color.setScalar(1.55 * (.82 + .18 * Math.sin(t * 12)));
      const hop = q => good * Math.abs(Math.sin(t * 7 + q[3] * 9)) * .45;
      torso.upd((i, d) => { const q = seats[i]; d.position.set(q[0], q[1] + .3 + hop(q), q[2]); d.scale.set(1.15, 1, .8); });
      heads.upd((i, d) => { const q = seats[i]; d.position.set(q[0], q[1] + .72 + hop(q), q[2] + .02); });
      hair.upd((i, d) => { const q = seats[i]; d.position.set(q[0], q[1] + .735 + hop(q), q[2] - .005); d.rotation.x = -.35; });
      arms.upd((j, d) => { if (good < .02) { d.scale.setScalar(.001); return; } const q = seats[fans[j >> 1]], sd = j & 1 ? 1 : -1, a = .4 + .3 * Math.sin(t * 9 + q[3] * 20 + j);
        d.position.set(q[0] + sd * (.24 + Math.sin(a) * .17), q[1] + .52 + hop(q) + Math.cos(a) * .2, q[2]); d.rotation.z = -sd * a; d.scale.setScalar(good); });
      bulbM.forEach((m, k) => m.color.set(0xffe9a8).multiplyScalar(good > .5 ? (Math.sin(t * 14 + k * PI) > 0 ? 3.2 : .5) : 1.6));
      conf.upd((i, d) => { const c = cf[i], k = (t - 7.05) * (.5 + c[3] * .5); if (k < 0) { d.scale.setScalar(.001); return; } d.position.set(4.6 + (c[0] - .5) * 7, 5.5 - k * 2.4 + c[1] * 2.5, 1.6 + (c[2] - .5) * 5); d.rotation.set(t * 5 + i, t * 3 + i * 2, i); if (d.position.y < .05) d.scale.setScalar(.001); });
      /* cameras */
      if (t < 4.3) { f.coat = [1.48, 1.96, .96]; f.pos = path(t, [[0, [.3, 1.5, 7.4]], [4.3, [-.5, 1.55, 6.2]]]); f.look = path(t, [[0, [.2, 1.35, 0]], [4.3, [0, 1.4, 0]]]); f.fov = 36; }
      else if (t < 6.35) { f.coat = [1.7, 2.3, 1.1]; f.pos = path(t, [[4.3, [-3.4, 1.3, 5.6]], [6.35, [.2, 1.1, 4.6]]]); f.look = path(t, [[4.3, [.5, 1.3, 1]], [5.7, [5.2, 1.2, 1.4]], [6.35, [10, 4.5, .8]]]); f.fov = 40; }
      else { f.coat = [1.62, 2.14, 1.05]; f.pos = path(t, [[6.35, [-.4, 1.3, 6.0]], [10, [1.4, 1.5, 6.6]]]); f.look = path(t, [[6.35, [10.5, 3.5, .3]], [7.3, [11.5, 3.6, 0]], [8.2, [8.5, 2.5, .8]], [10, [7.6, 2.1, 1]]]); f.fov = 42; }
      f.bloom = .6 + good * .25 * (1 - ss(t, 8, 9.4));
    },
  };
}
