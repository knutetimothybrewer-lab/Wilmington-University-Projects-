/* Week 5, FEEDBACK & GRADING: "Listen to the coach". Pad work in the ring of an old boxing gym: one-twos and double jabs, a big
   cross on the snare (in slow motion, sweat flying), and a last jab. The grey Wildcat coach holds focus mitts and puts each one
   exactly where the punch lands: every punch target is a fixed point in the ring, the fist is placed on it outright (no lag),
   and the coach's mitt meets it there and gives a little on impact. Shots: over the coach's shoulder, then close from the side. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, v3, mat, glow, mesh, box, cyl, sph, cap, plane, grp, bar, rng, ctex } from '../kit.js';
import { lockArm, lockBlend, torsoPoint, torsoDir, footW, monoRamp } from './rig.js';
import { burst, hr } from '../fx.js';
import { textTex, logTex, GOLD, GREEN } from './common.js';
import { crewAt } from './crew.js';
import { STATS } from './buddy.js';

const S = .6, RING = .45, DC = 2.3;         /* ring floor height (m); the coach stands DC cat units in front of him */
/* the combination: hand, kind, impact time (action seconds; the snare is on .55 and 1.65), target in his own frame (cat units) */
const PUNCH = [
  ['L', 'jab', .27, [.22, 1.86, 1.35]],
  ['R', 'cross', .55, [-.08, 1.84, 1.35]],
  ['L', 'jab', .83, [.22, 1.88, 1.35]],
  ['L', 'jab', .97, [.23, 1.85, 1.35]],
  ['R', 'cross', 1.1, [-.08, 1.84, 1.35]],
  ['L', 'jab', 1.38, [.22, 1.87, 1.35]],
  ['R', 'cross', 1.65, [-.07, 1.86, 1.37]],
  ['L', 'jab', 2.0, [.22, 1.86, 1.35]],
];
const OUT = .11, BACK = .17;     /* seconds out to the target, and back to guard */
const GUARD = { L: [.44, 1.02, .6], R: [-.42, 1.0, .5] };   /* torso space: fists up beside the muzzle */

export function week5(C, O, W) {
  const { cat, coach, fx } = C, g = C.set(O), R = rng(51);
  /* ---- the ring: a stained canvas floor, corner posts with pads, three ropes a side; the old gym round it ---- */
  const canvasT = ctex(1024, 1024, (c, w) => {
    c.fillStyle = '#d9d2c0'; c.fillRect(0, 0, w, w);
    const r = rng(5); for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * w, s = 20 + r() * 160, gr = c.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, `rgba(${r() < .2 ? '120,40,30' : '90,80,60'},${(.05 + r() * .12).toFixed(3)})`); gr.addColorStop(1, 'rgba(90,80,60,0)'); c.fillStyle = gr; c.fillRect(x - s, y - s, s * 2, s * 2); }
    c.globalAlpha = .1; c.font = 'bold 300px Graduate, Georgia'; c.textAlign = 'center'; c.fillStyle = '#0b6b3a'; c.fillText('WU', w / 2, w / 2 + 100); c.globalAlpha = 1;
  });
  const floorM = new THREE.MeshStandardMaterial({ map: canvasT, roughness: .85 });
  box(5.8, .08, 5.8, floorM, { p: [0, RING - .04, .6], to: g });
  box(6.2, RING - .08, 6.2, mat(0x15171a, { r: .8, t: 'fabric' }), { p: [0, (RING - .08) / 2, .6], to: g });
  const postM = mat(0xc9ccd1, { m: .9, r: .3 }), padM = mat(0x0b6b3a, { r: .5, t: 'leather' }), padG = mat(0xd9a51c, { r: .5, t: 'leather' });
  const ropeC = [mat(0xf0ede4, { r: .55, t: 'fabric' }), mat(0xd9a51c, { r: .5, t: 'fabric' }), mat(0x0b6b3a, { r: .5, t: 'fabric' })];
  const CN = [[-2.8, -2.2], [2.8, -2.2], [2.8, 3.4], [-2.8, 3.4]];
  CN.forEach(([x, z], i) => { cyl(.06, .06, 1.6, postM, { p: [x, RING + .7, z], to: g, cast: true }, 12); [0, 1, 2].forEach(j => box(.18, .22, .18, i % 2 ? padG : padM, { p: [x, RING + .5 + j * .4, z], to: g, cast: true })); });
  for (let i = 0; i < 4; i++) { const a = CN[i], b = CN[(i + 1) % 4]; [0, 1, 2].forEach(j => g.add(bar([a[0], RING + .5 + j * .4, a[1]], [b[0], RING + .5 + j * .4, b[1]], .022, ropeC[j], { cast: true, sg: 10 }))); }
  plane(40, 40, mat(0x3b3029, { r: .7, t: 'wood', ts: .7 }), { r: [-PI / 2, 0, 0], to: g });
  const brick = mat(0x5a3326, { r: .9, t: 'brick', ts: 1, c2: 0xa89a86 });
  plane(30, 10, brick, { p: [0, 5, -6.5], to: g }); plane(30, 10, brick, { p: [-6.5, 5, 0], r: [0, PI / 2, 0], to: g }); plane(30, 10, brick, { p: [6.5, 5, 0], r: [0, -PI / 2, 0], to: g }); plane(30, 10, brick, { p: [0, 5, 8], r: [0, PI, 0], to: g });
  plane(30, 30, mat(0x141210, { r: 1 }), { p: [0, 7, 0], r: [PI / 2, 0, 0], to: g });
  plane(9, 1.5, new THREE.MeshStandardMaterial({ map: textTex(['WILDCAT BOXING CLUB'], 2048, 340, { bg: '#151515', edge: GOLD, wear: 13 }), roughness: .7 }), { p: [0, 5.2, -6.48], to: g });
  /* a tall window on the right wall, heavy bags on chains, a speed bag platform, lockers, a clock */
  const win = grp({ p: [6.47, 3.6, -1.5], r: [0, -PI / 2, 0], to: g }); plane(2.6, 3.4, glow(0xffe6bf, 2.6), { to: win });
  for (let i = -1; i <= 1; i++) box(.07, 3.4, .08, mat(0x1a1b1d, { m: .6, r: .5 }), { p: [i * .87, 0, .04], to: win });
  for (let j = -1; j <= 1; j++) box(2.6, .07, .08, mat(0x1a1b1d, { m: .6, r: .5 }), { p: [0, j * 1.1, .04], to: win });
  const chain = mat(0x7d8288, { m: .9, r: .35 });
  [[-4.6, -3.4], [-4.6, -1.0], [4.6, -4.2], [-4.4, 4.2]].forEach(([x, z], i) => { g.add(bar([x, 7, z], [x, 3.2, z], .012, chain)); cap(.21, 1.05, mat(i % 2 ? 0x6f1f1a : 0x23262b, { r: .45, t: 'leather' }), { p: [x, 2.4, z], to: g, cast: true }, 8, 24); });
  box(1.4, .1, .9, mat(0x3a2a1c, { r: .6, t: 'wood' }), { p: [-5.9, 2.4, 1.8], to: g }); sph(.13, mat(0x6f1f1a, { r: .4, t: 'leather' }), { p: [-5.9, 2.15, 1.8], s: [1, 1.3, 1], to: g });
  for (let i = 0; i < 6; i++) box(.55, 1.9, .5, mat(i % 2 ? 0x2c4a3a : 0x34574a, { r: .5, m: .4, t: 'metal' }), { p: [-2 + i * .58, .95, -6.2], to: g, cast: true });
  /* the training log, chalked up to Week 4, on the back wall */
  plane(2.2, 1.45, new THREE.MeshStandardMaterial({ map: logTex(4, { chalk: true }), roughness: .85 }), { p: [3.5, 2.55, -6.46], to: g });
  box(2.32, 1.57, .05, mat(0x3a2a1c, { r: .6, t: 'wood' }), { p: [3.5, 2.55, -6.5], to: g });
  /* the lamp over the ring */
  g.add(bar([0, 7, .6], [0, 4.4, .6], .008, mat(0x111111)));
  mesh(new THREE.ConeGeometry(.55, .38, 36, 1, true), mat(0x1f3a2c, { m: .6, r: .35, side: THREE.DoubleSide }), { p: [0, 4.3, .6], to: g });
  sph(.11, glow(0xffe0b0, 10), { p: [0, 4.15, .6], to: g });

  /* ---- the mitts: padded leather with a gold target, worn by the coach ---- */
  const mittFace = ctex(256, 256, (c, w) => { c.fillStyle = '#16181b'; c.fillRect(0, 0, w, w); c.strokeStyle = GOLD; c.lineWidth = 16; c.beginPath(); c.arc(w / 2, w / 2, w * .3, 0, TAU); c.stroke(); c.fillStyle = GOLD; c.beginPath(); c.arc(w / 2, w / 2, w * .1, 0, TAU); c.fill(); });
  const mittM = [new THREE.MeshStandardMaterial({ color: 0x1b1d21, roughness: .42 }), new THREE.MeshStandardMaterial({ map: mittFace, roughness: .5 })];
  const mitts = ['L', 'R'].map(() => {
    const m = C.prop(new THREE.Group());
    const pad = new THREE.SphereGeometry(1, 40, 24); pad.scale(.15, .18, .075);
    mesh(pad, mittM[0], { to: m, cast: true });
    const face = new THREE.CircleGeometry(.12, 48); mesh(face, mittM[1], { p: [0, .008, .0755], s: [1, 1.18, 1], to: m });
    return m;
  });

  /* ---- the timeline ---- */
  const pos0 = [O.x, O.y + RING, O.z], tmp = v3(), aim = v3();
  const local = (p, out = v3()) => out.set(p[0], p[1], p[2]).multiplyScalar(S).add(v3(...pos0));   /* his frame (facing +Z) to world */
  /* the punch at this moment, if any: k (0 guard .. 1 on target) */
  const reachOf = (a, hand) => {
    let best = null;
    PUNCH.forEach(P => { if (P[0] !== hand) return; const d = a - P[2]; if (d < -OUT || d > BACK) return; const k = d < 0 ? 1 - Math.pow(-d / OUT, 2.2) : 1 - ss(d, .02, BACK); if (!best || k > best.k) best = { P, k, d }; });
    return best;
  };
  const twistOf = a => { let tw = 0; PUNCH.forEach(([h, kind, ti]) => { const w = Math.exp(-Math.pow((a - ti + .03) / .12, 2)); tw += w * (kind === 'cross' ? .42 : -.22); }); return clamp(tw, -.3, .45); };
  function act(a, t) {
    const tw = twistOf(a), bounce = Math.sin(a * TAU * 1.82) * .018, pos = [pos0[0], pos0[1], pos0[2]];
    const face = tw * .18;
    cat.wear(['headband']);
    cat.pose({ bob: -.1 + bounce, lean: [.16, tw, -tw * .12], head: [-.06, -tw * .55, tw * .1], jaw: .18 + .25 * Math.max(...PUNCH.map(P => Math.exp(-Math.pow((a - P[2]) / .07, 2)))), mood: 1, t, pos, face,
      footL: footW([O.x + .17, O.y + RING + .096, O.z + .14], pos, face, S, .35, .45), footR: footW([O.x - .19, O.y + RING + .096, O.z - .2], pos, face, S, .55, .6) });
    cat.root.scale.setScalar(S); cat.root.updateMatrixWorld(true);
    /* fists: guard, or out along a straight line to the target and back; the coach's mitt sits where the fist lands */
    const hits = {};
    ['L', 'R'].forEach(k => {
      const s = k === 'L' ? 1 : -1, G = torsoPoint(cat, GUARD[k], v3()), rp = reachOf(a, k);
      let P = G, pole = torsoDir(cat, [s * .5, -1, -.3]), th = torsoDir(cat, [-s * .2, 1, .25]);
      if (rp) {
        const T = local(rp.P[3]), kind = rp.P[1], e = rp.k;
        P = G.clone().lerp(T, e);
        th = torsoDir(cat, [-s * lerp(.2, 1, e), lerp(1, .15, e), .2]); pole = torsoDir(cat, [s * lerp(.5, 1, e), -lerp(1, .5, e), -.3]);
        hits[k] = { T, kind, e, d: rp.d };
      }
      lockArm(cat, k, P, pole, th, 1, 1);
    });
    /* the coach: square to him, knees bent, calling the shots; mitts up, each one moved to where the next punch will land */
    coach.root.visible = true;
    const cpos = [O.x, O.y + RING, O.z + DC * S], cface = PI;
    coach.pose({ bob: -.08 + Math.sin(a * TAU * 1.82 + 1) * .015, lean: [.08, -tw * .25, 0], head: [-.05, 0, 0], jaw: .3 + .3 * Math.abs(Math.sin(t * 7.3)), mood: .35, t, pos: cpos, face: cface,
      footL: footW([O.x - .19, O.y + RING + .096, O.z + DC * S + .1], cpos, cface, S, .4, .5), footR: footW([O.x + .19, O.y + RING + .096, O.z + DC * S + .32], cpos, cface, S, .45, .55) });
    coach.root.scale.setScalar(S); coach.root.updateMatrixWorld(true);
    /* his left hand lands on the coach's right mitt (on the +X side), his right hand on the coach's left */
    [['R', 'L', 1], ['L', 'R', -1]].forEach(([ck, hk, s], i) => {
      /* the next (or current) punch from that hand: the mitt goes there a beat before, holds, gives on impact, and comes back to ready */
      let tgt = null, w = 0, give = 0;
      PUNCH.forEach(P => { if (P[0] !== hk) return; const d = a - P[2], k = ss(d, -.22, -.08) * (1 - ss(d, .12, .3)); if (k > w) { w = k; tgt = P; give = d > 0 ? Math.exp(-d * 14) * Math.min(1, d / .015) : 0; } });
      const ready = local([s * .42, 1.82, DC - .62]);
      let M = ready, dir = v3(0, 0, -1);
      if (tgt) {
        const T = local(tgt[3]), from = torsoPoint(cat, GUARD[hk], v3());
        dir = T.clone().sub(from).normalize();
        const surf = T.clone().addScaledVector(dir, .13 + give * .06);
        M = ready.clone().lerp(surf, w);
      }
      /* the mitt itself faces the punch; the coach's paw is inside it */
      const m = mitts[i]; m.visible = true;
      const n = dir.clone().negate(); m.position.copy(M).addScaledVector(dir, .075);
      const yy = v3(0, 1, 0).addScaledVector(n, -n.y).normalize(), xx = yy.clone().cross(n);
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, yy, n));
      lockArm(coach, ck, M.clone().addScaledVector(dir, .13), v3(-s * .4, -1, .3).normalize(), v3(0, 1, 0), .35, .2);
      hits[hk + 'm'] = { M, dir, give };
    });
    /* sweat flying off his head and the mitt on every big punch; motes in the lamp light */
    const hp = cat.head.getWorldPosition(tmp).clone().add(v3(0, .15, 0));
    PUNCH.forEach((P, j) => {
      const big = j === 4 ? 1 : .45, T = local(P[3]);
      burst(fx.drops, a, P[2], hp.toArray(), Math.round(46 * big), 520 + j * 17, { dir: [P[0] === 'L' ? -.4 : .4, .7, -.4], spread: .5, speed: [1, 2.6 * big + .6], drag: .3, grav: 9.8, life: [.35, .7], size: [.01, .022], alpha: .9, color: [.86, .93, 1], streak: 1 / 120 });
      burst(fx.drops, a, P[2], T.toArray(), Math.round(30 * big), 560 + j * 17, { dir: [0, .5, 1], spread: .5, speed: [.8, 2.4 * big + .4], drag: .4, grav: 9.8, life: [.3, .6], size: [.009, .018], alpha: .85, color: [.86, .93, 1], streak: 1 / 120 });
      burst(fx.mist, a, P[2], T.toArray(), Math.round(10 * big), 600 + j * 17, { dir: [0, .3, .5], spread: .9, speed: [.3, 1], drag: 4, life: [.25, .6], size: [.03, .14], alpha: .28 * big, color: [1, .97, .92] });
    });
    for (let i = 0; i < 110; i++) { const r = hr(i, 1) * 2.2, an = hr(i, 2) * TAU, x = O.x + Math.cos(an) * r, z = O.z + .6 + Math.sin(an) * r, y = RING + .3 + hr(i, 3) * 3.6 + Math.sin(t * .3 + i) * .08;
      fx.glints.add(x, y, z, .005 + hr(i, 4) * .007, [1, .88, .64], .35 * Math.sin(t * .8 + i * 2.1) ** 2 * (1 - r / 2.6)); }
    /* his teammates at the ropes behind him, the coach's voice and theirs; the AI coach logs how fast he takes the feedback */
    const me = [O.x, O.y + RING + 1.0, O.z], wild = a > 1.66;
    const [m1, m2, m3] = C.mates;
    m1.wear(['headband'], 0xffffff); crewAt(m1, [O.x - 1.05, O.y, O.z - 2.78], me, wild ? 'up' : 'urge', t, .15);
    m2.wear([]); crewAt(m2, [O.x + .35, O.y, O.z - 2.85], me, wild ? 'up' : 'pump', t, .5, { scale: .97 });
    m3.wear([]); crewAt(m3, [O.x + 1.55, O.y, O.z - 2.7], me, wild ? 'up' : 'clap', t, .8, { scale: .99 });
    if (a > .95) C.buddy.show({ at: [O.x + .25, O.y + RING + 1.66, O.z + .7], face: me, cam: C.camera, stat: STATS[5], k: ss(a, 1.0, 1.25), count: ss(a, 1.1, 1.9), t, side: 1, size: .75, off: [0, .05] });
    return { focusAt: cat.root.position, hits };
  }

  return {
    g, act,
    /* normal speed into the big cross on the snare, then slow motion as the sweat flies, and a rush to the last jab */
    ramp: monoRamp([[0, 0], [1.6, 1.64], [1.9, 1.655], [2.0, 1.72], [2.6, 2.3]]),
    look: { top: 0x110f0d, mid: 0x141210, hor: 0x141210, fog: [0x231a14, .05], exp: 1.06, env: .4,
      key: [0xffe0b6, 3.6, [.15, 1, .35]], rim: [0xffa868, 2.8, [1, .45, -.6]], fill: [0x6f8cc4, .5, [-.8, .35, .6]], hemi: [0xffd8b0, 0x120a08, .25], gain: [1.02, 1.85, 1.02],
      pts: [[0xffd8a8, 6, [0, 4.0, .6], 9]], shadow: 3.2 },
    envAt: [0, 1.6, .6],
    lightAt: [6.4, 3.6, -1.5],
    post: { bloom: .55, bloomT: .95, ao: .9, dof: .5, flare: 0, shaft: [.6, .85, 0, .9, .55], shaftTint: 0xffd2a0, grain: .034, vig: .42, sat: 1.04, con: .17 },
    shots: [
      /* past the coach's shoulder: his face and the one-twos coming at the mitts, his teammates yelling at the ropes behind him */
      { a: 0, cam(du) {
        const k = ss(du, 0, 1.2);
        return { pos: [lerp(2.95, 2.75, k), RING + lerp(1.08, 1.12, k), lerp(2.55, 2.35, k)], look: [lerp(.05, 0, k), RING + 1.02, lerp(.42, .38, k)], fov: 29, focus: 3.3, dof: .55, hand: .008 };
      } },
      /* side on at fist height: the big cross lands, everything stops on the mitt with the sweat in the air, then the last jab */
      { a: 1.1, cam(du, au) {
        const k = ss(du, 0, 1.4), imp = au > 1.65 ? Math.exp(-(au - 1.65) * 9) * (au < 1.95 ? 1 : 0) : 0;
        return { pos: [lerp(2.75, 2.55, k), RING + lerp(1.14, 1.18, k), lerp(.64, .7, k)], look: [0, RING + 1.24, lerp(.68, .7, k)], fov: 30, focus: 2.6, dof: .45, hand: .007, shake: imp * .8,
          post: { shaft: [0] } };
      } },
    ],
  };
}
