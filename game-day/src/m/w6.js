/* Week 6, AI-SMART ASSIGNMENTS: "The tools help. You climb." A legless two-rope climb on a heavy timber rig in a pine wood, early
   morning, the sun breaking through the trees. One rope in each paw, hand over hand: the paw that holds stays exactly where it
   gripped the rope (it is placed there outright, so it never slides), the body rises under it with each pull, and the free paw
   reaches up past the head and grips higher, in a puff of chalk. At the top he slaps the beam on the drum fill.
   Shots: low on the ground looking up into the sun through the pines, then close beside his paws as he climbs. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, v3, mat, glow, mesh, box, cyl, plane, grp, bar, rng, ctex } from '../kit.js';
import { lockArm, lockBlend, torsoDir } from './rig.js';
import { burst, hr } from '../fx.js';
import { textTex, GOLD } from './common.js';

const S = .6, BEAT = .55, PULL = .51, Y0 = 1.25, RX = .69 * S, RZ = .24;   /* one pull a beat, .51 m a pull; the ropes hang at his shoulders' width */
const HI = 2.45 * S, LO = 1.58 * S;         /* where a paw grips (above his feet) at the start and the end of its pull */
const ease = x => x - .12 * Math.sin(TAU * x);
const rootY = a => { const k = Math.floor(a / BEAT), x = a / BEAT - k; return Y0 + PULL * (Math.max(0, Math.min(4, k)) + (k >= 0 && k < 4 ? ease(x) : 0)); };
const SLAP = 2.02;
/* pull k (k = 0..3, starting at k * BEAT) is made by the left paw when k is even; its grip is HI above the feet when it starts */
const gripY = k => rootY(k * BEAT) + HI;

function rope(x, z, top, bot) {
  /* three strands twisted round each other */
  const g = new THREE.Group(), len = top - bot, turns = len / .085;
  for (let s = 0; s < 3; s++) {
    const pts = []; for (let i = 0; i <= turns * 10; i++) { const u = i / (turns * 10), a = u * turns * TAU + s * TAU / 3; pts.push(new THREE.Vector3(Math.cos(a) * .0105, bot + u * len, Math.sin(a) * .0105)); }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.round(turns * 10), .0125, 6, false), mat(0xc9a56c, { r: .95, t: 'fabric', ts: .3 }), { to: g, cast: true });
  }
  g.position.set(x, 0, z); return g;
}

export function week6(C, O, W) {
  const { cat, fx } = C, g = C.set(O), R = rng(61);
  const BEAM = rootY(SLAP) + 2.55 * S + .02;
  /* ---- the rig: two great posts, a top beam with iron eyes, two ropes; braces ---- */
  const wood = mat(0x6b4a2c, { r: .85, t: 'wood', ts: .6 }), woodD = mat(0x4d3420, { r: .9, t: 'wood', ts: .6 }), iron = mat(0x2a2b2d, { r: .5, m: .7, t: 'metal' });
  [-2.1, 2.1].forEach(x => { box(.32, BEAM + 1.2, .32, wood, { p: [x, (BEAM + 1.2) / 2, RZ], to: g, cast: true }); g.add(bar([x, 1.6, RZ - 1.5], [x, 3.4, RZ - .1], .07, woodD, { cast: true })); });
  box(4.9, .34, .34, wood, { p: [0, BEAM + .17, RZ], to: g, cast: true });
  [-RX, RX].forEach(x => { mesh(new THREE.TorusGeometry(.04, .012, 8, 16), iron, { p: [x, BEAM - .03, RZ], to: g }); g.add(rope(O.x * 0 + x, RZ, BEAM - .05, 0)); });
  box(4.9, .05, .38, woodD, { p: [0, BEAM + .36, RZ], to: g });
  const sign = textTex(['WILDCAT PROVING GROUND'], 2048, 300, { edge: GOLD, wear: 17 });
  plane(3.6, .5, new THREE.MeshStandardMaterial({ map: sign, roughness: .8 }), { p: [0, BEAM + .17, RZ + .175], to: g });
  /* the ground: packed dirt and needles, grass round the edges; tyres, a log wall, kettlebells */
  plane(240, 240, mat(0x4a3a28, { r: .95, t: 'dirt', ts: 1.2 }), { r: [-PI / 2, 0, 0], to: g });
  plane(240, 240, mat(0x3c5a2c, { r: 1, t: 'turf', ts: 1.4, o: .0 }), { r: [-PI / 2, 0, 0], p: [0, -.01, 0], to: g, vis: false });
  for (let i = 0; i < 6; i++) mesh(new THREE.TorusGeometry(.45, .17, 14, 30), mat(0x1b1b1b, { r: .8, t: 'rubber' }), { p: [-4.2 + (i % 3) * .2, .17 + Math.floor(i / 3) * .34, -2.4 + (i % 3) * .1], r: [PI / 2, 0, i], to: g, cast: true });
  for (let i = 0; i < 7; i++) { const l = cyl(.16, .16, 4, woodD, { p: [4.2, .16 + i * .3, -2.6], r: [0, 0, PI / 2], to: g, cast: true }, 14); l.rotation.y = .3; }
  /* pines all round, denser behind the rig; mist lying among them */
  const trunk = mat(0x3a2a1c, { r: 1, t: 'bark' }), needles = mat(0x1d3a26, { r: 1, t: 'leaf', ts: 1.5 }), needles2 = mat(0x284a2f, { r: 1, t: 'leaf', ts: 1.5 });
  for (let i = 0; i < 180; i++) {
    const a = R() * TAU, d = 7 + Math.pow(R(), .7) * 70, x = Math.cos(a) * d, z = Math.sin(a) * d * (Math.sin(a) < 0 ? 1 : .8) - (Math.sin(a) < 0 ? 0 : -4), h = 12 + R() * 14;
    if (Math.abs(x) < 4 && z > -2 && z < 6) continue;
    cyl(.18 + h * .01, .3 + h * .015, h * .7, trunk, { p: [x, h * .35, z], to: g, cast: d < 25 }, 7);
    for (let k = 0; k < 4; k++) mesh(new THREE.ConeGeometry(h * (.26 - k * .045), h * .34, 9), k % 2 ? needles : needles2, { p: [x, h * (.38 + k * .16), z], r: [0, R() * 3, 0], to: g, cast: d < 25 });
  }

  /* ---- the climb ---- */
  const RW = s => v3(O.x + s * RX, 0, O.z + RZ);                 /* a rope, at height y */
  const pawAt = (s, a) => {
    /* which pull this paw is making or reaching for, and where its grip is */
    const k = Math.floor(a / BEAT), mine = j => (j % 2 === 0) === (s > 0);          /* left paw: even pulls */
    if (a >= SLAP - .28 && s < 0) {                                            /* the right paw goes for the beam */
      const prev = gripY(3), x = ss(a, SLAP - .28, SLAP), top = BEAM - .03;
      return { y: lerp(prev - (rootY(a) - rootY(3 * BEAT)) * 0 + 0, top, x), reach: x < 1 ? Math.sin(PI * x) : 0, curl: lerp(1, .15, ss(a, SLAP - .25, SLAP - .1)), beam: x };
    }
    if (mine(k) && k >= 0 && k <= 3) return { y: gripY(k), reach: 0, curl: 1 };
    /* reaching: from the grip it let go of (the last pull it made) to the grip of its next pull */
    const from = mine(k - 1) ? gripY(k - 1) : gripY(k - 2), to = gripY(k + 1);
    const t0 = k * BEAT + .04, t1 = (k + 1) * BEAT - .03, x = ss(a, t0, t1);
    if (k < 0) return { y: gripY(0) - PULL, reach: 0, curl: 1 };
    return { y: lerp(from, to, x), reach: Math.sin(PI * x), curl: lerp(1, .35, Math.sin(PI * clamp((a - t0) / (t1 - t0)))) };
  };
  const tmp = v3();
  function act(a, t) {
    const y = rootY(a), k = Math.floor(a / BEAT), x = a / BEAT - k, effort = Math.sin(PI * x), pullL = k % 2 === 0;
    const swing = Math.sin(TAU * (a / (2 * BEAT)) + .6) * .14;
    cat.wear([]);
    cat.pose({ bob: 0, lean: [.04 + effort * .05, (pullL ? -1 : 1) * .1 * effort, 0], head: [-.32 - effort * .08, 0, 0], jaw: .3 + .6 * effort, mood: 1, t, pos: [O.x, O.y + y, O.z], face: 0,
      legL: [.42 + swing, .3, .5, .02], legR: [.46 + swing * .9, .34, .5, .02] });
    cat.root.scale.setScalar(S); cat.root.updateMatrixWorld(true);
    const info = { };
    [['L', 1], ['R', -1]].forEach(([kk, s]) => {
      const P = pawAt(s, a), rp = RW(s), at = v3(rp.x, O.y + P.y, rp.z);
      if (P.beam !== undefined) at.set(O.x + s * RX * .7, O.y + P.y, O.z + RZ + .06 * Math.sin(PI * P.beam));
      else if (P.reach > 0) at.add(v3(s * .07, 0, .05).multiplyScalar(P.reach));
      lockArm(cat, kk, at, v3(s * 1, -.55, -.35).normalize(), P.beam !== undefined ? v3(-s, 0, .3).normalize() : v3(0, 1, 0), P.curl, P.curl);
    });
    /* chalk off each fresh grip, breath on each pull, dust and needles shaken off the beam by the slap */
    for (let j = 0; j <= 3; j++) {
      const s = j % 2 === 0 ? 1 : -1, tg = j * BEAT - .03, p = RW(s); p.y = O.y + gripY(j);
      burst(fx.dust, a, tg, p.toArray(), 16, 640 + j * 9, { dir: [s * .3, .2, .4], spread: .9, speed: [.2, .7], drag: 3.2, grav: -.03, life: [.6, 1.3], size: [.03, .16], alpha: .28, color: [.98, .97, .94] });
      const m = cat.head.localToWorld(v3(0, -.18, .62)), d = rootY(a) - rootY(j * BEAT + .2);
      burst(fx.mist, a, j * BEAT + .2, [m.x, m.y - d, m.z], 6, 680 + j * 9, { dir: [0, .1, 1], spread: .35, speed: [.3, .7], drag: 2.5, grav: -.03, life: [.5, 1], size: [.05, .3], alpha: .16, color: [1, .96, .92] });
    }
    burst(fx.dust, a, SLAP, [O.x - RX * .7, O.y + BEAM, O.z + RZ + .1], 40, 700, { dir: [0, -.2, .4], spread: 1, speed: [.3, 1.4], drag: 2.6, grav: .5, life: [.7, 1.6], size: [.03, .2], alpha: .3, color: [.9, .86, .76], jitter: .25 });
    burst(fx.chips, a, SLAP, [O.x - RX * .7, O.y + BEAM, O.z + RZ + .1], 24, 720, { dir: [0, -.3, .5], spread: .9, speed: [.5, 1.8], drag: .8, grav: 6, life: [.6, 1.2], size: [.006, .014], alpha: 1, color: i => (hr(i, 2) < .5 ? [.25, .2, .1] : [.35, .28, .16]) });
    for (let i = 0; i < 90; i++) { const xx = O.x - 5 + hr(i, 1) * 10, yy = .3 + hr(i, 2) * 7 + Math.sin(t * .25 + i) * .2, zz = O.z - 5 + hr(i, 3) * 9;
      fx.glints.add(xx, yy, zz, .006 + hr(i, 4) * .01, [1, .9, .66], .3 * Math.sin(t * .7 + i * 1.9) ** 2); }
    for (let i = 0; i < 40; i++) fx.mist.add(O.x - 40 + hr(i, 5) * 80, 1 + hr(i, 6) * 3, O.z - 12 - hr(i, 7) * 40, 6 + hr(i, 8) * 8, [1, .93, .82], .05 + hr(i, 9) * .04);
    return { focusAt: cat.root.position.clone().add(v3(0, 1, 0)), y };
  }

  const SUN = [-.22, .42, -1];
  return {
    g, act,
    look: { top: 0x3f6aa6, mid: 0x9cb8d4, hor: 0xf2d6b0, sun: SUN, sunC: 0xffe2a8, sunK: 1.3, sunR: 1.2, clouds: .55, cloudC: 0xfff1de,
      fog: [0xc2c6c0, .022], exp: 1.0, env: .5,
      key: [0xffe0b0, 3.2, [-.25, .55, -1]], rim: [0xfff0d0, 2.2, [.6, .5, -.8]], fill: [0x8aa6d6, .9, [.5, .5, 1]], hemi: [0xd6e6ff, 0x3a2e1e, .55], gain: 1.0, shadow: 4 },
    envAt: [0, 2, 1.5],
    sunAt: SUN.map(x => x * 800),
    post: { bloom: .55, bloomT: 1.0, ao: .85, dof: .4, flare: .9, sunC: 0xffe0a0, shaft: [.75, .9, 1, .8, .6], shaftTint: 0xfff0c8, grain: .03, vig: .36, sat: 1.06, con: .14 },
    shots: [
      /* low on the ground, looking up past him into the light breaking through the pines */
      { a: 0, cam(du, au, I) {
        const k = ss(du, 0, 1.1);
        return { pos: [lerp(1.6, 1.4, k), .32, lerp(2.9, 2.7, k)], look: [lerp(.2, .1, k), I.y + lerp(.9, 1.4, k), 0], fov: 46, dof: .2, hand: .01 };
      } },
      /* close beside his paws, rising with him; at the top his paw slaps the beam */
      { a: 1.1, cam(du, au, I) {
        const k = ss(du, 0, 1.1), top = ss(au, 1.75, 2.1), imp = au > SLAP ? Math.exp(-(au - SLAP) * 9) : 0;
        return { pos: [lerp(1.25, 1.1, k), I.y + lerp(1.05, 1.2, k) + top * .25, lerp(1.35, 1.25, k)], look: [lerp(-.05, -.15, k), I.y + 1.35 + top * .45, RZ], fov: 36, dof: .45, hand: .008, shake: imp * .9 };
      } },
    ],
  };
}
