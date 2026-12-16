/* The hallway: seven classroom doors, one for each week. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, plane, disc, grp, sign, ctex, inst, PI, TAU, rng, lerp, ss, seg, key, win, bar, path } from '../kit.js';
import { stand, mix, ARM, stroll } from '../cat.js';
import { ENV, WEEKS, clock } from './index.js';

export default function hall({ cat }) {
  const g = new THREE.Group();
  const W = 3.6, H = 4.3, Z0 = 12, Z1 = -34, L = Z0 - Z1, zc = (Z0 + Z1) / 2;
  const tile = ctex(128, 128, (c) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#1b7a43'; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; c.strokeRect(0, 0, 64, 64); c.strokeRect(64, 64, 64, 64); c.strokeRect(64, 0, 64, 64); c.strokeRect(0, 64, 64, 64); }, { repeat: [W, L / 2] });
  plane(W * 2, L, new THREE.MeshStandardMaterial({ map: tile, roughness: .4, metalness: .0, envMapIntensity: .7 }), { r: [-PI / 2, 0, 0], p: [0, 0, zc], to: g, cast: false });
  const wall = mat(0xf1e7cf, { r: .9 }), wains = mat(0x0f6f38, { r: .6 }), trim = mat(C.gold, { r: .4, m: .3 });
  [-1, 1].forEach(s => {
    box(.2, H, L, wall, { p: [s * (W + .1), H / 2, zc], to: g, cast: false });
    box(.24, 1.15, L, wains, { p: [s * (W + .09), .575, zc], to: g, cast: false });
    box(.26, .08, L, trim, { p: [s * (W + .08), 1.18, zc], to: g, cast: false });
    box(.26, .1, L, trim, { p: [s * (W + .08), H - .5, zc], to: g, cast: false });
  });
  plane(W * 2, L, mat(0xf6f0e0, { r: 1 }), { r: [PI / 2, 0, 0], p: [0, H, zc], to: g, cast: false });
  for (let z = Z0 - 3; z > Z1; z -= 4.2) { box(2.3, .06, 1.1, glow(0xfff4d6, 1.7), { p: [0, H - .03, z], to: g, cast: false }); box(2.5, .1, 1.3, mat(0xcfc7b4), { p: [0, H - .02, z], to: g, cast: false }); }
  /* far wall mural and the entrance behind */
  box(W * 2, H, .2, mat(0x0e6b34, { r: .8 }), { p: [0, H / 2, Z1], to: g, cast: false });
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
    rbox(1.6, 2.7, .09, .03, mat(0x8a5a2e, { r: .55 }), { p: [.8, 1.38, 0], to: leaf });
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
  g.add(inst(new THREE.BoxGeometry(.42, 2.2, .56), mat(0xffffff, { r: .45, m: .25 }), lk.length, (i, d) => { d.position.set(lk[i][0] * (W - .22), 1.25, lk[i][1]); return lcol[Math.floor(R() * 3)]; }));
  g.add(inst(new THREE.BoxGeometry(.03, .22, .3), mat(0x0a4a25, { r: .5 }), lk.length, (i, d) => { d.position.set(lk[i][0] * (W - .44), 1.95, lk[i][1]); }, { cast: false }));
  g.add(inst(new THREE.BoxGeometry(.05, .16, .06), mat(C.gold, { r: .3, m: .6 }), lk.length, (i, d) => { d.position.set(lk[i][0] * (W - .45), 1.2, lk[i][1] + .16); }, { cast: false }));
  /* pennants strung across the hall */
  const pg = new THREE.ConeGeometry(.2, .46, 3); pg.rotateX(PI); pg.scale(1, 1, .12);
  for (let k = 0; k < 4; k++) {
    const z = 6 - k * 8.5;
    g.add(inst(pg, mat(0xffffff, { r: .8 }), 15, (i, d) => { const u = i / 14, x = lerp(-W + .2, W - .2, u); d.position.set(x, H - .42 - Math.sin(u * PI) * .42 - .23, z); return i % 2 ? 0xf9c31d : 0x0e6b34; }, { cast: false }));
  }
  /* notice board, clock and trophy shelf near the start */
  const nb = grp({ p: [-W + .12, 2.4, 3.4], r: [0, PI / 2, 0], to: g });
  box(2.6, 1.5, .08, mat(0xb98a55, { r: 1 }), { to: nb, cast: false }); box(2.76, 1.66, .06, mat(0x6b4423), { p: [0, 0, -.02], to: nb, cast: false });
  [[-.85, .3, 0xfff8e6], [-.2, .32, 0xffe07a], [.55, .28, 0xbfe6ff], [-.6, -.36, 0xffc9d6], [.15, -.34, 0xfff8e6], [.9, -.3, 0xc8f0c8]].forEach((n, i) => box(.55, .62, .02, mat(n[2], { r: .9 }), { p: [n[0], n[1], .06], r: [0, 0, (i % 3 - 1) * .08], to: nb, cast: false }));
  const ck = grp({ p: [W - .12, 3.2, 1.6], r: [0, -PI / 2, 0], to: g });
  cyl(.42, .42, .08, mat(C.dark), { r: [PI / 2, 0, 0], to: ck }, 28); cyl(.37, .37, .1, mat(0xfffbe8, { r: .5 }), { r: [PI / 2, 0, 0], to: ck }, 28);
  const h1 = box(.04, .26, .02, mat(C.ink), { p: [0, .11, .07], to: ck, cast: false }), h2 = grp({ p: [0, 0, .07], to: ck }); box(.03, .34, .02, mat(C.ink), { p: [0, .15, 0], to: h2, cast: false });
  const doorLight = new THREE.PointLight(WEEKS[0].col, 0, 9, 1.6); doorLight.position.set(W - .8, 1.6, -3.5); g.add(doorLight);

  return {
    id: 'hall', dur: 5.8, clock: clock(.5, [5.8, 1.38]), group: g, track: false,
    label: 'SEVEN WEEKS, SEVEN CLASSROOMS', line: 'Every door opens a new world. First stop: Week 1.',
    wipe: 'INSIDE', wipeSub: 'SEVEN DOORS, SEVEN WEEKS',
    env: ENV({ sky: [0xf1e7cf, 0xf1e7cf, 0xf1e7cf], fog: [0xd9ceb4, 30, 95], hemi: [0xfff4dc, 0x9a8a66, .55], key: [0xfff1d6, 1.15, .25, .9, .45], rim: [0xcfe8ff, .5, -.5, .5, -.6], env: .3, shadow: 10, center: [0, 0, -1], bloom: .22 }),
    update(t, f) {
      cat.wear(['backpack']);
      const zT = -3.5, cut = 1.9, turn = 4.25;
      let p = stroll(t, -.6, turn, [-.3, 0, 9.6], [.2, 0, zT], { amp: 1.15, stride: 1.35 });
      p.head = [-.06, Math.sin(t * 2.6) * .5, 0]; p.look = [Math.sin(t * 2.6) * .8, .1]; p.jaw = .5 + .3 * Math.sin(t * 3); p.mood = -.3;
      if (t > turn) {
        p = stroll(t, turn, 6.0, [.2, 0, zT], [4.9, 0, zT], { amp: 1.15, stride: 1.35 });
        p.face = lerp(PI, PI / 2, ss(t, turn, turn + .3)); p.mood = -.6; p.jaw = .8;
      }
      const open = ss(t, 3.0, 4.0);
      doors[0].leaf.rotation.y = -open * 1.9;
      doorLight.intensity = open * 22 * (1 + .12 * Math.sin(t * 9));
      doors.forEach((d, i) => { d.lit.material.color.set(d.w.col).multiplyScalar(i === 0 ? .6 + open * 2.2 : .55 + .2 * Math.sin(t * 3 + i)); });
      h2.rotation.z = -t * .4;
      cat.pose({ ...p, t });
      if (t < cut) {            /* front: the Wildcat strides down the hall */
        f.pos = [-1.3, 1.2, p.pos[2] - 4.4]; f.look = [p.pos[0] * .6, 1.12, p.pos[2]]; f.fov = 40;
      } else {                  /* behind: seven numbered doors ahead */
        f.pos = path(t, [[cut, [-.9, 2.3, 9.2]], [5.6, [-1.5, 1.9, 3.2]]]);
        f.look = path(t, [[cut, [.4, 1.5, -14]], [4.2, [.6, 1.4, -10]], [5.6, [1.6, 1.3, -5]]]); f.fov = 44;
      }
    },
  };
}
