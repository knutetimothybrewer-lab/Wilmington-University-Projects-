/* The school front: used for the arrival and again, at golden hour, for graduation. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, cone, plane, disc, grp, bar, extrude, sign, ctex, tree, cloud, inst, PI, TAU, rng, lerp, torus, grass, GRASS } from '../kit.js';

function brickTex(rx, ry) {
  return ctex(256, 256, (g) => {
    g.fillStyle = '#d9c7b0'; g.fillRect(0, 0, 256, 256);
    const R = rng(7), cols = ['#a8482f', '#9d4129', '#b4533a', '#a04530', '#ad4d33'];
    for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) {
      g.fillStyle = cols[Math.floor(R() * cols.length)];
      g.fillRect(c * 64 + (r % 2 ? 32 : 0) + 2, r * 32 + 2, 60, 28);
    }
  }, { repeat: [rx, ry] });
}
function pawTex(bg, fg) {
  return ctex(256, 256, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 256, 256); }
    g.fillStyle = fg;
    const e = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
    e(128, 160, 54, 44); e(62, 110, 22, 28); e(103, 66, 22, 30); e(153, 66, 22, 30); e(194, 110, 22, 28);
  });
}

export function buildSchool(o = {}) {
  const g = new THREE.Group(), out = { g };
  const brick = new THREE.MeshStandardMaterial({ map: brickTex(3.03, 3.2), roughness: .9 });
  const brick2 = new THREE.MeshStandardMaterial({ map: brickTex(1 / 3.385, 1 / 2.625), roughness: .9 });   /* laid out in metres, for the wall with the doorway cut in it */
  const brick3 = new THREE.MeshStandardMaterial({ map: brickTex(.67, 3.2), roughness: .9 });
  const white = mat(0xe9e2d2, { r: .7 }), stone = mat(0xb9ae9a, { r: .9 }), slate = mat(0x39424d, { r: .7 });
  const lit = o.evening ? 1.25 : .9;
  const glass = mat(0xffe9a8, { r: .15, e: 0xffd98a, ei: lit });

  /* ground */
  plane(240, 240, mat(o.evening ? 0x4f9a4c : 0x62b257, { r: 1 }), { r: [-PI / 2, 0, 0], p: [0, 0, 0], to: g, cast: false });
  /* the lawns either side of the walk are real grass */
  [-1, 1].forEach(s => grass(44, 15.4, o.evening ? 0x4f9a4c : 0x62b257, { p: [s * 23.8, .002, 3.9], to: g }));
  box(3.6, .06, 21, stone, { p: [0, .03, 10.4], to: g, cast: false });
  box(60, .06, 3.2, stone, { p: [0, .03, 13.2], to: g, cast: false });
  box(120, .05, 8, mat(0x3b3f46, { r: .95 }), { p: [0, .025, 19], to: g, cast: false });
  g.add(inst(new THREE.BoxGeometry(1.6, .02, .16), mat(0xf4e9c0, { r: .8 }), 30, (i, d) => { d.position.set(-58 + i * 4, .06, 19); }, { cast: false }));
  box(60, .14, .3, mat(0xb9b3a6, { r: .9 }), { p: [0, .07, 14.95], to: g });

  /* main building */
  /* two wings, with the centre bay left open at ground level for the lobby */
  [-1, 1].forEach(s => box(9.1, 7, 8, brick, { p: [s * 8.95, 3.5, -8], to: g }));
  box(8.8, 2.4, 8, mat(0xa8482f, { r: .9 }), { p: [0, 5.8, -8], to: g });
  box(27.6, .35, 8.6, white, { p: [0, 7.15, -8], to: g });
  box(27, .5, 8, slate, { p: [0, 7.55, -8], to: g });
  [-1, 1].forEach(s => { box(9.2, .5, .25, stone, { p: [s * 9, .25, -3.92], to: g }); box(9.2, .22, .22, white, { p: [s * 9, 3.55, -3.92], to: g }); });
  /* windows */
  [-1, 1].forEach(s => [5.9, 8.6, 11.3].forEach(x => [1.95, 5.0].forEach(y => {
    const w = grp({ p: [s * x, y, -3.96], to: g });
    box(1.7, 2.1, .12, white, { to: w, cast: false });
    box(1.46, 1.86, .14, glass, { to: w, cast: false });
    box(.07, 1.86, .17, white, { to: w, cast: false }); box(1.46, .07, .17, white, { to: w, cast: false });
    box(1.9, .12, .28, white, { p: [0, -1.1, .06], to: w });
  })));
  /* entrance block and portico */
  {
    const sh = new THREE.Shape([[-4.4, 0], [4.4, 0], [4.4, 8.4], [-4.4, 8.4]].map(q => new THREE.Vector2(q[0], q[1])));
    sh.holes.push(new THREE.Path([[-1.25, .8], [-1.25, 3.9], [1.25, 3.9], [1.25, .8]].map(q => new THREE.Vector2(q[0], q[1]))));
    const fw = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .35, bevelEnabled: false }), brick2);
    fw.position.set(0, 0, -3.65); fw.castShadow = fw.receiveShadow = true; g.add(fw);
    [-1, 1].forEach(s => box(.3, 8.4, 2.25, brick3, { p: [s * 4.25, 4.2, -4.775], to: g }));
    box(8.2, 3.8, 2.25, mat(0xa8482f, { r: .9 }), { p: [0, 6.5, -4.775], to: g });
  }
  box(9.4, .9, 3.4, white, { p: [0, 6.45, -3.0], to: g });
  box(9.8, .2, 3.8, white, { p: [0, 7.0, -3.0], to: g });
  const ped = extrude([[-4.9, 0], [4.9, 0], [0, 2.3]], 3.6, white, { p: [0, 7.1, -4.8], to: g });
  disc(.78, new THREE.MeshStandardMaterial({ map: pawTex('#0b5a2b', '#f9c31d'), roughness: .6 }), { p: [0, 7.92, -1.18], to: g, cast: false });
  torus(.8, .07, mat(C.gold, { r: .4, m: .5 }), { p: [0, 7.92, -1.19], to: g, cast: false });
  [-3.7, -1.75, 1.75, 3.7].forEach(x => {
    cyl(.3, .34, 5.2, white, { p: [x, 3.4, -1.75], to: g }, 20);
    box(.86, .22, .86, white, { p: [x, .91, -1.75], to: g }); box(.8, .2, .8, white, { p: [x, 5.95, -1.75], to: g });
  });
  g.add(sign(['AI LITERACY FOR EDUCATORS'], 8.2, .62, { p: [0, 6.45, -1.28], bg: '#0b5a2b', fg: '#f9c31d', px: 1024, radius: .1, pad: .16 }));
  /* porch and steps */
  box(9.4, .8, 3.2, stone, { p: [0, .4, -3.0], to: g });
  for (let i = 0; i < 4; i++) box(7.2, .2, .5 + i * .0, stone, { p: [0, .1 + i * .2, .15 - i * .5 - .25 + .5], to: g });
  box(7.2, .8, .2, stone, { p: [0, .4, -1.5], to: g });
  [-3.9, 3.9].forEach(x => { box(.5, 1.25, 2.3, white, { p: [x, .62, -.55], to: g }); sph(.34, mat(C.gold, { r: .35, m: .6 }), { p: [x, 1.5, .35], to: g }, 20, 14); });
  /* doorway: a white frame round a real opening, and double doors that swing in */
  [-1, 1].forEach(s => box(.2, 3.3, .14, white, { p: [s * 1.35, 2.45, -3.28], to: g }));
  box(2.9, .22, .14, white, { p: [0, 4.0, -3.28], to: g });
  box(2.5, .04, .5, mat(C.gold, { r: .35, m: .6 }), { p: [0, .8, -3.45], to: g, cast: false });
  /* ---------- the lobby: checkered floor, lockers, a trophy case and the school crest, lit warm ---------- */
  {
    const LX = 4.1, Z0 = -3.65, Z1 = -9.6, Y0 = .8, Y1 = 4.45, zc = (Z0 + Z1) / 2, L = Z0 - Z1, lob = grp({ to: g });
    const tile = ctex(128, 128, c => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#1b7a43'; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; [[0, 0], [64, 64], [64, 0], [0, 64]].forEach(q => c.strokeRect(q[0], q[1], 64, 64)); }, { repeat: [LX * 2 / 1.3, L / 1.3] });
    plane(LX * 2, L, new THREE.MeshStandardMaterial({ map: tile, roughness: .35, envMapIntensity: .7 }), { r: [-PI / 2, 0, 0], p: [0, Y0 + .012, zc], to: lob, cast: false });
    const wall = mat(0xf1e7cf, { r: .9 }), wains = mat(0x0f6f38, { r: .6 }), trim = mat(C.gold, { r: .4, m: .3 }), wood = mat(0x6b4423, { r: .6 });
    [-1, 1].forEach(s => {
      box(.1, Y1 - Y0, L, wall, { p: [s * LX, (Y0 + Y1) / 2, zc], to: lob, cast: false });
      box(.14, 1.15, L, wains, { p: [s * (LX - .01), Y0 + .575, zc], to: lob, cast: false });
      box(.16, .1, L, trim, { p: [s * (LX - .02), Y1 - .5, zc], to: lob, cast: false });
    });
    box(LX * 2 + .6, .12, L + .3, mat(0xf6f0e0, { r: 1 }), { p: [0, Y1 + .06, zc], to: lob });     /* the ceiling also keeps the sun out */
    [-5.3, -8.0].forEach(z => { box(2.3, .06, 1.1, glow(0xfff4d6, o.evening ? 2.1 : 1.7), { p: [0, Y1 - .03, z], to: lob, cast: false }); box(2.5, .1, 1.3, mat(0xcfc7b4), { p: [0, Y1 - .02, z], to: lob, cast: false }); });
    /* green runner from the doors to the trophy case */
    box(2.1, .02, L - .7, mat(0x0e6b34, { r: 1 }), { p: [0, Y0 + .03, zc - .1], to: lob, cast: false });
    [-1, 1].forEach(s => box(.1, .024, L - .7, mat(C.gold, { r: .8 }), { p: [s * 1.0, Y0 + .03, zc - .1], to: lob, cast: false }));
    /* lockers down both sides */
    const R2 = rng(5), lk = [], lcol = [0x14833f, 0x0f6f38, 0x1a8f47];
    [-1, 1].forEach(s => { for (let z = Z0 - .55; z > Z1 + .35; z -= .62) lk.push([s, z]); });
    lob.add(inst(new THREE.BoxGeometry(.42, 2.2, .56), mat(0xffffff, { r: .45, m: .25 }), lk.length, (i, d) => { d.position.set(lk[i][0] * (LX - .26), Y0 + 1.1, lk[i][1]); return lcol[Math.floor(R2() * 3)]; }, { cast: false }));
    lob.add(inst(new THREE.BoxGeometry(.03, .22, .3), mat(0x0a4a25, { r: .5 }), lk.length, (i, d) => { d.position.set(lk[i][0] * (LX - .48), Y0 + 1.8, lk[i][1]); }, { cast: false }));
    lob.add(inst(new THREE.BoxGeometry(.05, .16, .06), mat(C.gold, { r: .3, m: .6 }), lk.length, (i, d) => { d.position.set(lk[i][0] * (LX - .49), Y0 + 1.05, lk[i][1] + .16); }, { cast: false }));
    /* far wall: trophy case, banner and the paw crest */
    box(LX * 2, Y1 - Y0, .2, mat(0x0e6b34, { r: .8 }), { p: [0, (Y0 + Y1) / 2, Z1], to: lob, cast: false });
    const tc = grp({ p: [0, Y0 + 1.0, Z1 + .16], to: lob });
    box(3.6, 1.56, .12, wood, { to: tc, cast: false }); box(3.3, 1.26, .06, glow(0xffedc4, 1.15), { p: [0, 0, .07], to: tc, cast: false });
    box(3.6, .1, .46, wood, { p: [0, -.73, .2], to: tc, cast: false }); box(3.6, .1, .46, wood, { p: [0, .73, .2], to: tc, cast: false });
    const au = mat(C.gold, { r: .25, m: .85 });
    [[-1.25, .8], [-.63, 1], [0, 1.35], [.63, 1], [1.25, .8]].forEach(([x, k]) => {
      const t = grp({ p: [x, -.68, .24], s: k, to: tc });
      box(.2, .08, .2, wood, { p: [0, .04, 0], to: t, cast: false }); cyl(.03, .05, .2, au, { p: [0, .18, 0], to: t, cast: false }, 10);
      cyl(.14, .06, .26, au, { p: [0, .41, 0], to: t, cast: false }, 16);
      [-1, 1].forEach(q => torus(.08, .018, au, { p: [q * .15, .42, 0], to: t, cast: false }, TAU, 14));
    });
    lob.add(sign(['HOME OF THE', 'WILDCATS'], 2.5, .92, { p: [0, Y0 + 2.42, Z1 + .12], bg: null, fg: '#f9c31d', stroke: '#07351a', px: 1024 }));
    [-1, 1].forEach(s => { disc(.4, new THREE.MeshStandardMaterial({ map: pawTex('#0b5a2b', '#f9c31d'), roughness: .7 }), { p: [s * 2.05, Y0 + 2.42, Z1 + .12], to: lob, cast: false }); torus(.42, .045, mat(C.gold, { r: .5, m: .4 }), { p: [s * 2.05, Y0 + 2.42, Z1 + .12], to: lob, cast: false }); });
    /* pennants strung across, and a plant either side of the doors */
    const pg = new THREE.ConeGeometry(.2, .46, 3); pg.rotateX(PI); pg.scale(1, 1, .12);
    lob.add(inst(pg, mat(0xffffff, { r: .8 }), 15, (i, d) => { const u = i / 14; d.position.set(lerp(-LX + .2, LX - .2, u), Y1 - .16 - Math.sin(u * PI) * .3 - .23, -4.9); return i % 2 ? 0xf9c31d : 0x0e6b34; }, { cast: false }));
    [-1, 1].forEach(s => { const pl = grp({ p: [s * 2.35, Y0, -4.35], to: lob }); cyl(.26, .2, .5, mat(0xc0623a, { r: .8 }), { p: [0, .25, 0], to: pl, cast: false }, 14); [[0, .95, 0, .36], [.16, .72, .1, .26], [-.17, .76, -.06, .27]].forEach(q => sph(q[3], mat(0x2f8f4a, { r: .9 }), { p: [q[0], q[1], q[2]], s: [1, 1.15, 1], to: pl, cast: false }, 12, 10)); });
    const ll = new THREE.PointLight(0xffe6bf, o.evening ? 11 : 8.5, 16, 1.6); ll.position.set(0, 3.7, -5.6); g.add(ll);
  }
  box(2.9, .5, .16, mat(C.greenDk), { p: [0, 4.15, -3.27], to: g });
  g.add(sign(['WELCOME, WILDCATS'], 2.6, .34, { p: [0, 4.15, -3.18], bg: '#0b5a2b', fg: '#fff8e6', px: 512 }));
  out.doors = [-1, 1].map(s => {
    const h = grp({ p: [s * 1.25, .8, -3.22], to: g });
    rbox(1.22, 3.05, .1, .03, mat(0x0e6b34, { r: .5 }), { p: [-s * .62, 1.55, 0], to: h });
    box(.8, 1.2, .12, mat(0xbfe6ff, { r: .1, e: 0xffe9a8, ei: .5 }), { p: [-s * .62, 2.15, 0], to: h, cast: false });
    box(.9, .08, .2, mat(C.gold, { r: .3, m: .7 }), { p: [-s * .62, 1.35, .06], to: h });
    h.userData.s = s; return h;
  });
  /* roof cupola */
  box(2.4, 1.6, 2.4, white, { p: [0, 8.9, -8], to: g });
  cone(2.1, 1.8, mat(0x0e6b34, { r: .6 }), { p: [0, 10.6, -8], r: [0, PI / 4, 0], to: g }, 4);
  sph(.26, mat(C.gold, { r: .3, m: .7 }), { p: [0, 11.65, -8], to: g }, 16, 12);
  /* hedges, trees, lamps, bench */
  const hedge = mat(0x2c7d3f, { r: .95 });
  [-1, 1].forEach(s => { for (let i = 0; i < 7; i++) sph(.75, hedge, { p: [s * (5.4 + i * 1.25), .5, -3.2], s: [1, .8, .8], to: g }, 14, 10); });
  [[-9, 4, 1.25], [9.5, 5, 1.35], [-15, 8.5, 1.5], [15.5, 9, 1.2], [-20, 2, 1.6], [21, 1, 1.7], [-6.5, 9.5, .95], [26, 7, 1.4], [-27, 8, 1.3]].forEach((t, i) => g.add(tree(t[0], t[1], t[2], i % 2 ? 0x2f8f4a : 0x3b9a4f)));
  out.lamps = [];
  [[-5.3, 2.2], [5.3, 2.2], [-3.3, 9.6], [3.3, 9.6]].forEach(([x, z]) => [0].forEach(() => {
    cyl(.07, .1, 2.9, mat(C.dark, { r: .5, m: .5 }), { p: [x, 1.45, z], to: g }, 10);
    const b = sph(.26, o.evening ? glow(0xffe7a8, 2.3) : mat(0xfffbe8, { r: .2, e: 0xfff1c0, ei: .5 }), { p: [x, 3.05, z], to: g, cast: false }, 16, 12);
    out.lamps.push(b);
  }));
  const bench = grp({ p: [-4.6, 0, 6.4], r: [0, PI / 2, 0], to: g });
  box(2.2, .1, .6, mat(C.wood, { r: .8 }), { p: [0, .55, 0], to: bench }); box(2.2, .6, .1, mat(C.wood, { r: .8 }), { p: [0, .95, -.28], to: bench });
  [-.9, .9].forEach(x => box(.1, .55, .55, mat(C.dark), { p: [x, .27, 0], to: bench }));
  /* flag */
  cyl(.07, .09, 8.5, mat(0xd7dbe0, { r: .3, m: .8 }), { p: [7, 4.25, 4.5], to: g }, 12);
  sph(.16, mat(C.gold, { r: .3, m: .7 }), { p: [7, 8.6, 4.5], to: g }, 12, 10);
  const fg = new THREE.PlaneGeometry(2.6, 1.6, 20, 8); fg.translate(1.3, 0, 0);
  const ft = ctex(512, 320, (c, w, h) => { c.fillStyle = '#0e6b34'; c.fillRect(0, 0, w, h); c.fillStyle = '#f9c31d'; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 26, w, 26);
    c.font = "190px Anton, Impact, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.lineWidth = 16; c.strokeStyle = '#07351a'; c.strokeText('WU', w / 2, h / 2 + 10); c.fillText('WU', w / 2, h / 2 + 10); });
  const flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: .8 }));
  flag.position.set(7.08, 7.55, 4.5); flag.castShadow = true; g.add(flag);
  const base = fg.attributes.position.array.slice();
  out.wave = t => { GRASS.time.value = t; const a = fg.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const x = base[i]; a[i + 2] = Math.sin(x * 2.6 - t * 5) * .16 * (x / 2.6) + Math.sin(x * 5 - t * 7 + base[i + 1] * 2) * .04 * (x / 2.6); a[i + 1] = base[i + 1] - x * .06 + Math.sin(x * 2 - t * 4) * .03 * x; } fg.attributes.position.needsUpdate = true; fg.computeVertexNormals(); };
  /* across the street: houses, trees and far hills */
  const R = rng(11), hc = [0xe8c9a0, 0xb9d4e8, 0xf0e0b8, 0xd9b0a0, 0xc8dcc0, 0xe6d3e8];
  for (let i = 0; i < 9; i++) {
    const x = -52 + i * 13 + R() * 3, z = 31 + R() * 4, w = 5 + R() * 2, h = 3 + R() * 1.2, hs = grp({ p: [x, 0, z], to: g });
    box(w, h, 5, mat(hc[i % hc.length], { r: .9 }), { p: [0, h / 2, 0], to: hs });
    extrude([[-w / 2 - .4, 0], [w / 2 + .4, 0], [0, 2.2]], 5.6, mat(i % 2 ? 0x7a4a3a : 0x4a5560, { r: .8 }), { p: [0, h, -2.8], to: hs });
    box(1, 1.9, .1, mat(0x6b4423), { p: [0, .95, -2.53], to: hs, cast: false });
    [-1, 1].forEach(s => box(1.1, 1.1, .1, mat(0xfff1b8, { r: .2, e: 0xffe08a, ei: .6 }), { p: [s * w * .3, h * .58, -2.53], to: hs, cast: false }));
  }
  for (let i = 0; i < 12; i++) g.add(tree(-60 + i * 11 + R() * 4, 25.5 + R() * 2, 1.2 + R() * .6, i % 2 ? 0x2f8f4a : 0x3b9a4f));
  [[-70, 70, 44], [10, 95, 60], [80, 75, 46], [-10, -70, 50], [-90, -40, 44], [85, -45, 52]].forEach(hh => sph(hh[2], mat(0x5aa35a, { r: 1 }), { p: [hh[0], -hh[2] * .72, hh[1]], to: g, cast: false, recv: false }, 24, 12));
  /* flower beds beside the path */
  const fc = [0xffd84f, 0xffffff, 0xff7aa8, 0xf9c31d];
  g.add(inst(new THREE.SphereGeometry(.1, 8, 6), mat(0xffffff, { r: .7 }), 90, (i, d) => { const s = i % 2 ? 1 : -1; d.position.set(s * (2.15 + R() * .5), .16, 1.4 + Math.floor(i / 2) * .25 + R() * .1); d.scale.setScalar(.7 + R() * .6); return fc[Math.floor(R() * 4)]; }, { cast: false }));
  g.add(inst(new THREE.SphereGeometry(.2, 8, 6), mat(0x2c7d3f, { r: 1 }), 60, (i, d) => { const s = i % 2 ? 1 : -1; d.position.set(s * (2.1 + R() * .6), .08, 1.4 + Math.floor(i / 2) * .38 + R() * .1); d.scale.set(1, .6, 1); }, { cast: false }));
  /* clouds */
  out.clouds = [[-22, 17, -40, 2.4], [16, 21, -52, 3], [40, 15, -30, 2], [-48, 20, -20, 2.6], [2, 26, -70, 3.4]].map(c => { const k = cloud(c[0], c[1], c[2], c[3]); g.add(k); return k; });
  /* school bus */
  if (o.bus) {
    const bus = out.bus = grp({ p: [0, 0, 19.2], to: g }), y = mat(0xf7b500, { r: .45 }), bk = mat(0x1b1b1f, { r: .5 });
    rbox(7.4, 2.3, 2.5, .22, y, { p: [0, 1.75, 0], to: bus });
    rbox(1.5, 1.2, 2.4, .18, y, { p: [-4.2, 1.2, 0], to: bus });
    box(7.42, .16, 2.54, bk, { p: [0, 1.25, 0], to: bus }); box(7.42, .1, 2.54, bk, { p: [0, .95, 0], to: bus });
    for (let i = 0; i < 6; i++) box(.86, .8, 2.56, mat(0x9fd3f2, { r: .1, m: .3 }), { p: [-2.7 + i * 1.12, 2.2, 0], to: bus, cast: false });
    box(.1, .9, 2.2, mat(0x9fd3f2, { r: .1, m: .3 }), { p: [-3.72, 2.2, 0], to: bus, cast: false });
    [[-3.6, 1.25], [-3.6, -1.25], [2.4, 1.25], [2.4, -1.25]].forEach(w => { cyl(.52, .52, .36, bk, { p: [w[0], .52, w[1]], r: [PI / 2, 0, 0], to: bus }, 20); cyl(.24, .24, .38, mat(0xc9ccd2, { r: .3, m: .7 }), { p: [w[0], .52, w[1]], r: [PI / 2, 0, 0], to: bus }, 14); });
    bus.add(sign(['SCHOOL BUS'], 2.6, .42, { p: [0, 2.72, 1.27], bg: '#f7b500', fg: '#1b1b1f', px: 512, radius: 0 }));
    bus.add(sign(['SCHOOL BUS'], 2.6, .42, { p: [0, 2.72, -1.27], r: [0, PI, 0], bg: '#f7b500', fg: '#1b1b1f', px: 512, radius: 0 }));
    [-1, 1].forEach(s => sph(.14, glow(0xfff3c4, 2.4), { p: [-4.96, 1.15, s * .8], to: bus, cast: false }, 10, 8));
    [-1, 1].forEach(s => sph(.12, glow(0xff3b30, 1.8), { p: [3.7, 1.3, s * .9], to: bus, cast: false }, 10, 8));
  }
  /* height of the ground along the path (steps up to the porch) */
  /* four risers at z = .65, .15, -.35, -.85; the body rises through each one in a smooth curve instead of popping up a step at a time */
  out.groundY = z => { const u = Math.min(4, Math.max(0, (.65 - z) / .5 + .5)), m = Math.floor(u), fr = u - m; return .2 * (m + fr + (fr * fr * (3 - 2 * fr) - fr) * .6); };
  return out;
}
