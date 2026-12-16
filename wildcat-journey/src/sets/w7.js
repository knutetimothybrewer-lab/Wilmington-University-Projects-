/* Week 7, Go for Launch: the capstone lesson is cleared for launch. The Wildcat hits the button. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, torus, eOut, eIO, eIn, eBounce, clamp, FONT_D, FONT_T, extrude, lathe, path } from '../kit.js';
import { stand, mix, ARM, jump } from '../cat.js';
import { ENV, wk, clock } from './index.js';

export default function w7({ cat }) {
  const g = new THREE.Group();
  const PAD = [9, 0, -58];
  /* ground: deck in front, grass and water beyond, the pad far off */
  plane(600, 400, mat(0x3f6a4a, { r: 1 }), { r: [-PI / 2, 0, 0], p: [0, -.05, -100], to: g, cast: false });
  plane(600, 60, mat(0x3a5f8a, { r: .36, m: .3, env: 1.2 }), { r: [-PI / 2, 0, 0], p: [0, -.03, -26], to: g, cast: false });
  cyl(11, 12, .5, mat(0x8e9299, { r: .9 }), { p: [PAD[0], .2, PAD[2]], to: g, cast: false }, 40);
  box(60, .12, 5, mat(0x8e9299, { r: .9 }), { p: [PAD[0] - 30, .02, PAD[2] + 6], to: g, cast: false });
  /* observation deck */
  box(18, .3, 7, mat(0x4a4f58, { r: .8 }), { p: [0, .15, 1.2], to: g });
  for (let i = 0; i < 13; i++) box(.08, 1.0, .08, mat(0xd7dbe0, { m: .7, r: .3 }), { p: [-9 + i * 1.5, .8, -2.2], to: g });
  box(18, .08, .1, mat(0xd7dbe0, { m: .7, r: .3 }), { p: [0, 1.3, -2.2], to: g }); box(18, .06, .08, mat(0xd7dbe0, { m: .7, r: .3 }), { p: [0, .8, -2.2], to: g });
  /* launch tower */
  const tw = grp({ p: [PAD[0] + 6.5, .4, PAD[2]], to: g }), red = mat(0xc9412e, { r: .6 }), wh = mat(0xe9ecef, { r: .6 });
  for (let i = 0; i < 9; i++) { box(3, 3, 3, i % 2 ? red : wh, { p: [0, 1.5 + i * 3, 0], to: tw, cast: false }); }
  for (let i = 0; i < 9; i++) { tw.add(bar([-1.5, i * 3, 1.52], [1.5, i * 3 + 3, 1.52], .1, mat(0x59606c, { m: .5 }), { sg: 5, cast: false })); }
  cyl(.12, .12, 9, mat(0xd7dbe0, { m: .7 }), { p: [0, 31.5, 0], to: tw, cast: false }, 8); sph(.3, glow(0xff3b30, 3), { p: [0, 36.1, 0], to: tw, cast: false }, 10, 8);
  const arms = [12, 19].map(y => { const a = grp({ p: [-1.5, y, 0], to: tw }); box(5, .5, .8, mat(0x8b9099, { m: .5 }), { p: [-2.5, 0, 0], to: a, cast: false }); return a; });
  /* the shuttle stack (original design, Wildcat colours) */
  const ship = grp({ p: [PAD[0], .5, PAD[2]], to: g }), white = mat(0xf4f6f8, { r: .45 }), black = mat(0x15171b, { r: .5 }), gr = mat(0x0e6b34, { r: .5 }), gd = mat(0xf9c31d, { r: .4, m: .3 });
  cyl(2.0, 2.0, 15, mat(0xe2862e, { r: .7 }), { p: [0, 9.5, -1.3], to: ship }, 28); cone(2.0, 4.2, mat(0xe2862e, { r: .7 }), { p: [0, 19.1, -1.3], to: ship }, 28);
  cyl(2.02, 2.02, .6, gr, { p: [0, 14, -1.3], to: ship }, 28); cyl(2.02, 2.02, .25, gd, { p: [0, 14.6, -1.3], to: ship }, 28);
  [-1, 1].forEach(s => { cyl(.85, .85, 14, white, { p: [s * 2.85, 8.4, -1.3], to: ship }, 18); cone(.85, 2.4, white, { p: [s * 2.85, 16.6, -1.3], to: ship }, 18); cyl(.87, .87, .5, gr, { p: [s * 2.85, 12, -1.3], to: ship }, 18); cone(1.15, 1.6, black, { p: [s * 2.85, 1.3, -1.3], to: ship }, 18); });
  const orb = grp({ p: [0, 3.2, 1.2], to: ship });
  cyl(1.15, 1.15, 9, white, { p: [0, 4.5, 0], s: [1, 1, .85], to: orb }, 24); sph(1.15, white, { p: [0, 9, 0], s: [1, 1.7, .85], to: orb }, 24, 16); sph(.8, black, { p: [0, 10.1, .1], s: [1, 1.2, .85], to: orb }, 20, 14);
  box(1.3, .5, .1, black, { p: [0, 8.9, .96], to: orb, cast: false });
  orb.add(extrude([[1.0, 0], [4.3, 0], [4.3, 1.2], [1.0, 6.2]], .3, white, { p: [0, .2, -.2] })); orb.add(extrude([[-1.0, 0], [-4.3, 0], [-4.3, 1.2], [-1.0, 6.2]].reverse(), .3, white, { p: [0, .2, -.2] }));
  orb.add(extrude([[0, 0], [2.6, 0], [3.2, 2.9], [2.4, 2.9]], .25, white, { p: [-.12, .3, .9], r: [0, -PI / 2, 0] }));
  const nm = sign(['WILDCAT 7'], 4.2, .9, { bg: null, fg: '#0e6b34', px: 512 }); nm.rotation.z = PI / 2; nm.position.set(0, 4.6, 1.0); orb.add(nm);
  [-.7, 0, .7].forEach(x => cone(.5, 1.0, black, { p: [x, -.3, x ? 0 : .5], to: orb }, 14));
  /* engine flames and their light */
  const flames = [[0, 3.0, 1.2, 1.0], [-2.85, .2, -1.3, 1.5], [2.85, .2, -1.3, 1.5]].map(fl => { const c = cone(.9 * fl[3], 9, glow(0xffc36a, 4.5, { o: .95 }), { p: [fl[0], fl[1] - 4.5, fl[2]], r: [PI, 0, 0], to: ship, cast: false }, 16); const c2 = cone(.5 * fl[3], 6, glow(0xfff4d6, 6), { p: [fl[0], fl[1] - 3, fl[2]], r: [PI, 0, 0], to: ship, cast: false }, 12); return [c, c2]; });
  const fireL = new THREE.PointLight(0xffb060, 0, 62, 0); fireL.position.set(0, -2, 4); ship.add(fireL);
  /* smoke: billows at the pad, then a trail */
  const NS = 110, SR = rng(71), sm = Array.from({ length: NS }, () => [SR(), SR(), SR(), SR()]);
  const smoke = instDyn(new THREE.SphereGeometry(1, 10, 8), mat(0xf1ece6, { r: 1, e: 0xffc890, ei: .25 }), NS); g.add(smoke);
  /* console: monitors, countdown clock and the big button */
  const con = grp({ p: [1.5, .3, 1.0], r: [0, -.35, 0], to: g }), dk = mat(0x23262b, { r: .5, m: .3 });
  rbox(2.6, .9, .9, .06, mat(0x2f3540, { r: .5, m: .3 }), { p: [0, .45, 0], to: con }); rbox(2.7, .08, 1.0, .03, dk, { p: [0, .93, 0], to: con });
  const scr = [-.85, 0, .85].map((x, i) => { const m = grp({ p: [x, 1.45, -.25], r: [-.12, (1 - i) * -.25, 0], to: con }); rbox(.78, .56, .06, .03, dk, { to: m }); box(.05, .3, .05, dk, { p: [0, -.38, 0], to: m });
    const t = ctex(256, 180, (c, w, h) => { c.fillStyle = '#06131f'; c.fillRect(0, 0, w, h); c.strokeStyle = ['#39e6ff', '#3ddc84', '#ffd84f'][i]; c.lineWidth = 5; c.beginPath(); for (let k = 0; k <= 12; k++) { const y = h * .55 - Math.sin(k * (1 + i * .6)) * 28 - k * (i === 1 ? 4 : 0); k ? c.lineTo(20 + k * 18, y) : c.moveTo(20 + k * 18, y); } c.stroke(); c.font = `28px ${FONT_D}`; c.fillStyle = '#bfefff'; c.fillText(['LESSON', 'CHECKS', 'FEEDBACK'][i], 18, 34); c.fillStyle = '#3ddc84'; c.fillText('GO', w - 58, h - 16); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(.7, .48), new THREE.MeshBasicMaterial({ map: t })); p.material.color.setScalar(1.5); p.position.z = .035; m.add(p); return p; });
  const ped = grp({ p: [-1.0, .3, 1.75], to: g }); cyl(.28, .36, .95, mat(0x2f3540, { r: .5, m: .3 }), { p: [0, .475, 0], to: ped }, 20); cyl(.36, .36, .08, mat(0xf9c31d, { r: .35, m: .5 }), { p: [0, .98, 0], to: ped }, 24);
  const btn = cyl(.26, .28, .16, mat(0xe2281e, { r: .3, e: 0xff2a1a, ei: .6 }), { p: [0, 1.08, 0], to: ped }, 24);
  ped.add(sign(['LAUNCH'], .5, .16, { p: [0, .7, .345], bg: '#f9c31d', fg: '#1d1a16', px: 256, radius: .2 }));
  /* countdown board on the deck */
  const cb = grp({ p: [4.3, .3, -1.2], r: [0, -.5, 0], to: g }); [-.9, .9].forEach(x => box(.1, 2.2, .1, dk, { p: [x, 1.1, 0], to: cb })); rbox(2.6, 1.5, .2, .06, dk, { p: [0, 2.7, 0], to: cb });
  const cnt = ['T-3', 'T-2', 'T-1', 'LIFTOFF!'].map((tx, i) => { const s = sign([tx], 2.3, 1.2, { p: [0, 2.7, .11], bg: '#0a0c10', fg: i === 3 ? '#3ddc84' : '#ffb02e', px: 512, glow: 2, radius: .08 }); cb.add(s); return s; });
  const hold = sign(['GO FOR LAUNCH'], 2.3, 1.2, { p: [0, 2.7, .11], bg: '#0a0c10', fg: '#39e6ff', px: 512, glow: 1.6, radius: .08 }); cb.add(hold);
  /* confetti for the celebration */
  const NC = 90, CR = rng(9), cf = Array.from({ length: NC }, () => [CR(), CR(), CR(), CR()]);
  const conf = instDyn(new THREE.PlaneGeometry(.14, .09), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), NC); g.add(conf);
  const cc = new THREE.Color(); cf.forEach((c, i) => conf.setColorAt(i, cc.set(i % 3 ? (i % 3 === 1 ? 0xf9c31d : 0x2fd070) : 0xffffff)));

  const T = [.9, 1.6, 2.3], PRESS = 3.0, LIFT = 3.75, alt = t => (t < LIFT ? 0 : 2.1 * Math.pow(t - LIFT, 2.1));
  const CP = [-1.75, .3, 1.55];
  return {
    id: 'w7', dur: 10.6, clock: clock(.65, [3.0, 1.28], [6.0, 1.32], [10.6, 1.24]), group: g, ...wk(7),
    env: ENV({ sky: [0x0a1c4a, 0xff9858, 0x3f6a4a], stars: .7, sun: [0xffb070, .25, .04, -.95], fog: [0x8a6a7a, 90, 420], hemi: [0xa9b8ff, 0x4a3a3a, .55], key: [0xffc890, 1.5, .45, .4, -.6], rim: [0xcfdcff, 1.55, -.45, .5, .7], env: .25, shadow: 9, center: [0, 0, 1], bloom: .5 }),
    update(t, f) {
      cat.wear(['headset']);
      const burn = ss(t, PRESS + .05, PRESS + .5), y = alt(t), rumble = burn * (1 - ss(t, 6.5, 9)) ;
      /* the Wildcat: paw hovering, slam, look back, then pure joy */
      const press = ss(t, PRESS - .16, PRESS) * (1 - ss(t, PRESS + .12, PRESS + .4));
      const bx = -1.0, bz = 1.75, by = 1.47;
      const ready = { ...stand(t), pos: CP, face: .25, armL: { to: [bx + .02, by + .62 - (.5 + .5 * Math.sin(t * 6)) * .1 - press * .6, bz], w: true, pole: [1, -.2, -.6], thumb: [-.6, .3, .6], curl: .05 }, armR: ARM.hip(-1), head: [.05, .25, 0], look: [.4, -.3], jaw: .45, mood: .8, lean: [.05 + press * .12, .12, 0] };
      const back = { ...stand(t), pos: CP, face: .25 + 1.9, lean: [-.1, 0, 0], head: [-.45, .2, 0], armL: { to: [.8, 1.9, .5], pole: [1, -.6, 0], curl: 0 }, armR: { to: [-.8, 1.9, .5], pole: [-1, -.6, 0], curl: 0 }, jaw: .9, mood: -.6 };
      const J = jump(t, 6.2, { h: .34, k: ss(t, 6.2, 6.45) });
      const joy = { ...stand(t), pos: [CP[0], CP[1] + J.y, CP[2]], face: .15, armL: ARM.cheer(1, t), armR: ARM.cheer(-1, t + .3), jaw: 1, mood: -1, bob: J.bob, legL: J.legL, legR: J.legR };
      const k1 = ss(t, PRESS + .35, PRESS + .8), k2 = ss(t, 5.9, 6.3);
      let p = mix(mix(ready, back, k1), joy, k2); p.pos = k2 > 0 ? joy.pos : CP; p.face = lerp(lerp(ready.face, back.face, k1), joy.face, k2);
      p.pos = [p.pos[0] + Math.sin(t * 38) * .006 * rumble, p.pos[1], p.pos[2]];
      cat.pose({ ...p, t });
      btn.position.y = 1.08 - press * .08; btn.material.emissiveIntensity = .6 + Math.sin(t * 8) * .3 + press * 3;
      /* countdown board */
      const stage = t < T[0] ? -1 : t < T[1] ? 0 : t < T[2] ? 1 : t < PRESS ? 2 : 3;
      hold.visible = stage < 0; cnt.forEach((c, i) => { c.visible = i === stage; if (c.visible) c.scale.setScalar(1 + .12 * Math.sin(clamp((t - (i < 3 ? T[i] : PRESS)) * 6, 0, PI))); });
      scr.forEach((s, i) => s.material.color.setScalar(1.3 + .3 * Math.sin(t * 7 + i * 2)));
      /* liftoff */
      ship.position.set(PAD[0] + Math.sin(t * 50) * .04 * burn * (y < 3 ? 1 : 0), .5 + y, PAD[2]); ship.rotation.z = -ss(t, 6, 11.2) * .1;
      arms.forEach((a, i) => a.rotation.y = -ss(t, PRESS - .6 + i * .2, PRESS + .3 + i * .2) * 1.3);
      flames.forEach(([a, b], i) => { const fl = burn * (1 + .15 * Math.sin(t * 43 + i * 2)); a.scale.set(fl, fl * (1 + ss(t, LIFT, LIFT + 2) * .8), fl); b.scale.copy(a.scale); a.visible = b.visible = burn > .02; a.position.y = (i ? .2 : 3.0) - 4.5 * a.scale.y; b.position.y = (i ? .2 : 3.0) - 3 * b.scale.y; });
      fireL.intensity = burn * 1.1 * (1 + .1 * Math.sin(t * 40)) * (1 - ss(t, 6.5, 9.5) * .6);
      smoke.upd((i, d) => { const s = sm[i];
        if (i < 60) { const k = seg(t, PRESS + s[0] * .9, PRESS + s[0] * .9 + 4.6); if (k <= 0) { d.scale.setScalar(.001); return; } const a = s[1] * TAU, r = eOut(k) * (9 + s[2] * 22); d.position.set(PAD[0] + Math.cos(a) * r, 1 + eOut(k) * (2 + s[3] * 9), PAD[2] + Math.sin(a) * r * .6 + 3); d.scale.setScalar((1.5 + s[2] * 3.2) * (.3 + eOut(k)) * (1 - ss(k, .8, 1) * .4)); }
        else { const te = LIFT + (i - 60) / 50 * 6.4, k = seg(t, te, te + 4.5); if (k <= 0) { d.scale.setScalar(.001); return; } d.position.set(PAD[0] + (s[0] - .5) * 2.4 * k + k * 3 * s[2], .5 + alt(te) - 5 + k * 2, PAD[2] + (s[1] - .5) * 2.4 * k); d.scale.setScalar((1.1 + s[2] * 1.6) * (.5 + k * 1.8)); } });
      conf.upd((i, d) => { const c = cf[i], k = (t - 6.25) * (.45 + c[3] * .5); if (k < 0) { d.scale.setScalar(.001); return; } d.position.set(CP[0] + (c[0] - .5) * 6, 4.6 - k * 2.2 + c[1] * 2, CP[2] + (c[2] - .5) * 4); d.rotation.set(t * 5 + i, t * 3 + i * 2, i); if (d.position.y < .35) d.scale.setScalar(.001); });
      /* camera: over the console to the pad, tilt up with the climb, then back to the Wildcat */
      const sh = rumble * .03;
      f.pos = path(t, [[0, [-3.6, 1.6, 6.4]], [PRESS, [-3.2, 1.55, 5.9]], [6.0, [-3.9, 1.3, 6.6]], [11.2, [-3.4, 1.45, 6.2]]]); f.shake = sh;
      f.look = path(t, [[0, [.6, 2.3, 0]], [PRESS, [.8, 2.5, 0]], [4.4, [3.2, 4.5, -20]], [6.0, [3.4, 6.5 + Math.min(y, 26) * .16, -20]], [7.0, [.2, 3.2, 0]], [11.2, [.4, 3.6, 0]]]); f.fov = path(t, [[0, 40], [4.4, 44], [11.2, 44]]);
      f.exposure = 1 + burn * .05; f.bloom = .5 - burn * .15;
      /* big countdown */
      if (stage >= 0 && stage < 3) { const k = (t - T[stage]) / .7; f.big = String(3 - stage); f.bigS = lerp(1.5, .9, eOut(clamp(k * 2.2))); f.bigA = 1 - ss(k, .7, 1); }
      else if (t >= PRESS && t < PRESS + 1.7) { const k = (t - PRESS) / 1.7; f.big = 'LIFTOFF!'; f.bigY = -11.5; f.bigS = lerp(.5, .62, eOut(clamp(k * 3))); f.bigA = 1 - ss(k, .75, 1); }
    },
  };
}
