/* Week 5, The Swole Academy: the Wildcat grinds out a heavy back squat with a coach at his side, while the detector
   machine shouts "100% AI" and then has to admit the rep was 100% authentic. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, torus, eOut, eIO, eIn, eBounce, clamp, FONT_D, FONT_T, path, mesh, hsec } from '../kit.js';
import { Wildcat, CAT_S, stand, mix, ARM, jump } from '../cat.js';
import { ENV, wk, clock } from './index.js';

/* a rubber bumper plate: a thick rim, a thinner face with its weight printed round it, a steel hub */
const PG = new Map(), PT = new Map(), KG = { 0xd6312a: '25', 0x2a6fd6: '20', 0xf9c31d: '15', 0x2fae5a: '10' };
const plateTex = label => { if (!PT.has(label)) PT.set(label, ctex(256, 256, c => { c.translate(128, 128); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; [120, 62].forEach(q => { c.beginPath(); c.arc(0, 0, q, 0, TAU); c.stroke(); });
  c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `50px ${FONT_D}`; [0, PI].forEach(q => { c.save(); c.rotate(q); c.fillText(label, 0, -90); c.restore(); });
  c.font = `24px ${FONT_D}`; [PI / 2, -PI / 2].forEach(q => { c.save(); c.rotate(q); c.fillText('KG', 0, -90); c.restore(); }); })); return PT.get(label); };
function plate(r, w, col, o) {
  const g = grp(o), k = r + ',' + w;
  if (!PG.has(k)) PG.set(k, [new THREE.LatheGeometry([[.3 * r, -.36 * w], [.8 * r, -.36 * w], [.84 * r, -.5 * w], [.965 * r, -.5 * w], [r, -.4 * w], [r, .4 * w], [.965 * r, .5 * w], [.84 * r, .5 * w], [.8 * r, .36 * w], [.3 * r, .36 * w]].map(q => new THREE.Vector2(q[0], q[1])), 40), new THREE.RingGeometry(.4 * r, .79 * r, 40)]);
  mesh(PG.get(k)[0], mat(col, { r: .62, t: 'rubber', ts: .5, tl: true, tmk: 0 }), { r: [0, 0, PI / 2], to: g });
  cyl(r * .36, r * .36, w * .76, mat(0xd7dbe0, { m: .8, r: .3 }), { r: [0, 0, PI / 2], to: g, cast: false }, 20);
  const dm = new THREE.MeshStandardMaterial({ map: plateTex(KG[col] || '10'), transparent: true, depthWrite: false, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 });
  [1, -1].forEach(sd => mesh(PG.get(k)[1], dm, { p: [sd * (w * .36 + .003), 0, 0], r: [0, sd * PI / 2, 0], to: g, cast: false }));
  return g;
}
function dumbbell() {
  const g = new THREE.Group(), st = mat(0xb9bec6, { m: .9, r: .25, t: 'metal', tl: true }), rub = { r: .6, t: 'rubber', ts: .5, tl: true, tmk: 0 };
  cyl(.035, .035, .62, st, { r: [PI / 2, 0, 0], to: g }, 10);
  [-1, 1].forEach(s => { cyl(.2, .2, .1, mat(0x14833f, rub), { p: [0, 0, s * .22], r: [PI / 2, 0, 0], to: g }, 6); cyl(.16, .16, .08, mat(0xf9c31d, rub), { p: [0, 0, s * .31], r: [PI / 2, 0, 0], to: g }, 6); cyl(.06, .06, .04, st, { p: [0, 0, s * .37], r: [PI / 2, 0, 0], to: g }, 12); });
  return g;
}

const _v = new THREE.Vector3(), _w = new THREE.Vector3();

export default function w5({ cat }) {
  const g = new THREE.Group();
  /* warehouse shell: a sealed concrete floor with joints, a brick wall on a concrete footing, steel columns and a crane rail */
  plane(44, 28, mat(0x8a8c90, { r: .6, t: 'concrete', ts: 1.6 }), { r: [-PI / 2, 0, 0], p: [0, 0, 2], to: g, cast: false });
  [-10, -5, 0, 5, 10].forEach(x => box(.025, .004, 28, mat(0x55585c, { r: .9, t: 0 }), { p: [x, .001, 2], to: g, cast: false })); [-2.5, 2.5, 7.5].forEach(z => box(44, .004, .025, mat(0x55585c, { r: .9, t: 0 }), { p: [0, .001, z], to: g, cast: false }));
  box(44, 9, .5, mat(0x94492f, { r: .95, t: 'brick', c2: 0xb9a892 }), { p: [0, 4.5, -6.4], to: g, cast: false });
  box(44, .5, .6, mat(0x33373d, { r: .7, t: 'concrete', ts: .8 }), { p: [0, .25, -6.2], to: g, cast: false });
  const steelW = mat(0x2a2d33, { m: .5, r: .45, t: 'metal', tl: true });
  [-10, -5, 0, 5, 10].forEach(x => { hsec(9, .34, .3, steelW, { p: [x, 4.5, -5.98], r: [0, PI / 2, PI / 2], to: g, cast: false }); box(.5, .03, .5, steelW, { p: [x, .515, -5.98], to: g, cast: false });
    [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]].forEach(q => cyl(.022, .022, .03, mat(0x8b9099, { m: .8, r: .3 }), { p: [x + q[0], .54, -5.98 + q[1]], to: g, cast: false }, 6)); });
  hsec(44, .4, .3, steelW, { p: [0, 8.1, -5.98], to: g, cast: false });
  /* tall windows with sun pouring in: old glass, some panes cloudier than others, on stone sills */
  const glassT = ctex(256, 512, (c, w, h) => { const q = rng(41), gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff6dc'); gr.addColorStop(.6, '#ffefc4'); gr.addColorStop(1, '#f6dfae'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { c.fillStyle = `rgba(${q() < .5 ? '255,255,255' : '190,160,110'},${(.05 + q() * .2).toFixed(2)})`; c.fillRect(i * 128, j * 128, 128, 128); const g2 = c.createRadialGradient(i * 128 + 64, j * 128 + 64, 20, i * 128 + 64, j * 128 + 64, 92); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(1, 'rgba(150,120,80,.22)'); c.fillStyle = g2; c.fillRect(i * 128, j * 128, 128, 128); } });
  const glassM = new THREE.MeshBasicMaterial({ map: glassT }); glassM.color.setScalar(1.3);
  [-7.5, -2.5, 2.5, 7.5].forEach(x => {
    plane(2.6, 4.4, glassM, { p: [x, 5.0, -6.04], to: g, cast: false });
    box(2.8, .12, .16, steelW, { p: [x, 2.8, -6.05], to: g, cast: false }); box(2.8, .12, .16, steelW, { p: [x, 7.2, -6.05], to: g, cast: false });
    [-.87, 0, .87].forEach(dx => box(.07, 4.4, .16, steelW, { p: [x + dx * 1.5, 5.0, -6.05], to: g, cast: false }));
    [3.9, 5.0, 6.1].forEach(y => box(2.6, .07, .16, steelW, { p: [x, y, -6.05], to: g, cast: false }));
    box(3.0, .14, .34, mat(0xb9a892, { r: .85, t: 'concrete', ts: .6 }), { p: [x, 2.67, -6.0], to: g, cast: false });                       /* sill */
    box(3.0, .22, .2, mat(0xb9a892, { r: .85, t: 'concrete', ts: .6 }), { p: [x, 7.37, -6.07], to: g, cast: false });                      /* lintel */
    /* light shaft */
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 9), new THREE.MeshBasicMaterial({ color: 0xffe9b8, transparent: true, opacity: .045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    sh.position.set(x + .8, 2.6, -2.9); sh.rotation.set(-.85, 0, -.16); g.add(sh);
  });
  /* the sun itself: one lamp far outside, shaped by the panes, so the window pattern falls across the floor, the platform and whoever stands in it */
  { const SD = new THREE.Vector3(.35, .6, -.7).normalize(), ST = new THREE.Vector3(-1.2, 0, -.4), sun = new THREE.SpotLight(0xffdc9a, 5.5, 0, .3, .06, 0);
    sun.position.copy(ST).addScaledVector(SD, 36); sun.target.position.copy(ST); g.add(sun, sun.target);
    const pc = new THREE.PerspectiveCamera(60, 1, 6, 70), pt = new THREE.Vector3(), corner = (x, y) => { pt.set(x, y, -6.1).project(pc); return [(pt.x * .5 + .5) * 1024, (.5 - pt.y * .5) * 1024]; };
    let ang = .14; for (; ang < .7; ang += .01) { pc.fov = THREE.MathUtils.radToDeg(2 * ang); pc.position.copy(sun.position); pc.lookAt(ST); pc.updateMatrixWorld(); pc.updateProjectionMatrix(); pc.matrixWorldInverse.copy(pc.matrixWorld).invert();
      if ([[-8.8, 2.8], [8.8, 2.8], [-8.8, 7.2], [8.8, 7.2]].every(q => { pt.set(q[0], q[1], -6.1).project(pc); return Math.abs(pt.x) < .9 && Math.abs(pt.y) < .9; })) break; }
    sun.angle = ang; sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 8; sun.shadow.camera.far = 60; sun.shadow.bias = -.0008; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
    sun.map = ctex(1024, 1024, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 1024); c.filter = 'blur(1.5px)'; const q = rng(43);
      [-7.5, -2.5, 2.5, 7.5].forEach(x => { for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const x0 = x - 1.27 + i * 1.305, y0 = 2.9 + j * 1.1, P4 = [corner(x0, y0), corner(x0 + 1.235, y0), corner(x0 + 1.235, y0 + .98), corner(x0, y0 + .98)], v = Math.round(200 + q() * 55);
        c.fillStyle = `rgb(${v},${v},${v})`; c.beginPath(); P4.forEach((p4, n) => (n ? c.lineTo(p4[0], p4[1]) : c.moveTo(p4[0], p4[1]))); c.closePath(); c.fill(); } }); });
    sun.map.colorSpace = THREE.NoColorSpace; }
  /* dust drifting through the sunlight */
  const NM = 70, MR = rng(51), mo = Array.from({ length: NM }, () => [MR() * 12 - 7, .4 + MR() * 3.6, MR() * 6 - 3.5, MR(), MR()]);
  const motes = instDyn(new THREE.SphereGeometry(.012, 6, 4), glow(0xfff1cf, 1.4, { o: .55 }), NM); g.add(motes);
  g.add(sign(['SWOLE ACADEMY'], 4.6, .8, { p: [-5.6, 2.0, -6.1], bg: '#0b5a2b', fg: '#f9c31d', border: '#f9c31d', px: 1024, radius: .1 }));
  /* lifting platform: oak boards between two rubber mats, in a steel frame */
  box(3.6, .08, 2.6, mat(0xb88a52, { r: .6, t: 'wood', ts: .9, tx: true }), { p: [-1.3, .04, .2], to: g }); [-2.6, 0].forEach(x => box(1.0, .09, 2.6, mat(0x1b1c20, { r: .9, t: 'rubber', ts: .8 }), { p: [x, .045, .2], to: g, cast: false }));
  const steelK = mat(0x1b1c20, { m: .5, r: .45, t: 'metal', tl: true }), bolt = mat(0x8b9099, { m: .8, r: .3 });
  [[-1.3, -1.12, 3.66, .04], [-1.3, 1.52, 3.66, .04]].forEach(q => box(q[2], .1, q[3], steelK, { p: [q[0], .05, q[1]], to: g, cast: false })); [-3.12, .52].forEach(x => box(.04, .1, 2.68, steelK, { p: [x, .05, .2], to: g, cast: false }));
  /* the rig (its hooks are empty: the bar is on the Wildcat's back): bolted feet, a pull-up bar, safety arms; then plate tree, kettlebells, chalk */
  const rig = grp({ p: [-1.3, 0, -3.2], to: g });
  [[-1.5, -.6], [1.5, -.6], [-1.5, .6], [1.5, .6]].forEach(p => { box(.14, 3.3, .14, steelK, { p: [p[0], 1.65, p[1]], to: rig }); box(.34, .025, .34, steelK, { p: [p[0], .0125, p[1]], to: rig, cast: false });
    [[-.12, -.12], [.12, -.12], [-.12, .12], [.12, .12]].forEach(q => cyl(.018, .018, .025, bolt, { p: [p[0] + q[0], .035, p[1] + q[1]], to: rig, cast: false }, 6));
    for (let k = 0; k < 14; k++) cyl(.022, .022, .145, mat(0x08090b, { r: .8, t: 0 }), { p: [p[0], .5 + k * .19, p[1]], r: [PI / 2, 0, 0], to: rig, cast: false }, 8); });               /* the row of pin holes up each post */
  [-.6, .6].forEach(z => box(3.14, .14, .14, steelK, { p: [0, 3.25, z], to: rig })); [-1.5, 1.5].forEach(x => box(.14, .14, 1.34, steelK, { p: [x, 3.25, 0], to: rig }));
  rig.add(bar([-1.5, 3.05, .72], [1.5, 3.05, .72], .028, mat(0xb9bec6, { m: .9, r: .3 }))); [-1.5, 1.5].forEach(x => box(.1, .1, 1.3, steelK, { p: [x, .95, 0], to: rig }));
  [-1.5, 1.5].forEach(x => { box(.1, .26, .2, mat(0xf9c31d, { r: .5, m: .3 }), { p: [x, 1.3, .76], to: rig }); box(.1, .1, .1, mat(0xf9c31d, { r: .5, m: .3 }), { p: [x, 1.4, .86], to: rig }); });
  const tree = grp({ p: [3.2, 0, -4.4], to: g }); cyl(.06, .06, 1.6, steelK, { p: [0, .8, 0], to: tree }, 10); cyl(.5, .5, .06, steelK, { p: [0, .03, 0], to: tree }, 20);
  [[.5, 0xd6312a, .5], [.46, 0x2a6fd6, .85], [.4, 0xf9c31d, 1.15], [.34, 0x2fae5a, 1.4]].forEach(p => tree.add(plate(p[0], .08, p[1], { p: [.12, p[2], 0], r: [0, PI / 2, .2] })));
  const iron = mat(0x1b1c20, { r: .55, m: .3, t: 'stucco', ts: .14, tk: .35, tl: true }), bellG = new THREE.LatheGeometry([[0, 0], [.17, 0], [.2, .02], [.27, .2], [.26, .36], [.17, .5], [.1, .53], [0, .53]].map(q => new THREE.Vector2(q[0], q[1])), 22);
  [-5.2, -4.6, -4.0].forEach((x, i) => { const k = grp({ p: [x, 0, -3.6 + i * .3], s: .8 + i * .15, to: g }); mesh(bellG, iron, { to: k }); torus(.14, .04, iron, { p: [0, .6, 0], s: [1, .9, 1], to: k }, TAU, 18);
    disc(.1, mat(i === 1 ? 0xf9c31d : 0x14833f, { t: 0 }), { p: [0, .26, .272], r: [-.12, 0, 0], to: k, cast: false }); k.add(sign([['12', '16', '20'][i]], .12, .1, { p: [0, .26, .276], bg: null, fg: i === 1 ? '#1d1a16' : '#ffffff', px: 64 })); });
  const chalk = grp({ p: [-4.3, 0, -.6], to: g }); cyl(.3, .24, .5, mat(0xe9e9e4, { r: .9 }), { p: [0, .25, 0], to: chalk }, 18); cyl(.27, .27, .04, mat(0xffffff, { r: 1, t: 'stucco', ts: .2, tl: true }), { p: [0, .49, 0], to: chalk, cast: false }, 18);
  torus(.3, .02, mat(0xe9e9e4, { r: .8 }), { p: [0, .5, 0], r: [PI / 2, 0, 0], to: chalk }, TAU, 24); [[.05, .08, .4], [-.1, -.04, 1.3], [.1, -.12, 2.2]].forEach(q => rbox(.13, .07, .09, .012, mat(0xffffff, { r: 1, t: 'stucco', ts: .2, tl: true }), { p: [q[0], .535, q[1]], r: [0, q[2], .1], to: chalk }));
  disc(.6, new THREE.MeshBasicMaterial({ map: ctex(128, 128, c => { const gr = c.createRadialGradient(64, 64, 16, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false }), { r: [-PI / 2, 0, 0], p: [0, .004, 0], to: chalk, cast: false });   /* chalk dust round the bucket */
  const ply = mat(0xc79a62, { r: .75, t: 'wood', ts: .35, tl: true, th: .5 });
  const pb = grp({ p: [-5.6, 0, .9], r: [0, .5, 0], to: g }); rbox(.9, .9, .9, .03, ply, { p: [0, .45, 0], to: pb }); pb.add(sign(['24'], .6, .5, { p: [0, .5, .455], bg: null, fg: '#1d1a16', px: 128 }));
  { const s2 = sign(['20'], .6, .5, { bg: null, fg: '#1d1a16', px: 128 }); s2.position.set(.455, .5, 0); s2.rotation.y = PI / 2; pb.add(s2); [.455, -.455].forEach(z => rbox(.26, .09, .01, .004, mat(0x3a2a1c, { r: .9 }), { p: [0, .74, z], to: pb, cast: false })); }
  cyl(.045, .045, .22, mat(0x14833f, { r: .4 }), { p: [.2, 1.01, -.15], to: pb }, 12); cyl(.03, .035, .05, mat(0xffffff, { r: .5 }), { p: [.2, 1.145, -.15], to: pb, cast: false }, 10);        /* his water bottle and a towel */
  box(.5, .04, .3, mat(0xfbfdfb, { r: 1, t: 'fabric', ts: 2, tk: 3, tl: true }), { p: [-.12, .92, .1], r: [0, .3, 0], to: pb }); box(.5, .012, .05, mat(0x14833f, { r: 1 }), { p: [-.12, .942, .1], r: [0, .3, 0], to: pb, cast: false });
  [[-3.75, 1.5, .5], [-4.15, .95, 1.3]].forEach(d => { const db = dumbbell(); db.position.set(d[0], .2, d[1]); db.rotation.y = d[2]; g.add(db); });
  /* a rack of dumbbells and a stand of medicine balls along the wall */
  const rack = grp({ p: [6.2, 0, -5.3], to: g }); [-1.5, 1.5].forEach(x => { box(.08, 1.1, .08, steelK, { p: [x, .55, -.2], to: rack }); box(.08, .08, .7, steelK, { p: [x, .04, .05], to: rack }); rack.add(bar([x, 1.1, -.2], [x, .35, .4], .03, steelK)); });
  [[.42, .32], [.86, -.02]].forEach((q, row) => { [-.14, .14].forEach(dz => rack.add(bar([-1.5, q[0], q[1] + dz], [1.5, q[0], q[1] + dz], .025, mat(0xb9bec6, { m: .9, r: .3 })))); for (let i = 0; i < 5; i++) { const db = dumbbell(); db.scale.setScalar(.8 + row * .12 + i * .04); db.position.set(-1.2 + i * .6, q[0] + .19, q[1]); rack.add(db); } });
  const ballS = grp({ p: [9.0, 0, -5.2], to: g }); [-.3, .3].forEach(x => box(.06, 1.9, .06, steelK, { p: [x, .95, 0], to: ballS })); box(.8, .05, .5, steelK, { p: [0, .025, 0], to: ballS });
  [[0x14833f, .34], [0xf9c31d, .3], [0x2a6fd6, .26]].forEach((q, i) => { const y = .38 + i * .62; [-.16, .16].forEach(z => ballS.add(bar([-.3, y - q[1] * .8, z], [.3, y - q[1] * .8, z], .02, steelK)));
    sph(q[1], mat(q[0], { r: .7, t: 'stucco', ts: .1, tk: .4, tl: true }), { p: [0, y, 0], to: ballS }, 22, 16); [0, PI / 2].forEach(ry => torus(q[1] + .002, .008, mat(0x1b1c20, { r: .8 }), { p: [0, y, 0], r: [0, ry, 0], to: ballS, cast: false }, TAU, 28)); });
  /* the detector machine */
  const M = grp({ p: [2.9, 0, -.2], r: [0, -.42, 0], to: g });
  rbox(1.6, 2.1, 1.0, .1, mat(0x2f8f9a, { r: .4, m: .3, t: 'metal', tl: true }), { p: [0, 1.15, 0], to: M });
  rbox(1.7, .2, 1.1, .05, mat(0x1f6670, { r: .4, m: .3, t: 'metal', tl: true }), { p: [0, .1, 0], to: M });
  { const rv = []; for (let i = 0; i < 9; i++) { rv.push([-.7 + i * .175, 2.1], [-.7 + i * .175, .28]); } for (let j = 1; j < 10; j++) { rv.push([-.7, .28 + j * .182], [.7, .28 + j * .182]); }
    M.add(inst(new THREE.SphereGeometry(.018, 8, 6), mat(0xb9bec6, { m: .8, r: .3 }), rv.length, (i, d) => { d.position.set(rv[i][0], rv[i][1], .5); d.scale.z = .5; }, { cast: false }));
    [1, -1].forEach(sd => { for (let k = 0; k < 6; k++) box(.02, .035, .6, mat(0x10141c, { r: .5 }), { p: [sd * .805, 1.5 + k * .08, 0], to: M, cast: false }); rbox(.03, .5, .12, .01, mat(0xb9bec6, { m: .8, r: .3 }), { p: [sd * .82, .9, .2], to: M, cast: false }); });
    const hz = ctex(256, 32, (c, w, h) => { c.fillStyle = '#f5c518'; c.fillRect(0, 0, w, h); c.fillStyle = '#15171c'; for (let i = -1; i < 9; i++) { c.beginPath(); c.moveTo(i * 32, h); c.lineTo(i * 32 + 16, h); c.lineTo(i * 32 + 32, 0); c.lineTo(i * 32 + 16, 0); c.fill(); } });
    plane(1.6, .12, new THREE.MeshStandardMaterial({ map: hz, roughness: .6 }), { p: [0, .1, .556], to: M, cast: false }); }
  g.add(bar([3.3, .03, -.75], [3.7, .03, -3.0], .03, mat(0x10141c, { r: .6 }), { cast: false }), bar([3.7, .03, -3.0], [3.9, .03, -5.9], .03, mat(0x10141c, { r: .6 }), { cast: false })); box(.16, .2, .06, mat(0xe9e9e4, { r: .6 }), { p: [3.9, .75, -6.12], to: g, cast: false }); g.add(bar([3.9, .03, -5.9], [3.9, .7, -6.1], .03, mat(0x10141c, { r: .6 }), { cast: false }));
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
  const steel = mat(0xb9bec6, { m: .9, r: .25, t: 'metal', tl: true }), BAR = [0, 1.08, -.4];   /* across his shoulders, as it sits on a lifter (the banner's squat uses the same spot) */
  const bb = grp({ p: BAR });
  cyl(.03, .03, 1.24, steel, { r: [0, 0, PI / 2], to: bb }, 12);
  const wing = [-1, 1].map(s => {
    const a = grp({ p: [s * .62, 0, 0], to: bb });
    cyl(.03, .03, .6, steel, { p: [s * .3, 0, 0], r: [0, 0, PI / 2], to: a }, 12);
    const b = grp({ p: [s * .6, 0, 0], to: a });
    cyl(.046, .046, 1.0, steel, { p: [s * .5, 0, 0], r: [0, 0, PI / 2], to: b }, 14);
    cyl(.08, .08, .05, steel, { p: [s * .03, 0, 0], r: [0, 0, PI / 2], to: b }, 16);
    /* big, thick bumper plates: 60 cm across, like the ones on the banner */
    let px = .06; [[.5, .15, 0xd6312a], [.5, .15, 0xd6312a], [.5, .15, 0x2a6fd6], [.5, .15, 0xf9c31d], [.42, .12, 0x2fae5a]].forEach(pl => { b.add(plate(pl[0], pl[1], pl[2], { p: [s * (px + pl[1] / 2), 0, 0] })); px += pl[1] + .008; });
    cyl(.07, .07, .07, mat(0x33373d, { m: .6, r: .4 }), { p: [s * (px + .04), 0, 0], r: [0, 0, PI / 2], to: b }, 14);
    return { a, b, s };
  });
  const GRIP = { L: cat.wristFor('L', [.97, BAR[1], BAR[2]], [.25, -1, -.7], [-1, 0, 0]), R: cat.wristFor('R', [-.97, BAR[1], BAR[2]], [-.25, -1, -.7], [1, 0, 0]) };

  /* the coach: a second Wildcat in a white coach's top and a cap, with a whistle and a clipboard */
  const coach = new Wildcat({ quality: 'film', build: 'athlete', sweater: 0xf3efe2, sheen: 0xffffff, rib: ['#0d6330', '#064a22', '#12793b'], ribHem: ['#e6e1d0', '#c9c2ad', '#f6f2e6'], chest: 'COACH', chestFg: '#0e6b34', chestInk: '#f3efe2', chestSize: 340 });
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
    id: 'w5', dur: 10.8, clock: clock(.5, [10.8, 1.25]), group: g, cats: [coach], ...wk(5),
    env: ENV({ sky: [0x8a8c90, 0x8a8c90, 0x8a8c90], fog: [0x8a7a66, 40, 120], hemi: [0xfff2dc, 0x7a6a55, .5], key: [0xffeed2, 1.8, -.35, .75, .65], rim: [0xffe2a8, .55, .35, .6, -.7], env: .25, shadow: 9, center: [0, 0, 0], bloom: .18, coat: [.96, 1.51, .63] }),      /* coat: the gain that makes both Wildcats' lit fur read as the official gold in this light */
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
        jaw: lerp(lerp(.4, .1, strain) + gasp * .5, 1, up), mood: lerp(lerp(-.2, .8, ss(t, 1.2, 2.6)), -1, up), blink: strain * .58 * (1 - gasp), look: [lookK * .5, .1 * strain], wag: 1 - strain * .7 });
      /* the bar bends under the load, bounces at the bottom and rings at lockout */
      const whip = .05 * Math.exp(-Math.max(0, t - 2.66) * 4) * Math.sin((t - 2.66) * 22) * (t > 2.66 ? 1 : 0) + .04 * Math.exp(-Math.max(0, t - 6.56) * 4.5) * Math.sin((t - 6.56) * 24) * (t > 6.56 ? 1 : 0);
      const bend = .045 + .03 * clamp(sq) + whip + Math.sin(t * 37) * .006 * strain;
      wing.forEach(w => { w.a.rotation.z = -w.s * bend * .5; w.b.rotation.z = -w.s * bend * .5; });
      /* ---- the coach ---- */
      const turn = ss(t, 3.42, 3.78) * (1 - ss(t, 4.5, 4.9)), cheerK = ss(t, 6.55, 6.75) * (1 - ss(t, 7.75, 8.1)), proud = ss(t, 7.8, 8.2);
      const scoopT = t * 9.5 + (t > 5.5 ? (t - 5.5) * (t - 5.5) * 3 : 0), scoop = .5 - .5 * Math.cos(scoopT), urge = (ss(t, 2.75, 3.0) * (1 - ss(t, 3.35, 3.5)) + ss(t, 4.8, 5.0)) * (1 - ss(t, 6.5, 6.6));
      const J = jump(t, 6.62, { h: .2, period: .6, k: cheerK });
      const hold = { to: [.74, .8, .1], pole: [1, -.2, -.9], thumb: [-1, 0, .15], curl: 1 };
      let p = { ...stand(t), lean: [.1, 0, 0], armL: hold, armR: ARM.hip(-1), head: [.05 + .12 * ss(t, 1.6, 2.6), -.12, 0], jaw: .7 + Math.sin(t * 11) * .15, mood: -.6 };
      const down = ss(t, 1.3, 1.6) * (1 - ss(t, 2.7, 2.9));
      if (down > 0) p = mix(p, { ...p, bob: -.05 * ss(t, 1.5, 2.6), armR: { to: [-.42, lerp(1.4, .78, ss(t, 1.5, 2.6)), .72], pole: [-1, -.4, -.5], thumb: [1, 0, .3], curl: .1 } }, down);
      if (urge > 0) p = mix(p, { ...p, bob: -.07 * (1 - scoop), lean: [.16, 0, 0], armR: { to: [-.5, .8 + .62 * scoop, .66 + .08 * Math.sin(scoopT)], pole: [-1, -.6, -.4], thumb: [-1, .2, .4], curl: .15 }, head: [.12 - .1 * scoop, -.12, 0], jaw: .75 + .25 * scoop, mood: -.3 }, urge);
      /* he turns and shakes the clipboard at the machine */
      if (turn > 0) p = mix(p, { ...stand(t), lean: [-.04, 0, 0], armR: ARM.hip(-1), armL: { to: [1.0 + Math.sin(t * 17) * .09, 1.75 + Math.cos(t * 17) * .05, .55], pole: [1, -.8, -.3], thumb: [-.25, 1, .1], curl: 1 }, head: [0, .5 + Math.sin(t * 13) * .16, 0], jaw: .6 + Math.sin(t * 17) * .2, mood: .45 }, turn);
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
      motes.upd((i, d) => { const q = mo[i], k = t * (.05 + q[3] * .06); d.position.set(q[0] + Math.sin(k * 3 + q[4] * 9) * .3, q[1] + Math.sin(k * 2 + q[3] * 7) * .25 - ((k * .4) % 1) * .3, q[2] + Math.cos(k * 2.3 + q[4] * 5) * .3); d.scale.setScalar(.6 + q[4]); });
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
