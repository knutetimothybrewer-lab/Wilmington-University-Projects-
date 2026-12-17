/* Week 1, From Rules to Language: the Wildcat's prompt travels to a data center and the model predicts the next word. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, torus, eOut, eIO, clamp, tube, FONT_D, FONT_T, path, mesh, lathe, glossy, foliage } from '../kit.js';
import { stand, mix, ARM } from '../cat.js';
import { ENV, wk, clock } from './index.js';

export default function w1({ cat }) {
  const g = new THREE.Group();
  /* room: a plank floor with a soft sheen, painted plaster over panelled wainscot */
  plane(26, 16, glossy(mat(0x7d5536, { r: .4, t: 'wood', ts: 1.2, tx: true, env: .35 }), { k: .55, blur: 1.3, ripple: .25 }), { r: [-PI / 2, 0, 0], p: [0, 0, 2], to: g, cast: false }).userData.noMirror = true;
  box(26, 7, .3, mat(0x1b4257, { r: .9, t: 'stucco', tk: .7 }), { p: [0, 3.5, -3.6], to: g, cast: false });
  const pan = mat(0x12303f, { r: .7 }), panL = mat(0x173a4c, { r: .6 });
  box(26, .9, .36, pan, { p: [0, .45, -3.55], to: g, cast: false });
  g.add(inst(rbox(.86, .5, .06, .02, panL).geometry, panL, 24, (i, d) => d.position.set(-11.5 + i, .52, -3.385), { cast: false }));     /* raised panels */
  box(26, .15, .42, mat(0x0d2531, { r: .6 }), { p: [0, .075, -3.53], to: g, cast: false });                                             /* skirting */
  box(26, .08, .4, mat(C.gold, { r: .4, m: .3 }), { p: [0, .92, -3.5], to: g, cast: false });
  box(26, .025, .46, mat(C.gold, { r: .4, m: .3 }), { p: [0, .972, -3.5], to: g, cast: false });                                        /* the rail's cap */
  /* a round woven rug with stitched bands */
  const weave = { r: 1, t: 'fabric', ts: 4, tk: 3 };
  cyl(2.3, 2.3, .03, mat(0x0e6b34, weave), { p: [-1.6, .015, .1], to: g, cast: false }, 72);
  cyl(2.0, 2.0, .035, mat(0x14833f, weave), { p: [-1.6, .016, .1], to: g, cast: false }, 72);
  [[2.15, .045, 0xe0a81a, .0312], [1.9, .022, 0xf4ecd2, .0345], [1.25, .02, 0x0e6b34, .0345], [.66, .02, 0x0e6b34, .0345]].forEach(b => mesh(new THREE.RingGeometry(b[0] - b[1], b[0] + b[1], 72), mat(b[2], weave), { r: [-PI / 2, 0, 0], p: [-1.6, b[3], .1], to: g, cast: false }));
  /* timeline board on the wall: the history in four steps */
  const frameW = mat(0x6b4423, { r: .6, t: 'wood', ts: .9, tl: true });
  box(8.3, 1.62, .12, frameW, { p: [-1.75, 3.0, -3.42], to: g, cast: false });
  box(8.0, 1.34, .14, mat(0x16261f, { r: .95, t: 'chalk', tmk: .3 }), { p: [-1.75, 3.0, -3.41], to: g, cast: false });
  box(7.7, .035, .16, frameW, { p: [-1.75, 2.2, -3.3], to: g });                                                                         /* chalk tray, chalk and a felt eraser */
  [[-4.9, 0xfdfdf6, .09, .3], [-4.72, 0xffe07a, .07, -.2], [-1.2, 0xfdfdf6, .08, .1], [1.25, 0xf7a8c0, .06, -.4]].forEach(c => cyl(.012, .012, c[2], mat(c[1], { r: 1 }), { p: [c[0], 2.23, -3.27], r: [0, c[3], PI / 2], to: g, cast: false }, 8));
  box(.2, .035, .075, mat(0x2a2d33, { r: 1, t: 'fabric' }), { p: [.9, 2.235, -3.29], to: g, cast: false }); box(.2, .02, .075, frameW, { p: [.9, 2.262, -3.29], to: g, cast: false });
  const heading = sign(['HOW AI LEARNED TO TALK'], 3.6, .28, { p: [-1.75, 3.47, -3.33], bg: null, fg: '#ffe07a', px: 768, glow: 1 }); g.add(heading);
  const steps = [['1950s', 'RULES', '#e8f1ea'], ['1990s', 'MACHINE LEARNING', '#e8f1ea'], ['2010s', 'NEURAL NETWORKS', '#e8f1ea'], ['TODAY', 'LANGUAGE MODELS', '#ffd84f']].map((s, i) => {
    const n = sign([s[0], s[1]], 1.72, .74, { bg: null, fg: s[2], fgs: ['#8fd3a8', s[2]], sizes: [.7, 1], px: 512, glow: 1.05, border: s[2], radius: .18, pad: .2 });
    n.position.set(-4.75 + i * 2.0, 2.86, -3.32); g.add(n);
    const a = i < 3 ? sign(['➜'], .3, .3, { bg: null, fg: '#ffd84f', px: 128, glow: 1.1, font: FONT_T }) : null;
    if (a) { a.position.set(-3.75 + i * 2.0, 2.86, -3.32); g.add(a); }
    return { n, a };
  });
  /* a real bookcase: sides, back and shelves, with rows of books, a basket, a cup, and a globe on top */
  const shelf = grp({ p: [-6.2, 0, -2.9], to: g });
  const shW = mat(0x5a3b22, { r: .65, t: 'wood', ts: .7, tl: true }), brass = mat(C.gold, { r: .3, m: .85 });
  [-1.07, 1.07].forEach(x => box(.07, 2.62, .5, shW, { p: [x, 1.31, 0], to: shelf }));
  box(2.3, .07, .56, shW, { p: [0, 2.655, .01], to: shelf }); box(2.2, .14, .48, shW, { p: [0, .07, 0], to: shelf });
  box(2.14, 2.5, .03, mat(0x3d2716, { r: .85 }), { p: [0, 1.36, -.23], to: shelf, cast: false });
  const R = rng(3), bc = [0xd6312a, 0xf9c31d, 0x2aa6c9, 0x14833f, 0xff8a3a, 0x8a5bd6, 0xfff8e6];
  [.14, .96, 1.78].forEach((y, row) => {
    if (row) box(2.08, .045, .44, shW, { p: [0, y - .0225, .01], to: shelf });
    let x = -1.0; const end = [.5, .62, .42][row];
    while (x < end) { const w = .07 + R() * .08, h = .44 + R() * .2, d = .3 + R() * .05, c = bc[Math.floor(R() * bc.length)];
      rbox(w, h, d, .012, mat(c, { r: .75 }), { p: [x + w / 2, y + h / 2, .04], to: shelf, cast: false });
      if (R() < .65) box(w + .004, .045, .012, mat(c === 0xfff8e6 || R() < .4 ? C.gold : 0xfff8e6, { r: .6 }), { p: [x + w / 2, y + h * (.66 + R() * .14), .04 + d / 2], to: shelf, cast: false });
      x += w + .008; }
    const lb = grp({ p: [x + .03, y, .04], r: [0, 0, .24], to: shelf });                                                               /* the last book leans on its row */
    rbox(.09, .52, .32, .012, mat(bc[(row * 3 + 1) % bc.length], { r: .75 }), { p: [.045, .26, 0], to: lb, cast: false });
  });
  const basket = mat(0xb98a4e, { r: .9, t: 'fabric', ts: 5, tk: 5, tl: true });
  lathe([[0, 0], [.17, 0], [.2, .26], [.215, .27], [.2, .28], [.17, .03], [0, .03]], basket, { p: [.82, .14, .03], to: shelf, n: 20 });
  lathe([[0, 0], [.07, 0], [.07, .015], [.02, .03], [.015, .1], [.06, .15], [.085, .27], [.075, .27], [.05, .16], [0, .14]], brass, { p: [.86, .96, .05], to: shelf, n: 20 });   /* a small cup */
  [[.18, 0xd6312a, .08], [.15, 0x2aa6c9, -.1]].forEach((b, i) => rbox(.34, .07, .26, .012, mat(b[1], { r: .75 }), { p: [.74, 1.78 + .036 + i * .072, .04], r: [0, b[2], 0], to: shelf, cast: false }));
  const globe = grp({ p: [-.5, 2.69, .02], to: shelf });
  cyl(.13, .15, .03, shW, { p: [0, .015, 0], to: globe }, 20); cyl(.015, .015, .12, brass, { p: [0, .08, 0], to: globe }, 8);
  const gt = ctex(256, 128, c => { c.fillStyle = '#2f7fc4'; c.fillRect(0, 0, 256, 128); const q = rng(11); c.fillStyle = '#5cab52'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(q() * 256, 18 + q() * 92, 8 + q() * 20, 5 + q() * 12, q() * 3, 0, 7); c.fill(); } c.fillStyle = '#eef6fa'; c.fillRect(0, 0, 256, 7); c.fillRect(0, 121, 256, 7); });
  const ball = sph(.2, new THREE.MeshStandardMaterial({ map: gt, roughness: .45 }), { p: [0, .34, 0], r: [0, .8, .4], to: globe }, 28, 18);
  torus(.215, .01, brass, { p: [0, .34, 0], r: [0, 0, .4], to: globe }, PI, 24);
  [[.22, 0x8a5bd6, .2], [.2, 0xf9c31d, -.15], [.17, 0x14833f, .3]].forEach((b, i) => rbox(.36, .065, .27, .012, mat(b[1], { r: .75 }), { p: [.55, 2.69 + .033 + i * .066, .02], r: [0, b[2], 0], to: shelf, cast: false }));
  /* a leafy plant in a clay pot */
  const plant = grp({ p: [-4.3, 0, -2.6], to: g });
  const terra = mat(0xc96f3a, { r: .85, t: 'concrete', ts: .3, tl: true });
  cyl(.31, .27, .03, terra, { p: [0, .015, 0], to: plant }, 24);
  lathe([[0, .02], [.2, .02], [.22, .04], [.29, .46], [.33, .47], [.33, .54], [.29, .54], [.27, .49], [0, .49]], terra, { to: plant, n: 28 });
  cyl(.27, .27, .02, mat(0x3a2a1c, { r: 1, t: 'dirt', ts: .2, tl: true }), { p: [0, .495, 0], to: plant, cast: false }, 20);
  foliage([[0, .98, 0, .34, 1.2], [-.17, .82, .1, .24], [.18, .8, -.06, .24], [.03, 1.26, .02, .2]], 0x2f8f4a, { density: 70, leaf: .11, seed: 8, to: plant });
  /* desk, stool, laptop, lamp */
  const wood = mat(0xa7703c, { r: .5, t: 'wood', ts: .55, tl: true, th: .6 }), woodD = mat(0x6b4423, { r: .65, t: 'wood', ts: .5, tl: true });
  rbox(1.5, .07, 1.2, .025, wood, { p: [-1.1, .535, 0], to: g });
  [[-1.75, .5], [-1.75, -.5], [-.45, .5], [-.45, -.5]].forEach(l => box(.07, .5, .07, woodD, { p: [l[0], .25, l[1]], to: g }));
  [.5, -.5].forEach(z => box(1.24, .09, .03, woodD, { p: [-1.1, .455, z], to: g })); [-1.75, -.45].forEach(x => box(.03, .09, .94, woodD, { p: [x, .455, 0], to: g }));   /* rails under the top */
  rbox(.52, .075, .02, .008, wood, { p: [-1.1, .455, .522], to: g }); sph(.017, brass, { p: [-1.1, .455, .54], to: g }, 10, 8);                                             /* a drawer */
  cyl(.24, .24, .05, mat(0x0e6b34, { r: .7, t: 'fabric', ts: 2, tl: true }), { p: [-2.25, .165, 0], to: g }, 20); cyl(.04, .04, .16, mat(C.dark, { m: .6, r: .4 }), { p: [-2.25, .08, 0], to: g }, 8);
  cyl(.2, .2, .012, mat(C.dark, { m: .6, r: .4 }), { p: [-2.25, .006, 0], to: g }, 20);
  const alu = mat(0xc9ccd2, { r: .3, m: .7, t: 'metal', tl: true });
  const lap = grp({ p: [-1.15, .575, 0], to: g });
  rbox(.42, .025, .6, .01, alu, { to: lap });
  box(.3, .004, .5, mat(0x2a2d33, { r: .6 }), { p: [-.02, .015, 0], to: lap, cast: false });
  lap.add(inst(new THREE.BoxGeometry(.024, .005, .031), mat(0x15171b, { r: .5 }), 65, (i, d) => d.position.set(.1 - Math.floor(i / 13) * .03, .0185, -.222 + (i % 13) * .037), { cast: false }));   /* keys */
  rbox(.1, .004, .17, .0015, mat(0xb4b8bf, { r: .35, m: .5 }), { p: [-.115, .0155, 0], to: lap, cast: false });                                                                              /* touch pad */
  const lid = grp({ p: [.21, .01, 0], r: [0, 0, -.33], to: lap });
  rbox(.02, .4, .6, .008, alu, { p: [0, .2, 0], to: lid });
  const scrT = ctex(320, 200, c => { c.fillStyle = '#eaf8ff'; c.fillRect(0, 0, 320, 200); c.fillStyle = '#17384a'; c.fillRect(0, 0, 320, 22); c.fillStyle = '#8fe6ff'; [10, 24, 38].forEach(x => { c.beginPath(); c.arc(x, 11, 4, 0, 7); c.fill(); });
    c.fillStyle = '#cfeefb'; c.fillRect(14, 36, 200, 44); c.fillStyle = '#7fb6cc'; [46, 58, 70].forEach((y, i) => c.fillRect(24, y, [170, 150, 96][i], 4));
    c.fillStyle = '#fff'; c.strokeStyle = '#2aa6c9'; c.lineWidth = 3; c.fillRect(14, 150, 292, 36); c.strokeRect(14, 150, 292, 36); c.fillStyle = '#17384a'; c.font = "bold 20px " + FONT_T; c.fillText('Once upon a', 26, 175); c.fillRect(150, 158, 2, 20); });
  const scr = plane(.55, .35, new THREE.MeshBasicMaterial({ map: scrT }), { p: [-.0125, .2, 0], r: [0, -PI / 2, 0], to: lid, cast: false });
  disc(.07, glow(0xf9c31d, 1.3), { p: [.012, .2, 0], r: [0, PI / 2, 0], to: lid, cast: false });
  const lamp = grp({ p: [-.6, .57, -.46], to: g });
  cyl(.11, .13, .03, mat(C.dark, { m: .6, r: .4 }), { to: lamp }, 16); lamp.add(bar([0, 0, 0], [-.08, .42, 0], .014, mat(C.dark, { m: .6, r: .4 }))); lamp.add(bar([-.08, .42, 0], [-.3, .56, .08], .014, mat(C.dark, { m: .6, r: .4 })));
  sph(.022, brass, { p: [-.08, .42, 0], to: lamp }, 10, 8);
  cone(.13, .16, mat(0x0e6b34, { r: .5 }), { p: [-.33, .55, .09], r: [0, 0, -.8], to: lamp }, 16); sph(.04, glow(0xffe4a0, 1.5), { p: [-.31, .51, .09], to: lamp, cast: false }, 10, 8);
  const lampL = new THREE.PointLight(0xffd9a0, 1.5, 6, 1.6); lampL.position.set(-.95, 1.55, .25); g.add(lampL);
  const scrL = new THREE.PointLight(0x8fe6ff, .9, 3.5, 1.6); scrL.position.set(-1.4, 1.0, 0); g.add(scrL);
  /* on the desk: a mug of pencils, a notebook, two books and the teacher's apple */
  const mug = grp({ p: [-.55, .57, .3], to: g }), china = mat(0xf4ecd2, { r: .3 });
  lathe([[0, 0], [.045, 0], [.05, .01], [.05, .1], [.044, .1], [.044, .012], [0, .012]], china, { to: mug, n: 20 }); torus(.03, .008, china, { p: [.055, .055, 0], to: mug }, TAU, 16);
  [[0xf9c31d, .2, .3], [0xd6312a, .25, 1.4], [0x2aa6c9, .15, 2.6], [0x14833f, .22, 4.2]].forEach(q => { const pc = grp({ p: [Math.cos(q[2]) * .016, .014, Math.sin(q[2]) * .016], r: [q[1] * Math.sin(q[2]), 0, -q[1] * Math.cos(q[2])], to: mug });
    cyl(.006, .006, .15, mat(q[0], { r: .6 }), { p: [0, .075, 0], to: pc, cast: false }, 6); cone(.006, .018, mat(0xe8c9a0, { r: .8 }), { p: [0, .159, 0], to: pc, cast: false }, 6); });
  const note = grp({ p: [-.93, .571, .44], r: [0, .2, 0], to: g });
  box(.3, .012, .22, mat(0x17384a, { r: .8 }), { p: [0, .006, 0], to: note, cast: false });
  plane(.285, .205, new THREE.MeshStandardMaterial({ map: ctex(256, 184, c => { c.fillStyle = '#fffdf3'; c.fillRect(0, 0, 256, 184); c.strokeStyle = '#b9d7e6'; c.lineWidth = 1.5; for (let y = 22; y < 184; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); } c.strokeStyle = '#e59a9a'; c.beginPath(); c.moveTo(128, 0); c.lineTo(128, 184); c.stroke();
    c.strokeStyle = '#27485a'; c.lineWidth = 2; const q = rng(4); for (let k = 0; k < 2; k++) for (let y = 20; y < 150; y += 16) { if (q() < .25) continue; c.beginPath(); let x = 12 + k * 128; c.moveTo(x, y); const e = x + 50 + q() * 55; while (x < e) { x += 5; c.lineTo(x, y - 3 + q() * 6); } c.stroke(); } }), roughness: .9 }), { r: [-PI / 2, 0, 0], p: [0, .0125, 0], to: note, cast: false });
  const pencil = grp({ p: [.03, .019, .03], r: [0, .7, 0], to: note }); cyl(.006, .006, .17, mat(0xf9c31d, { r: .6 }), { r: [0, 0, PI / 2], to: pencil, cast: false }, 6); cone(.006, .02, mat(0xe8c9a0, { r: .8 }), { p: [-.095, 0, 0], r: [0, 0, PI / 2], to: pencil, cast: false }, 6); cyl(.0065, .0065, .014, mat(0xf7a8c0, { r: .8 }), { p: [.09, 0, 0], r: [0, 0, PI / 2], to: pencil, cast: false }, 6);
  [[0x2aa6c9, .05], [0xd6312a, -.12]].forEach((b, i) => rbox(.27, .042, .2, .01, mat(b[0], { r: .75 }), { p: [-.63, .571 + .021 + i * .043, -.1], r: [0, b[1], 0], to: g }));
  const apple = grp({ p: [-.63, .571 + .086, -.1], to: g });
  sph(.05, mat(0xd6312a, { r: .3, t: 0 }), { p: [0, .044, 0], s: [1, .9, 1], to: apple }, 18, 12); cyl(.004, .005, .03, mat(0x5a3b22, { r: .8 }), { p: [.004, .095, 0], r: [0, 0, -.2], to: apple, cast: false }, 6);
  sph(.02, mat(0x3b9a4f, { r: .6 }), { p: [.026, .1, 0], s: [1, .25, .55], r: [0, 0, .3], to: apple, cast: false }, 10, 6);
  /* his backpack waits by the stool */
  const pack = grp({ p: [-3.6, 0, -.2], r: [-.1, .35, 0], to: g }), canvas = { r: .85, t: 'fabric', ts: 1.4, tk: 2, tl: true };
  rbox(.74, .82, .36, .12, mat(0x0c6a33, canvas), { p: [0, .42, 0], to: pack });
  rbox(.52, .34, .12, .05, mat(C.gold, canvas), { p: [0, .25, .21], to: pack });
  rbox(.5, .08, .38, .03, mat(C.greenDeep, canvas), { p: [0, .82, 0], to: pack });
  torus(.06, .014, mat(C.greenDeep, { r: .85 }), { p: [0, .88, 0], r: [0, PI / 2, 0], to: pack }, PI, 16);
  box(.44, .012, .012, mat(C.ink, { r: .5 }), { p: [0, .39, .272], to: pack, cast: false }); box(.02, .05, .012, mat(0xc9ccd2, { r: .3, m: .8 }), { p: [.2, .365, .274], to: pack, cast: false });   /* the pocket's zip */
  [1, -1].forEach(s => torus(.3, .04, mat(C.greenDeep, canvas), { p: [s * .22, .42, -.2], r: [0, PI / 2, 0], s: [1, 1.15, .6], to: pack }, PI, 20));
  /* the data center: three racks on a raised floor, each with ten machines behind a framed door */
  const racks = grp({ p: [3.7, 0, -1.2], s: [1, .84, 1], to: g });
  const led = [], steel = mat(0x14171c, { r: .38, m: .6, t: 'metal', tl: true }), chrome = mat(0xc9ccd2, { r: .25, m: .9 });
  box(4.0, .08, 1.6, mat(0x3a4048, { r: .5, m: .3, t: 'tile', ts: .46, c2: 0x2c3138 }), { p: [0, .04, 0], to: racks, cast: false });
  box(4.04, .03, 1.64, mat(0x8b9099, { r: .35, m: .7 }), { p: [0, .02, 0], to: racks, cast: false });
  const faceT = ctex(256, 640, c => { c.fillStyle = '#07090c'; c.fillRect(0, 0, 256, 640);
    for (let r = 0; r < 10; r++) { const y1 = 640 * (1 - (.0583 + .0979 * r)), y0 = y1 - 62.7;                                      /* one machine: vents above, a row of sockets for its lights below */
      c.fillStyle = '#191d24'; c.fillRect(8, y0 + 3, 240, 52); c.fillStyle = '#39404b'; c.fillRect(8, y0 + 3, 240, 1.5); c.fillStyle = '#030406'; c.fillRect(8, y0 + 53.5, 240, 1.5);
      c.fillStyle = '#07090c'; for (let x = 26; x < 188; x += 6) c.fillRect(x, y0 + 9, 3, 17);
      c.fillStyle = '#aab3bf'; c.fillRect(196, y0 + 11, 36, 12); c.fillStyle = '#191d24'; c.fillRect(200, y0 + 15, 22, 1.5); c.fillRect(200, y0 + 19, 14, 1.5);
      c.fillStyle = '#0a0c10'; for (let k = 0; k < 6; k++) c.fillRect(39 + k * 35.7 - 10, y1 - 31, 20, 17);
      c.fillStyle = '#5d6673'; [15, 241].forEach(x => { c.beginPath(); c.arc(x, y0 + 29, 2.4, 0, 7); c.fill(); }); } });
  const faceM = new THREE.MeshStandardMaterial({ map: faceT, roughness: .45, metalness: .5 });
  [-1.15, 0, 1.15].forEach((x, k) => {
    rbox(1.05, 2.7, 1.0, .05, steel, { p: [x, 1.38, 0], to: racks });
    box(.86, 2.4, .02, faceM, { p: [x, 1.38, .5], to: racks, cast: false });
    [-.46, .46].forEach(dx => box(.03, 2.5, .03, glow(0x39c8ff, 2.2), { p: [x + dx, 1.38, .51], to: racks, cast: false }));
    [[0, 1.24, .98, .035], [0, -1.24, .98, .035]].forEach(f => box(f[2], f[3], .035, steel, { p: [x + f[0], 1.38 + f[1], .51], to: racks, cast: false }));                      /* the door's top and bottom rails */
    box(.022, .46, .03, chrome, { p: [x + .4, 1.38, .535], to: racks, cast: false }); [.2, -.2].forEach(dy => box(.022, .022, .03, chrome, { p: [x + .4, 1.38 + dy, .52], to: racks, cast: false }));   /* handle */
    box(.9, .02, .7, mat(0x0a0c10, { r: .6, m: .4 }), { p: [x, 2.735, 0], to: racks, cast: false });                                                                           /* roof vent */
    for (let r = 0; r < 10; r++) { box(.8, .03, .03, mat(0x2a2f38, { m: .6, r: .4 }), { p: [x, .32 + r * .235, .51], to: racks, cast: false }); for (let c = 0; c < 6; c++) led.push([x - .3 + c * .12, .4 + r * .235, .515, k]); }
  });
  const leds = instDyn(new THREE.BoxGeometry(.05, .05, .02), new THREE.MeshBasicMaterial({ color: 0xffffff }), led.length);
  leds.upd((i, d) => d.position.set(led[i][0], led[i][1], led[i][2])); racks.add(leds);
  const lc = new THREE.Color(); led.forEach((l, i) => leds.setColorAt(i, lc.set(0x39ff88)));
  g.add(sign(['DATA CENTER'], 1.9, .28, { p: [3.7, 2.5, -.66], bg: '#0a0c10', fg: '#39c8ff', px: 512, glow: 1.2 }));
  const rackL = new THREE.PointLight(0x39c8ff, 6, 7, 1.6); rackL.position.set(3.4, 1.6, .9); g.add(rackL);
  g.add(tube([[-1.0, .03, -.7], [.2, .03, -1.3], [1.6, .03, -.8], [2.4, .03, -.75]], .035, mat(0x14171c, { r: .5 }), { n: 40 }));
  g.add(tube([[-1.02, .02, -.62], [.1, .02, -1.12], [1.5, .02, -.66], [2.4, .02, -.62]], .018, mat(0xf9c31d, { r: .5 }), { n: 40 }));          /* a thinner network cable beside it */
  box(.1, .09, .16, mat(0x14171c, { r: .5 }), { p: [-1.0, .045, -.68], to: g });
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
    id: 'w1', dur: 9.6, clock: clock(.5, [6.7, 1.45], [9.6, 1.28]), group: g, mirror: { y: 0 }, ...wk(1),
    env: ENV({ sky: [0x10202b, 0x10202b, 0x10202b], fog: [0x10202b, 30, 90], hemi: [0xbfe4ff, 0x3a3a4a, .5], key: [0xffe8c8, 1.7, -.25, .8, .7], rim: [0x39c8ff, 1.3, .8, .35, -.3], env: .2, shadow: 8, center: [0, 0, 0], bloom: .55 }),
    update(t, f) {
      cat.wear([]);
      /* seated, typing, then watching the tokens, then the big idea */
      const type = win(t, .7, 2.6, .25), aha = ss(t, 6.75, 7.05);
      const sit = { pos: [-2.25, 0, 0], face: PI / 2 - .12, bob: -.34 + (.5 + .5 * Math.sin(t * 10)) * .05 * aha, legL: [1.45, 1.5, -.15, .05], legR: [1.45, 1.5, -.15, .05], lean: [.1 - aha * .16, 0, 0], wag: 1.6 };
      const ky = (s, ph) => [-1.2 + .02 * s, .64 + Math.max(0, Math.sin(t * 17 + ph)) * .05 * type, s * .15];
      const typing = { face: PI / 2 - .12, armL: { to: ky(-1, 0), w: true, pole: [-.4, -.6, -1], thumb: [-1, .2, 0], curl: .25 }, armR: { to: ky(1, PI), w: true, pole: [-.4, -.6, 1], thumb: [1, .2, 0], curl: .25 }, head: [.2, -.1, 0], look: [0, -.4], jaw: .3, mood: -.3 };
      const watch = { face: PI / 2 - .12, armL: typing.armL, armR: typing.armR, head: [-.2, -.55, 0], look: [.2, .5], jaw: .65, mood: -.7 };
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
      /* the coat's gain for this light, measured on the picture: his lit fur reads as the official gold */
      f.coat = path(t, [[0, [1.04, 1.42, .68]], [2.7, [1.04, 1.38, .68]], [3.9, [1.06, 1.3, .69]], [6.85, [1.05, 1.3, .68]], [7.4, [.8, 1.05, .52]], [9.6, [.81, 1.08, .53]]]);
      f.pos = path(t, [[0, [-1.2, 1.3, 4.6]], [2.3, [-.9, 1.35, 4.9]], [3.5, [.75, 1.6, 8.3]], [6.6, [.6, 1.6, 8.0]], [8.2, [-.9, 1.45, 5.6]], [9.4, [-.86, 1.45, 5.5]]]); f.look = path(t, [[0, [-1.6, 1.12, 0]], [2.3, [-1.4, 1.2, 0]], [3.5, [.75, 1.6, 0]], [6.6, [.6, 1.6, 0]], [8.2, [-1.3, 1.4, 0]], [9.4, [-1.3, 1.4, 0]]]); f.fov = 37;
      f.bloom = .55 + think * .15;
    },
  };
}
