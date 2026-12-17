/* The hallway: seven classroom doors, one for each week. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, plane, disc, grp, sign, ctex, inst, PI, TAU, rng, lerp, ss, seg, key, win, bar, path, glossy, tube, torus, FONT_D } from '../kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { stand, mix, ARM, stroll } from '../cat.js';
import { ENV, WEEKS, clock } from './index.js';

export default function hall({ cat }) {
  const g = new THREE.Group();
  const W = 3.6, H = 4.3, Z0 = 12, Z1 = -34, L = Z0 - Z1, zc = (Z0 + Z1) / 2;
  /* a waxed tile floor that mirrors the hall, painted block walls over glazed green tile, and a tiled ceiling */
  plane(W * 2, L, glossy(mat(0xefe6cf, { r: .3, t: 'tile', ts: 1.54, c2: 0x1b7a43, env: .4 }), { k: 1.2, blur: .7, ripple: .3 }), { r: [-PI / 2, 0, 0], p: [0, 0, zc], to: g, cast: false }).userData.noMirror = true;
  const wall = mat(0xf1e7cf, { r: .85, t: 'block', c2: 0xd9cdb0 }), wains = mat(0x0f6f38, { r: .22, t: 'tile', ts: .24, c2: 0x0f6f38, env: .7 }), trim = mat(C.gold, { r: .4, m: .3 }), base = mat(0x1d2a22, { r: .5 });
  [-1, 1].forEach(s => {
    box(.2, H, L, wall, { p: [s * (W + .1), H / 2, zc], to: g, cast: false });
    box(.24, 1.15, L, wains, { p: [s * (W + .09), .575, zc], to: g, cast: false });
    box(.26, .08, L, trim, { p: [s * (W + .08), 1.18, zc], to: g, cast: false });
    box(.26, .1, L, trim, { p: [s * (W + .08), H - .5, zc], to: g, cast: false });
    box(.3, .14, L, base, { p: [s * (W + .08), .07, zc], to: g, cast: false });
  });
  plane(W * 2, L, mat(0xf6f0e0, { r: 1, t: 'tile', ts: .92, c2: 0xf6f0e0 }), { r: [PI / 2, 0, 0], p: [0, H, zc], to: g, cast: false });
  for (let z = Z0 - 3; z > Z1; z -= 4.2) { box(2.3, .06, 1.1, glow(0xfff4d6, 1.7), { p: [0, H - .03, z], to: g, cast: false }); box(2.5, .1, 1.3, mat(0xcfc7b4), { p: [0, H - .02, z], to: g, cast: false }); [-.38, .38].forEach(x => box(.03, .07, 1.1, mat(0xcfc7b4), { p: [x, H - .04, z], to: g, cast: false })); }
  /* far wall mural and the entrance behind */
  box(W * 2, H, .2, mat(0x0e6b34, { r: .8, t: 'block', c2: 0x0a5529 }), { p: [0, H / 2, Z1], to: g, cast: false });
  box(1.0, .42, .12, mat(0x2a2d33, { r: .5 }), { p: [0, 3.78, Z1 + .16], to: g, cast: false }); g.add(sign(['EXIT'], .9, .34, { p: [0, 3.78, Z1 + .23], bg: '#b3201a', fg: '#ffffff', glow: 1.5, radius: .1, px: 256 }));
  g.add(sign(['GO WILDCATS!'], 5.2, 1.3, { p: [0, 2.3, Z1 + .12], bg: null, fg: '#f9c31d', stroke: '#07351a', px: 1024 }));
  box(W * 2, H, .2, wall, { p: [0, H / 2, Z0], to: g, cast: false });
  box(3.2, 3.2, .1, mat(0x0e6b34, { r: .5 }), { p: [0, 1.6, Z0 - .12], to: g, cast: false });
  [-.78, .78].forEach(x => box(1.1, 1.5, .1, glow(0xffe9b8, 1.15), { p: [x, 2.1, Z0 - .18], to: g, cast: false }));

  /* doors: odd weeks on the +X wall, even weeks on the -X wall */
  const doors = [];
  WEEKS.forEach((w, i) => {
    const s = i % 2 ? -1 : 1, z = -3.5 - i * 4.0, d = grp({ p: [s * W, 0, z], r: [0, -s * PI / 2, 0], to: g });
    const col = new THREE.Color(w.col), hex = '#' + col.getHexString();
    box(1.9, 2.95, .22, mat(0xe9dfc6, { r: .6 }), { p: [0, 1.47, .02], to: d });
    const lit = box(1.6, 2.7, .1, glow(w.col, i === 0 ? 2.6 : .5), { p: [0, 1.38, .1], to: d, cast: false });
    const leaf = grp({ p: [-.8, 0, .16], to: d });
    rbox(1.6, 2.7, .09, .03, mat(0x8a5a2e, { r: .5, t: 'wood', ts: .9, tx: true, tl: true }), { p: [.8, 1.38, 0], to: leaf });
    box(1.5, .3, .1, mat(0xb9bcc2, { r: .35, m: .8, t: 'metal' }), { p: [.8, .2, 0], to: leaf, cast: false }); box(.1, .26, .1, mat(0xb9bcc2, { r: .35, m: .8, t: 'metal' }), { p: [1.42, 1.3, 0], to: leaf, cast: false });      /* kick plate and lock plate */
    box(1.0, 1.0, .1, mat(0x5e3d1e, { r: .5 }), { p: [.8, 1.95, 0], to: leaf, cast: false });                      /* the frame round the door's window */
    box(.9, .9, .11, glow(w.col, 1.4), { p: [.8, 1.95, 0], to: leaf, cast: false });
    sph(.07, trim, { p: [1.42, 1.3, .09], to: leaf }, 10, 8);
    d.add(sign(['WEEK ' + w.n], 1.5, .34, { p: [0, 3.14, .14], bg: '#07421f', fg: '#ffe07a', px: 384 }));
    /* blade sign that sticks out into the hall so you can read it as you walk */
    const blade = grp({ p: [0, 3.2, .75], r: [0, PI / 2, 0], to: d });
    box(.08, .12, 1.3, mat(C.dark, { m: .5, r: .4 }), { p: [0, .58, 0], r: [0, PI / 2, 0], to: blade });
    [1, -1].forEach(f => { const b = sign([String(w.n)], .95, .95, { bg: hex, fg: '#ffffff', stroke: '#07351a', px: 256, radius: .5, pad: .1, border: '#f9c31d', glow: 1.25 }); b.position.z = f * .03; b.rotation.y = f > 0 ? 0 : PI; blade.add(b); });
    doors.push({ d, leaf, lit, z, s, w });
  });
  /* lockers between the doors */
  const R = rng(5), lk = [], lcol = [0x14833f, 0x0f6f38, 0x1a8f47];
  [-1, 1].forEach(s => { for (let z = Z0 - 1.2; z > Z1 + 1; z -= .62) { if (doors.some(d => d.s === s && Math.abs(d.z - z) < 1.35)) continue; lk.push([s, z]); } });
  /* each locker: a steel body, a door set into it, louvres top and bottom, a number plate, a handle and a padlock */
  const steel = mat(0xffffff, { r: .42, m: .3, t: 'metal' }), lx = lk.map(() => lcol[Math.floor(R() * 3)]);
  g.add(inst(rbox(.42, 2.2, .6, .02, steel).geometry, steel, lk.length, (i, d) => { d.position.set(lk[i][0] * (W - .22), 1.25, lk[i][1]); return lx[i]; }));
  g.add(inst(rbox(.03, 2.02, .5, .012, steel).geometry, steel, lk.length, (i, d) => { d.position.set(lk[i][0] * (W - .435), 1.25, lk[i][1]); return new THREE.Color(lx[i]).multiplyScalar(1.12).getHex(); }, { cast: false }));
  const lv = mergeGeometries([...Array(10)].map((_, k) => new THREE.BoxGeometry(.014, .024, .34).translate(0, k < 5 ? .7 + k * .055 : -.88 + (k - 5) * .055, 0)));
  g.add(inst(lv, mat(0x062e17, { r: .6, t: 0 }), lk.length, (i, d) => { d.position.set(lk[i][0] * (W - .452), 1.25, lk[i][1]); }, { cast: false }));
  g.add(inst(new THREE.BoxGeometry(.012, .06, .13), mat(0xf3ead2, { r: .6, t: 0 }), lk.length, (i, d) => { d.position.set(lk[i][0] * (W - .452), 1.72, lk[i][1]); }, { cast: false }));
  g.add(inst(new THREE.BoxGeometry(.045, .16, .05), mat(0xc9ccd2, { r: .3, m: .8, t: 0 }), lk.length, (i, d) => { d.position.set(lk[i][0] * (W - .46), 1.22, lk[i][1] + .17); }, { cast: false }));
  const pad = mergeGeometries([new THREE.BoxGeometry(.03, .055, .05), new THREE.TorusGeometry(.018, .006, 6, 10).rotateY(PI / 2).translate(0, .036, 0)]);
  g.add(inst(pad, mat(C.gold, { r: .3, m: .7, t: 0 }), lk.length, (i, d) => { d.position.set(lk[i][0] * (W - .47), 1.1, lk[i][1] + .17); }, { cast: false }));
  [-1, 1].forEach(s => { box(.44, .15, L - 2, base, { p: [s * (W - .21), .075, zc], to: g, cast: false }); });
  /* pennants strung across the hall */
  const pg = new THREE.ConeGeometry(.2, .46, 3); pg.rotateX(PI); pg.scale(1, 1, .12);
  for (let k = 0; k < 4; k++) {
    const z = 6 - k * 8.5;
    g.add(inst(pg, mat(0xffffff, { r: .8, t: 'fabric', ts: .3 }), 15, (i, d) => { const u = i / 14, x = lerp(-W + .2, W - .2, u); d.position.set(x, H - .42 - Math.sin(u * PI) * .42 - .23, z); return i % 2 ? 0xf9c31d : 0x0e6b34; }, { cast: false }));
    tube([...Array(15)].map((_, i) => { const u = i / 14; return [lerp(-W + .05, W - .05, u), H - .42 - Math.sin(u * PI) * .42, z]; }), .008, mat(0x3a3a3a, { t: 0 }), { to: g, cast: false, n: 28, rs: 5 });
  }
  /* notice board, clock and trophy shelf near the start */
  const nb = grp({ p: [-W + .12, 2.4, 3.4], r: [0, PI / 2, 0], to: g });
  box(2.6, 1.5, .08, mat(0xb98a55, { r: 1, t: 'stucco', ts: .35 }), { to: nb, cast: false }); box(2.76, 1.66, .06, mat(0x6b4423, { r: .6, t: 'wood', ts: .4 }), { p: [0, 0, -.02], to: nb, cast: false });
  [[-.85, .3, '#fff8e6', 'AI CLUB', 'Thursdays, room 12'], [-.2, .32, '#ffe07a', 'BOOK SWAP', 'bring one, take one'], [.55, .28, '#bfe6ff', 'SCIENCE NIGHT', 'all families welcome'], [-.6, -.36, '#ffc9d6', 'TRYOUTS', 'Friday after school'], [.15, -.34, '#fff8e6', 'LOST & FOUND', 'ask at the office'], [.9, -.3, '#c8f0c8', 'GO WILDCATS', 'spirit week is here']].forEach((n, i) => {
    const nt = sign([n[3], n[4]], .55, .62, { p: [n[0], n[1], .062], r: [0, 0, (i % 3 - 1) * .08], bg: n[2], fg: '#1d1a16', fgs: ['#0b5a2b', '#3a352c'], sizes: [1.4, .7], pad: .3, radius: 0, px: 256, r2: .9 }); nb.add(nt);
    sph(.022, mat(i % 2 ? 0xd6312a : 0x2a6fd6, { r: .4, t: 0 }), { p: [n[0], n[1] + .25, .08], to: nb, cast: false }, 8, 6);
  });
  const ck = grp({ p: [W - .12, 3.2, 1.6], r: [0, -PI / 2, 0], to: g });
  cyl(.42, .42, .08, mat(C.dark, { r: .4, m: .5 }), { r: [PI / 2, 0, 0], to: ck }, 32); torus(.4, .03, mat(C.dark, { r: .35, m: .6 }), { p: [0, 0, .04], to: ck, cast: false }, TAU, 36);
  const face = ctex(256, 256, c => { c.fillStyle = '#fffbe8'; c.fillRect(0, 0, 256, 256); c.translate(128, 128); c.fillStyle = '#1d1a16'; c.font = `34px ${FONT_D}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let k = 0; k < 60; k++) { c.save(); c.rotate(k * TAU / 60); c.fillRect(-(k % 5 ? 1 : 2.5), -118, k % 5 ? 2 : 5, k % 5 ? 8 : 16); c.restore(); }
    for (let k = 1; k <= 12; k++) c.fillText(String(k), Math.sin(k * TAU / 12) * 84, -Math.cos(k * TAU / 12) * 84 + 2); });
  disc(.37, new THREE.MeshStandardMaterial({ map: face, roughness: .5 }), { p: [0, 0, .051], to: ck, cast: false }, 36);
  const h1 = box(.04, .26, .02, mat(C.ink), { p: [0, .11, .07], to: ck, cast: false }), h2 = grp({ p: [0, 0, .07], to: ck }); box(.03, .34, .02, mat(C.ink), { p: [0, .15, 0], to: h2, cast: false }); cyl(.03, .03, .03, mat(C.ink), { p: [0, 0, .075], r: [PI / 2, 0, 0], to: ck, cast: false }, 10);
  const doorLight = new THREE.PointLight(WEEKS[0].col, 0, 9, 1.6); doorLight.position.set(W - .8, 1.6, -3.5); g.add(doorLight);

  return {
    id: 'hall', dur: 5.8, clock: clock(.5, [5.8, 1.38]), group: g, track: false, mirror: { y: 0 },
    label: 'SEVEN WEEKS, SEVEN CLASSROOMS', line: 'Every door opens a new world. First stop: Week 1.',
    wipe: 'INSIDE', wipeSub: 'SEVEN DOORS, SEVEN WEEKS',
    env: ENV({ sky: [0xf1e7cf, 0xf1e7cf, 0xf1e7cf], fog: [0xd9ceb4, 30, 95], hemi: [0xfff4dc, 0x9a8a66, .55], key: [0xfff1d6, 1.15, .25, .9, .45], rim: [0xcfe8ff, .5, -.5, .5, -.6], env: .3, shadow: 10, center: [0, 0, -1], bloom: .22 }),
    update(t, f) {
      cat.wear(['backpack']);
      const zT = -3.5, cut = 1.9, turn = 4.25;
      let p = stroll(t, -.6, turn, [-.3, 0, 9.6], [.2, 0, zT], { amp: 1.15, stride: 1.35 });
      p.head = [-.06, Math.sin(t * 2.6) * .5, 0]; p.look = [Math.sin(t * 2.6) * .8, .1]; p.jaw = .55 + .25 * Math.sin(t * 3); p.mood = -.7;
      const bk = ss(t, cut - .4, cut); p.wag = lerp(1, 2.2, bk); p.tail = [Math.sin(t * 3.4) * .6 * bk, -.5 * bk];      /* from behind: a low tail that swishes from side to side */
      if (t > turn) {
        p = stroll(t, turn, 6.0, [.2, 0, zT], [4.9, 0, zT], { amp: 1.15, stride: 1.35 });
        p.face = lerp(PI, PI / 2, ss(t, turn, turn + .3)); p.mood = -.9; p.jaw = .8; p.wag = 2.2; p.tail = [Math.sin(t * 3.4) * .6, -.5];
      }
      const open = ss(t, 3.0, 4.0);
      doors[0].leaf.rotation.y = -open * 1.9;
      doorLight.intensity = open * 22 * (1 + .12 * Math.sin(t * 9));
      doors.forEach((d, i) => { d.lit.material.color.set(d.w.col).multiplyScalar(i === 0 ? .6 + open * 2.2 : .55 + .2 * Math.sin(t * 3 + i)); });
      h2.rotation.z = -t * .4;
      cat.pose({ ...p, t });
      if (t < cut) {            /* front: the Wildcat strides down the hall */
        f.coat = [1.89, 2.63, 1.23];
        f.pos = [-1.3, 1.2, p.pos[2] - 4.4]; f.look = [p.pos[0] * .6, 1.12, p.pos[2]]; f.fov = 40;
      } else {                  /* behind: seven numbered doors ahead */
        f.coat = [1.26, 1.88, .82];
        f.pos = path(t, [[cut, [-.9, 2.3, 9.2]], [5.6, [-1.5, 1.9, 3.2]]]);
        f.look = path(t, [[cut, [.4, 1.5, -14]], [4.2, [.6, 1.4, -10]], [5.6, [1.6, 1.3, -5]]]); f.fov = 44;
      }
    },
  };
}
