/* Week 3, The Build Yard: five big bricks, one for each classroom material, stacked into a materials kit. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, eOut, eIO, eIn, eBounce, clamp, FONT_D, FONT_T, cloud, path } from '../kit.js';
import { stand, mix, ARM, stroll, walk, jump } from '../cat.js';
import { ENV, wk, clock } from './index.js';

const P = .5;   /* stud pitch for the big bricks */
function brick(nx, nz, color, o = {}) {
  const b = grp(o), m = mat(color, { r: .32 }), w = nx * P, d = nz * P, h = o.h || .6;
  rbox(w - .02, h, d - .02, .035, m, { p: [0, h / 2, 0], to: b });
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) cyl(.15, .15, .1, m, { p: [(i - (nx - 1) / 2) * P, h + .05, (j - (nz - 1) / 2) * P], to: b }, 16);
  if (o.label) { const s = sign([o.label], w * .9, h * .62, { bg: null, fg: o.fg || '#ffffff', stroke: 'rgba(0,0,0,.35)', px: 512 }); s.position.set(0, h / 2, d / 2 + .005); b.add(s); }
  b.userData.h = h;
  return b;
}

export default function w3({ cat }) {
  const g = new THREE.Group();
  /* baseplate with studs */
  plane(160, 120, mat(0xffc81a, { r: .45 }), { r: [-PI / 2, 0, 0], to: g, cast: false });
  const sm = mat(0xffcf2a, { r: .4 });
  g.add(inst(new THREE.CylinderGeometry(.24, .24, .12, 14), sm, 56 * 36, (i, d) => { d.position.set((i % 56 - 27.5) * .8, .06, (Math.floor(i / 56) - 26) * .8); }, { cast: false }));
  /* skyline of brick towers */
  const R = rng(31), cols = [0xd93a2b, 0x2a6fd6, 0x2fae5a, 0xff8a1f, 0xf4f1e6, 0x8a5bd6, 0x16b3c4];
  for (let i = 0; i < 16; i++) {
    const x = -30 + i * 4 + R() * 1.5, z = -12 - R() * 10, n = 3 + Math.floor(R() * 7), tw = grp({ p: [x, 0, z], s: 1.9, to: g });
    if (Math.abs(x) < 3.5 && z > -15) continue;
    for (let k = 0; k < n; k++) tw.add(brick(2, 2 + (k % 2) * 2, cols[Math.floor(R() * cols.length)], { p: [(R() - .5) * .3, k * .6, 0], r: [0, k % 2 ? PI / 2 : 0, 0] }));
  }
  /* brick-built sign */
  const sg = grp({ p: [-7.2, 0, -7.5], r: [0, .3, 0], s: 1.1, to: g });
  [-2.2, 2.2].forEach(x => { for (let k = 0; k < 5; k++) sg.add(brick(1, 1, k % 2 ? 0xf4f1e6 : 0xd93a2b, { p: [x, k * .6, 0] })); });
  rbox(5.4, 1.5, .4, .06, mat(0x1d1a16, { r: .5 }), { p: [0, 3.75, 0], to: sg });
  sg.add(sign(['THE BUILD YARD'], 5.0, 1.15, { p: [0, 3.75, .21], bg: '#ffc81a', fg: '#1d1a16', px: 1024, radius: .08 }));
  for (let i = 0; i < 9; i++) cyl(.15, .15, .1, mat(0x1d1a16, { r: .5 }), { p: [-2.4 + i * .6, 4.55, 0], to: sg }, 12);
  /* spare bricks lying around */
  [[4.6, 2.2, .5, 0x2a6fd6, 2, 4], [5.6, 1.2, -.3, 0xff8a1f, 2, 2], [-5.4, 3.2, .8, 0x2fae5a, 2, 3], [6.4, -2.5, .2, 0xd93a2b, 2, 4], [-7, -1.5, 1.2, 0x8a5bd6, 2, 2], [5.0, 2.0, .9, 0xf4f1e6, 2, 2]].forEach((b, i) => g.add(brick(b[4], b[5], b[3], { p: [b[0], i === 5 ? .6 : 0, b[1]], r: [0, b[2], 0] })));
  /* brick clouds */
  const clouds = [[-14, 11, -26], [9, 13, -30], [22, 9.5, -22], [-28, 8.5, -20]].map((c, i) => { const k = grp({ p: c, s: 2.2, to: g }); [[0, 0, 4], [-1.2, -.6, 3], [1.3, -.6, 3], [.2, .6, 2]].forEach(b => k.add(brick(2, b[2], 0xffffff, { p: [b[0], b[1], 0], r: [0, PI / 2, 0] }))); k.traverse(x => { x.castShadow = false; }); return k; });
  /* bricks tumbling through the sky */
  const NF = 46, FR = rng(77), fl = Array.from({ length: NF }, () => [FR() * 60 - 30, 4 + FR() * 12, -8 - FR() * 22, FR() * 6, .5 + FR(), FR()]);
  const fly = instDyn(new THREE.BoxGeometry(.9, .5, .45), mat(0xffffff, { r: .35 }), NF, { cast: false }); g.add(fly);
  const tc = new THREE.Color(); fl.forEach((b, i) => fly.setColorAt(i, tc.set(cols[i % cols.length])));
  /* the materials kit: five labelled bricks */
  const kit = [['READING', 0x2a6fd6], ['WORKSHEET', 0xd93a2b], ['SLIDES', 0x2fae5a], ['DATA TABLE', 0xff8a1f], ['ACTIVITY', 0xf4f1e6]].map((k, i) => {
    const b = brick(4, 2, k[1], { label: k[0], fg: i === 4 ? '#1d1a16' : '#ffffff', to: g }); b.userData.S = .85; return b;
  });
  const TX = 1.7, TZ = 0;
  g.add(brick(6, 4, 0x59606c, { p: [TX, 0, TZ], h: .2 }));
  const done = sign(['MATERIALS KIT: BUILT!'], 4.0, .6, { bg: '#0b5a2b', fg: '#f9c31d', px: 1024, border: '#f9c31d', glow: 1.1 }); g.add(done);
  /* star burst when the last brick lands */
  const NS = 26, SR = rng(4), st = Array.from({ length: NS }, () => [SR() * TAU, .5 + SR() * .9, SR()]);
  const stars = instDyn(new THREE.OctahedronGeometry(.16), glow(0xffffff, 2.2), NS); g.add(stars);
  /* dust puffs for landings */
  const dust = instDyn(new THREE.SphereGeometry(.2, 8, 6), mat(0xfff3c4, { r: 1, o: .7 }), 32); g.add(dust);

  const BY = i => .2 + i * .51, S = .85, drop = [.9, 1.5, 2.1, 2.7], TOSS = 5.0, LAND = 5.75;
  return {
    id: 'w3', dur: 9.8, clock: clock(.5, [4.3, 1.35], [5.75, 1.15], [9.8, 1.27]), group: g, ...wk(3),
    env: ENV({ sky: [0x1f8fea, 0xc8ecff, 0xffd84f], sun: [0xfff3c0, .4, .7, -.5], fog: [0xffe9a0, 45, 150], hemi: [0xffffff, 0xffe08a, .7], key: [0xfff6dc, 2.1, .45, .85, .55], rim: [0xbfe6ff, 1.0, -.6, .5, -.6], env: .35, shadow: 13, center: [0, 0, 0], bloom: .25 }),
    update(t, f) {
      cat.wear(['hardhat'], 0xe2382b);
      /* four bricks drop in and bounce */
      for (let i = 0; i < 4; i++) {
        const k = seg(t, drop[i], drop[i] + .55), y = BY(i) + (1 - eBounce(k)) * 9;
        const sq = k > .35 && k < .6 ? 1 - Math.sin((k - .35) / .25 * PI) * .16 : 1;
        kit[i].position.set(TX + (i % 2 ? .0 : .0), k <= 0 ? 40 : y, TZ); kit[i].scale.set(S / Math.sqrt(sq), S * sq, S / Math.sqrt(sq)); kit[i].rotation.y = (1 - eOut(k)) * (i % 2 ? .8 : -.8);
      }
      /* the Wildcat carries the fifth brick in, then tosses it on top */
      const stop = 4.3, X0 = -4.2, X1 = -.55;
      let p = stroll(t, 1.6, stop, [X0, 0, .5], [X1, 0, .5], { amp: .95 });
      const carry = s => ({ to: [s * .56, 1.02, .66], pole: [s * 1, -.6, -.4], thumb: [0, .3, 1], curl: .2 });
      p.armL = carry(1); p.armR = carry(-1); p.head = [-.1, -.45, 0]; p.mood = -.2; p.jaw = .6; p.lean = [-.06, p.lean[1] * .4, p.lean[2]];
      const wind = ss(t, stop + .1, TOSS - .08) * (1 - ss(t, TOSS - .08, TOSS + .12)), thr = ss(t, TOSS - .08, TOSS + .15);
      if (t > stop) {
        const squat = wind * .2;
        p = { ...stand(t), pos: [X1, 0, .5], face: PI / 2, bob: -squat, legL: [squat * 1.8, squat * 3.4, -squat * 1.6, .06], legR: [squat * 1.8, squat * 3.4, -squat * 1.6, .06], lean: [wind * .12 - thr * .12, 0, 0],
          armL: { to: [.56, 1.02 - wind * .3 + thr * 1.45, .66 + thr * .1], pole: [1, -.6, -.4], thumb: [0, .3, 1], curl: .2 }, armR: { to: [-.56, 1.02 - wind * .3 + thr * 1.45, .66 + thr * .1], pole: [-1, -.6, -.4], thumb: [0, .3, 1], curl: .2 }, head: [-.2 - thr * .25, 0, 0], jaw: .5 + thr * .5, mood: .2 };
        const yay = ss(t, LAND + .05, LAND + .3), J = jump(t, LAND + .05, { h: .3, k: yay });
        if (yay > 0) p = mix(p, { ...stand(t), pos: [X1, 0, .5], face: lerp(PI / 2, .35, yay), armL: ARM.cheer(1, t), armR: ARM.cheer(-1, t + .3), jaw: 1, mood: -1, bob: J.bob, legL: J.legL, legR: J.legR }, yay), p.pos = [X1, J.y, .5], p.face = lerp(PI / 2, .35, yay);
      }
      cat.pose({ ...p, t });
      const b5 = kit[4];
      if (t < TOSS) {           /* in the paws */
        const a = cat.gripPos('L'), b = cat.gripPos('R'); b5.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - .02, (a.z + b.z) / 2); b5.rotation.set(0, p.face, 0); b5.scale.setScalar(S); b5.visible = t > 1.2;
      } else {                  /* tossed: an arc onto the stack */
        const k = seg(t, TOSS, LAND), from = [X1 + .42, 1.25, .5];
        b5.position.set(lerp(from[0], TX, k), lerp(from[1], BY(4), k) + Math.sin(k * PI) * 1.7, lerp(from[2], TZ, k)); b5.rotation.set(0, PI / 2 + (1 - k) * (TAU - PI / 2), (1 - k) * Math.sin(k * 9) * .3); if (k >= 1) b5.rotation.y = 0;
        const sq = t > LAND && t < LAND + .25 ? 1 - Math.sin((t - LAND) / .25 * PI) * .18 : 1; b5.scale.set(S / Math.sqrt(sq), S * sq, S / Math.sqrt(sq));
      }
      /* the finished stack wiggles with joy */
      const wig = t > LAND ? Math.sin((t - LAND) * 13) * Math.exp(-(t - LAND) * 2.2) * .07 : 0;
      kit.forEach((b, i) => { if (t > LAND || i < 4) b.rotation.z = wig * (i + 1) * .5; });
      stars.upd((i, d) => { const k = seg(t, LAND, LAND + 1.3); if (k <= 0 || k >= 1) { d.scale.setScalar(.001); return; } const s = st[i], r = eOut(k) * (1.6 + s[1] * 2.2); d.position.set(TX + Math.cos(s[0]) * r, BY(4) + .5 + Math.sin(s[0]) * r * .8 + k * .6, TZ + (s[2] - .5) * 2); d.rotation.set(t * 6, t * 4, 0); d.scale.setScalar((1 - k) * (.6 + s[2])); });
      dust.upd((i, d) => { const n = Math.floor(i / 8), t0 = n < 4 ? drop[n] + .2 : 99, k = seg(t, t0, t0 + .6); if (k <= 0 || k >= 1) { d.scale.setScalar(.001); return; } const a = (i % 8) / 8 * TAU; d.position.set(TX + Math.cos(a) * (1.1 + k * 1.2), BY(n) + .1 + k * .3, TZ + Math.sin(a) * (.6 + k * .8)); d.scale.setScalar((1 - k) * 1.6); });
      done.position.set(TX - .4, 3.42 + Math.sin(t * 3) * .05, TZ + .4); done.scale.setScalar(Math.max(.001, pop(t, LAND + .25)));
      fly.upd((i, d) => { const b = fl[i]; d.position.set(b[0] + Math.sin(t * .3 + b[3]) * 1.5, b[1] + Math.sin(t * .7 + b[3] * 2) * .8, b[2]); d.rotation.set(t * b[4] * .6 + b[3], t * b[4] * .4, b[3]); d.scale.setScalar(.7 + b[5] * 1.3); });
      clouds.forEach((c, i) => { c.position.x += 0; c.position.x = [-14, 9, 22, -28][i] + t * .35; });
      f.pos = path(t, [[0, [-3.4, .9, 7.4]], [1.6, [-3.2, .9, 7.3]], [4.4, [-.4, 1.1, 6.9]], [5.9, [.6, 1.3, 7.4]], [9.6, [1.6, 1.45, 6.9]]]);
      f.look = path(t, [[0, [-1.6, 1.45, 0]], [1.6, [-1.5, 1.45, 0]], [4.4, [.4, 1.55, 0]], [5.9, [.6, 2.0, 0]], [9.6, [.5, 2.0, 0]]]); f.fov = 38;
    },
  };
}
