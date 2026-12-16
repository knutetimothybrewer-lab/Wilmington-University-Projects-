/* Week 5, The Swole Academy: the Wildcat grinds out a heavy back squat with a coach at his side, while the detector
   machine shouts "100% AI" and then has to admit the rep was 100% authentic. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, torus, eOut, eIO, eIn, eBounce, clamp, FONT_D, FONT_T, path } from '../kit.js';
import { Wildcat, CAT_S, stand, mix, ARM, jump } from '../cat.js';
import { ENV, wk, clock } from './index.js';

function plate(r, w, col, o) { const g = grp(o); cyl(r, r, w, mat(col, { r: .6 }), { r: [0, 0, PI / 2], to: g }, 28); cyl(r * .36, r * .36, w + .01, mat(0xd7dbe0, { m: .8, r: .3 }), { r: [0, 0, PI / 2], to: g, cast: false }, 16); return g; }
function dumbbell() {
  const g = new THREE.Group(), st = mat(0xb9bec6, { m: .9, r: .25 });
  cyl(.035, .035, .62, st, { r: [PI / 2, 0, 0], to: g }, 10);
  [-1, 1].forEach(s => { cyl(.2, .2, .1, mat(0x14833f, { r: .6 }), { p: [0, 0, s * .22], r: [PI / 2, 0, 0], to: g }, 24); cyl(.16, .16, .08, mat(0xf9c31d, { r: .5 }), { p: [0, 0, s * .31], r: [PI / 2, 0, 0], to: g }, 24); cyl(.06, .06, .04, st, { p: [0, 0, s * .37], r: [PI / 2, 0, 0], to: g }, 12); });
  return g;
}

const _v = new THREE.Vector3(), _w = new THREE.Vector3();

export default function w5({ cat }) {
  const g = new THREE.Group();
  /* warehouse shell */
  plane(44, 28, mat(0x8a8c90, { r: .85 }), { r: [-PI / 2, 0, 0], p: [0, 0, 2], to: g, cast: false });
  const bt = ctex(256, 256, (c) => { c.fillStyle = '#b9a892'; c.fillRect(0, 0, 256, 256); const R = rng(17); for (let r = 0; r < 8; r++) for (let k = -1; k < 4; k++) { c.fillStyle = ['#8f4a34', '#9a5038', '#86432f', '#a25a40'][Math.floor(R() * 4)]; c.fillRect(k * 64 + (r % 2 ? 32 : 0) + 2, r * 32 + 2, 60, 28); } }, { repeat: [11, 3.4] });
  box(44, 9, .5, new THREE.MeshStandardMaterial({ map: bt, roughness: .95 }), { p: [0, 4.5, -6.4], to: g, cast: false });
  box(44, .5, .6, mat(0x33373d, { r: .7 }), { p: [0, .25, -6.2], to: g, cast: false });
  /* tall windows with sun pouring in */
  [-7.5, -2.5, 2.5, 7.5].forEach(x => {
    box(2.6, 4.4, .1, glow(0xfff1cf, 1.2), { p: [x, 5.0, -6.1], to: g, cast: false });
    box(2.8, .12, .16, mat(0x2a2d33, { m: .5 }), { p: [x, 2.8, -6.05], to: g, cast: false }); box(2.8, .12, .16, mat(0x2a2d33, { m: .5 }), { p: [x, 7.2, -6.05], to: g, cast: false });
    [-.87, 0, .87].forEach(dx => box(.07, 4.4, .16, mat(0x2a2d33, { m: .5 }), { p: [x + dx * 1.5, 5.0, -6.05], to: g, cast: false }));
    [3.9, 5.0, 6.1].forEach(y => box(2.6, .07, .16, mat(0x2a2d33, { m: .5 }), { p: [x, y, -6.05], to: g, cast: false }));
    /* light shaft */
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 9), new THREE.MeshBasicMaterial({ color: 0xffe9b8, transparent: true, opacity: .045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    sh.position.set(x + .8, 2.6, -2.9); sh.rotation.set(-.85, 0, -.16); g.add(sh);
  });
  g.add(sign(['SWOLE ACADEMY'], 4.6, .8, { p: [-5.6, 2.0, -6.1], bg: '#0b5a2b', fg: '#f9c31d', border: '#f9c31d', px: 1024, radius: .1 }));
  /* lifting platform */
  box(3.6, .08, 2.6, mat(0xb88a52, { r: .7 }), { p: [-1.3, .04, .2], to: g }); [-2.6, 0].forEach(x => box(1.0, .09, 2.6, mat(0x1b1c20, { r: .9 }), { p: [x, .045, .2], to: g, cast: false }));
  /* the rig (its hooks are empty: the bar is on the Wildcat's back), plate tree, kettlebells, chalk */
  const steelK = mat(0x1b1c20, { m: .5, r: .45 }), rig = grp({ p: [-1.3, 0, -3.2], to: g });
  [[-1.5, -.6], [1.5, -.6], [-1.5, .6], [1.5, .6]].forEach(p => box(.14, 3.3, .14, steelK, { p: [p[0], 1.65, p[1]], to: rig }));
  [-.6, .6].forEach(z => box(3.14, .14, .14, steelK, { p: [0, 3.25, z], to: rig })); [-1.5, 1.5].forEach(x => box(.14, .14, 1.34, steelK, { p: [x, 3.25, 0], to: rig }));
  [-1.5, 1.5].forEach(x => { box(.1, .26, .2, mat(0xf9c31d, { r: .5, m: .3 }), { p: [x, 1.3, .76], to: rig }); box(.1, .1, .1, mat(0xf9c31d, { r: .5, m: .3 }), { p: [x, 1.4, .86], to: rig }); });
  const tree = grp({ p: [3.2, 0, -4.4], to: g }); cyl(.06, .06, 1.6, steelK, { p: [0, .8, 0], to: tree }, 10); cyl(.5, .5, .06, steelK, { p: [0, .03, 0], to: tree }, 20);
  [[.5, 0xd6312a, .5], [.46, 0x2a6fd6, .85], [.4, 0xf9c31d, 1.15], [.34, 0x2fae5a, 1.4]].forEach(p => tree.add(plate(p[0], .08, p[1], { p: [.12, p[2], 0], r: [0, PI / 2, .2] })));
  [-5.2, -4.6, -4.0].forEach((x, i) => { const k = grp({ p: [x, 0, -3.6 + i * .3], s: .8 + i * .15, to: g }); sph(.26, mat(0x1b1c20, { r: .5, m: .3 }), { p: [0, .26, 0], to: k }, 18, 12); torus(.13, .04, mat(0x1b1c20, { r: .5, m: .3 }), { p: [0, .55, 0], to: k }, TAU, 18); disc(.1, mat(i === 1 ? 0xf9c31d : 0x14833f), { p: [0, .28, .262], to: k, cast: false }); });
  const chalk = grp({ p: [-4.3, 0, -.6], to: g }); cyl(.3, .24, .5, mat(0xe9e9e4, { r: .9 }), { p: [0, .25, 0], to: chalk }, 18); cyl(.27, .27, .04, mat(0xffffff, { r: 1 }), { p: [0, .49, 0], to: chalk, cast: false }, 18);
  const pb = grp({ p: [-5.6, 0, .9], r: [0, .5, 0], to: g }); rbox(.9, .9, .9, .03, mat(0xc79a62, { r: .8 }), { p: [0, .45, 0], to: pb }); pb.add(sign(['24'], .6, .5, { p: [0, .5, .455], bg: null, fg: '#1d1a16', px: 128 }));
  [[-3.75, 1.5, .5], [-4.15, .95, 1.3]].forEach(d => { const db = dumbbell(); db.position.set(d[0], .2, d[1]); db.rotation.y = d[2]; g.add(db); });
  /* the detector machine */
  const M = grp({ p: [2.9, 0, -.2], r: [0, -.42, 0], to: g });
  rbox(1.6, 2.1, 1.0, .1, mat(0x2f8f9a, { r: .4, m: .3 }), { p: [0, 1.15, 0], to: M });
  rbox(1.7, .2, 1.1, .05, mat(0x1f6670, { r: .4, m: .3 }), { p: [0, .1, 0], to: M });
  M.add(sign(['DETECT-O-METER 9000'], 1.4, .2, { p: [0, 2.02, .51], bg: '#10141c', fg: '#ffe07a', px: 512, glow: 1.1 }));
  /* gauge */
  const dialT = ctex(512, 288, (c, w, h) => { c.fillStyle = '#f4f1e6'; c.fillRect(0, 0, w, h); c.lineWidth = 44; [['#2fae5a', PI, PI * 1.33], ['#f9c31d', PI * 1.33, PI * 1.66], ['#d6312a', PI * 1.66, TAU]].forEach(a => { c.strokeStyle = a[0]; c.beginPath(); c.arc(w / 2, h - 30, 190, a[1], a[2]); c.stroke(); });
    c.font = `700 30px ${FONT_T}`; c.fillStyle = '#1d1a16'; c.textAlign = 'center'; c.fillText('REAL', 80, h - 16); c.fillText('AI', w - 60, h - 16); });
  plane(1.2, .68, new THREE.MeshStandardMaterial({ map: dialT, roughness: .4 }), { p: [0, 1.5, .512], to: M, cast: false });
  const needle = grp({ p: [0, 1.235, .53], to: M }); box(.035, .5, .02, mat(0x1d1a16), { p: [0, .25, 0], to: needle, cast: false }); cyl(.05, .05, .04, mat(0x1d1a16), { r: [PI / 2, 0, 0], to: needle, cast: false }, 12);
  /* readout on the machine, and the same verdict on a big card above it so it reads from across the gym */
  const read = ['SCANNING...', 'AI DETECTED: 100%', '100% AUTHENTIC'].map((tx, i) => { const s = sign([tx], 1.3, .3, { p: [0, .86, .512], bg: '#0a0c10', fg: ['#7fe9ff', '#ff4a3a', '#3ddc84'][i], px: 512, glow: i === 1 ? 2.2 : 1.5, radius: .15 }); M.add(s); return s; });
  const idle = sign(['READY'], 1.3, .3, { p: [0, .86, .512], bg: '#0a0c10', fg: '#3ddc84', px: 512, glow: 1.2, radius: .15 }); M.add(idle);
  box(.5, .34, .06, mat(0x10141c, { r: .4 }), { p: [0, .42, .5], to: M, cast: false });
  [-.13, 0, .13].forEach((x, i) => sph(.045, glow([0x3ddc84, 0xffd84f, 0xff4a3a][i], 1.6), { p: [x, .42, .535], to: M, cast: false }, 10, 8));
  const callAI = sign(['AI DETECTED', '100%'], 2.1, 1.12, { bg: '#b3140c', fg: '#ffffff', fgs: ['#ffe9e2', '#ffffff'], sizes: [.72, 1.28], px: 1024, border: '#ffd0c8', glow: 1.25, radius: .16 });
  const callOK = sign(['100%', 'AUTHENTIC'], 2.2, 1.12, { bg: '#0b7a38', fg: '#ffffff', fgs: ['#ffffff', '#fff3b0'], sizes: [1.2, .8], px: 1024, border: '#f9c31d', glow: 1.2, radius: .16 });
  g.add(callAI, callOK);
  /* alarm dome, antenna, smoke, and the scanning beam */
  cyl(.2, .22, .08, mat(0x10141c), { p: [-.45, 2.24, 0], to: M }, 16);
  const dome = sph(.2, glow(0xff2a1a, .4), { p: [-.45, 2.28, 0], s: [1, .9, 1], to: M, cast: false }, 16, 10);
  const alarmL = new THREE.PointLight(0xff2a1a, 0, 9, 1.5); alarmL.position.set(-.45, 2.6, .3); M.add(alarmL);
  const ant = grp({ p: [.45, 2.2, 0], to: M }); cyl(.02, .02, .5, mat(0xb9bec6, { m: .9 }), { p: [0, .25, 0], to: ant }, 8);
  const dish = grp({ p: [0, .5, 0], to: ant }); cone(.22, .14, mat(0xd7dbe0, { m: .7, r: .3, side: THREE.DoubleSide }), { r: [-PI / 2, 0, 0], to: dish }, 20); sph(.03, glow(0xff7a1a, 2), { p: [0, 0, .12], to: dish, cast: false }, 8, 6);
  const smoke = instDyn(new THREE.SphereGeometry(.18, 10, 8), mat(0x555a62, { r: 1, o: .6 }), 14); M.add(smoke);
  const SR = rng(3), sm = Array.from({ length: 14 }, () => [SR(), SR(), SR()]);
  const beamG = new THREE.BufferGeometry(); beamG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  const beam = new THREE.Mesh(beamG, new THREE.MeshBasicMaterial({ color: 0x7fe9ff, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  beam.frustumCulled = false; g.add(beam);
  /* chalk dust, sweat, the closing banner */
  const dust = instDyn(new THREE.SphereGeometry(.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfffaf0, transparent: true, opacity: .16, depthWrite: false }), 20); g.add(dust);
  const DR = rng(5), du = Array.from({ length: 20 }, () => [DR(), DR(), DR()]);
  const sweat = instDyn(new THREE.SphereGeometry(.035, 8, 6), mat(0xbfe9ff, { r: .1, e: 0x9fdcff, ei: .5 }), 12); g.add(sweat);
  const sw = Array.from({ length: 12 }, () => [DR(), DR(), DR()]);
  const ban = sign(['COACH FIRST.', 'DETECTORS CAN BE WRONG.'], 4.5, 1.02, { bg: '#0b5a2b', fg: '#f9c31d', fgs: ['#f9c31d', '#fff8e6'], sizes: [1.15, .85], px: 1024, border: '#f9c31d', glow: 1.05 }); g.add(ban);

  /* the barbell: it rides on the Wildcat's upper back, and its ends droop and whip under the load (cat units) */
  const steel = mat(0xb9bec6, { m: .9, r: .25 }), BAR = [0, 1.03, -.415];
  const bb = grp({ p: BAR });
  cyl(.03, .03, 1.24, steel, { r: [0, 0, PI / 2], to: bb }, 12);
  const wing = [-1, 1].map(s => {
    const a = grp({ p: [s * .62, 0, 0], to: bb });
    cyl(.03, .03, .6, steel, { p: [s * .3, 0, 0], r: [0, 0, PI / 2], to: a }, 12);
    const b = grp({ p: [s * .6, 0, 0], to: a });
    cyl(.046, .046, .84, steel, { p: [s * .42, 0, 0], r: [0, 0, PI / 2], to: b }, 14);
    cyl(.08, .08, .05, steel, { p: [s * .03, 0, 0], r: [0, 0, PI / 2], to: b }, 16);
    [[.375, 0xd6312a], [.375, 0xd6312a], [.375, 0x2a6fd6], [.375, 0xf9c31d], [.35, 0x2fae5a]].forEach((pl, i) => b.add(plate(pl[0], .1, pl[1], { p: [s * (.115 + i * .108), 0, 0] })));
    cyl(.07, .07, .07, mat(0x33373d, { m: .6, r: .4 }), { p: [s * .685, 0, 0], r: [0, 0, PI / 2], to: b }, 14);
    return { a, b, s };
  });
  const GRIP = { L: cat.wristFor('L', [.97, BAR[1], BAR[2]], [.25, -1, -.7], [-1, 0, 0]), R: cat.wristFor('R', [-.97, BAR[1], BAR[2]], [-.25, -1, -.7], [1, 0, 0]) };

  /* the coach: a second Wildcat in a white coach's top and a cap, with a whistle and a clipboard */
  const coach = new Wildcat({ sweater: 0xf3efe2, sheen: 0xffffff, rib: ['#0d6330', '#064a22', '#12793b'], chest: 'COACH', chestFg: '#0e6b34', chestInk: '#f3efe2' });
  coach.wear(['cap', 'whistle']); g.add(coach.root);
  const clip = grp({ to: g }), cbd = grp({ p: [0, 0, .1], to: clip });
  rbox(.02, .22, .3, .008, mat(0x7a5230, { r: .7 }), { to: cbd });
  const sheet = ctex(128, 176, (c, w, h) => { c.fillStyle = '#fffdf3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9aa8b8'; c.lineWidth = 5; for (let y = 34; y < h - 12; y += 22) { c.beginPath(); c.moveTo(14, y); c.lineTo(w - (y % 66 ? 14 : 44), y); c.stroke(); } c.strokeStyle = '#1b7a43'; c.lineWidth = 7; c.beginPath(); c.moveTo(16, 150); c.lineTo(30, 164); c.lineTo(58, 136); c.stroke(); });
  plane(.26, .19, new THREE.MeshStandardMaterial({ map: sheet, roughness: .8 }), { p: [.012, 0, -.01], r: [0, PI / 2, PI / 2], to: cbd, cast: false });
  box(.03, .1, .035, mat(0xb9bec6, { m: .85, r: .3 }), { p: [.012, 0, .14], to: cbd, cast: false });

  const CX = -1.3, FA = .12, KX = .82, KZ = 1.0;
  /* how deep the squat is, 0 standing to 1 at the bottom: down, a bounce, a long grind with a stall, then up to lockout */
  const depth = t => path(t, [[0, 0], [1.25, 0], [1.5, -.03], [2.65, 1], [2.92, .95], [3.5, .8], [4.3, .88], [5.0, .72], [5.6, .5], [6.1, .24], [6.55, 0], [12, 0]]);
  return {
    id: 'w5', dur: 10.8, clock: clock(.5, [10.8, 1.25]), group: g, ...wk(5),
    env: ENV({ sky: [0x8a8c90, 0x8a8c90, 0x8a8c90], fog: [0x8a7a66, 40, 120], hemi: [0xfff2dc, 0x7a6a55, .5], key: [0xffeed2, 1.8, -.35, .75, .65], rim: [0xffe2a8, 1.5, .35, .6, -.7], env: .25, shadow: 9, center: [0, 0, 0], bloom: .18 }),
    enter() { cat.torso.add(bb); }, leave() { cat.torso.remove(bb); },
    update(t, f) {
      cat.wear(['headband']);
      const strain = ss(t, 2.7, 3.2) * (1 - ss(t, 6.25, 6.6)), up = ss(t, 6.5, 6.75), alarm = ss(t, 3.3, 3.4) * (1 - ss(t, 6.72, 6.8)), ok = ss(t, 6.78, 6.9);
      /* ---- the lifter ---- */
      const sq = depth(t) + (Math.sin(t * 37) * .012 + Math.sin(t * 23.3) * .009) * strain;
      const back = lerp(-.08, .16, sq), lean = lerp(.1, .52, sq) + Math.sin(t * 29) * .012 * strain, ko = .34 + (Math.sin(t * 31) * .08 - .1) * strain;
      const gasp = win(t, 4.2, 4.7, .12), lookK = ss(t, .2, .5) * (1 - ss(t, 1.1, 1.4)) + ss(t, 7.0, 7.4) * (1 - ss(t, 8.3, 8.8));
      cat.pose({ t, pos: [CX - Math.sin(FA) * back * CAT_S, .08, .2 - Math.cos(FA) * back * CAT_S], face: FA, bob: -.33 * sq, lean: [lean, 0, Math.sin(t * 27) * .012 * strain],
        head: [-(lean - .1) * .9 - .1 * strain + up * -.08, lookK * .55, Math.sin(t * 33) * .02 * strain], footL: [.38, .16, back, .35, ko], footR: [-.38, .16, back, .35, ko],
        armL: { to: GRIP.L, t: true, pole: [.25, -1, -.7], thumb: [-1, 0, 0], curl: 1 }, armR: { to: GRIP.R, t: true, pole: [-.25, -1, -.7], thumb: [1, 0, 0], curl: 1 },
        jaw: lerp(lerp(.4, .1, strain) + gasp * .5, 1, up), mood: lerp(lerp(.2, 1, ss(t, 1.2, 2.6)), -1, up), blink: strain * .58 * (1 - gasp), look: [lookK * .5, .1 * strain], wag: 1 - strain * .7 });
      /* the bar bends under the load, bounces at the bottom and rings at lockout */
      const whip = .05 * Math.exp(-Math.max(0, t - 2.66) * 4) * Math.sin((t - 2.66) * 22) * (t > 2.66 ? 1 : 0) + .04 * Math.exp(-Math.max(0, t - 6.56) * 4.5) * Math.sin((t - 6.56) * 24) * (t > 6.56 ? 1 : 0);
      const bend = .045 + .03 * clamp(sq) + whip + Math.sin(t * 37) * .006 * strain;
      wing.forEach(w => { w.a.rotation.z = -w.s * bend * .5; w.b.rotation.z = -w.s * bend * .5; });
      /* ---- the coach ---- */
      const turn = ss(t, 3.42, 3.78) * (1 - ss(t, 4.5, 4.9)), cheerK = ss(t, 6.55, 6.75) * (1 - ss(t, 7.75, 8.1)), proud = ss(t, 7.8, 8.2);
      const scoopT = t * 9.5 + (t > 5.5 ? (t - 5.5) * (t - 5.5) * 3 : 0), scoop = .5 - .5 * Math.cos(scoopT), urge = (ss(t, 2.75, 3.0) * (1 - ss(t, 3.35, 3.5)) + ss(t, 4.8, 5.0)) * (1 - ss(t, 6.5, 6.6));
      const J = jump(t, 6.62, { h: .2, period: .6, k: cheerK });
      const hold = { to: [.74, .8, .1], pole: [1, -.2, -.9], thumb: [-1, 0, .15], curl: 1 };
      let p = { ...stand(t), lean: [.1, 0, 0], armL: hold, armR: ARM.hip(-1), head: [.05 + .12 * ss(t, 1.6, 2.6), -.12, 0], jaw: .7 + Math.sin(t * 11) * .15, mood: -.2 };
      const down = ss(t, 1.3, 1.6) * (1 - ss(t, 2.7, 2.9));
      if (down > 0) p = mix(p, { ...p, bob: -.05 * ss(t, 1.5, 2.6), armR: { to: [-.42, lerp(1.4, .78, ss(t, 1.5, 2.6)), .72], pole: [-1, -.4, -.5], thumb: [1, 0, .3], curl: .1 } }, down);
      if (urge > 0) p = mix(p, { ...p, bob: -.07 * (1 - scoop), lean: [.16, 0, 0], armR: { to: [-.5, .8 + .62 * scoop, .66 + .08 * Math.sin(scoopT)], pole: [-1, -.6, -.4], thumb: [-1, .2, .4], curl: .15 }, head: [.12 - .1 * scoop, -.12, 0], jaw: .75 + .25 * scoop, mood: .1 }, urge);
      /* he turns and shakes the clipboard at the machine */
      if (turn > 0) p = mix(p, { ...stand(t), lean: [-.04, 0, 0], armR: ARM.hip(-1), armL: { to: [1.0 + Math.sin(t * 17) * .09, 1.75 + Math.cos(t * 17) * .05, .55], pole: [1, -.8, -.3], thumb: [-.25, 1, .1], curl: 1 }, head: [0, .5 + Math.sin(t * 13) * .16, 0], jaw: .6 + Math.sin(t * 17) * .2, mood: .9 }, turn);
      if (cheerK > 0) p = mix(p, { ...stand(t), bob: J.bob, legL: J.legL, legR: J.legR, armL: ARM.cheer(1, t), armR: ARM.cheer(-1, t + .3), jaw: 1, mood: -1, head: [-.08, 0, 0] }, cheerK);
      if (proud > 0) p = mix(p, { ...stand(t), armL: hold, armR: ARM.thumbsUp(-1), jaw: .9, mood: -.9, head: [0, .2, Math.sin(t * 3.4) * .05], bob: Math.sin(t * 6) * .01 }, proud);
      coach.pose({ ...p, t, pos: [KX, J.y, KZ], face: lerp(lerp(-.8, 1.05, turn), -.3, proud) });
      coach.hold('L', clip);
      /* ---- the machine: it scans, shouts "AI!", then has to admit the rep was real ---- */
      const scan = ss(t, 1.5, 1.7) * (1 - ok);
      idle.visible = t < 1.6; read[0].visible = t >= 1.6 && t < 3.3; read[1].visible = t >= 3.3 && t < 6.78; read[2].visible = t >= 6.78;
      read[1].material.color.setScalar(2.2 * (.6 + .4 * Math.sin(t * 22) ** 2));
      needle.rotation.z = -(t < 1.6 ? -1.2 : t < 3.3 ? lerp(-.6, .5, seg(t, 1.6, 3.3)) + Math.sin(t * 9) * .45 : t < 6.78 ? 1.3 + Math.sin(t * 40) * .04 : lerp(1.3, -1.3, eBounce(seg(t, 6.78, 7.4))));
      dome.material.color.set(ok > .5 ? 0x2fe07a : 0xff2a1a).multiplyScalar(ok > .5 ? 1.6 : .4 + alarm * 4 * (.5 + .5 * Math.sin(t * 20))); alarmL.intensity = alarm * 26 * (.5 + .5 * Math.sin(t * 20));
      dish.rotation.y = lerp(t * 2, -1.06 + Math.sin(t * 6) * .14, scan) + ok * (t - 6.78) * 1.2; dish.rotation.x = Math.sin(t * 4.3) * .18 * scan;
      ant.rotation.z = -1.9 * eBounce(seg(t, 6.95, 7.6));
      M.position.y = alarm * Math.abs(Math.sin(t * 30)) * .03; M.rotation.z = alarm * Math.sin(t * 30) * .015;
      smoke.upd((i, d) => { const b = sm[i], k = ((t - 6.9) * .5 + b[0]) % 1; if (t < 6.9 || t > 10.2) { d.scale.setScalar(.001); return; } d.position.set(.3 + (b[1] - .5) * .5, 2.3 + k * 1.6, (b[2] - .5) * .4); d.scale.setScalar((.5 + k * 1.6) * (1 - k) * 1.6 * ss(t, 6.9, 7.2) * (1 - ss(t, 8.8, 10.2))); });
      /* the scanning beam sweeps up and down the lifter: blue while it scans, red once it has made up its mind */
      const hp = cat.head.getWorldPosition(_v), dp = dish.getWorldPosition(_w), a = beamG.attributes.position, sy = lerp(.35, hp.y + .25, .5 + .5 * Math.sin(t * (alarm > .5 ? 9 : 5)));
      a.setXYZ(0, dp.x, dp.y, dp.z); a.setXYZ(1, hp.x - .2, sy, hp.z + .75); a.setXYZ(2, hp.x + .1, sy, hp.z - .75); a.needsUpdate = true;
      beam.visible = scan > .01; beam.material.opacity = scan * (alarm > .5 ? .26 : .17); beam.material.color.set(alarm > .5 ? 0xff5a48 : 0x7fe9ff);
      /* the verdict cards above the machine */
      const cp = [2.95, 3.28 + Math.sin(t * 2.6) * .04, .35];
      callAI.position.set(cp[0], cp[1], cp[2]); callAI.scale.setScalar(Math.max(.001, pop(t, 3.32) * (1 - ss(t, 6.72, 6.8)))); callAI.rotation.z = Math.sin(t * 30) * .02 * alarm; callAI.material.color.setScalar(1.25 * (.72 + .28 * Math.sin(t * 22) ** 2));
      callOK.position.set(cp[0], cp[1], cp[2]); callOK.scale.setScalar(Math.max(.001, pop(t, 6.8)));
      /* chalk at the bottom of the squat and at lockout; sweat while he grinds */
      dust.upd((i, d) => { const b = du[i], t0 = i < 10 ? 2.62 : 6.55, k = seg(t, t0, t0 + .9); if (k <= 0 || k >= 1) { d.scale.setScalar(.001); return; } const s = i % 2 ? 1 : -1; d.position.set(CX + s * (.25 + b[0] * .8) * (1 + k * .5), (i < 10 ? .16 : 1.2) + k * .35 * b[1], .25 + (b[2] - .5) * .9); d.scale.set(1.4, .8, 1.4).multiplyScalar((.6 + k * 2.2) * (1 - k * k)); });
      sweat.upd((i, d) => { const b = sw[i], k = ((t * 1.3 + b[0]) % 1); if (strain < .4) { d.scale.setScalar(.001); return; } const s = i % 2 ? 1 : -1; d.position.set(hp.x + s * (.3 + k * (.35 + b[1] * .3)), hp.y + .32 + k * (.5 + b[2] * .3) - k * k * .9, hp.z + .1 + (b[1] - .5) * .3); d.scale.set(1, 1.5, 1).multiplyScalar(strain * (1 - k * .5)); });
      ban.position.set(-.62, 3.22 + Math.sin(t * 2.6) * .04, .5); ban.scale.setScalar(Math.max(.001, pop(t, 7.7)));
      /* camera: close on the lift, then wide enough to take in the coach and the machine */
      if (t >= 4.95 && t < 6.38) {   /* cut in close and low for the grind, the coach urging him on behind */
        f.pos = path(t, [[4.95, [-3.0, .72, 3.25]], [6.38, [-2.75, .8, 3.0]]]); f.look = path(t, [[4.95, [-.72, .98, .4]], [6.38, [-.7, 1.12, .4]]]); f.fov = 34;
      } else {
        f.pos = path(t, [[0, [-3.3, 1.3, 5.2]], [1.3, [-3.2, 1.2, 4.9]], [3.1, [-3.0, .9, 4.4]], [3.85, [.55, 1.45, 7.3]], [6.38, [.5, 1.44, 7.2]], [7.8, [.45, 1.5, 7.4]], [10.4, [.4, 1.52, 7.5]]]);
        f.look = path(t, [[0, [-.45, 1.1, .3]], [1.3, [-.5, 1.05, .3]], [3.1, [-.65, .92, .3]], [3.85, [.6, 1.78, 0]], [6.38, [.6, 1.8, 0]], [7.8, [.55, 1.86, 0]], [10.4, [.55, 1.88, 0]]]); f.fov = 38;
      }
      f.shake = alarm * .006;
      f.lower = 1 - ss(t, 3.5, 3.8);     /* the caption steps aside for the wide shot, so both Wildcats are seen head to toe */
    },
  };
}
