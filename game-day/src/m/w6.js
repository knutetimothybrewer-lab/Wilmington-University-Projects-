/* Week 6, AI-SMART ASSIGNMENTS: "The tools help. You pull your weight." Strict pull-ups on a steel bar in a heavy timber rig in
   a pine wood, early morning, the sun breaking through the trees, with four teachers in WU gear yelling him up. Both paws stay
   exactly where they gripped the bar (each arm is set outright on its grip point, so a paw never slides); the body is moved so
   that the bar sits where it should in his frame: arms long at the bottom, the bar under his chin at the top. Three reps, the
   last one a grind that freezes with his chin over the bar.
   Shots: low behind the teachers looking up past him into the light, then from the side as he pulls, then close in front at
   the bar as his face comes up over it. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, v3, mat, glow, mesh, box, cyl, plane, grp, bar, rng, ctex } from '../kit.js';
import { lockArm, torsoPoint, monoRamp } from './rig.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Person, SKIN, HAIR } from '../people.js';
import { STATS } from './buddy.js';
import { burst, hr } from '../fx.js';
import { textTex, drawWU, GOLD } from './common.js';

const S = .6, BAR_Y = 2.36, BZ = .24, GX = .5, BEAM = 3.3;    /* the bar's height and depth (metres), the paws' half-spacing, the beam */
/* where the bar sits in his torso frame (cat units): over his reach at the bottom of a rep, under his chin at the top */
const HANG = [1.76, .3], TOP = [1.02, .46];
/* the reps: [start of the pull, chin over the bar, back at the bottom] (action seconds); the last one grinds and stays up */
const REPS = [[.3, .78, 1.18], [1.22, 1.68, 2.06], [2.1, 2.72, 99]];
const ease = x => x * x * (3 - 2 * x);
function lift(a) {          /* 0 = arms long, 1 = chin over the bar */
  for (const [u0, u1, u2] of REPS) {
    if (a < u0) return 0;
    if (a < u1) { const x = (a - u0) / (u1 - u0); return u1 > 2.5 ? ease(x) * .9 + .1 * ss(x, .7, 1) - .05 * Math.sin(PI * ss(x, .55, .85)) * (1 - ss(x, .85, 1)) : ease(x); }
    if (a < u1 + .05) return 1;
    if (a < u2) return 1 - ease((a - u1 - .05) / (u2 - u1 - .05));
  }
  return 0;
}

export function week6(C, O, W) {
  const { cat, fx } = C, g = C.set(O), R = rng(61);
  /* ---- the rig: two great posts and a top beam, a steel pull-up bar between the posts, braces ---- */
  const wood = mat(0x6b4a2c, { r: .85, t: 'wood', ts: .6 }), woodD = mat(0x4d3420, { r: .9, t: 'wood', ts: .6 }), iron = mat(0x2a2b2d, { r: .5, m: .7, t: 'metal' });
  [-2.1, 2.1].forEach(x => { box(.32, BEAM + 1.2, .32, wood, { p: [x, (BEAM + 1.2) / 2, BZ], to: g, cast: true }); g.add(bar([x, 1.6, BZ - 1.5], [x, 3.0, BZ - .1], .07, woodD, { cast: true }));
    box(.36, .2, .36, iron, { p: [x, BAR_Y, BZ], to: g, cast: true }); });
  box(4.9, .34, .34, wood, { p: [0, BEAM + .17, BZ], to: g, cast: true });
  box(4.9, .05, .38, woodD, { p: [0, BEAM + .36, BZ], to: g });
  const steel = mat(0xb8bcc2, { m: .95, r: .3, t: 'knurl' });
  g.add(bar([-1.95, BAR_Y, BZ], [1.95, BAR_Y, BZ], .017, steel, { cast: true, sg: 24 }));
  [-1, 1].forEach(s => g.add(bar([s * 1.0, BAR_Y, BZ], [s * 1.0, BEAM, BZ], .02, iron, { cast: true })));      /* hangers to the beam */
  const sign = textTex(['WILDCAT PROVING GROUND'], 2048, 300, { edge: GOLD, wear: 17 });
  plane(3.6, .5, new THREE.MeshStandardMaterial({ map: sign, roughness: .8 }), { p: [0, BEAM + .17, BZ + .175], to: g });
  /* the ground: packed dirt and needles, grass round the edges; tyres, a log wall, kettlebells */
  plane(240, 240, mat(0x4a3a28, { r: .95, t: 'dirt', ts: 1.2 }), { r: [-PI / 2, 0, 0], to: g });
  plane(240, 240, mat(0x3c5a2c, { r: 1, t: 'turf', ts: 1.4, o: .0 }), { r: [-PI / 2, 0, 0], p: [0, -.01, 0], to: g, vis: false });
  for (let i = 0; i < 6; i++) mesh(new THREE.TorusGeometry(.45, .17, 14, 30), mat(0x1b1b1b, { r: .8, t: 'rubber' }), { p: [-4.2 + (i % 3) * .2, .17 + Math.floor(i / 3) * .34, -2.4 + (i % 3) * .1], r: [PI / 2, 0, i], to: g, cast: true });
  for (let i = 0; i < 7; i++) { const l = cyl(.16, .16, 4, woodD, { p: [4.2, .16 + i * .3, -2.6], r: [0, 0, PI / 2], to: g, cast: true }, 14); l.rotation.y = .3; }
  /* pines all round, denser behind the rig: each one a trunk and nine drooping whorls of branches with ragged edges, in a few
     shades, all merged into a handful of meshes */
  const trunk = mat(0x34261a, { r: 1, t: 'bark' }), NM = [0x14301f, 0x1a3a25, 0x22452c].map(c => mat(c, { r: 1, t: 'leaf', ts: 1.5, side: THREE.DoubleSide }));
  const parts = [[], [], []], trunks = [];
  for (let i = 0; i < 190; i++) {
    const a = R() * TAU, d = 7 + Math.pow(R(), .7) * 70, x = Math.cos(a) * d, z = Math.sin(a) * d * (Math.sin(a) < 0 ? 1 : .8) - (Math.sin(a) < 0 ? 0 : -4), h = 13 + R() * 15, W = h * (.2 + R() * .06);
    if (Math.abs(x) < 4 && z > -2 && z < 6) continue;
    trunks.push(new THREE.CylinderGeometry(.12 + h * .008, .25 + h * .014, h * .92, 7).translate(x, h * .46, z));
    const N = 9;
    for (let k = 0; k < N; k++) {
      const f = k / N, r = W * Math.pow(1 - f, .85) * (.85 + R() * .3), ht = h * (.17 - f * .06), y = h * (.2 + f * .76);
      const c = new THREE.ConeGeometry(r, ht, 13, 2, true), P = c.attributes.position;
      for (let j = 0; j < P.count; j++) {        /* ragged, drooping branch tips */
        if (P.getY(j) > -ht / 2 + 1e-4) continue;
        const q = .7 + R() * .5; P.setXYZ(j, P.getX(j) * q, P.getY(j) - R() * ht * .28, P.getZ(j) * q);
      }
      c.computeVertexNormals(); c.rotateY(R() * TAU); c.rotateX((R() - .5) * .08); c.translate(x, y, z);
      parts[(i + k) % 3].push(c);
    }
  }
  mesh(mergeGeometries(trunks), trunk, { to: g });
  parts.forEach((p, j) => mesh(mergeGeometries(p), NM[j], { to: g }));

  /* ---- his training partners today: four teachers in WU gear at the foot of the rig, yelling him up ---- */
  const wuTex = (fg, ink) => ctex(256, 200, (c, w, h) => drawWU(c, w / 2, h / 2 + 4, 150, fg, ink));
  const TEACH = [
    { p: [-1.55, 0, 1.65], o: { skin: SKIN[1], hair: HAIR[0], hairStyle: 'short', shirt: 0x0b7a45, pants: 0x2b3140, glasses: true, style: 'jump', phase: .3 } },
    { p: [-.8, 0, 2.3], o: { skin: SKIN[3], hair: HAIR[1], hairStyle: 'bun', shirt: 0xf2b51e, pants: 0x3a3f4a, style: 'cheer', phase: 1.7, h: .96 } },
    { p: [.82, 0, 2.25], o: { skin: SKIN[4], hair: HAIR[6], hairStyle: 'curly', shirt: 0x0b7a45, cardigan: 0x2a2f36, glasses: true, style: 'cheer', phase: 2.9, h: 1.02 } },
    { p: [1.6, 0, 1.6], o: { skin: SKIN[0], hair: HAIR[5], hairStyle: 'short', shirt: 0x0b7a45, pants: 0x2b3140, hat: 0x0b6b3a, style: 'jump', phase: 4.2 } },
  ].map(({ p, o }) => {
    const gold = o.shirt === 0xf2b51e, P = new Person({ ...o, role: 'teacher', badgeY: .17, numberY: .35, lanyard: gold ? 0x0b7a45 : 0xf6b81a, number: true, numberTex: wuTex(gold ? '#0b6b3a' : '#ffc425', '#14110d') });
    P.root.position.set(...p); P.root.rotation.y = Math.atan2(-p[0], BZ - p[2]); g.add(P.root); return P;
  });
  /* ---- the pull-ups ---- */
  const gripW = sd => v3(O.x + sd * GX, O.y + BAR_Y, O.z + BZ);       /* left paw at +X (he faces +Z) */
  const tp = v3(), tmp = v3();
  function act(a, t) {
    const k = lift(a), last = a > REPS[2][0], top = ss(a, REPS[2][1] - .04, REPS[2][1] + .1);
    const sway = Math.sin(t * 2.1) * .03 * (1 - k), pull = Math.max(0, Math.sin(PI * clamp((a - REPS.find(r => a < r[2] + .4)?.[0]) / .5)));
    const ty = lerp(HANG[0], TOP[0], k), tz = lerp(HANG[1], TOP[1], k) + sway;
    cat.wear([]);
    cat.pose({ bob: 0, lean: [-.1 * k + sway * .6, 0, 0], head: [lerp(-.42, -.08, k) - .12 * top, 0, 0], jaw: lerp(.28, .5, k) + .32 * top, mood: 1, t, pos: [O.x, O.y + 1, O.z], face: 0,
      legL: [.16 + .05 * k, 1.2 + .1 * k, .35, -.08], legR: [.08 + .05 * k, 1.1 + .1 * k, .4, -.14] });
    cat.root.scale.setScalar(S); cat.root.updateMatrixWorld(true);
    /* move him so the grip points land on the bar: arms long at the bottom, the bar under his chin at the top */
    torsoPoint(cat, [0, ty, tz], tp); tmp.set(O.x, O.y + BAR_Y, O.z + BZ).sub(tp);
    cat.root.position.add(tmp); cat.root.updateMatrixWorld(true);
    [['L', 1], ['R', -1]].forEach(([kk, sd]) => lockArm(cat, kk, gripW(sd), v3(sd * .55, -1, -.2 + .5 * k).normalize(), v3(-sd, 0, 0), 1, 1));
    const y = cat.root.position.y - O.y;
    /* chalk off each grip as he takes the bar and as the last rep tops out; breath at the top of each rep; the bar shakes off dust */
    [1, -1].forEach((sd, j) => {
      const p = gripW(sd);
      burst(fx.dust, a, .04, p.toArray(), 22, 640 + j * 9, { dir: [sd * .2, .3, .4], spread: .9, speed: [.2, .7], drag: 3.2, grav: -.03, life: [.7, 1.4], size: [.03, .17], alpha: .3, color: [.98, .97, .94] });
      burst(fx.dust, a, REPS[2][1], p.toArray(), 18, 660 + j * 9, { dir: [0, -.2, .3], spread: .9, speed: [.2, .8], drag: 2.8, grav: .2, life: [.7, 1.4], size: [.03, .15], alpha: .26, color: [.98, .97, .94] });
    });
    REPS.forEach(([, u1], j) => { const m = cat.head.localToWorld(v3(0, -.18, .62)); burst(fx.mist, a, u1 - .02, m.toArray(), 7, 680 + j * 9, { dir: [0, .05, 1], spread: .35, speed: [.3, .7], drag: 2.5, grav: -.03, life: [.5, 1], size: [.05, .3], alpha: .17, color: [1, .96, .92] }); });
    burst(fx.chips, a, REPS[2][1], [O.x, O.y + BEAM, O.z + BZ + .1], 20, 720, { dir: [0, -.3, .5], spread: .9, speed: [.4, 1.4], drag: .8, grav: 6, life: [.6, 1.2], size: [.005, .012], alpha: 1, color: i => (hr(i, 2) < .5 ? [.25, .2, .1] : [.35, .28, .16]) });
    for (let i = 0; i < 90; i++) { const xx = O.x - 5 + hr(i, 1) * 10, yy = .3 + hr(i, 2) * 7 + Math.sin(t * .25 + i) * .2, zz = O.z - 5 + hr(i, 3) * 9;
      fx.glints.add(xx, yy, zz, .006 + hr(i, 4) * .01, [1, .9, .66], .3 * Math.sin(t * .7 + i * 1.9) ** 2); }
    for (let i = 0; i < 40; i++) fx.mist.add(O.x - 40 + hr(i, 5) * 80, 1 + hr(i, 6) * 3, O.z - 12 - hr(i, 7) * 40, 6 + hr(i, 8) * 8, [1, .93, .82], .05 + hr(i, 9) * .04);
    /* the teachers: jumping, arms up, heads tipped back to watch him; they go up a gear on the last rep */
    TEACH.forEach((P, i) => { P.pose(t * (last ? 1.25 : 1), 1); P.head.rotation.x -= .3 + .1 * k; });
    /* the AI coach at the bar */
    if (a > .9) C.buddy.show({ at: [O.x + 1.0, O.y + BAR_Y + .55, O.z + BZ + .7], face: [O.x, O.y + BAR_Y, O.z + BZ], cam: C.camera, stat: STATS[6], k: ss(a, .95, 1.2), count: ss(a, 1.05, 1.8), t, side: 1, size: .85 });
    return { focusAt: cat.root.position.clone().add(v3(0, 1, 0)), y, k };
  }

  const SUN = [-.22, .42, -1];
  return {
    g, act,
    /* real time through two reps; the last one slows as it grinds up and freezes with his chin over the bar, then snaps on */
    ramp: monoRamp([[0, 0], [2.5, 2.5], [2.75, 2.68], [3.15, 2.74], [3.35, 2.9], [3.6, 3.15]]),
    look: { top: 0x3f6aa6, mid: 0x9cb8d4, hor: 0xf2d6b0, sun: SUN, sunC: 0xffe2a8, sunK: 1.3, sunR: 1.2, clouds: .55, cloudC: 0xfff1de,
      fog: [0xc2c6c0, .013], exp: 1.0, env: .5,
      key: [0xffe0b0, 3.2, [-.25, .55, -1]], rim: [0xfff0d0, 2.2, [.6, .5, -.8]], fill: [0x8aa6d6, .9, [.5, .5, 1]], hemi: [0xd6e6ff, 0x3a2e1e, .55], gain: [1.0, 1.15, 1.0], shadow: 4 },
    envAt: [0, 2, 1.5],
    sunAt: SUN.map(x => x * 800),
    post: { bloom: .55, bloomT: 1.0, ao: .85, dof: .4, flare: .9, sunC: 0xffe0a0, shaft: [.75, .9, 1, .8, .6], shaftTint: 0xfff0c8, grain: .03, vig: .36, sat: 1.06, con: .14 },
    shots: [
      /* low on the ground behind the teachers, looking up between them at him on the bar, into the light breaking through the pines */
      { a: 0, cam(du, au, I) {
        const k = ss(du, 0, 1.3);
        return { pos: [lerp(.32, .2, k), .45, lerp(3.95, 3.7, k)], look: [lerp(.08, .02, k), lerp(1.95, 2.05, k), BZ], fov: 44, dof: .25, focus: 3.4, hand: .01 };
      } },
      /* the reverse, high over his right shoulder: his arm on the bar in the foreground, the teachers below looking up at him, yelling */
      { a: 1.25, cam(du, au, I) {
        const k = ss(du, 0, 1.0);
        return { pos: [lerp(-1.45, -1.3, k), lerp(3.05, 2.95, k), lerp(-1.75, -1.6, k)], look: [lerp(.42, .36, k), lerp(1.3, 1.36, k), 1.9], fov: 42, dof: .3, focus: 4.2, hand: .008 };
      } },
      /* close in front at the bar for the last rep: his face grinds up over it toward the lens, the teachers' arms below */
      { a: 2.1, cam(du, au, I) {
        const k = ss(du, 0, 1.2), imp = au > REPS[2][1] ? Math.exp(-(au - REPS[2][1]) * 9) : 0;
        return { pos: [lerp(.42, .3, k), BAR_Y + lerp(.1, .2, k), lerp(1.75, 1.6, k)], look: [lerp(.08, .02, k), BAR_Y + lerp(.15, .32, k), BZ], fov: 36, focus: 1.45, dof: .45, hand: .008, shake: imp * .8 };
      } },
    ],
  };
}
