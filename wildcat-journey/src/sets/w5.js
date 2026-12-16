/* Week 5, The Swole Academy: the Wildcat puts in real reps while the detector machine gets it wrong. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, torus, eOut, eIO, eIn, eBounce, clamp, FONT_D, FONT_T, path } from '../kit.js';
import { stand, mix, ARM } from '../cat.js';
import { ENV, wk, clock } from './index.js';

function plate(r, w, col, o) { const g = grp(o); cyl(r, r, w, mat(col, { r: .6 }), { r: [0, 0, PI / 2], to: g }, 28); cyl(r * .36, r * .36, w + .01, mat(0xd7dbe0, { m: .8, r: .3 }), { r: [0, 0, PI / 2], to: g, cast: false }, 16); return g; }
function dumbbell() {
  const g = new THREE.Group(), st = mat(0xb9bec6, { m: .9, r: .25 });
  cyl(.035, .035, .62, st, { r: [PI / 2, 0, 0], to: g }, 10);
  [-1, 1].forEach(s => { cyl(.2, .2, .1, mat(0x14833f, { r: .6 }), { p: [0, 0, s * .22], r: [PI / 2, 0, 0], to: g }, 24); cyl(.16, .16, .08, mat(0xf9c31d, { r: .5 }), { p: [0, 0, s * .31], r: [PI / 2, 0, 0], to: g }, 24); cyl(.06, .06, .04, st, { p: [0, 0, s * .37], r: [PI / 2, 0, 0], to: g }, 12); });
  return g;
}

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
  /* rig with a loaded bar, plate tree, kettlebells, chalk */
  const steelK = mat(0x1b1c20, { m: .5, r: .45 }), rig = grp({ p: [-1.3, 0, -3.2], to: g });
  [[-1.5, -.6], [1.5, -.6], [-1.5, .6], [1.5, .6]].forEach(p => box(.14, 3.3, .14, steelK, { p: [p[0], 1.65, p[1]], to: rig }));
  [-.6, .6].forEach(z => box(3.14, .14, .14, steelK, { p: [0, 3.25, z], to: rig })); [-1.5, 1.5].forEach(x => box(.14, .14, 1.34, steelK, { p: [x, 3.25, 0], to: rig }));
  rig.add(bar([-2.0, 1.6, .72], [2.0, 1.6, .72], .03, mat(0xb9bec6, { m: .9, r: .25 })));
  [[.24, 0xd6312a], [.22, 0x2a6fd6], [.2, 0xf9c31d]].forEach((pl, i) => [-1, 1].forEach(s => rig.add(plate(pl[0] * 1.9, .09, pl[1], { p: [s * (1.65 + i * .1), 1.6, .72] }))));
  const tree = grp({ p: [3.2, 0, -4.4], to: g }); cyl(.06, .06, 1.6, steelK, { p: [0, .8, 0], to: tree }, 10); cyl(.5, .5, .06, steelK, { p: [0, .03, 0], to: tree }, 20);
  [[.5, 0xd6312a, .5], [.46, 0x2a6fd6, .85], [.4, 0xf9c31d, 1.15], [.34, 0x2fae5a, 1.4]].forEach(p => tree.add(plate(p[0], .08, p[1], { p: [.12, p[2], 0], r: [0, PI / 2, .2] })));
  [-5.2, -4.6, -4.0].forEach((x, i) => { const k = grp({ p: [x, 0, -3.6 + i * .3], s: .8 + i * .15, to: g }); sph(.26, mat(0x1b1c20, { r: .5, m: .3 }), { p: [0, .26, 0], to: k }, 18, 12); torus(.13, .04, mat(0x1b1c20, { r: .5, m: .3 }), { p: [0, .55, 0], to: k }, TAU, 18); disc(.1, mat(i === 1 ? 0xf9c31d : 0x14833f), { p: [0, .28, .262], to: k, cast: false }); });
  const chalk = grp({ p: [-4.3, 0, -.6], to: g }); cyl(.3, .24, .5, mat(0xe9e9e4, { r: .9 }), { p: [0, .25, 0], to: chalk }, 18); cyl(.27, .27, .04, mat(0xffffff, { r: 1 }), { p: [0, .49, 0], to: chalk, cast: false }, 18);
  const pb = grp({ p: [-5.6, 0, .9], r: [0, .5, 0], to: g }); rbox(.9, .9, .9, .03, mat(0xc79a62, { r: .8 }), { p: [0, .45, 0], to: pb }); pb.add(sign(['24'], .6, .5, { p: [0, .5, .455], bg: null, fg: '#1d1a16', px: 128 }));
  /* the detector machine */
  const M = grp({ p: [2.9, 0, -.2], r: [0, -.42, 0], to: g });
  rbox(1.6, 2.1, 1.0, .1, mat(0x2f8f9a, { r: .4, m: .3 }), { p: [0, 1.15, 0], to: M });
  rbox(1.7, .2, 1.1, .05, mat(0x1f6670, { r: .4, m: .3 }), { p: [0, .1, 0], to: M });
  M.add(sign(['DETECT-O-METER 9000'], 1.4, .2, { p: [0, 2.02, .51], bg: '#10141c', fg: '#ffe07a', px: 512, glow: 1.1 }));
  /* gauge */
  const dialT = ctex(512, 288, (c, w, h) => { c.fillStyle = '#f4f1e6'; c.fillRect(0, 0, w, h); c.lineWidth = 44; [['#2fae5a', PI, PI * 1.33], ['#f9c31d', PI * 1.33, PI * 1.66], ['#d6312a', PI * 1.66, TAU]].forEach(a => { c.strokeStyle = a[0]; c.beginPath(); c.arc(w / 2, h - 30, 190, a[1], a[2]); c.stroke(); });
    c.font = `700 30px ${FONT_T}`; c.fillStyle = '#1d1a16'; c.textAlign = 'center'; c.fillText('HUMAN', 90, h - 16); c.fillText('AI', w - 60, h - 16); });
  plane(1.2, .68, new THREE.MeshStandardMaterial({ map: dialT, roughness: .4 }), { p: [0, 1.5, .512], to: M, cast: false });
  const needle = grp({ p: [0, 1.235, .53], to: M }); box(.035, .5, .02, mat(0x1d1a16), { p: [0, .25, 0], to: needle, cast: false }); cyl(.05, .05, .04, mat(0x1d1a16), { r: [PI / 2, 0, 0], to: needle, cast: false }, 12);
  /* readout */
  const read = ['SCANNING...', 'AI DETECTED! 98%', 'OOPS. FALSE ALARM'].map((tx, i) => { const s = sign([tx], 1.3, .3, { p: [0, .86, .512], bg: '#0a0c10', fg: ['#7fe9ff', '#ff4a3a', '#ffd84f'][i], px: 512, glow: i === 1 ? 2.2 : 1.4, radius: .15 }); M.add(s); return s; });
  const idle = sign(['READY'], 1.3, .3, { p: [0, .86, .512], bg: '#0a0c10', fg: '#3ddc84', px: 512, glow: 1.2, radius: .15 }); M.add(idle);
  /* paper tray and the essay */
  box(.9, .04, .5, mat(0x1f6670, { m: .3 }), { p: [0, .5, .72], to: M }); box(.7, .04, .03, mat(0x0a0c10), { p: [0, .56, .51], to: M, cast: false });
  const essay = ctex(256, 330, (c, w, h) => { c.fillStyle = '#fffdf3'; c.fillRect(0, 0, w, h); c.font = `34px ${FONT_D}`; c.fillStyle = '#0e6b34'; c.fillText('MY ESSAY', 22, 46); c.font = `700 19px ${FONT_T}`; c.fillStyle = '#555'; c.fillText('written by a real student', 22, 76); c.strokeStyle = '#9aa8b8'; c.lineWidth = 5; for (let y = 108; y < h - 20; y += 24) { c.beginPath(); c.moveTo(22, y); c.lineTo(w - (y % 72 ? 22 : 70), y); c.stroke(); } });
  const paper = plane(.6, .76, new THREE.MeshStandardMaterial({ map: essay, roughness: .8, side: THREE.DoubleSide }), { to: M });
  /* alarm dome, antenna, smoke */
  cyl(.2, .22, .08, mat(0x10141c), { p: [-.45, 2.24, 0], to: M }, 16);
  const dome = sph(.2, glow(0xff2a1a, .4), { p: [-.45, 2.28, 0], s: [1, .9, 1], to: M, cast: false }, 16, 10);
  const alarmL = new THREE.PointLight(0xff2a1a, 0, 9, 1.5); alarmL.position.set(-.45, 2.6, .3); M.add(alarmL);
  const ant = grp({ p: [.45, 2.2, 0], to: M }); cyl(.02, .02, .5, mat(0xb9bec6, { m: .9 }), { p: [0, .25, 0], to: ant }, 8);
  const dish = grp({ p: [0, .5, 0], to: ant }); cone(.22, .14, mat(0xd7dbe0, { m: .7, r: .3, side: THREE.DoubleSide }), { r: [-PI / 2, 0, 0], to: dish }, 20); sph(.03, glow(0xff7a1a, 2), { p: [0, 0, .12], to: dish, cast: false }, 8, 6);
  const smoke = instDyn(new THREE.SphereGeometry(.18, 10, 8), mat(0x555a62, { r: 1, o: .6 }), 14); M.add(smoke);
  const SR = rng(3), sm = Array.from({ length: 14 }, () => [SR(), SR(), SR()]);
  /* dumbbells, chalk dust, the closing banner */
  const dbL = dumbbell(), dbR = dumbbell(); g.add(dbL, dbR);
  const dust = instDyn(new THREE.SphereGeometry(.1, 8, 6), mat(0xffffff, { r: 1, o: .5 }), 20); g.add(dust);
  const DR = rng(5), du = Array.from({ length: 20 }, () => [DR(), DR(), DR()]);
  const ban = sign(['COACH FIRST.', 'DETECTORS CAN BE WRONG.'], 4.9, 1.1, { bg: '#0b5a2b', fg: '#f9c31d', fgs: ['#f9c31d', '#fff8e6'], sizes: [1.15, .85], px: 1024, border: '#f9c31d', glow: 1.05 }); g.add(ban);

  const CX = -1.3, REST = [[-.9, .19, .62], [-1.72, .19, .62]];
  return {
    id: 'w5', dur: 9.8, clock: clock([6.2, 1.7], [9.8, 1.5]), group: g, ...wk(5),
    env: ENV({ sky: [0x8a8c90, 0x8a8c90, 0x8a8c90], fog: [0x8a7a66, 40, 120], hemi: [0xfff2dc, 0x7a6a55, .5], key: [0xffeed2, 1.8, -.35, .75, .65], rim: [0xffe2a8, 1.5, .35, .6, -.7], env: .25, shadow: 9, center: [0, 0, 0], bloom: .18 }),
    update(t, f) {
      cat.wear(['headband']);
      /* reps: curl, press, lower, press and hold */
      const H = key(t, [[.7, 0], [1.4, 1], [2.1, 2], [2.6, 1.1], [3.2, 2], [4.9, 2], [5.6, .7], [5.9, .7]]);     /* 0 hang, 1 shoulders, 2 overhead */
      const hand = s => { const a = [s * .8, .86, .2], b = [s * .86, 1.72, .42], c = [s * 1.08, 2.56, .12]; const k = clamp(H, 0, 2); return k < 1 ? a.map((v, i) => lerp(v, b[i], k)) : b.map((v, i) => lerp(v, c[i], k - 1)); };
      const effort = win(t, 1.4, 2.1, .2) + win(t, 2.6, 3.2, .2), alarm = ss(t, 3.3, 3.4) * (1 - ss(t, 4.7, 4.8)), oops = ss(t, 4.7, 4.85);
      const drop = ss(t, 5.85, 5.95), flex = ss(t, 6.2, 6.6);
      let p = { ...stand(t), pos: [CX, .08, .2], face: .2, bob: -.05 * effort + (H < 1 ? -.03 : 0), legL: [0, .12 + effort * .2, 0, .16], legR: [0, .12 + effort * .2, 0, .16],
        armL: { to: hand(1), pole: [1, -.5, -.6], thumb: [-1, .2, .3], curl: 1 }, armR: { to: hand(-1), pole: [-1, -.5, -.6], thumb: [1, .2, .3], curl: 1 },
        head: [-.04, .75 * ss(t, 3.45, 3.75) * (1 - ss(t, 5.0, 5.4)) + Math.sin(t * 9) * .22 * win(t, 5.0, 5.9, .15), 0], look: [alarm * .6, 0], jaw: .35 + effort * .6, mood: lerp(1, -.4, ss(t, 3.5, 3.8)) + oops * .8 };
      if (flex > 0) p = mix(p, { ...stand(t), pos: [CX, .08, .2], face: .05, armL: { to: [.95, 2.05, .1], pole: [1, -1, -.2], thumb: [0, 0, 1], curl: 1 }, armR: { to: [-.95, 2.05, .1], pole: [-1, -1, -.2], thumb: [0, 0, 1], curl: 1 }, jaw: 1, mood: 1, lean: [0, Math.sin(t * 4) * .1, 0], bob: Math.sin(t * 5) * .012 }, flex);
      cat.pose({ ...p, t });
      /* dumbbells: in the paws, then set down with a bounce */
      [[dbL, 'L', 0], [dbR, 'R', 1]].forEach(([d, k, i]) => {
        if (drop <= 0) { cat.hold(k, d); if (t < .7) { /* resting in the paws from the start */ } }
        else { const kk = seg(t, 5.9, 6.5), from = d.userData.from || (d.userData.from = d.position.clone()); d.position.set(lerp(from.x, REST[i][0], kk), REST[i][1] + (1 - eBounce(kk)) * (from.y - REST[i][1]), lerp(from.z, REST[i][2], kk)); d.rotation.set(0, PI / 2 + i * .4, 0); }
        if (drop <= 0) d.userData.from = null;
      });
      dust.upd((i, d) => { const b = du[i], t0 = i < 10 ? 1.35 : 2.55, k = seg(t, t0, t0 + .8); if (k <= 0 || k >= 1) { d.scale.setScalar(.001); return; } const s = i % 2 ? 1 : -1, hp = cat.gripPos(s > 0 ? 'L' : 'R'); d.position.set(hp.x + (b[0] - .5) * .5 * k, hp.y + k * .5 * b[1], hp.z + (b[2] - .5) * .5 * k); d.scale.setScalar(.5 + k * 1.6); });
      /* the machine: essay slides in, it scans, cries "AI!", then admits it was wrong */
      const feed = seg(t, 1.0, 2.0); paper.position.set(0, lerp(.56, .56, feed), lerp(1.2, .3, eIO(feed))); paper.rotation.set(-PI / 2 + .02, 0, 0); paper.visible = feed < 1;
      const scan = ss(t, 2.0, 2.1) * (1 - ss(t, 3.25, 3.3));
      idle.visible = t < 2.0; read[0].visible = scan > .5; read[1].visible = t >= 3.3 && t < 4.75; read[2].visible = t >= 4.75;
      read[1].material.color.setScalar(2.2 * (.6 + .4 * Math.sin(t * 22) ** 2));
      needle.rotation.z = -(t < 2.0 ? -1.2 : t < 3.3 ? Math.sin(t * 9) * .9 : t < 4.75 ? 1.3 + Math.sin(t * 40) * .04 : lerp(1.3, -1.25, eBounce(seg(t, 4.75, 5.4))));
      dome.material.color.set(0xff2a1a).multiplyScalar(.4 + alarm * 4 * (.5 + .5 * Math.sin(t * 20))); alarmL.intensity = alarm * 30 * (.5 + .5 * Math.sin(t * 20));
      dish.rotation.y = t * (2 + scan * 8); ant.rotation.z = oops * -1.9 * eBounce(seg(t, 4.8, 5.5));
      M.position.y = alarm * Math.abs(Math.sin(t * 30)) * .03; M.rotation.z = alarm * Math.sin(t * 30) * .015;
      smoke.upd((i, d) => { const b = sm[i], k = ((t - 4.8) * .5 + b[0]) % 1; if (t < 4.8 || t > 8.6) { d.scale.setScalar(.001); return; } d.position.set(.3 + (b[1] - .5) * .5, 2.3 + k * 1.6, (b[2] - .5) * .4); d.scale.setScalar((.5 + k * 1.6) * (1 - k) * 1.6 * ss(t, 4.8, 5.1) * (1 - ss(t, 7.4, 8.6))); });
      ban.position.set(.6, 2.95 + Math.sin(t * 2.6) * .04, .8); ban.scale.setScalar(Math.max(.001, pop(t, 6.35)));
      f.pos = path(t, [[0, [-2.4, 1.15, 6.0]], [3.0, [-1.6, 1.25, 6.6]], [3.6, [.2, 1.4, 7.2]], [5.6, [.4, 1.4, 7.4]], [6.6, [-.3, 1.3, 7.6]], [9.8, [.4, 1.35, 7.2]]]);
      f.look = path(t, [[0, [-.9, 1.35, 0]], [3.0, [-.6, 1.45, 0]], [3.6, [.8, 1.5, 0]], [5.6, [.8, 1.5, 0]], [6.6, [.5, 1.7, 0]], [9.8, [.5, 1.7, 0]]]); f.fov = 38;
    },
  };
}
