/* Week 2, STRONG PROMPTS: "Technique beats force". A takedown drill on a canvas grappling dummy in an old brick gym, morning
   light (grey after the night's rain) through the factory windows, two teammates and the coach yelling him on. He grips the dummy's arms, levels his hips, drives it back off its heels and lets
   it go; it slams flat on the mat on the beat in a burst of dust. The paws are locked on the dummy's forearms (they never slide)
   until he releases; the dummy turns about its own heels and comes down onto its back. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, v3, mat, glow, mesh, box, cyl, sph, cap, plane, grp, bar, rng, ctex, key, eIO, FONT_V } from '../kit.js';
import { detail } from '../detail.js';
import { lockArm, lockBlend, footW, stepW, monoRamp } from './rig.js';
import { burst, hr } from '../fx.js';
import { textTex, drawWU, logTex, GOLD, GREEN } from './common.js';
import { crewAt } from './crew.js';
import { STATS } from './buddy.js';

const S = .6, AY = .16 * S;
const ein = x => x * x;     /* ease in: falling */

export function week2(C, O, W) {
  const { cat, fx } = C, g = C.set(O), R = rng(21);
  /* ---- the room: a mat with the WU circle, worn wood beyond, brick walls, tall factory windows, heavy bags and gear ---- */
  const matT = ctex(2048, 2048, (c, w) => {
    c.fillStyle = '#0c5f37'; c.fillRect(0, 0, w, w);
    const r = rng(4); for (let i = 0; i < 60000; i++) { c.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${(r() * .035).toFixed(3)})`; c.fillRect(r() * w, r() * w, 3, 3); }
    c.strokeStyle = '#d9a91e'; c.lineWidth = 34; c.beginPath(); c.arc(w / 2, w / 2, w * .3, 0, TAU); c.stroke();
    c.globalAlpha = .22; drawWU(c, w / 2, w / 2, w * .2, '#ffc425', '#0a3a22'); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 5; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(i * w / 8, 0); c.lineTo(i * w / 8, w); c.moveTo(0, i * w / 8); c.lineTo(w, i * w / 8); c.stroke(); }
    /* scuffs where feet turn */
    for (let i = 0; i < 40; i++) { const x = w * (.3 + r() * .4), y = w * (.3 + r() * .4), g2 = c.createRadialGradient(x, y, 0, x, y, 60 + r() * 120); g2.addColorStop(0, 'rgba(255,255,255,.05)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g2; c.fillRect(x - 200, y - 200, 400, 400); }
  });
  const matM = new THREE.MeshStandardMaterial({ map: matT, roughness: .55 }); detail(matM, 'vinyl', {});
  box(8, .05, 8, matM, { p: [0, .025, .4], to: g });
  plane(40, 40, mat(0x6b4a2e, { r: .55, t: 'wood', ts: .7 }), { r: [-PI / 2, 0, 0], to: g });
  const brick = mat(0x6e3b2a, { r: .9, t: 'brick', ts: 1, c2: 0xb9a78f });
  plane(30, 10, brick, { p: [0, 5, -5.5], to: g });
  plane(30, 10, brick, { p: [6.5, 5, 0], r: [0, -PI / 2, 0], to: g });
  plane(30, 10, brick, { p: [-6.5, 5, 0], r: [0, PI / 2, 0], to: g });
  plane(30, 30, mat(0x1d1a17, { r: 1 }), { p: [0, 7.5, 0], r: [PI / 2, 0, 0], to: g });
  for (let x = -6; x <= 6; x += 2.4) box(.25, .35, 20, mat(0x2b2622, { r: .8, t: 'metal' }), { p: [x, 7.3, 0], to: g });
  /* tall windows: glowing panes in steel frames, on the back wall and the right wall */
  const frame = mat(0x1c1d1f, { r: .5, m: .6 }), pane = glow(0xe6ecf2, 1.15);
  const win = (to, p, r) => { const w = grp({ p, r, to }); plane(2.4, 3.8, pane, { to: w }); for (let i = -1; i <= 1; i++) box(.07, 3.8, .08, frame, { p: [i * .8, 0, .04], to: w }); for (let j = -2; j <= 2; j++) box(2.4, .07, .08, frame, { p: [0, j * .95, .04], to: w }); box(2.6, .14, .2, frame, { p: [0, -1.95, .06], to: w }); };
  [-3.6, 0, 3.6].forEach(x => win(g, [x, 3.9, -5.48], [0, 0, 0]));
  [-3, 1.5].forEach(z => win(g, [6.48, 3.9, z], [0, -PI / 2, 0]));
  const sign = textTex(['WILDCAT GRAPPLING'], 2048, 300, { edge: GOLD, wear: 9 });
  plane(6.5, .95, new THREE.MeshStandardMaterial({ map: sign, roughness: .75 }), { p: [-6.48, 5.6, -.5], r: [0, PI / 2, 0], to: g });
  /* the training log on the side wall: last week ticked */
  const lb = grp({ p: [-6.47, 1.75, -2.9], r: [0, PI / 2, 0], to: g });
  box(1.3, 1.0, .03, mat(0xb9bec4, { r: .35, m: .7 }), { to: lb });
  plane(1.24, .93, new THREE.MeshStandardMaterial({ map: logTex(1), roughness: .3 }), { p: [0, 0, .017], to: lb });
  /* heavy bags on chains, a bench, kettlebells, a stack of folded mats */
  const leather = mat(0x6f1f1a, { r: .45, t: 'leather' }), leatherD = mat(0x23262b, { r: .5, t: 'leather' }), chain = mat(0x7d8288, { m: .9, r: .35 });
  [[-4.6, -3.2], [-4.6, -1.4], [4.4, -3.8]].forEach(([x, z], i) => { g.add(bar([x, 7.3, z], [x, 2.5, z], .012, chain)); cap(.19, .95, i % 2 ? leatherD : leather, { p: [x, 1.8, z], to: g, cast: true }, 8, 24); });
  box(1.6, .45, .4, mat(0x3a2a1c, { r: .6, t: 'wood' }), { p: [-4.3, .225, 2.6], r: [0, .5, 0], to: g, cast: true });
  for (let i = 0; i < 5; i++) { const s = .1 + i * .015, k = grp({ p: [4.6 + i * .36, 0, 3.2], to: g }); sph(s, mat(0x1b1c1e, { r: .55, m: .4 }), { p: [0, s, 0], to: k, cast: true }); g.add(bar([4.6 + i * .36 - s * .6, s * 1.6, 3.2], [4.6 + i * .36 + s * .6, s * 1.6, 3.2], .02, mat(0x1b1c1e, { r: .55, m: .4 }))); }
  for (let i = 0; i < 6; i++) box(1.9, .08, 1, mat(i % 2 ? 0x0c5f37 : 0xb88c1c, { r: .6, t: 'vinyl' }), { p: [-4.6, .04 + i * .08, -4.4], r: [0, .05 * (i % 3), 0], to: g, cast: true });

  /* ---- the dummy: a heavy canvas figure, arms held out in front. Its origin is the line of its heels (it falls about it) ---- */
  const canvasM = mat(0x7a6a50, { r: .92, t: 'fabric', ts: .6 }), seamM = mat(0x3d3426, { r: .9 }), strapM = mat(0x1a1a1a, { r: .55, t: 'leather' });
  const dum = C.prop(new THREE.Group()), body = grp({ p: [0, 0, -.08], to: dum });
  const torsoG = new THREE.LatheGeometry([[.0, .68], [.13, .69], [.16, .76], [.18, .92], [.2, 1.05], [.19, 1.14], [.14, 1.2], [.06, 1.23], [0, 1.235]].map(p => new THREE.Vector2(p[0], p[1])), 40);
  mesh(torsoG, canvasM, { s: [1, 1, .68], to: body, cast: true });
  torsoG.computeBoundingSphere();
  [.8, 1.0].forEach(y => torus3(body, .17 + (y > .9 ? .02 : 0), y));
  function torus3(to, r, y) { mesh(new THREE.TorusGeometry(r, .006, 6, 40), seamM, { p: [0, y, 0], r: [PI / 2, 0, 0], s: [1, .68, 1], to }); }
  cyl(.05, .06, .1, canvasM, { p: [0, 1.25, 0], to: body, cast: true }, 16);
  sph(.11, canvasM, { p: [0, 1.36, -.01], s: [1, 1.08, 1], to: body, cast: true }, 28, 20);
  const legs = [-1, 1].map(s => { const L = grp({ p: [s * .09, .7, 0], to: body }); cap(.072, .52, canvasM, { p: [0, -.33, 0], to: L, cast: true }, 6, 16); box(.11, .06, .24, strapM, { p: [0, -.67, -.06], to: L, cast: true }); return L; });
  /* the arms: down from the shoulders, then forward at the elbows; a leather cuff where he grips */
  const GRIP = [-1, 1].map(s => v3(s * .17, .74, -.46));
  [-1, 1].forEach(s => {
    const sh = [s * .19, 1.1, 0], el = [s * .18, .8, -.1], wr = [s * .17, .74, -.52];
    body.add(bar(sh, el, .052, canvasM, { cast: true, sg: 14 })); sph(.054, canvasM, { p: el, to: body }, 14, 10);
    body.add(bar(el, wr, .046, canvasM, { cast: true, sg: 14 })); sph(.048, canvasM, { p: wr, to: body }, 14, 10);
    mesh(new THREE.CylinderGeometry(.051, .051, .09, 18), strapM, { p: [s * .17, .745, -.43], r: [PI / 2 - .06, 0, 0], to: body });
  });
  GRIP.forEach(p => { p.z -= .08; });      /* in the dummy's own frame (body sits .08 in front of the heels) */

  /* ---- the timeline (action seconds; one bar of the music: beats at 0, .65, 1.3, 1.95) ---- */
  const K = {
    cz: [[0, -.31], [.65, -.31], [.95, -.22], [1.3, -.1], [1.55, .05], [1.8, .2], [2.1, .27], [2.6, .29]],
    bob: [[0, -.14], [.62, -.14], [.85, -.32], [1.1, -.34], [1.4, -.22], [1.62, -.2], [1.95, -.5], [2.25, -.56], [2.6, -.52]],
    lean: [[0, .24], [.62, .26], [.9, .48], [1.3, .44], [1.6, .4], [1.95, .7], [2.6, .66]],
    head: [[0, -.22], [.9, -.36], [1.6, -.2], [1.95, -.48], [2.6, -.44]],
    jaw: [[0, .38], [.8, .62], [1.5, .85], [1.9, 1], [2.35, 1], [2.6, .8]],
    phi: [[0, 0], [.65, 0], [1.0, .1], [1.3, .26], [1.6, .48], [1.7, .56]],
    pz: [[0, .55], [.65, .55], [1.3, .6], [1.7, .64]],
  };
  const PHI_REL = 1.7, PHI0 = key(1.7, K.phi), W0 = 2.6;         /* he lets go at 1.7; it falls free and lands flat on the beat at 1.95 */
  const fall = a => {
    if (a < PHI_REL) return { phi: key(a, K.phi) + (a < .7 ? .035 * Math.sin(a * TAU * 1.55) * ss(a, 0, .2) : 0), py: 0, pz: key(a, K.pz) };
    if (a < 1.95) { const x = (a - PHI_REL) / (1.95 - PHI_REL); return { phi: lerp(PHI0, PI / 2, ein(x) * .85 + x * .15), py: .05 * ss(x, .6, 1), pz: .64 + x * .02 }; }
    const b = a - 1.95, bo = Math.abs(Math.sin(b * 18)) * Math.exp(-b * 9) * .035;
    return { phi: PI / 2 - bo * 1.4, py: .05 + bo, pz: .66 };
  };
  /* the feet (ankles, set-local metres): left foot leads */
  const FL = [[.17, AY, -.2], [.17, AY, .06], [.2, AY, .42]], FR = [[-.2, AY, -.47], [-.18, AY, -.22], [-.22, AY, .14]];
  const feet = a => [stepW(a, .72, .95, FL[0], FL[1], .07), stepW(a, .95, 1.12, FR[0], FR[1], .04)].map((p, i) => {
    if (i === 0) return a < 1.66 ? p : stepW(a, 1.66, 1.92, FL[1], FL[2], .1);
    return a < 1.8 ? p : stepW(a, 1.8, 2.05, FR[1], FR[2], .06);
  });
  const tmpQ = new THREE.Quaternion(), ax = v3(1, 0, 0), wp = v3(), hand = v3(), thumb = v3();
  const au0 = t => t - W.a;           /* real seconds into the week (the drone's panel runs on real time, not the speed ramp) */
  function act(a, t) {
    /* the dummy */
    const F = fall(a); dum.visible = true;
    dum.position.set(O.x, O.y + F.py, O.z + F.pz); dum.quaternion.setFromAxisAngle(ax, F.phi);
    const bp = a > PHI_REL ? ss(a, PHI_REL, 1.95) : 0; legs.forEach((L, i) => { L.rotation.x = bp * (i ? .18 : .1) * (1 - ss(a, 1.95, 2.2) * .5); });
    dum.updateMatrixWorld(true);
    /* the Wildcat */
    const cz = key(a, K.cz), bob = key(a, K.bob) + (a < .62 ? Math.sin(a * TAU * 1.55) * .025 : 0), pos = [O.x, O.y, O.z + cz];
    const [fl, fr] = feet(a), toW = p => [O.x + p[0], O.y + p[1], O.z + p[2]];
    cat.wear(['headband']);
    cat.pose({ bob, lean: [key(a, K.lean), 0, 0], head: [key(a, K.head), 0, 0], jaw: key(a, K.jaw), mood: 1, t, pos, face: 0,
      footL: footW(toW(fl), pos, 0, S, .32, .45), footR: footW(toW(fr), pos, 0, S, .4, .5),
      armL: { to: [.5, 1.0, .75], t: true, curl: .7 }, armR: { to: [-.5, 1.0, .75], t: true, curl: .7 } });
    cat.root.scale.setScalar(S); cat.root.updateMatrixWorld(true);
    /* paws on the dummy's forearm cuffs: thumbs along the forearm, elbows down and out. He lets go at 1.7 and the paws follow through */
    [['L', 1, 1], ['R', -1, 0]].forEach(([k, s, i]) => {
      dum.localToWorld(hand.copy(GRIP[i]));
      thumb.set(0, .06, 1).applyQuaternion(dum.quaternion).normalize();
      const pole = v3(s * .6, -1, -.25).normalize(), w = 1 - ss(a, PHI_REL - .04, PHI_REL + .12);
      if (w >= 1) lockArm(cat, k, hand, pole, thumb, .62, .5);
      else lockBlend(cat, k, hand.add(v3(0, -.04, .08).multiplyScalar(1 - w)), pole, thumb, w * .999, .62, .5);
    });
    /* dust off the mat when it lands, sweat flicked off his head, motes drifting in the window light */
    const land = O.clone().add(v3(0, .05, .66 + .75));
    burst(fx.dust, a, 1.95, land.toArray(), 90, 410, { dir: [0, .25, 0], spread: 1, speed: [.6, 2.2], drag: 3.8, grav: -.02, life: [.8, 1.8], size: [.14, .6], alpha: .14, color: [.96, .92, .84], jitter: .9, fadeIn: .02 });
    burst(fx.chips, a, 1.95, land.toArray(), 30, 430, { dir: [0, 1, 0], spread: .9, speed: [.8, 2.2], drag: 1.2, grav: 9.8, life: [.3, .7], size: [.004, .008], alpha: .9, color: [.85, .8, .7], jitter: .8, streak: 1 / 120 });
    const hp = cat.head.getWorldPosition(wp).add(v3(0, .12, 0));
    burst(fx.drops, a, 1.96, hp.toArray(), 18, 450, { dir: [0, .5, .8], spread: .7, speed: [1.4, 2.8], drag: .4, grav: 9.8, life: [.35, .6], size: [.007, .011], alpha: .9, color: [.85, .92, 1], streak: 1 / 120 });
    for (let i = 0; i < 120; i++) { const x = O.x - 3 + hr(i, 1) * 6, y = .3 + hr(i, 2) * 3.5 + Math.sin(t * .3 + i) * .08, z = O.z - 3 + hr(i, 3) * 6;
      fx.glints.add(x, y, z, .005 + hr(i, 4) * .008, [.95, .95, 1], .26 * Math.sin(t * .9 + i * 2.3) ** 2); }
    /* teammates at the edge of the mat and the coach, yelling him on; they erupt at the slam */
    const mid = [O.x, O.y + 1, O.z + .2], hype = a > 1.95 ? 'up' : null;
    const [m1, m2] = C.mates;
    m1.wear([]); crewAt(m1, [O.x - 2.45, O.y + .05, O.z - 1.0], mid, hype || 'urge', t, .1, { scale: .96 });
    m2.wear(['headband'], 0xffffff); crewAt(m2, [O.x + 2.55, O.y + .05, O.z - 1.35], mid, hype || 'clap', t, .45, { scale: .94 });
    C.coach.wear(['cap', 'whistle']); crewAt(C.coach, [O.x - 2.2, O.y + .05, O.z + 1.9], mid, a > 1.95 ? 'pump' : 'point', t, .2);
    /* the AI coach at his shoulder */
    C.buddy.show({ at: [O.x + 1.08, O.y + 1.36, O.z - .62], face: [O.x, O.y + 1.2, O.z], cam: C.camera, stat: STATS[2], k: ss(au0(t), .25, .6), count: ss(au0(t), .3, 1.2), t, side: -1, size: .9 });
    return { focusAt: cat.root.position };
  }

  return {
    g, act,
    /* the speed ramp: it freezes just after he lets go (the dummy hanging in the air), snaps into the slam, then slows through the dust */
    ramp: monoRamp([[0, 0], [1.3, 1.3], [1.7, 1.7], [1.76, 1.755], [2.0, 1.8], [2.1, 1.95], [2.45, 2.18], [2.8, 2.6]]),
    look: { top: 0x15130f, mid: 0x1c1915, hor: 0x1c1915, fog: [0x2c241c, .045], exp: 1.06, env: .45,
      key: [0xf4f1ea, 3.0, [.2, .75, -1]], rim: [0xe8eef4, 2.3, [1, .55, -.2]], fill: [0x8ea2c0, .6, [-.8, .4, .7]], hemi: [0xe2e6ec, 0x24180f, .34], gain: [1.03, 1.339, 1.03],
      pts: [[0xfff0e0, 3, [0, 4.2, .5], 8]], shadow: 3.5 },
    envAt: [0, 1.4, .3],
    lightAt: [0, 4.2, -5.5],
    post: { bloom: .5, bloomT: .97, ao: .9, dof: .4, flare: 0, shaft: [.3, .93, 0, .8, .45], shaftTint: 0xe4ecf4, grain: .032, vig: .4, sat: 1.0, con: .17, warm: .5 },
    shots: [
      /* front three-quarter at chest height, over the dummy's left shoulder: his face as he levels and drives in */
      { a: 0, cam(du) {
        const k = ss(du, 0, 1.3);
        return { pos: [lerp(2.3, 2.05, k), lerp(1.58, 1.46, k), lerp(.62, .5, k)], look: [lerp(-.05, 0, k), lerp(1.0, .92, k), lerp(-.22, -.1, k)], fov: 34, dof: .45, hand: .01 };
      } },
      /* low and wide from the side, at mat level: the drive, the release and the slam */
      { a: 1.3, cam(du, au) {
        const k = ss(du, 0, 1.3), imp = au > 1.95 ? Math.exp(-(au - 1.95) * 7) : 0;
        return { pos: [lerp(-2.75, -2.55, k), .2, lerp(.45, .55, k)], look: [0, lerp(.62, .5, k), lerp(.55, .75, k)], fov: 40, dof: .3, hand: .006, shake: imp * 1.4, post: { shaft: [0], bloom: .32 } };
      } },
    ],
  };
}
