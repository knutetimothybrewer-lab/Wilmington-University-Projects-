/* Week 4, The Custom Garage: one lesson (the car) tuned for every learner. Accommodate, then modify. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, torus, eOut, eIO, eIn, clamp, tube, FONT_D, FONT_T, path } from '../kit.js';
import { stand, mix, ARM, stroll } from '../cat.js';
import { ENV, wk, clock } from './index.js';

function holo(title, sub, icon, col) {
  const t = ctex(768, 448, (c, w, h) => {
    c.fillStyle = 'rgba(8,20,40,.82)'; c.beginPath(); c.roundRect(0, 0, w, h, 30); c.fill();
    c.strokeStyle = col; c.lineWidth = 10; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 26); c.stroke();
    c.font = `92px ${FONT_D}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, w / 2, 76);
    c.font = `700 40px ${FONT_T}`; c.fillStyle = '#e8f6ff'; c.fillText(sub, w / 2, h - 54);
    c.strokeStyle = '#e8f6ff'; c.fillStyle = '#e8f6ff'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round'; icon(c, w, h);
  });
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide });
  return new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.69), m);
}
const flag = (c, x, y, col) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 74); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - 74); c.lineTo(x + 46, y - 58); c.lineTo(x, y - 40); c.fill(); };

function car(body) {
  const g = new THREE.Group(), paint = new THREE.MeshPhysicalMaterial({ color: body, roughness: .28, metalness: .55, clearcoat: 1, clearcoatRoughness: .12 });
  const dark = mat(0x0c0d10, { r: .25, m: .5 }), glass = mat(0x10202c, { r: .08, m: .7, env: 1.6 }), goldM = mat(0xf9c31d, { r: .3, m: .8 });
  rbox(4.3, .5, 1.86, .2, paint, { p: [0, .62, 0], to: g });
  rbox(1.5, .3, 1.8, .14, paint, { p: [-1.45, .86, 0], to: g });            /* rear deck */
  rbox(2.0, .5, 1.56, .22, glass, { p: [-.35, 1.05, 0], to: g });
  rbox(1.5, .08, 1.5, .03, paint, { p: [-.4, 1.31, 0], to: g });
  box(4.32, .07, 1.9, dark, { p: [0, .4, 0], to: g });
  box(4.2, .06, .06, goldM, { p: [0, .7, .935], to: g, cast: false }); box(4.2, .06, .06, goldM, { p: [0, .7, -.935], to: g, cast: false });
  /* spoiler */
  [-.7, .7].forEach(z => box(.08, .34, .08, dark, { p: [-1.95, 1.12, z], to: g })); rbox(.5, .06, 1.9, .02, paint, { p: [-1.98, 1.3, 0], to: g });
  /* wheels */
  const wheels = [];
  [[1.4, .93], [1.4, -.93], [-1.4, .93], [-1.4, -.93]].forEach(w => {
    const wh = grp({ p: [w[0], .44, w[1]], to: g });
    cyl(.44, .44, .34, dark, { r: [PI / 2, 0, 0], to: wh }, 28);
    cyl(.27, .27, .36, goldM, { r: [PI / 2, 0, 0], to: wh }, 20);
    for (let i = 0; i < 5; i++) box(.07, .5, .37, dark, { r: [0, 0, i / 5 * PI], to: wh, cast: false });
    cyl(.08, .08, .38, goldM, { r: [PI / 2, 0, 0], to: wh }, 10);
    wheels.push(wh);
  });
  /* lights */
  const head = [.62, -.62].map(z => box(.06, .12, .44, glow(0xeaf6ff, .3), { p: [2.13, .68, z], to: g, cast: false }));
  [.6, -.6].forEach(z => box(.06, .1, .5, glow(0xff2a3a, 1.6), { p: [-2.15, .72, z], to: g, cast: false }));
  box(.05, .16, .9, dark, { p: [2.15, .5, 0], to: g, cast: false });
  /* engine bay and hood */
  box(1.25, .05, 1.5, dark, { p: [1.3, .84, 0], to: g, cast: false });
  rbox(.7, .22, .9, .05, mat(0x8b9099, { m: .8, r: .3 }), { p: [1.3, .9, 0], to: g });
  const eng = [[1.3, 1.03, .25], [1.3, 1.03, -.25], [1.05, 1.0, 0]].map((p, i) => cyl(.09, .09, .1, glow(i === 2 ? 0x39e6ff : 0xc86bff, 1.2), { p, to: g, cast: false }, 12));
  const hood = grp({ p: [.62, .88, 0], to: g }); rbox(1.5, .06, 1.8, .03, paint, { p: [.76, 0, 0], to: hood });
  box(.9, .07, .16, goldM, { p: [.9, .012, 0], to: hood, cast: false });
  /* underglow */
  const ug = box(3.6, .02, 1.5, glow(0xa64dff, 1.5), { p: [0, .3, 0], to: g, cast: false });
  return { g, wheels, head, hood, eng, ug, paint };
}

export default function w4({ cat }) {
  const g = new THREE.Group();
  /* floor and walls */
  plane(40, 26, mat(0x16181d, { r: .3, m: .3, env: .7 }), { r: [-PI / 2, 0, 0], p: [0, 0, 2], to: g, cast: false });
  const wallT = ctex(256, 256, (c) => { c.fillStyle = '#1b1e27'; c.fillRect(0, 0, 256, 256); const R = rng(9); for (let r = 0; r < 8; r++) for (let k = -1; k < 4; k++) { c.fillStyle = ['#262a36', '#222632', '#2b2f3c'][Math.floor(R() * 3)]; c.fillRect(k * 64 + (r % 2 ? 32 : 0) + 2, r * 32 + 2, 60, 28); } }, { repeat: [10, 3] });
  box(40, 8, .4, new THREE.MeshStandardMaterial({ map: wallT, roughness: .9 }), { p: [0, 4, -5.6], to: g, cast: false });
  box(40, .08, .1, glow(0xff3dd0, 2.6), { p: [0, 4.9, -5.36], to: g, cast: false });
  box(40, .08, .1, glow(0x39e6ff, 2.2), { p: [0, .22, -5.36], to: g, cast: false });
  /* neon sign */
  const ns = grp({ p: [1.3, 4.1, -5.3], to: g }); ns.scale.setScalar(.64);   /* sits in the gap between the two screens from every camera position in this scene */
  ns.add(sign(['CUSTOM GARAGE'], 5.2, 1.0, { bg: null, fg: '#ff7ae6', px: 1024, glow: 2.6 }));
  { const W = 2.65, H = .6, fm = glow(0x39e6ff, 2.4); [[[-W, H], [W, H]], [[-W, -H], [W, -H]], [[-W, -H], [-W, H]], [[W, -H], [W, H]]].forEach(([a, b]) => ns.add(bar([a[0], a[1], 0], [b[0], b[1], 0], .032, fm, { sg: 8, cast: false }))); [[-W, H], [W, H], [-W, -H], [W, -H]].forEach(c => sph(.032, fm, { p: [c[0], c[1], 0], to: ns, cast: false }, 8, 6)); }   /* a real rectangle of neon tube around the words */
  /* window to the rainy neon city */
  const cityT = ctex(1024, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#120a2e'); gr.addColorStop(1, '#3a1458'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const R = rng(12); for (let i = 0; i < 16; i++) { const x = i * 66 - 10 + R() * 20, bw = 50 + R() * 50, bh = 140 + R() * 300; c.fillStyle = ['#0c0a1c', '#130f2a', '#0a0818'][i % 3]; c.fillRect(x, h - bh, bw, bh);
      for (let y = h - bh + 14; y < h - 10; y += 22) for (let xx = x + 8; xx < x + bw - 10; xx += 16) if (R() > .55) { c.fillStyle = ['#ffd27a', '#7ae6ff', '#ff7ae6'][Math.floor(R() * 3)]; c.fillRect(xx, y, 8, 11); } }
    c.strokeStyle = 'rgba(190,220,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = R() * w, y = R() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y + 34); c.stroke(); }
  });
  const win1 = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new THREE.MeshBasicMaterial({ map: cityT })); win1.material.color.setScalar(1.25); win1.position.set(6.0, 2.9, -5.35); g.add(win1);
  [[6.0, 4.34, 5.8, .12], [6.0, 1.46, 5.8, .12]].forEach(b => box(b[2], b[3], .14, mat(0x0c0d10, { m: .5, r: .4 }), { p: [b[0], b[1], -5.3], to: g, cast: false }));
  [3.15, 5.05, 6.95, 8.85].forEach(x => box(.1, 2.9, .14, mat(0x0c0d10, { m: .5, r: .4 }), { p: [x, 2.9, -5.3], to: g, cast: false }));
  /* tool wall, toolbox, tyres */
  const tb = grp({ p: [-7.4, 0, -4.6], to: g });
  rbox(1.7, 1.25, .8, .05, mat(0xd6312a, { r: .35, m: .4 }), { p: [0, .78, 0], to: tb });
  for (let i = 0; i < 4; i++) { box(1.5, .22, .03, mat(0xb1241d, { r: .4, m: .4 }), { p: [0, .32 + i * .28, .41], to: tb, cast: false }); box(.7, .04, .05, mat(0xd7dbe0, { m: .8, r: .3 }), { p: [0, .37 + i * .28, .44], to: tb, cast: false }); }
  [-.7, .7].forEach(x => cyl(.1, .1, .08, mat(0x0c0d10), { p: [x, .1, .3], r: [0, 0, PI / 2], to: tb }, 12));
  [0, 1, 2].forEach(i => torus(.42, .2, mat(0x0c0d10, { r: .6 }), { p: [7.6, .2 + i * .4, -4.2], r: [PI / 2, 0, 0], to: g }));
  const peg = grp({ p: [-7.4, 2.6, -5.35], to: g }); box(2.4, 1.5, .06, mat(0x3a3f4c, { r: .8 }), { to: peg, cast: false });
  [[-.8, .2, .5], [-.3, .25, -.4], [.3, .1, .9], [.8, .2, -.2]].forEach(t => { const w = grp({ p: [t[0], t[1], .05], r: [0, 0, t[2]], to: peg }); box(.08, .8, .03, mat(0xd7dbe0, { m: .9, r: .25 }), { to: w, cast: false }); torus(.11, .04, mat(0xd7dbe0, { m: .9, r: .25 }), { p: [0, .45, 0], to: w, cast: false }, TAU * .78, 16); });
  /* turntable and the car */
  cyl(3.5, 3.6, .12, mat(0x23262d, { r: .3, m: .6 }), { p: [1.7, .06, -.7], to: g }, 48);
  torus(3.52, .04, glow(0x39e6ff, 2.2), { p: [1.7, .13, -.7], r: [PI / 2, 0, 0], to: g, cast: false }, TAU, 64);
  const spin = grp({ p: [1.7, .12, -.7], to: g }), K = car(0x0e7a3c); K.g.rotation.y = PI + .42; spin.add(K.g);
  const ugL = new THREE.PointLight(0xa64dff, 10, 6, 1.8); ugL.position.set(0, .25, 0); K.g.add(ugL);
  const hl = new THREE.PointLight(0xeaf6ff, 0, 7, 1.8); hl.position.set(2.8, .7, 0); K.g.add(hl);
  /* work light on the Wildcat */
  const wl = new THREE.PointLight(0xfff4e6, 10, 10, 1.5); wl.position.set(-1.2, 2.9, 2.4); g.add(wl);
  /* a step stool so the Wildcat can reach over the fender */
  rbox(.9, .3, .7, .05, mat(0xd6312a, { r: .4, m: .3 }), { p: [-.29, .27, -1.34], r: [0, .42, 0], to: g });
  /* holo screens */
  const hA = holo('ACCOMMODATE', 'Same goal, a new way in', (c, w, h) => { c.beginPath(); c.moveTo(150, 300); c.lineTo(250, 300); c.lineTo(250, 255); c.lineTo(330, 255); c.lineTo(330, 210); c.lineTo(410, 210); c.stroke(); c.setLineDash([16, 16]); c.beginPath(); c.moveTo(640, 300); c.lineTo(430, 212); c.stroke(); c.setLineDash([]); flag(c, 420, 208, '#ffd84f'); }, '#39e6ff');
  const hB = holo('MODIFY', 'A goal that fits the learner', (c, w, h) => { c.beginPath(); c.moveTo(140, 300); c.lineTo(630, 300); c.stroke(); c.globalAlpha = .4; flag(c, 520, 296, '#e8f6ff'); c.globalAlpha = 1; flag(c, 300, 296, '#ffd84f'); c.beginPath(); c.moveTo(470, 250); c.lineTo(360, 250); c.moveTo(385, 232); c.lineTo(360, 250); c.lineTo(385, 268); c.stroke(); }, '#ff7ae6');
  hA.position.set(-2.5, 2.95, -2.6); hA.rotation.set(-.05, .26, 0); hB.position.set(4.1, 2.9, -2.2); hB.rotation.set(-.05, -.3, 0); g.add(hA, hB);
  const ok = [hA, hB].map(h => { const s = sign(['✓'], .54, .54, { bg: '#1f9d4d', fg: '#ffffff', font: FONT_T, px: 128, radius: .5, glow: 1.5 }); s.material.transparent = true; s.material.alphaTest = .08; s.position.set(1.36, .76, .05); h.add(s); return s; });
  /* robot helper */
  const bot = grp({ to: g });
  sph(.3, mat(0xb9c2d2, { r: .3, m: .2 }), { s: [1, .9, .9], to: bot }, 22, 16);
  rbox(.4, .16, .1, .05, mat(0x10202c, { r: .15 }), { p: [0, .03, .24], to: bot });
  const be = [-.09, .09].map(x => sph(.035, glow(0x39e6ff, 3), { p: [x, .04, .29], to: bot, cast: false }, 10, 8));
  cyl(.012, .012, .2, mat(0x8b9099, { m: .8 }), { p: [0, .36, 0], to: bot }, 6); sph(.045, glow(0xff7ae6, 3), { p: [0, .47, 0], to: bot, cast: false }, 10, 8);
  cone(.16, .22, glow(0x39e6ff, 1.6, { o: .55 }), { p: [0, -.38, 0], r: [PI, 0, 0], to: bot, cast: false }, 14);
  [-1, 1].forEach(s => { bot.add(bar([s * .28, -.02, .05], [s * .4, -.16, .18], .03, mat(0xd7dbe0, { m: .7, r: .3 }))); sph(.05, mat(0xd7dbe0, { m: .7, r: .3 }), { p: [s * .4, -.16, .18], to: bot }, 8, 6); });
  /* wrench */
  const wr = grp({ to: g }), steel = mat(0xd7dbe0, { m: .95, r: .22 });
  box(.05, .05, .62, steel, { p: [0, 0, .2], to: wr }); torus(.085, .035, steel, { p: [0, 0, .58], r: [0, PI / 2, 0], to: wr }, TAU * .76, 16); torus(.06, .03, steel, { p: [0, 0, -.16], r: [0, PI / 2, 0], to: wr }, TAU, 14);
  /* sparks */
  const NSP = 40, SR = rng(6), sp = Array.from({ length: NSP }, () => [SR() * TAU, SR(), SR(), SR()]);
  const sparks = instDyn(new THREE.BoxGeometry(.03, .03, .12), glow(0xffd27a, 4), NSP); g.add(sparks);

  const CP = [-.29, .42, -1.32];    /* the Wildcat works from behind the front fender, facing us, far enough toward the nose that its head is clear of the raised hood */
  const EP = new THREE.Vector3(.51, 1.2, -.17);  /* the engine */
  return {
    id: 'w4', dur: 8.6, clock: clock(.5, [4.0, 1.5], [8.6, 1.24]), group: g, ...wk(4),
    env: ENV({ sky: [0x07060f, 0x07060f, 0x07060f], fog: [0x0b0818, 30, 80], hemi: [0xb0a4ff, 0x1a1026, .5], key: [0xf0e8ff, 1.5, -.2, .85, .6], rim: [0xff4dd8, 1.4, .75, .4, -.4], env: .5, shadow: 9, center: [1, 0, 0], bloom: .36 }),
    update(t, f) {
      cat.wear([]);
      const b1 = win(t, .9, 1.9, .12), b2 = win(t, 2.3, 3.25, .12), work = Math.max(b1, b2), crank = Math.sin(t * 15) * work;
      const done = ss(t, 3.25, 3.68), show = ss(t, 4.5, 4.9);   /* the Wildcat straightens up before the hood comes down */
      const lean = { ...stand(t), pos: CP, face: .42, lean: [.3, 0, 0], bob: -.04,
        armR: { to: [EP.x - .12, EP.y + .1 + crank * .1, EP.z - .1 + crank * .06], w: true, pole: [-1, -.3, -.6], thumb: [.4, .6, .4], curl: 1 }, armL: { to: [.37, 1.15, -1.07], w: true, pole: [1, -.6, -.6], curl: .15 }, head: [.22 - .2 * (1 - work), 0, 0], look: [0, -.5 * work], jaw: .3 + work * .3, mood: .9 };
      const proud = { ...stand(t), pos: CP, face: .2, armL: ARM.thumbsUp(1), armR: { to: [-1.32, 2.2 + Math.sin(t * 7) * .05, .12], pole: [-1, -.5, -.3], thumb: [-.38, 1, .1], curl: 1 }, jaw: .9, mood: -.9, head: [-.05, 0, Math.sin(t * 3.5) * .06], bob: Math.sin(t * 7) * .012 * show };
      const p = mix(lean, proud, done); p.pos = CP; p.face = lerp(lean.face, proud.face, done);
      cat.pose({ ...p, t });
      cat.hold('R', wr);
      /* sparks fly when the wrench is working */
      sparks.upd((i, d) => { const s = sp[i], k = ((t * 2.6 + s[1]) % 1); if (work < .5 || s[3] > work) { d.scale.setScalar(.001); return; } const r = k * (.5 + s[2] * .9); d.position.set(EP.x + Math.cos(s[0]) * r * .8, EP.y + .1 + Math.sin(k * PI) * .5 * s[2] + k * .2 - k * k * .5, EP.z + Math.sin(s[0]) * r * .8); d.rotation.set(s[0], s[0] * 2, 0); d.scale.setScalar(1.3 * (1 - k)); });
      /* holo screens light up as each job is done */
      [[hA, 1.95], [hB, 3.3]].forEach(([h, t0], i) => { const on = ss(t, t0, t0 + .25); h.material.color.setScalar(lerp(.38, 1.5, on) + Math.sin(t * 5 + i) * .04); h.scale.setScalar(1 + .12 * Math.sin(clamp((t - t0) * 5, 0, PI))); h.position.y = (i ? 2.9 : 2.95) + Math.sin(t * 1.6 + i * 2) * .05; ok[i].scale.setScalar(Math.max(.001, pop(t, t0, .35))); });
      /* hood shuts, lights on, engine revs, turntable shows it off */
      K.hood.rotation.z = lerp(1.16, 0, ss(t, 3.64, 4.06));
      const rev = win(t, 4.15, 6.2, .2), on = ss(t, 4.1, 4.2);
      K.head.forEach(h => h.material.color.setRGB(.92, .97, 1).multiplyScalar(lerp(.3, 1.7, on))); hl.intensity = on * 5;
      K.g.position.y = Math.sin(t * 46) * .012 * rev; K.g.rotation.z = Math.sin(t * 38) * .006 * rev;
      K.eng.forEach((e, i) => e.material.color.set(i === 2 ? 0x39e6ff : 0xc86bff).multiplyScalar(1.2 + work * 2 + Math.sin(t * 20 + i) * work));
      const pulse = 1 + .3 * Math.sin(t * 5) * on + rev * .3; K.ug.material.color.set(0xa64dff).multiplyScalar(1.4 * pulse); ugL.intensity = 9 * pulse;
      
      K.wheels.forEach(w => { w.rotation.z = -Math.max(0, t - 4.3) * 5 * rev; });
      /* the robot hovers by the engine, then does a happy spin */
      bot.position.set(lerp(-1.42, -2.2, done), lerp(1.62, 1.5, done) + Math.sin(t * 2.6) * .08, lerp(-.5, -.1, done)); bot.rotation.y = lerp(.9, .35, done) + show * TAU * eOut(seg(t, 4.9, 5.9)); bot.rotation.z = Math.sin(t * 2) * .08;
      be.forEach(e => e.scale.y = (t % 2.9) < .12 ? .15 : 1);
      f.pos = path(t, [[0, [-1.7, 1.8, 6.3]], [3.2, [-1.3, 1.85, 6.8]], [4.8, [-.5, 1.75, 7.5]], [8.4, [.6, 1.65, 7.3]]]);
      f.look = path(t, [[0, [.25, 1.55, -.6]], [3.2, [.3, 1.6, -.6]], [4.8, [.5, 1.62, -.6]], [8.4, [.55, 1.62, -.6]]]); f.fov = 37;
      f.bloom = .36 + rev * .06;
    },
  };
}
