/* Santa's Workshop look: props that sit on top of the lab. Nothing here changes the lesson or the missions.
   Snowy ground and drifts, falling snow, coloured lights round every room, Christmas trees with presents,
   a Santa hat for the Wildcat and sleigh runners for its pod. */
import { THREE, C, mat, glow, mesh, rbox, cyl, sph, cone, torus, grp, tube, extrude, ctex, inst, v3, PI, TAU, rng } from './kit.js';

import { crew, herd, landscape } from './northpole.js';
import { yule } from './yule.js';

const BULBS = [0xff2638, 0xffc93c, 0x3df08f, 0x4fb4ff, 0xff7ad1];
const snowM = () => mat(0xb4bdd2, { r: .95 });   /* mid-tone on purpose: true white blooms and washes the view out */

/* a tube that tapers from r0 to r1 along a curve (the hat's floppy cone) */
function taper(pts, r0, r1, m, o = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => v3(...p))), N = 26, S = 18, fr = curve.computeFrenetFrames(N, false);
  const pos = [], idx = [], n = v3();
  for (let i = 0; i <= N; i++) {
    const p = curve.getPointAt(i / N), r = r0 + (r1 - r0) * Math.pow(i / N, .75);
    for (let j = 0; j <= S; j++) { const a = j / S * TAU; n.copy(fr.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a)); pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return mesh(g, m, o);
}

/* the Wildcat's Santa hat: sits between the ears, flops to one side, white fur brim and pom-pom */
export function santaHat() {
  const g = grp(), red = new THREE.MeshStandardMaterial({ color: 0xd8101f, roughness: .8, side: THREE.DoubleSide }), fur = mat(0xc4cbdc, { r: 1 });
  taper([[0, .78, .0], [.02, 1.06, -.02], [.16, 1.3, -.06], [.42, 1.36, -.1], [.62, 1.16, -.12], [.68, .92, -.12]], .37, .05, red, { to: g });
  torus(.36, .1, fur, { p: [0, .79, .0], r: [PI / 2, 0, 0], s: [1, 1, .92], to: g }, TAU, 36);
  sph(.12, fur, { p: [.69, .86, -.12], to: g }, 18, 12);
  return g;
}

/* a Christmas tree: stacked boughs with snow on them, ornaments, lights and a star */
function tree(h, R, twinkle) {
  const g = grp(), pine = mat(0x1a6a3c, { r: .9 }), snow = snowM(), n = 5, r0 = h * .3;
  cyl(h * .035, h * .045, h * .16, mat(0x4a2a17, { r: .9 }), { p: [0, h * .08, 0], to: g }, 10);
  const spots = [];
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), r = r0 * (1 - k * .72), th = h * .3 * (1 - k * .28), y = h * .12 + k * h * .58;
    cone(r, th, pine, { p: [0, y + th / 2, 0], to: g }, 22);
    cone(r * .7, th * .7, snow, { p: [0, y + th * .66, 0], to: g, cast: false }, 22);
    const m = 5 + (n - i) * 2; for (let j = 0; j < m; j++) { const a = j / m * TAU + i * .7 + R() * .3, f = .78 + R() * .14; spots.push([Math.cos(a) * r * f, y + th * (1 - f) * .98 + .02, Math.sin(a) * r * f]); }
  }
  const om = new THREE.MeshStandardMaterial({ roughness: .25, metalness: .55 });
  inst(new THREE.SphereGeometry(h * .028, 12, 8), om, spots.length, (i, d) => { d.position.set(...spots[i]); return [0xe0101f, 0xe8b020, 0x9fd8ff, 0xe0101f][i % 4]; }, { to: g, cast: false });
  /* lights: a spiral of little bulbs */
  const nb = Math.round(h * 9), bm = new THREE.MeshBasicMaterial(), bulbs = inst(new THREE.SphereGeometry(h * .016, 8, 6), bm, nb, (i, d) => { const k = i / nb, y = h * .16 + k * h * .74, r = r0 * (1 - k * .86) * .92 + .03, a = k * TAU * 5.5; d.position.set(Math.cos(a) * r, y, Math.sin(a) * r); return 0xffffff; }, { to: g, cast: false, recv: false });
  bulbs.userData.noAO = true; twinkle.push({ im: bulbs, n: nb, ph: R() * 9 });
  const st = [], sr = h * .075; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + PI / 2, r = i % 2 ? sr * .45 : sr; st.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const star = extrude(st, h * .02, glow(C.amber, 2.6), { p: [0, h * .985, -h * .01], to: g, cast: false }); star.userData.noAO = true;
  return g;
}
/* a wrapped present with a ribbon both ways */
function gift(w, hgt, d, col, rib, o) {
  const g = grp(o), rm = mat(rib, { r: .3, m: .45 });
  rbox(w, hgt, d, .03, mat(col, { r: .45, phys: { clearcoat: .5, clearcoatRoughness: .3 } }), { p: [0, hgt / 2, 0], to: g });
  rbox(w + .012, hgt + .012, d * .16, .01, rm, { p: [0, hgt / 2, 0], to: g, cast: false }); rbox(w * .16, hgt + .012, d + .012, .01, rm, { p: [0, hgt / 2, 0], to: g, cast: false });
  [-1, 1].forEach(k => torus(w * .13, w * .04, rm, { p: [k * w * .11, hgt + w * .09, 0], r: [0, PI / 2 - k * .5, 0], to: g, cast: false }, TAU, 14));
  return g;
}

export function dress({ group, rooms, cat, pod, G }) {
  const R = rng(1225), twinkle = [], snow = snowM();

  /* ---------- moonlit snow on the ground, with soft drifts ---------- */
  const gtex = ctex(512, 512, (c, W, H) => { c.fillStyle = '#eef2fa'; c.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { const x = R() * W, y = R() * H, r = 12 + R() * 46, gr = c.createRadialGradient(x, y, 0, x, y, r), v = R() > .5; gr.addColorStop(0, v ? 'rgba(255,255,255,.5)' : 'rgba(150,170,215,.26)'); gr.addColorStop(1, v ? 'rgba(255,255,255,0)' : 'rgba(150,170,215,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); } });
  gtex.wrapS = gtex.wrapT = THREE.RepeatWrapping; gtex.repeat.set(9, 9);
  mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshStandardMaterial({ map: gtex, color: 0x9da6b8, roughness: 1 }), { p: [0, G + .006, 0], r: [-PI / 2, 0, 0], to: group, cast: false });
  const drifts = [];
  rooms.forEach(r => { if (r.index < 4) { const x = r.origin.x, w = r.size[0], d = r.size[2]; drifts.push([x - w * .3, -d / 2 - .9, 2.6, .55, 1.3], [x + w * .28, -d / 2 - 1.2, 3.2, .7, 1.5], [x + w * .5 + .9, d * .2, 1.0, .45, 2.2], [x - w * .1, d / 2 + 2.3, 2.2, .35, 1.0]); } });
  for (let i = 0; i < 34; i++) { const a = R() * TAU, rr = 36 + R() * 26; drifts.push([Math.cos(a) * rr, -5 + Math.sin(a) * rr * .8, 2 + R() * 4, .4 + R() * .9, 1.5 + R() * 3]); }
  inst(new THREE.SphereGeometry(1, 20, 12), snow, drifts.length, (i, d) => { const [x, z, sx, sy, sz] = drifts[i]; d.position.set(x, G - sy * .25, z); d.scale.set(sx, sy, sz); d.rotation.y = R() * PI; }, { to: group, cast: false });

  /* ---------- falling snow ---------- */
  const NF = 2400, fp = new Float32Array(NF * 3), fv = new Float32Array(NF * 2), BX = 50, Y1 = 21, Z0 = -27, Z1 = 17;
  for (let i = 0; i < NF; i++) { fp[i * 3] = (R() * 2 - 1) * BX; fp[i * 3 + 1] = G + R() * (Y1 - G); fp[i * 3 + 2] = Z0 + R() * (Z1 - Z0); fv[i * 2] = .55 + R() * .75; fv[i * 2 + 1] = R() * TAU; }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const ftex = ctex(64, 64, (c, W) => { const gr = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.clearRect(0, 0, W, W); c.fillStyle = gr; c.fillRect(0, 0, W, W); });
  const flakes = new THREE.Points(fg, new THREE.PointsMaterial({ map: ftex, size: .24, sizeAttenuation: true, transparent: true, opacity: .9, depthWrite: false, color: 0xf2f6ff }));
  flakes.frustumCulled = false; flakes.userData.noAO = true; group.add(flakes);
  /* a second layer: fewer, bigger, softer flakes that fall faster, so the snowfall has depth */
  const NB2 = 420, bp = new Float32Array(NB2 * 3), bv = new Float32Array(NB2 * 2);
  for (let i = 0; i < NB2; i++) { bp[i * 3] = (R() * 2 - 1) * BX; bp[i * 3 + 1] = G + R() * (Y1 - G); bp[i * 3 + 2] = Z0 + R() * (Z1 + 8 - Z0); bv[i * 2] = 1.1 + R() * .9; bv[i * 2 + 1] = R() * TAU; }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const big = new THREE.Points(bg, new THREE.PointsMaterial({ map: ftex, size: .46, sizeAttenuation: true, transparent: true, opacity: .5, depthWrite: false, color: 0xe6eeff }));
  big.frustumCulled = false; big.userData.noAO = true; group.add(big);

  /* ---------- coloured lights round every room's deck and along the top of its back wall ---------- */
  const bulbGeo = new THREE.SphereGeometry(.062, 8, 6), WALL = { tokens: [3.4, -5.25, 12.7], attention: [4.9, -5.25, 12.7], tower: [6.6, -5.25, 12.7], training: [5.2, -4.5, 16.7] };
  rooms.forEach(r => {
    const w = r.size[0], d = r.size[2], pts = [], step = .5, host = r.shell || r.group;
    for (let x = -w / 2 + .25; x <= w / 2 - .2; x += step) pts.push([x, -.14, d / 2 + .05], [x, -.14, -d / 2 - .05]);
    for (let z = -d / 2 + .25; z <= d / 2 - .2; z += step) pts.push([-w / 2 - .05, -.14, z], [w / 2 + .05, -.14, z]);
    const wl = WALL[r.id];
    if (wl) {
      const [hgt, z, ww] = wl, sw = Math.round(ww / 2.1), sl = ww / sw, wire = [];
      for (let s = 0; s < sw; s++) for (let k = 0; k <= 6; k++) { const u = k / 6, x = -ww / 2 + (s + u) * sl, y = hgt + .2 - Math.sin(u * PI) * .26; if (k < 6 || s === sw - 1) wire.push([x, y + .07, z + .2]); if (k > 0 && k < 6) pts.push([x, y, z + .2]); }
      host.add(tube(wire, .012, mat(0x16241c, { r: .8 }), { n: wire.length * 3, rs: 5, tension: .5 }));
      host.add(mesh(new THREE.BoxGeometry(ww + .2, .14, .46), snow, { p: [0, hgt + .2, z], cast: false }));
    }
    const im = inst(bulbGeo, new THREE.MeshBasicMaterial(), pts.length, (i, dd) => { dd.position.set(...pts[i]); return 0xffffff; }, { to: host, cast: false, recv: false });
    im.userData.noAO = true; twinkle.push({ im, n: pts.length, ph: R() * 9 });
  });

  /* ---------- trees with presents under them ---------- */
  const GC = [[0xe0101f, 0xe8b020], [0x16904e, 0xe0101f], [0xe8b020, 0x16904e], [0x3d8fe0, 0xd9dde8], [0xd9dde8, 0xe0101f]];
  [[-36, -25.5, 8.5], [31, -17, 8.5], [-25, -12.2, 4.4], [20, -13.5, 4.4], [-40, 4, 5.5], [41, -6, 6], [-37.5, -9, 4], [0, 25, 5]].forEach(([x, z, hgt], ti) => {
    const t = tree(hgt, R, twinkle); t.position.set(x, G, z); t.rotation.y = R() * TAU; group.add(t);
    const ng = hgt > 6 ? 6 : 4;
    for (let i = 0; i < ng; i++) { const a = i / ng * TAU + R() * .6 + ti, rr = hgt * (.3 + R() * .08), s = .5 + R() * .5, c = GC[(i + ti) % GC.length]; const gf = gift(s * (1 + R() * .5), s * (.6 + R() * .5), s, c[0], c[1], { p: [x + Math.cos(a) * rr, G, z + Math.sin(a) * rr], to: group }); gf.rotation.y = R() * PI; }
  });

  /* ---------- elves at work, the reindeer team and the North Pole around it all ---------- */
  const jobs = [crew({ rooms, group, G, WALL, R }), herd({ group, G, R })];
  landscape({ group, G, R });
  jobs.push(yule({ group, rooms, G, WALL, R, sleigh: [-28.6, -21.2] }));

  /* ---------- the Wildcat's hat, and sleigh runners under its pod ---------- */
  const head = cat.acc && cat.acc.hardhat && cat.acc.hardhat.parent;
  if (head) head.add(santaHat());
  if (pod) {
    const brass = mat(0xe0b040, { r: .3, m: .7 });
    [-1, 1].forEach(k => {
      const z = k * .7;
      pod.add(tube([[-.98, .5, z], [-1.02, .2, z], [-.86, .06, z], [.75, .06, z], [1.1, .12, z], [1.3, .34, z], [1.26, .6, z], [1.08, .66, z]], .035, brass, { n: 50, rs: 8, tension: .4 }));
      [-.6, .55].forEach(x => cyl(.022, .022, .26, brass, { p: [x, .19, z], to: pod }, 8));
      [-.6, .55].forEach(x => cyl(.022, .022, .14, brass, { p: [x, .3, z - k * .07], r: [PI / 2, 0, 0], to: pod }, 8));
    });
  }

  const col = new THREE.Color(); let last = -1;
  return {
    update(t, dt) {
      /* snow drifts down and sways; a flake that lands starts again at the top */
      for (let i = 0; i < NF; i++) { const j = i * 3; fp[j + 1] -= fv[i * 2] * dt; fp[j] += Math.sin(t * .6 + fv[i * 2 + 1]) * .18 * dt; if (fp[j + 1] < G) { fp[j + 1] = Y1; fp[j] = (Math.random() * 2 - 1) * BX; } }
      fg.attributes.position.needsUpdate = true;
      for (let i = 0; i < NB2; i++) { const j = i * 3; bp[j + 1] -= bv[i * 2] * dt; bp[j] += Math.sin(t * .8 + bv[i * 2 + 1]) * .3 * dt; if (bp[j + 1] < G) { bp[j + 1] = Y1; bp[j] = (Math.random() * 2 - 1) * BX; } }
      bg.attributes.position.needsUpdate = true;
      jobs.forEach(f => f(t));
      /* lights twinkle: each bulb keeps its colour and breathes brighter and dimmer */
      const k = Math.floor(t * 6); if (k === last) return; last = k;
      twinkle.forEach(tw => { for (let i = 0; i < tw.n; i++) { const b = 1.15 + 1.25 * (.5 + .5 * Math.sin(t * 2.4 + i * 1.7 + tw.ph)) ** 2; tw.im.setColorAt(i, col.set(BULBS[i % BULBS.length]).multiplyScalar(b)); } tw.im.instanceColor.needsUpdate = true; });
    },
  };
}
