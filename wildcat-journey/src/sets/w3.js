/* Week 3, The Build Yard: five big bricks, one for each classroom material, stacked into a materials kit. */
import { THREE, C, mat, glow, puff, box, rbox, cyl, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, eOut, eIO, eIn, eBounce, clamp, FONT_D, FONT_T, cloud, path, mesh } from '../kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { stand, mix, ARM, stroll, walk, jump, CAT_S } from '../cat.js';
import { ENV, wk, clock } from './index.js';

const P = .5;   /* stud pitch for the big bricks */
/* moulded plastic: glossy, with the faint ripple and hairline scratches of a real toy brick; studs have a rounded shoulder that catches the light */
const PLASTIC = { r: .27, t: 'plastic', ts: .6 };
const stud = (r, h, n = 22) => new THREE.LatheGeometry([[r, 0], [r, h * .76], [r * .96, h * .92], [r * .84, h], [0, h]].map(q => new THREE.Vector2(q[0], q[1])), n);       /* drawn from the foot up, so its faces look outward */
const STUD = stud(.15, .1);
function brick(nx, nz, color, o = {}) {
  const b = grp(o), m = mat(color, PLASTIC), w = nx * P, d = nz * P, h = o.h || .6;
  rbox(w - .02, h, d - .02, .035, m, { p: [0, h / 2, 0], to: b });
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) mesh(STUD, m, { p: [(i - (nx - 1) / 2) * P, h, (j - (nz - 1) / 2) * P], to: b });
  if (o.label) { const s = sign([o.label], w * .9, h * .62, { bg: null, fg: o.fg || '#ffffff', stroke: 'rgba(0,0,0,.35)', px: 512 }); s.position.set(0, h / 2, d / 2 + .005); b.add(s); }
  b.userData.h = h;
  return b;
}

export default function w3({ cat }) {
  const g = new THREE.Group();
  /* baseplate with studs */
  plane(160, 120, mat(0xffc81a, { r: .36, t: 'plastic', ts: 1.4 }), { r: [-PI / 2, 0, 0], to: g, cast: false });
  const sm = mat(0xffcf2a, { r: .3, t: 'plastic', ts: .6 });
  g.add(inst(stud(.24, .12, 18), sm, 56 * 36, (i, d) => { d.position.set((i % 56 - 27.5) * .8, 0, (Math.floor(i / 56) - 26) * .8); }, { cast: false }));
  /* the ground is made of big plates: fine seams where they meet */
  const seam = mat(0xb9860a, { r: .6, t: 0 });
  [-19.2, -6.4, 6.4, 19.2].forEach(x => box(.03, .008, 30, seam, { p: [x, .002, -6.8], to: g, cast: false })); [-21.2, -8.4, 4.4].forEach(z => box(46, .008, .03, seam, { p: [0, .002, z], to: g, cast: false }));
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
  for (let i = 0; i < 9; i++) mesh(STUD, mat(0x1d1a16, PLASTIC), { p: [-2.4 + i * .6, 4.5, 0], to: sg });
  /* brick-built trees and flowers around the yard */
  const leafC = [0x2fae5a, 0x239a4b, 0x3cc06a];
  [[-11.5, -9.5, 1.5], [13.2, -11.5, 1.7], [15.5, -5.5, 1.3], [-14.5, -4.5, 1.2]].forEach((q, n) => { const tr = grp({ p: [q[0], 0, q[1]], s: q[2], to: g });
    for (let k = 0; k < 3; k++) tr.add(brick(1, 1, 0x8a5a2b, { p: [0, k * .6, 0] }));
    [[4, 4, 0], [2, 4, 1], [4, 2, 1], [2, 2, 2], [1, 1, 3]].forEach((l, k) => tr.add(brick(l[0], l[1], leafC[(k + n) % 3], { p: [0, 1.8 + l[2] * .6, 0], r: [0, (k + n) % 2 ? PI / 2 : 0, 0] }))); });
  [[-3.4, -4.6, 0xd93a2b], [-2.6, -5.2, 0xf4f1e6], [-4.3, -5.4, 0x8a5bd6], [5.6, -4.2, 0xff8a1f], [6.5, -5.0, 0xd93a2b], [4.9, -5.3, 0xf4f1e6], [-9.4, -1.2, 0xff8a1f], [9.6, .6, 0x8a5bd6]].forEach((q, n) => { const fw = grp({ p: [q[0], 0, q[1]], s: .8, to: g });
    cyl(.07, .07, .5 + (n % 3) * .12, mat(0x2fae5a, PLASTIC), { p: [0, .25 + (n % 3) * .06, 0], to: fw }, 10); const y = .5 + (n % 3) * .12;
    cyl(.3, .3, .1, mat(q[2], PLASTIC), { p: [0, y + .05, 0], to: fw }, 6); mesh(STUD, mat(0xffc81a, PLASTIC), { p: [0, y + .1, 0], to: fw });
    [-1, 1].forEach(sd => rbox(.34, .05, .16, .02, mat(0x2fae5a, PLASTIC), { p: [sd * .2, .16 + (n % 2) * .08, 0], r: [0, n, sd * .5], to: fw })); });
  /* spare bricks lying around */
  [[4.6, 2.2, .5, 0x2a6fd6, 2, 4], [5.6, 1.2, -.3, 0xff8a1f, 2, 2], [-5.4, 3.2, .8, 0x2fae5a, 2, 3], [6.4, -2.5, .2, 0xd93a2b, 2, 4], [-7, -1.5, 1.2, 0x8a5bd6, 2, 2], [5.0, 2.0, .9, 0xf4f1e6, 2, 2]].forEach((b, i) => g.add(brick(b[4], b[5], b[3], { p: [b[0], i === 5 ? .6 : 0, b[1]], r: [0, b[2], 0] })));
  /* brick clouds */
  const clouds = [[-14, 11, -26], [9, 13, -30], [22, 9.5, -22], [-28, 8.5, -20]].map((c, i) => { const k = grp({ p: c, s: 2.2, to: g }); [[0, 0, 4], [-1.2, -.6, 3], [1.3, -.6, 3], [.2, .6, 2]].forEach(b => k.add(brick(2, b[2], 0xffffff, { p: [b[0], b[1], 0], r: [0, PI / 2, 0] }))); k.traverse(x => { x.castShadow = false; }); return k; });
  /* bricks tumbling through the sky */
  const NF = 46, FR = rng(77), fl = Array.from({ length: NF }, () => [FR() * 60 - 30, 4 + FR() * 12, -8 - FR() * 22, FR() * 6, .5 + FR(), FR()]);
  const flyG = mergeGeometries([rbox(.9, .42, .45, .03, null).geometry.clone().translate(0, -.04, 0), ...[0, 1, 2, 3].flatMap(i => [-1, 1].map(sd => STUD.clone().toNonIndexed().scale(.5, .8, .5).translate(-.3375 + i * .225, .17, sd * .1125)))]);
  const fly = instDyn(flyG, mat(0xffffff, { r: .3, t: 0 }), NF, { cast: false }); g.add(fly);
  const tc = new THREE.Color(); fl.forEach((b, i) => fly.setColorAt(i, tc.set(cols[i % cols.length])));
  /* the materials kit: five labelled bricks */
  const kit = [['READING', 0x2a6fd6], ['WORKSHEET', 0xd93a2b], ['SLIDES', 0x2fae5a], ['DATA TABLE', 0xff8a1f], ['ACTIVITY', 0xf4f1e6]].map((k, i) => {
    const b = brick(4, 2, k[1], { label: k[0], fg: i === 4 ? '#1d1a16' : '#ffffff', to: g }); b.userData.S = .85; return b;
  });
  const TX = 1.7, TZ = 0;
  g.add(brick(6, 4, 0x59606c, { p: [TX, 0, TZ], h: .2 }));
  const done = sign(['MATERIALS KIT: BUILT!'], 4.0, .6, { bg: '#0b5a2b', fg: '#f9c31d', px: 1024, border: '#f9c31d', glow: 1.1 }); g.add(done);
  /* star burst when the last brick lands */
  const NS = 26, SR = rng(4), st2 = Array.from({ length: NS }, () => [SR() * TAU, .5 + SR() * .9, SR()]);
  const stars = instDyn(new THREE.OctahedronGeometry(.16), glow(0xffffff, 2.2), NS); g.add(stars);
  /* dust puffs for landings */
  const dust = instDyn(new THREE.SphereGeometry(.2, 14, 10), puff(0xfff6d8, { o: .8 }), 80); g.add(dust);

  const BY = i => .2 + i * .51, S = .85, HB = .51, hit = [1.1, 1.7, 2.3, 2.9], stop = 4.3, TOSS = 5.0, LAND = 5.75, X0 = -4.2, X1 = -.55, Z0 = .5;
  /* every landing, in order: [the moment, which brick, how hard] */
  const IMP = [[hit[0], 0, .11], [hit[1], 1, .11], [hit[2], 2, .11], [hit[3], 3, .11], [LAND, 4, .12]];
  /* how a brick gives when something lands on it: it squashes, springs back and settles. The bricks under it give a little too, each a moment later. */
  const spr = u => (u <= 0 ? 0 : Math.exp(-u / .08) * Math.sin(u * 44));
  const squash = (j, t) => { let q = 1; for (const [c, i, A] of IMP) if (i >= j) q -= A * Math.pow(.5, i - j) * spr(t - c - .014 * (i - j)); return q; };
  /* the four bricks that drop in: a real fall (it speeds up all the way down), in view for a third of a second before it lands */
  const FALL = .4, VI = 15, GD = 9.8 * 1.35 * 1.35;

  /* ---- the throw. Everything is one smooth curve in time, so nothing can jump: the brick's path is planned first (carried, swung low,
     driven up, free flight onto the stack), the paws are put on the brick on every frame, and the body's squat, drive and hop are timed to it. ---- */
  const s5 = x => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };     /* an ease with no jolt at either end */
  /* a curve from (p0, speed v0, acceleration a0) to (p1, v1, a1) over D seconds; u runs 0..1 */
  const quint = (u, D, p0, v0, a0, p1, v1, a1) => { const u2 = u * u, u3 = u2 * u, u4 = u3 * u, u5 = u4 * u;
    return p0 * (1 - 10 * u3 + 15 * u4 - 6 * u5) + v0 * D * (u - 6 * u3 + 8 * u4 - 3 * u5) + a0 * D * D * (.5 * u2 - 1.5 * u3 + 1.5 * u4 - .5 * u5) + p1 * (10 * u3 - 15 * u4 + 6 * u5) + v1 * D * (-4 * u3 + 7 * u4 - 3 * u5) + a1 * D * D * (.5 * u3 - u4 + .5 * u5); };
  const GT = 9.8 * 1.15 * 1.15, TF = LAND - TOSS;                 /* gravity, in this part of the scene's own seconds */
  const TA = 4.32, T_L = 4.8;                                      /* the swing down starts; the lowest point, where the drive up starts */
  const Cc = [.454, .547], Wd = [.4, .36], Rl = [.57, 1.0];       /* the brick's base, ahead of and above his feet: carried, lowest, let go */
  const Ld = [TX, BY(4), TZ], RX = X1 + Rl[0], V0 = [(Ld[0] - RX) / TF, (Ld[1] - Rl[1]) / TF + .5 * GT * TF, (Ld[2] - Z0) / TF];   /* the speed it must leave at to come down on the stack on the beat */
  const plan = (t, st) => {                                        /* the brick's base centre at time t */
    if (t <= TA) return [st.pos[0] + Cc[0], Cc[1] + st.bob * CAT_S, Z0];
    if (t <= T_L) { const k = s5((t - TA) / (T_L - TA)); return [X1 + lerp(Cc[0], Wd[0], k), lerp(Cc[1], Wd[1], k), Z0]; }
    if (t <= TOSS) { const D = TOSS - T_L, u = (t - T_L) / D; return [quint(u, D, X1 + Wd[0], 0, 0, RX, V0[0], 0), quint(u, D, Wd[1], 0, 0, Rl[1], V0[1], -GT), quint(u, D, Z0, 0, 0, Z0, V0[2], 0)]; }
    const a = Math.min(t, LAND) - TOSS; return [RX + V0[0] * a, Rl[1] + V0[1] * a - .5 * GT * a * a, Z0 + V0[2] * a];
  };
  const OM = (PI / 2) / (TF + .05), spin = t => (t < TOSS - .1 ? 0 : t < TOSS ? OM * (t - TOSS + .1) * (t - TOSS + .1) / .2 : OM * (.05 + Math.min(t, LAND) - TOSS));   /* a quarter turn in the air, started by the paws */
  const tilt = t => (t < TA ? 0 : t < T_L ? -.07 * s5((t - TA) / (T_L - TA)) : t < TOSS ? lerp(-.07, .17, s5((t - T_L) / (TOSS - T_L))) : .17 * (1 - s5((t - TOSS) / (TF * .85))));   /* nose down in the swing, nose up as it leaves, level again before it lands */
  /* his body: how far the hips sink (below 0) and how high the hop takes him (above 0), in metres */
  const DEEP = .15, T_B = 4.76, T_TO = TOSS - .03, VH = Math.sqrt(2 * GT * .07), T_LD = T_TO + 2 * VH / GT;
  const rise = t => (t <= TA ? 0 : t <= T_B ? -DEEP * s5((t - TA) / (T_B - TA)) : t <= T_TO ? quint((t - T_B) / (T_TO - T_B), T_TO - T_B, -DEEP, 0, 0, 0, VH, -GT)
    : t <= T_LD ? VH * (t - T_TO) - .5 * GT * (t - T_TO) * (t - T_TO) : t <= T_LD + .3 ? quint((t - T_LD) / .3, .3, 0, -VH, 0, 0, 0, 0) : 0);
  /* how far he leans: back a touch under the load, forward over the brick in the squat, back as he heaves, then upright. Asked for a moment early, because the body answers softly. */
  const lean = t => { t += .086; return t <= TA ? -.03 : t <= T_B ? lerp(-.03, .26, s5((t - TA) / (T_B - TA))) : t <= TOSS + .06 ? lerp(.26, -.13, s5((t - T_B) / (TOSS + .06 - T_B))) : lerp(-.13, 0, s5((t - TOSS - .06) / .4)); };
  const qz = new THREE.Quaternion(), qy = new THREE.Quaternion(), AZ = new THREE.Vector3(0, 0, 1), AY = new THREE.Vector3(0, 1, 0), hv = new THREE.Vector3();
  const OFF = .12, HX = .264;        /* where the palms sit under the brick: a little behind its middle, either side */
  g.userData.kit = kit;
  return {
    id: 'w3', dur: 9.8, clock: clock(.5, [4.3, 1.35], [5.75, 1.15], [9.8, 1.27]), group: g, ...wk(3),
    env: ENV({ sky: [0x1f8fea, 0xc8ecff, 0xffd84f], sun: [0xfff3c0, .4, .7, -.5], fog: [0xffe9a0, 45, 150], hemi: [0xffffff, 0xffe08a, .7], key: [0xfff6dc, 2.1, .45, .85, .55], rim: [0xbfe6ff, 1.0, -.6, .5, -.6], env: .35, shadow: 13, center: [0, 0, 0], bloom: .25 }),
    update(t, f) {
      cat.wear(['hardhat'], 0xe2382b);
      /* the stack: each brick sits on the one below it, which may be squashed for a moment or rocking. The last brick's push rocks the whole stack away, then it springs back. */
      const rock = t > LAND ? -.045 * Math.exp(-(t - LAND) / .45) * Math.sin((t - LAND) * 11.5) : 0;
      let sx = TX, sy = BY(0);
      for (let i = 0; i < 5; i++) {
        const b = kit[i], q = squash(i, t), th = rock * Math.pow((i + 1) / 5, 1.5);
        if (t >= IMP[i][0]) { b.visible = true; b.position.set(sx, sy, TZ); b.rotation.set(0, 0, th); b.scale.set(S / Math.sqrt(q), S * q, S / Math.sqrt(q)); }
        sx -= Math.sin(th) * HB * q; sy += Math.cos(th) * HB * q;
      }
      /* four bricks drop in and click onto the stack */
      for (let i = 0; i < 4; i++) {
        const b = kit[i], s = hit[i] - t, sg = i % 2 ? 1 : -1; if (s <= 0) continue;
        b.visible = s < FALL; if (!b.visible) continue;
        const k = s / FALL, st = 1 + .1 * ss(s, 0, .045);
        b.position.set(TX, BY(i) + VI * s - .5 * GD * s * s, TZ); b.rotation.set(0, sg * .9 * k * k, -sg * .22 * k * k); b.scale.set(S / Math.sqrt(st), S * st, S / Math.sqrt(st));
      }
      /* the fifth brick: on his paws, then through the air */
      const st = stroll(Math.min(t, stop), 1.6, stop, [X0, 0, Z0], [X1, 0, Z0], { amp: .95 }), b5 = kit[4], P = plan(t, st);
      b5.visible = true;
      if (t < LAND) { b5.position.set(P[0], P[1], P[2]); b5.scale.setScalar(S); b5.quaternion.copy(qz.setFromAxisAngle(AZ, tilt(t))).multiply(qy.setFromAxisAngle(AY, PI / 2 - spin(t))); }
      b5.updateMatrixWorld(true);
      const palm = s => { hv.set(s * HX / S, .02 / S, -OFF / S); b5.localToWorld(hv); return { to: [hv.x, hv.y, hv.z], w: true, palm: true, now: true, pole: [s, -.6, -.4], thumb: [0, .3, 1], curl: .2 }; };
      /* the Wildcat carries it in, glancing up each time a brick lands ahead */
      let p = st;
      const glance = Math.max(win(t, hit[1] - .12, hit[1] + .42, .14), win(t, hit[2] - .12, hit[2] + .42, .14), win(t, hit[3] - .12, hit[3] + .42, .14));
      if (t <= stop) { p.head = [lerp(-.1, -.3, glance), lerp(-.45, -.05, glance), 0]; p.mood = -.6; p.jaw = lerp(.6, .85, glance); p.lean = [lean(t), p.lean[1] * .4, p.lean[2]]; }
      else {
        /* squat, drive, hop: the knees bend exactly as much as the hips sink, so the feet stay put */
        const H = rise(t), y0 = Math.max(0, H), bob = Math.min(0, H) / CAT_S, a0 = Math.sin(PI * seg(t, T_TO, T_LD)), air = a0 * a0;
        const toes = .022 * s5((t - T_B - .04) / (T_TO - T_B - .04)) * (1 - s5((t - T_LD) / .22));      /* up on his toes as he drives, so the knees never snap straight */
        const bend = 2 * Math.acos(clamp((.68 + bob - toes) / .68));
        const leg = [bend / 2 + .1 * air, bend + .3 * air, -bend / 2 + .3 * air + toes * 14, .05 * ss(t, stop, stop + .25)];
        const settle = ss(t, stop, stop + .2), effort = ss(t, TA, T_B) * (1 - ss(t, TOSS - .04, TOSS + .12)), up = ss(t, T_L + .04, TOSS + .1);
        const el = Math.atan2(P[1] + .25 - 1.45, Math.max(.35, P[0] - X1));               /* how high the brick is, seen from his eyes */
        p = { pos: [X1, y0, Z0], face: PI / 2, bob, legL: leg, legR: leg.slice(), lean: [lean(t), 0, 0],
          head: [lerp(lerp(-.1, .12, settle), -clamp(el * .8, .2, .74), up) + .1 * effort, lerp(-.45, 0, settle), 0], look: [0, .3 * up], jaw: lerp(lerp(.6, .3, effort), .95, up), mood: lerp(lerp(-.6, .45, effort), -.9, up) };
        if (t < TOSS) { p.armL = palm(1); p.armR = palm(-1); }
        else {
          /* after it leaves, the arms reach on after it, then come down into two hopeful fists while it is in the air */
          const down = ss(t, TOSS + .16, TOSS + .46), arm = s => ({ to: [s * .5, lerp(2.1, 1.5, down) + Math.sin(t * 16) * .012 * down, lerp(.72, .6, down)], pole: [s, lerp(-.6, -.7, down), lerp(-.4, -.3, down)], thumb: [-s * .3 * down, lerp(.3, 1, down), lerp(1, .3, down)], curl: lerp(.1, .9, down) });
          p.armL = arm(1); p.armR = arm(-1);
        }
        const yay = ss(t, LAND + .05, LAND + .3), J = jump(t, LAND + .05, { h: .3, k: yay });
        if (yay > 0) p = mix(p, { ...stand(t), pos: [X1, 0, Z0], face: lerp(PI / 2, .35, yay), armL: ARM.cheer(1, t), armR: ARM.cheer(-1, t + .3), jaw: 1, mood: -1, bob: J.bob, legL: J.legL, legR: J.legR }, yay), p.pos = [X1, J.y, Z0], p.face = lerp(PI / 2, .35, yay);
      }
      if (t <= stop) { p.armL = palm(1); p.armR = palm(-1); }
      cat.pose({ ...p, t });
      stars.upd((i, d) => { const k = seg(t, LAND, LAND + 1.3); if (k <= 0 || k >= 1) { d.scale.setScalar(.001); return; } const s = st2[i], r = eOut(k) * (1.6 + s[1] * 2.2); d.position.set(TX + Math.cos(s[0]) * r, BY(4) + .5 + Math.sin(s[0]) * r * .8 + k * .6, TZ + (s[2] - .5) * 2); d.rotation.set(t * 6, t * 4, 0); d.scale.setScalar((1 - k) * (.6 + s[2])); });
      /* a low ring of dust skims out from under each brick as it lands: big on the baseplate, a puff on plastic */
      dust.upd((i, d) => { const n = Math.floor(i / 16), c = IMP[n][0], bi = IMP[n][1], u = t - c, k = u / .55; if (u <= 0 || k >= 1) { d.scale.setScalar(.001); return; }
        const a = (i % 16) / 16 * TAU + n * .7, e = eOut(k), m = i % 4;
        d.position.set(TX + Math.cos(a) * (.86 + e * (.38 + m * .12)), BY(bi) + .04 + e * (.06 + .05 * m), TZ + Math.sin(a) * (.44 + e * (.3 + m * .09)));
        d.rotation.set(i * 1.3, i * 2.1, i * .7); d.scale.setScalar((bi ? .6 : 1.05) * (.7 + .2 * m) * Math.sin(Math.min(1, k * 4) * PI / 2) * (1 - k) * (1 + e)); });
      f.shake = IMP.reduce((a, [c, , A]) => a + (t > c && t < c + .4 ? A * .1 * Math.exp(-(t - c) / .07) : 0), 0);
      done.position.set(TX - .4, 3.42 + Math.sin(t * 3) * .05, TZ + .4); done.scale.setScalar(Math.max(.001, pop(t, LAND + .25)));
      fly.upd((i, d) => { const b = fl[i]; d.position.set(b[0] + Math.sin(t * .3 + b[3]) * 1.5, b[1] + Math.sin(t * .7 + b[3] * 2) * .8, b[2]); d.rotation.set(t * b[4] * .6 + b[3], t * b[4] * .4, b[3]); d.scale.setScalar(.7 + b[5] * 1.3); });
      clouds.forEach((c, i) => { c.position.x = [-14, 9, 22, -28][i] + t * .35; });
      /* the coat's gain for this light, measured on the picture: his lit fur reads as the official gold */
      f.coat = path(t, [[0, [.8, 1.18, .52]], [5.7, [.78, 1.15, .5]], [6.3, [.95, 1.32, .62]], [9.8, [.95, 1.32, .62]]]);
      f.pos = path(t, [[0, [-3.4, .9, 7.4]], [1.6, [-3.2, .9, 7.3]], [4.4, [-.4, 1.1, 6.9]], [5.9, [.6, 1.3, 7.4]], [9.6, [1.6, 1.45, 6.9]]]);
      f.look = path(t, [[0, [-1.6, 1.45, 0]], [1.6, [-1.5, 1.45, 0]], [4.4, [.4, 1.55, 0]], [5.9, [.6, 2.0, 0]], [9.6, [.5, 2.0, 0]]]); f.fov = 38;
    },
  };
}
