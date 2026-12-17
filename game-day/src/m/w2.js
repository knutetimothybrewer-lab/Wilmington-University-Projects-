/* Week 2, STRONG PROMPTS: "Technique beats force". A double-leg takedown on a canvas wrestling dummy in an old brick gym,
   morning light (grey after the night's rain) through the factory windows, two teammates and the coach yelling him on.
   He squares up, changes level, shoots a deep penetration step (lead knee to the mat, head up on the dummy's side, both arms
   round the backs of its thighs), steps up and drives through; the dummy goes over and lands flat on its back on the beat in
   a burst of dust, and he posts up on top and roars. The paws are locked on the dummy's legs (they never slide) until he
   lets go; the dummy pivots about its own hips. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, v3, mat, glow, mesh, box, cyl, sph, cap, plane, grp, bar, rng, ctex, key, eIO, FONT_V } from '../kit.js';
import { detail } from '../detail.js';
import { lockArm, lockBlend, footW, monoRamp } from './rig.js';
import { burst, hr } from '../fx.js';
import { textTex, drawWU, logTex, GOLD, GREEN } from './common.js';
import { crewAt } from './crew.js';
import { STATS } from './buddy.js';

const S = .6, AY = .16 * S;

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

  /* ---- the dummy: a heavy canvas takedown dummy, legs and a body (no arms, so nothing hangs in his way when he shoots in).
     Its origin is the middle of its hips, where it pivots as it goes over; the legs swing at the hips. It faces -Z, toward him ---- */
  const canvasM = mat(0x7a6a50, { r: .92, t: 'fabric', ts: .6 }), seamM = mat(0x3d3426, { r: .9 }), strapM = mat(0x1a1a1a, { r: .55, t: 'leather' });
  const dum = C.prop(new THREE.Group()); dum.scale.set(1.2, 1.06, 1.2);
  const torsoG = new THREE.LatheGeometry([[0, -.035], [.12, -.03], [.165, .03], [.18, .2], [.2, .34], [.19, .44], [.14, .5], [.06, .53], [0, .535]].map(p => new THREE.Vector2(p[0], p[1])), 40);
  mesh(torsoG, canvasM, { s: [1, 1, .68], to: dum, cast: true });
  [[.177, .12], [.199, .32]].forEach(([r, y]) => mesh(new THREE.TorusGeometry(r, .006, 6, 40), seamM, { p: [0, y, 0], r: [PI / 2, 0, 0], s: [1, .68, 1], to: dum }));
  cyl(.05, .06, .1, canvasM, { p: [0, .55, 0], to: dum, cast: true }, 16);
  sph(.11, canvasM, { p: [0, .66, -.01], s: [1, 1.08, 1], to: dum, cast: true }, 28, 20);
  [-1, 1].forEach(s => sph(.07, canvasM, { p: [s * .185, .41, 0], s: [1, .75, .85], to: dum, cast: true }, 16, 12));      /* stub shoulders */
  const legs = [-1, 1].map(s => {
    const L = grp({ p: [s * .09, 0, 0], to: dum });
    cap(.072, .52, canvasM, { p: [0, -.33, 0], to: L, cast: true }, 6, 16);
    box(.11, .06, .24, strapM, { p: [0, -.67, -.06], to: L, cast: true });
    mesh(new THREE.CylinderGeometry(.077, .077, .06, 18), strapM, { p: [0, -.43, 0], to: L });          /* a leather band at the knee */
    return L;
  });
  /* the dummy through the takedown: hip centre (set-local metres), tilt back (phi), legs swung forward at the hips (flex) */
  const DH = [0, .79, .56], HL = .21;     /* standing (feet on the mat), and lying on its back */
  function dpose(a) {
    if (a < .98) return { h: DH, phi: .012 * Math.sin(a * 6) * ss(a, 0, .3), flex: 0 };
    if (a < 1.12) { const k = ss(a, .98, 1.12); return { h: [0, DH[1], .56 + .05 * k], phi: .1 * k, flex: .06 * k }; }
    if (a < 1.52) { const k = ss(a, 1.12, 1.52); return { h: [0, DH[1] + .03 * Math.sin(PI * k), lerp(.61, .72, k)], phi: lerp(.1, .4, k), flex: lerp(.06, .2, k) }; }
    if (a < 1.95) { const x = (a - 1.52) / .43, e = x * x * .8 + x * .2; return { h: [0, lerp(DH[1], HL, e), lerp(.72, .9, e)], phi: lerp(.4, 1.5, e), flex: lerp(.2, -.02, e) }; }
    const b = a - 1.95, bo = Math.abs(Math.sin(b * 16)) * Math.exp(-b * 8) * .03;
    return { h: [0, HL + bo, .9], phi: 1.5 - bo * 1.2, flex: -.02 + bo * .5 };
  }

  /* ---- the Wildcat (set-local metres; he faces +Z). Action seconds: stance and hand fight, level change at .55, the
     penetration step at .8 (lead knee down at 1.06, chest to its thighs, head up on its right side, both arms round the
     backs of its thighs), the drive at 1.1 as the back foot steps up, the dummy goes over and lands flat at 1.95 with him
     on top; he posts up and roars, right fist up ---- */
  const K = {
    x: [[0, 0], [.8, 0], [1.08, -.28], [1.5, -.25], [1.95, -.16], [2.3, 0]],
    z: [[0, -.5], [.55, -.48], [.8, -.45], [1.08, -.22], [1.5, -.08], [1.95, .16], [2.3, .38], [2.6, .4]],
    bob: [[0, -.12], [.55, -.14], [.8, -.42], [1.08, -.3], [1.5, -.26], [1.95, -.3], [2.3, -.22], [2.6, -.18], [2.9, -.2]],
    lean: [[0, [.22, 0, 0]], [.55, [.26, 0, 0]], [.8, [.5, 0, .05]], [1.08, [.98, .1, .4]], [1.5, [.92, .08, .36]], [1.95, [.95, .04, .2]], [2.3, [.62, 0, 0]], [2.6, [.3, 0, 0]], [2.9, [.25, 0, 0]]],
    head: [[0, [-.2, 0, 0]], [.55, [-.24, 0, 0]], [.8, [-.5, .05, 0]], [1.08, [-.95, -.05, -.3]], [1.5, [-.9, -.05, -.26]], [1.95, [-.85, 0, -.15]], [2.3, [-.6, 0, 0]], [2.4, [-.5, 0, 0]], [2.9, [-.38, 0, 0]]],
    jaw: [[0, .35], [.55, .4], [.8, .6], [1.08, .9], [1.5, 1], [1.95, 1], [2.9, .85]],
  };
  /* legs: feet planted in the stance (world ankles, left foot leading), then set by angles [swing, knee, ankle, out] */
  const FL = [.17, AY, -.2], FR = [-.22, AY, -.76];
  const LL = [[.8, null], [1.06, [.45, 2.0, 1.45, .25]], [1.5, [.42, 1.95, 1.45, .3]], [1.95, [.4, 1.95, 1.4, .6]], [2.3, [.35, 1.9, 1.4, .85]], [2.6, [.2, 1.75, 1.35, .85]]];
  const LR = [[.9, null], [1.08, [-.7, .5, 1.4, .05]], [1.25, [-.1, 1.5, 1.0, .6]], [1.4, [1.2, 1.2, 0, .3]], [1.6, [1.1, 1.3, .1, .3]], [1.95, [.4, 1.95, 1.4, .6]], [2.3, [.35, 1.9, 1.4, .85]], [2.6, [.2, 1.75, 1.35, .85]]];
  const legAt = (a, L) => {      /* [weight of the angles (0 = planted), angles] */
    if (a <= L[0][0]) return [0, L[1][1]];
    for (let i = 1; i < L.length; i++) if (a <= L[i][0]) {
      const [t0, A0] = L[i - 1], [t1, A1] = L[i], k = ss(a, t0, t1);
      return A0 ? [1, A0.map((v, j) => lerp(v, A1[j], k))] : [k, A1];
    }
    return [1, L[L.length - 1][1]];
  };
  const _qh = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _e = new THREE.Euler();
  function legMix(k, ft, w, ang) {
    const l = cat.leg[k]; let kn = 0;
    if (w < 1) { cat._plant(k, ft); _qh.copy(l.hip.quaternion); _qa.copy(l.ank.quaternion); kn = l.knee.rotation.x; if (w <= 0) return; }
    l.hip.quaternion.setFromEuler(_e.set(-ang[0], 0, l.s * ang[3]));
    l.ank.quaternion.setFromEuler(_e.set(ang[2], 0, 0));
    l.knee.rotation.set(lerp(kn, ang[1], w), 0, 0);
    if (w < 1) { _qb.copy(l.hip.quaternion); l.hip.quaternion.slerpQuaternions(_qh, _qb, w); _qb.copy(l.ank.quaternion); l.ank.quaternion.slerpQuaternions(_qa, _qb, w); }
  }
  /* where each paw grips: the back of the dummy's thigh (in that leg's own frame), sliding round to its side as it goes over */
  const gripL = (i, a) => { const s = i ? 1 : -1, k = ss(a, 1.55, 1.95); return v3(s * (.1 + .04 * k), -.24 + .05 * k, .065 * (1 - k)); };
  const ax = v3(1, 0, 0), wq = new THREE.Quaternion(), wp = v3(), hand = v3(), thumb = v3();
  const au0 = t => t - W.a;           /* real seconds into the week (the drone's panel runs on real time, not the speed ramp) */
  function act(a, t) {
    /* the dummy */
    const D = dpose(a); dum.visible = true;
    dum.position.set(O.x + D.h[0], O.y + D.h[1], O.z + D.h[2]); dum.quaternion.setFromAxisAngle(ax, D.phi);
    legs.forEach((L, i) => { L.rotation.x = D.flex; L.rotation.z = (i ? 1 : -1) * .07 * ss(a, 1.7, 1.95); });     /* legs come together as it lands */
    dum.updateMatrixWorld(true);
    /* the Wildcat */
    const hop = a < .55 ? Math.sin(a * TAU * 1.7) * .02 : 0;
    const pos = [O.x + key(a, K.x), O.y, O.z + key(a, K.z)], toW = p => [O.x + p[0], O.y + p[1], O.z + p[2]];
    const pump = a > 2.05 ? Math.pow(.5 - .5 * Math.cos(TAU * (a - 2.05) / .55), 2) : 0;
    const armFree = {
      L: a < 2.0 ? { to: [lerp(.4, .38, ss(a, .55, .8)), lerp(1.3, 1.08, ss(a, .55, .8)) + hop, lerp(.72, .7, ss(a, .55, .8))], t: true, curl: .6 } : { to: [.78, 1.32, .36], t: true, pole: [1, -.6, -.4], thumb: [0, 1, .3], curl: 1 },
      R: a < 2.0 ? { to: [lerp(-.42, -.38, ss(a, .55, .8)), lerp(1.25, 1.04, ss(a, .55, .8)) - hop, lerp(.66, .68, ss(a, .55, .8))], t: true, curl: .6 } : { to: [-.62, lerp(1.9, 2.42, ss(a, 2.0, 2.15)) + .12 * pump, .3], t: true, pole: [-1, -.4, -.3], thumb: [.6, .2, .6], curl: 1 },
    };
    cat.wear(['headband']);
    cat.pose({ bob: key(a, K.bob) + hop, lean: key(a, K.lean), head: key(a, K.head), jaw: key(a, K.jaw), mood: 1, t, pos, face: 0, armL: armFree.L, armR: armFree.R });
    cat.root.scale.setScalar(S); cat.root.updateMatrixWorld(true);
    const [wl, al] = legAt(a, LL), [wr, ar] = legAt(a, LR);
    legMix('L', footW(toW(FL), pos, 0, S, .32, .45), wl, al);
    legMix('R', footW(toW(FR), pos, 0, S, .4, .5), wr, ar);
    cat.root.updateMatrixWorld(true);
    /* both paws shoot in round the backs of its thighs and stay there (locked) until he posts up after the slam */
    [['L', 1, 1], ['R', -1, 0]].forEach(([k, s, i]) => {
      const L = legs[i], w = ss(a, .84, 1.04) * (1 - ss(a, 1.98, 2.14));
      if (w <= 0) return;
      L.localToWorld(hand.copy(gripL(i, a)));
      thumb.set(0, 1, 0).applyQuaternion(L.getWorldQuaternion(wq)).normalize();
      const pole = v3(s * .75, -.55, -.35).normalize();
      if (w >= 1) lockArm(cat, k, hand, pole, thumb, .85, .7);
      else lockBlend(cat, k, hand, pole, thumb, w, .85, .7);
    });
    /* dust off the mat when it lands, sweat flicked off his head, motes drifting in the window light */
    const land = O.clone().add(v3(0, .06, 1.15));
    burst(fx.dust, a, 1.95, land.toArray(), 90, 410, { dir: [0, .25, 0], spread: 1, speed: [.6, 2.2], drag: 3.8, grav: -.02, life: [.8, 1.8], size: [.14, .6], alpha: .14, color: [.96, .92, .84], jitter: .9, fadeIn: .02 });
    burst(fx.chips, a, 1.95, land.toArray(), 30, 430, { dir: [0, 1, 0], spread: .9, speed: [.8, 2.2], drag: 1.2, grav: 9.8, life: [.3, .7], size: [.004, .008], alpha: .9, color: [.85, .8, .7], jitter: .8, streak: 1 / 120 });
    const hp = cat.head.getWorldPosition(wp).add(v3(0, .12, 0));
    burst(fx.drops, a, 1.96, hp.toArray(), 18, 450, { dir: [0, .5, .8], spread: .7, speed: [1.4, 2.8], drag: .4, grav: 9.8, life: [.35, .6], size: [.007, .011], alpha: .9, color: [.85, .92, 1], streak: 1 / 120 });
    for (let i = 0; i < 120; i++) { const x = O.x - 3 + hr(i, 1) * 6, y = .3 + hr(i, 2) * 3.5 + Math.sin(t * .3 + i) * .08, z = O.z - 3 + hr(i, 3) * 6;
      fx.glints.add(x, y, z, .005 + hr(i, 4) * .008, [.95, .95, 1], .26 * Math.sin(t * .9 + i * 2.3) ** 2); }
    /* teammates at the edge of the mat and the coach, yelling him on; they erupt at the slam */
    const mid = [O.x, O.y + .8, O.z + .3], hype = a > 1.95 ? 'up' : null;
    const [m1, m2] = C.mates;
    m1.wear([]); crewAt(m1, [O.x - 2.45, O.y + .05, O.z - 1.0], mid, hype || 'urge', t, .1, { scale: .96 });
    m2.wear(['headband'], 0xffffff); crewAt(m2, [O.x + 2.55, O.y + .05, O.z - 1.35], mid, hype || 'clap', t, .45, { scale: .94 });
    C.coach.wear(['cap', 'whistle']); crewAt(C.coach, [O.x + 1.55, O.y + .05, O.z - 2.3], mid, a > 1.95 ? 'pump' : 'point', t, .2);
    /* the AI coach at his shoulder */
    C.buddy.show({ at: [O.x + 1.15, O.y + 1.3, O.z - .7], face: [O.x, O.y + 1.0, O.z], cam: C.camera, stat: STATS[2], k: ss(au0(t), .25, .6), count: ss(au0(t), .3, 1.2), t, side: -1, size: .9 });
    return { focusAt: cat.root.position };
  }

  return {
    g, act,
    /* the speed ramp: real time into the shot, then it slows right down as the dummy tips over his drive (hanging in the air),
       snaps into the slam, and eases through the dust */
    ramp: monoRamp([[0, 0], [1.45, 1.45], [1.7, 1.6], [1.95, 1.66], [2.1, 1.8], [2.2, 1.95], [2.7, 2.32], [3.3, 2.92]]),
    look: { top: 0x15130f, mid: 0x1c1915, hor: 0x1c1915, fog: [0x2c241c, .045], exp: 1.06, env: .45,
      key: [0xf4f1ea, 3.0, [.2, .75, -1]], rim: [0xe8eef4, 2.3, [1, .55, -.2]], fill: [0x8ea2c0, .6, [-.8, .4, .7]], hemi: [0xe2e6ec, 0x24180f, .34], gain: [1.03, 1.339, 1.03],
      pts: [[0xfff0e0, 3, [0, 4.2, .5], 8]], shadow: 3.5 },
    envAt: [0, 1.4, .3],
    lightAt: [0, 4.2, -5.5],
    post: { bloom: .5, bloomT: .97, ao: .9, dof: .4, flare: 0, shaft: [.3, .93, 0, .8, .45], shaftTint: 0xe4ecf4, grain: .032, vig: .4, sat: 1.0, con: .17, warm: .5 },
    shots: [
      /* front three-quarter from his right at hip height: his face as he squares up, levels and shoots in, eyes up beside its hip */
      { a: 0, cam(du) {
        const k = ss(du, 0, 1.2);
        return { pos: [lerp(-2.05, -1.75, k), lerp(1.08, .72, k), lerp(1.85, 1.6, k)], look: [lerp(-.05, -.15, k), lerp(.9, .58, k), lerp(-.15, .05, k)], fov: 36, dof: .45, hand: .01 };
      } },
      /* low and wide from his left at mat level: the drive, the dummy going over and the slam */
      { a: 1.2, cam(du, au) {
        const k = ss(du, 0, 1.1), imp = au > 1.95 ? Math.exp(-(au - 1.95) * 7) : 0;
        return { pos: [lerp(3.0, 2.8, k), .3, lerp(.35, .55, k)], look: [-.1, lerp(.58, .5, k), lerp(.35, .6, k)], fov: 36, dof: .3, hand: .006, shake: imp * 1.4, post: { shaft: [0], bloom: .32 } };
      } },
      /* low beyond the dummy's head: he posts up on top of it and roars, fist up, the team going wild behind him */
      { a: 2.3, cam(du) {
        const k = ss(du, 0, 1.0);
        return { pos: [lerp(.95, .8, k), .5, lerp(3.0, 2.85, k)], look: [lerp(-.05, 0, k), lerp(.86, .9, k), .3], fov: 36, dof: .35, hand: .008 };
      } },
    ],
  };
}
