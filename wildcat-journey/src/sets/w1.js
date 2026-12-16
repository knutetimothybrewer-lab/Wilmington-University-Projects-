/* Week 1, From Rules to Language: the Wildcat's prompt travels to a data center and the model predicts the next word. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, torus, eOut, eIO, clamp, tube, FONT_D, FONT_T, path } from '../kit.js';
import { stand, mix, ARM } from '../cat.js';
import { ENV, wk, clock } from './index.js';

export default function w1({ cat }) {
  const g = new THREE.Group();
  /* room */
  const floorT = ctex(256, 256, (c) => { c.fillStyle = '#6a4a32'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#74523a' : '#5f422c'; c.fillRect(0, i * 32, 256, 30); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect((i * 97) % 256, i * 32, 3, 30); } }, { repeat: [5, 5] });
  plane(26, 16, new THREE.MeshStandardMaterial({ map: floorT, roughness: .5 }), { r: [-PI / 2, 0, 0], p: [0, 0, 2], to: g, cast: false });
  box(26, 7, .3, mat(0x1b4257, { r: .9 }), { p: [0, 3.5, -3.6], to: g, cast: false });
  box(26, .9, .36, mat(0x12303f, { r: .8 }), { p: [0, .45, -3.55], to: g, cast: false });
  box(26, .08, .4, mat(C.gold, { r: .4, m: .3 }), { p: [0, .92, -3.5], to: g, cast: false });
  cyl(2.3, 2.3, .03, mat(0x0e6b34, { r: 1 }), { p: [-1.6, .015, .1], to: g, cast: false }, 40);
  cyl(2.0, 2.0, .035, mat(0x14833f, { r: 1 }), { p: [-1.6, .016, .1], to: g, cast: false }, 40);
  /* timeline board on the wall: the history in four steps */
  box(8.3, 1.62, .12, mat(0x6b4423, { r: .7 }), { p: [-1.75, 3.0, -3.42], to: g, cast: false });
  box(8.0, 1.34, .14, mat(0x16261f, { r: .95 }), { p: [-1.75, 3.0, -3.41], to: g, cast: false });
  const heading = sign(['HOW AI LEARNED TO TALK'], 3.6, .28, { p: [-1.75, 3.47, -3.33], bg: null, fg: '#ffe07a', px: 768, glow: 1 }); g.add(heading);
  const steps = [['1950s', 'RULES', '#e8f1ea'], ['1990s', 'MACHINE LEARNING', '#e8f1ea'], ['2010s', 'NEURAL NETWORKS', '#e8f1ea'], ['TODAY', 'LANGUAGE MODELS', '#ffd84f']].map((s, i) => {
    const n = sign([s[0], s[1]], 1.72, .74, { bg: null, fg: s[2], fgs: ['#8fd3a8', s[2]], sizes: [.7, 1], px: 512, glow: 1.05, border: s[2], radius: .18, pad: .2 });
    n.position.set(-4.75 + i * 2.0, 2.86, -3.32); g.add(n);
    const a = i < 3 ? sign(['➜'], .3, .3, { bg: null, fg: '#ffd84f', px: 128, glow: 1.1, font: FONT_T }) : null;
    if (a) { a.position.set(-3.75 + i * 2.0, 2.86, -3.32); g.add(a); }
    return { n, a };
  });
  /* bookshelf, plant and lamp for a lived-in room */
  const shelf = grp({ p: [-6.2, 0, -2.9], to: g });
  box(2.2, 2.6, .5, mat(0x5a3b22, { r: .8 }), { p: [0, 1.3, 0], to: shelf });
  const R = rng(3), bc = [0xd6312a, 0xf9c31d, 0x2aa6c9, 0x14833f, 0xff8a3a, 0x8a5bd6, 0xfff8e6];
  [.5, 1.2, 1.9].forEach(y => { box(2.0, .04, .46, mat(0x7a5230), { p: [0, y - .28, .04], to: shelf, cast: false }); let x = -.92; while (x < .85) { const w = .08 + R() * .09, h = .42 + R() * .16; box(w, h, .34, mat(bc[Math.floor(R() * bc.length)], { r: .7 }), { p: [x + w / 2, y - .26 + h / 2, .1], to: shelf, cast: false }); x += w + .012; } });
  const plant = grp({ p: [-4.3, 0, -2.6], to: g });
  cyl(.3, .22, .5, mat(0xc96f3a, { r: .8 }), { p: [0, .25, 0], to: plant }, 16);
  for (let i = 0; i < 7; i++) sph(.24, mat(i % 2 ? 0x2f8f4a : 0x3b9a4f, { r: .9 }), { p: [Math.cos(i * 2.4) * .22, .75 + (i % 3) * .2, Math.sin(i * 2.4) * .22], s: [.8, 1.25, .8], to: plant }, 10, 8);
  /* desk, stool, laptop, lamp */
  const wood = mat(0xa7703c, { r: .55 }), woodD = mat(0x6b4423, { r: .7 });
  rbox(1.5, .07, 1.2, .025, wood, { p: [-1.1, .535, 0], to: g });
  [[-1.75, .5], [-1.75, -.5], [-.45, .5], [-.45, -.5]].forEach(l => box(.07, .5, .07, woodD, { p: [l[0], .25, l[1]], to: g }));
  cyl(.24, .24, .05, mat(0x0e6b34, { r: .7 }), { p: [-2.25, .165, 0], to: g }, 20); cyl(.04, .04, .16, mat(C.dark, { m: .6, r: .4 }), { p: [-2.25, .08, 0], to: g }, 8);
  const lap = grp({ p: [-1.15, .575, 0], to: g });
  rbox(.42, .025, .6, .01, mat(0xc9ccd2, { r: .3, m: .7 }), { to: lap });
  box(.3, .004, .5, mat(0x2a2d33, { r: .6 }), { p: [-.02, .015, 0], to: lap, cast: false });
  const lid = grp({ p: [.21, .01, 0], r: [0, 0, -.33], to: lap });
  rbox(.02, .4, .6, .008, mat(0xc9ccd2, { r: .3, m: .7 }), { p: [0, .2, 0], to: lid });
  const scr = box(.006, .35, .55, glow(0x8fe6ff, 1.5), { p: [-.012, .2, 0], to: lid, cast: false });
  disc(.07, glow(0xf9c31d, 1.3), { p: [.012, .2, 0], r: [0, PI / 2, 0], to: lid, cast: false });
  const lamp = grp({ p: [-.6, .57, -.46], to: g });
  cyl(.11, .13, .03, mat(C.dark, { m: .6, r: .4 }), { to: lamp }, 16); lamp.add(bar([0, 0, 0], [-.08, .42, 0], .014, mat(C.dark, { m: .6, r: .4 }))); lamp.add(bar([-.08, .42, 0], [-.3, .56, .08], .014, mat(C.dark, { m: .6, r: .4 })));
  cone(.13, .16, mat(0x0e6b34, { r: .5 }), { p: [-.33, .55, .09], r: [0, 0, -.8], to: lamp }, 16); sph(.04, glow(0xffe4a0, 1.5), { p: [-.31, .51, .09], to: lamp, cast: false }, 10, 8);
  const lampL = new THREE.PointLight(0xffd9a0, 1.5, 6, 1.6); lampL.position.set(-.95, 1.55, .25); g.add(lampL);
  const scrL = new THREE.PointLight(0x8fe6ff, .9, 3.5, 1.6); scrL.position.set(-1.4, 1.0, 0); g.add(scrL);
  /* the data center: three racks with blinking lights */
  const racks = grp({ p: [3.7, 0, -1.2], s: [1, .84, 1], to: g });
  const led = [];
  [-1.15, 0, 1.15].forEach((x, k) => {
    rbox(1.05, 2.7, 1.0, .05, mat(0x14171c, { r: .35, m: .6 }), { p: [x, 1.38, 0], to: racks });
    box(.86, 2.4, .02, mat(0x0a0c10, { r: .3, m: .4 }), { p: [x, 1.38, .5], to: racks, cast: false });
    [-.46, .46].forEach(dx => box(.03, 2.5, .03, glow(0x39c8ff, 2.2), { p: [x + dx, 1.38, .51], to: racks, cast: false }));
    for (let r = 0; r < 10; r++) { box(.8, .03, .03, mat(0x2a2f38, { m: .6, r: .4 }), { p: [x, .32 + r * .235, .51], to: racks, cast: false }); for (let c = 0; c < 6; c++) led.push([x - .3 + c * .12, .4 + r * .235, .515, k]); }
  });
  const leds = instDyn(new THREE.BoxGeometry(.05, .05, .02), new THREE.MeshBasicMaterial({ color: 0xffffff }), led.length);
  leds.upd((i, d) => d.position.set(led[i][0], led[i][1], led[i][2])); racks.add(leds);
  const lc = new THREE.Color(); led.forEach((l, i) => leds.setColorAt(i, lc.set(0x39ff88)));
  g.add(sign(['DATA CENTER'], 1.9, .28, { p: [3.7, 2.5, -.66], bg: '#0a0c10', fg: '#39c8ff', px: 512, glow: 1.2 }));
  const rackL = new THREE.PointLight(0x39c8ff, 6, 7, 1.6); rackL.position.set(3.4, 1.6, .9); g.add(rackL);
  g.add(tube([[-1.0, .03, -.7], [.2, .03, -1.3], [1.6, .03, -.8], [2.4, .03, -.75]], .035, mat(0x14171c, { r: .5 }), { n: 40 }));
  const pulse = sph(.09, glow(0x39c8ff, 3), { to: g, cast: false }, 12, 8);
  /* the prompt bubble above the laptop: "Once upon a ____" */
  const bub = grp({ p: [-.35, 1.92, .25], to: g });
  bub.add(sign(['Once upon a'], 2.9, .62, { bg: '#fffdf3', fg: '#17384a', font: FONT_T, px: 1024, radius: .35, pad: .2, border: '#2aa6c9', glow: 1, draw: (c, w, h) => { c.clearRect(w * .68, h * .1, w * .32, h * .8); } }));
  bub.children[0].material.transparent = true;
  const bubBg = sign([''], 3.0, .62, { bg: '#fffdf3', px: 512, radius: .35, border: '#2aa6c9', glow: 1 }); bubBg.position.z = -.01; bub.add(bubBg);
  const txt = sign(['Once upon a'], 1.7, .4, { p: [-.48, 0, .01], bg: null, fg: '#17384a', font: FONT_T, px: 768, glow: .95 }); bub.add(txt); bub.remove(bub.children[0]);
  const blank = box(.72, .06, .01, glow(0x17384a, .9), { p: [.92, -.14, .02], to: bub, cast: false });
  const word = sign(['time'], .86, .46, { bg: '#f9c31d', fg: '#07351a', font: FONT_T, px: 384, radius: .3, glow: 1.15 }); g.add(word);
  cone(.12, .22, glow(0xfffdf3, 1), { p: [-.7, -.4, 0], r: [PI, 0, .3], s: [1, 1, .1], to: bub, cast: false }, 3);
  /* tokens flying to the racks */
  const NT = 9, tok = instDyn(new THREE.BoxGeometry(.13, .13, .13), glow(0x7fe9ff, 2.6), NT); g.add(tok);
  const curveA = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.1, 1.1, .1), new THREE.Vector3(1.2, 3.3, .6), new THREE.Vector3(3.5, 1.6, -.5));
  const curveB = new THREE.QuadraticBezierCurve3(new THREE.Vector3(3.4, 2.2, -.5), new THREE.Vector3(1.9, 3.4, .8), new THREE.Vector3(.57, 1.92, .3));
  /* the model's guesses: a little probability chart over the racks */
  const chart = grp({ p: [3.75, 3.3, -.4], to: g });
  chart.add(sign(['WHICH WORD COMES NEXT?'], 2.5, .26, { p: [0, .5, 0], bg: null, fg: '#bfefff', px: 768, glow: 1.1 }));
  const bars = [['time', .92, 0xf9c31d], ['day', .05, 0x39c8ff], ['pizza', .01, 0x39c8ff]].map((b, i) => {
    const y = .2 - i * .3;
    chart.add(sign([b[0]], .62, .24, { p: [-1.0, y, 0], bg: null, fg: i ? '#bfefff' : '#ffd84f', font: FONT_T, px: 256, glow: 1.1 }));
    const m = box(1, .17, .03, glow(b[2], i ? 1.3 : 2.2), { p: [-.62, y, 0], to: chart, cast: false }); m.geometry = m.geometry.clone(); m.geometry.translate(.5, 0, 0);
    const pc = sign([Math.round(b[1] * 100) + '%'], .5, .24, { bg: null, fg: i ? '#bfefff' : '#ffd84f', px: 256, glow: 1.1 }); chart.add(pc);
    return { m, pc, v: b[1], y };
  });
  /* idea bulb */
  const bulb = grp({ to: g }); sph(.2, glow(0xffe07a, 3.2), { to: bulb, cast: false }, 16, 12); cyl(.09, .07, .12, mat(0x8b9099, { m: .8, r: .3 }), { p: [0, -.22, 0], to: bulb }, 12);
  const rays = inst(new THREE.BoxGeometry(.03, .16, .03), glow(0xffe07a, 2.4), 8, (i, d) => { const a = i / 8 * TAU; d.position.set(Math.cos(a) * .36, Math.sin(a) * .36, 0); d.rotation.z = a - PI / 2; }, { cast: false }); bulb.add(rays);

  return {
    id: 'w1', dur: 9.6, clock: clock(.5, [6.7, 1.45], [9.6, 1.28]), group: g, ...wk(1),
    env: ENV({ sky: [0x10202b, 0x10202b, 0x10202b], fog: [0x10202b, 30, 90], hemi: [0xbfe4ff, 0x3a3a4a, .5], key: [0xffe8c8, 1.7, -.25, .8, .7], rim: [0x39c8ff, 1.3, .8, .35, -.3], env: .2, shadow: 8, center: [0, 0, 0], bloom: .55 }),
    update(t, f) {
      cat.wear([]);
      /* seated, typing, then watching the tokens, then the big idea */
      const type = win(t, .7, 2.6, .25), aha = ss(t, 6.75, 7.05);
      const sit = { pos: [-2.25, 0, 0], face: PI / 2 - .12, bob: -.34 + (.5 + .5 * Math.sin(t * 10)) * .05 * aha, legL: [1.45, 1.5, -.15, .05], legR: [1.45, 1.5, -.15, .05], lean: [.1 - aha * .16, 0, 0], wag: 1.6 };
      const ky = (s, ph) => [-1.2 + .02 * s, .64 + Math.max(0, Math.sin(t * 17 + ph)) * .05 * type, s * .15];
      const typing = { face: PI / 2 - .12, armL: { to: ky(-1, 0), w: true, pole: [-.4, -.6, -1], thumb: [-1, .2, 0], curl: .25 }, armR: { to: ky(1, PI), w: true, pole: [-.4, -.6, 1], thumb: [1, .2, 0], curl: .25 }, head: [.2, -.1, 0], look: [0, -.4], jaw: .25, mood: .4 };
      const watch = { face: PI / 2 - .12, armL: typing.armL, armR: typing.armR, head: [-.2, -.55, 0], look: [.2, .5], jaw: .6, mood: -.2 };
      const cheer = { armL: ARM.cheer(1, t), armR: ARM.cheer(-1, t + .4), head: [-.2, -.15, 0], jaw: 1, mood: -1, face: .55 };
      let p = mix(typing, watch, ss(t, 2.4, 2.9)); p = mix(p, cheer, aha);
      /* the Wildcat follows the tokens with its head */
      if (t > 2.8 && t < 6.75) { const sw = t < 5.5 ? ss(t, 2.8, 4.2) : 1 - ss(t, 5.7, 6.6); p.head = [-.22, -.35 - sw * .5, 0]; }
      cat.pose({ ...sit, ...p, t });
      /* board steps */
      heading.scale.setScalar(Math.max(.001, pop(t, 2.7)));      /* the heading arrives as the camera pulls back to show the whole board */
      steps.forEach((s, i) => { const k = pop(t, .9 + i * .55); s.n.scale.setScalar(Math.max(.001, k)); if (s.a) s.a.scale.setScalar(Math.max(.001, pop(t, 1.2 + i * .55))); });
      /* bubble, tokens, chart */
      bub.scale.setScalar(Math.max(.001, pop(t, 1.5)));
      tok.upd((i, d) => { const k = seg(t, 2.7 + i * .16, 4.0 + i * .16); if (k <= 0 || k >= 1) { d.scale.setScalar(.001); return; } d.position.copy(curveA.getPoint(eIO(k))); d.position.y += Math.sin(i * 2 + t * 6) * .06; d.rotation.set(t * 4 + i, t * 3, 0); d.scale.setScalar(.6 + .5 * Math.sin(k * PI)); });
      const u = seg(t, 2.9, 4.1); pulse.visible = u > 0 && u < 1; if (pulse.visible) { const a = [[-1.0, .06, -.7], [.2, .06, -1.3], [1.6, .06, -.8], [2.4, .06, -.75]], x = u * 3, j = Math.min(2, Math.floor(x)), q = x - j; pulse.position.set(lerp(a[j][0], a[j + 1][0], q), .07, lerp(a[j][2], a[j + 1][2], q)); }
      const think = win(t, 4.0, 6.4, .3);
      const lc2 = new THREE.Color();
      led.forEach((l, i) => { const on = Math.sin(t * (6 + (i * 7 % 11)) + i * 1.7) > (think > .5 ? -.5 : .55); lc2.set(on ? (i % 7 === 0 ? 0xffc23a : 0x39ff88) : 0x06180e).multiplyScalar(on ? 2.4 : 1); leds.setColorAt(i, lc2); }); leds.instanceColor.needsUpdate = true;
      rackL.intensity = 5 + think * 9 + Math.sin(t * 20) * think * 2;
      chart.scale.setScalar(Math.max(.001, pop(t, 4.3)));
      bars.forEach((b, i) => { const k = eOut(seg(t, 4.7 + i * .15, 5.5 + i * .15)); b.m.scale.x = Math.max(.001, b.v * 1.45 * k); b.pc.position.set(-.62 + b.v * 1.45 * k + .32, b.y, 0); b.pc.visible = k > .05; });
      /* the winning word flies home */
      const wkk = seg(t, 5.75, 6.7), wp = curveB.getPoint(eIO(wkk));
      word.visible = wkk > 0; word.position.copy(wp); word.scale.setScalar(wkk < 1 ? .5 + .5 * wkk : 1 + .25 * Math.sin(clamp((t - 6.7) * 5, 0, PI)));
      blank.visible = wkk < 1;
      bulb.position.set(-2.7, 2.0 + Math.sin(t * 3) * .03, .0); bulb.scale.setScalar(Math.max(.001, pop(t, 6.85, .4))); rays.rotation.z = t * 1.5;
      scrL.intensity = .9 + Math.sin(t * 13) * .08; scr.material.color.setRGB(.56 * 1.5, .9 * 1.5, 1.5);
      /* camera: slow push and drift */
      f.pos = path(t, [[0, [-1.2, 1.3, 4.6]], [2.3, [-.9, 1.35, 4.9]], [3.5, [.75, 1.6, 8.3]], [6.6, [.6, 1.6, 8.0]], [8.2, [-.9, 1.45, 5.6]], [9.4, [-.86, 1.45, 5.5]]]); f.look = path(t, [[0, [-1.6, 1.12, 0]], [2.3, [-1.4, 1.2, 0]], [3.5, [.75, 1.6, 0]], [6.6, [.6, 1.6, 0]], [8.2, [-1.3, 1.4, 0]], [9.4, [-1.3, 1.4, 0]]]); f.fov = 37;
      f.bloom = .55 + think * .15;
    },
  };
}
