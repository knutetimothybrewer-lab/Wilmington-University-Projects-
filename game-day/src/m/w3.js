/* Week 3, BUILDING MATERIALS, rep by rep: a heavy back squat in an old weight room.
   The bar sits across his upper back, both paws locked round it, and bends under a big stack of bumper plates; every plate is
   seated on the sleeve and follows the bend (the bar is bent vertex by vertex and each plate is placed and tilted on the curve).
   Shots: a camera fixed to the bar as he grips it and sinks into the hole, a low hero angle that freezes him at the bottom and
   follows him up in slow motion while his teammates yell, then the mirror: he glances at the wall mirror and his reflection is
   him in cap and gown (the reflection is a second Wildcat in a graduation gown, drawn only into the mirror). */
import { THREE, PI, TAU, clamp, lerp, seg, ss, v3, mat, glow, mesh, box, cyl, sph, plane, grp, bar, rng } from '../kit.js';
import { lockArm, torsoPoint, torsoDir, monoRamp } from './rig.js';
import { burst, hr } from '../fx.js';
import { textTex, logTex, GOLD } from './common.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { crewAt } from './crew.js';
import { STATS } from './buddy.js';

const S = .6;                                    /* cat units to metres */
/* where the bar's middle sits, in his torso space: low on his traps behind the neck, below the tops of his shoulders and
   behind them, so from the front it disappears behind his shoulders the way it does on a lifter */
const BAR_AT = [0, 1.08, -.4];
const GRIP = .66, HB = .7, SLEEVE = [.8, 1.42], END = 1.44;   /* metres from the bar's middle: paws, where the bend starts, the sleeves, the ends */

/* a bumper plate, axis along X: rubber body with a rounded rim and a recessed face, steel hub, a coloured band */
function plate(r, th, band) {
  const g = new THREE.Group(), h = th / 2;
  const prof = [[.026, -h - .003], [.064, -h - .003], [.07, -h + .004], [r * .74, -h + .004], [r * .78, -h], [r - .007, -h], [r, -h + .007], [r, h - .007], [r - .007, h], [r * .78, h], [r * .74, h - .004], [.07, h - .004], [.064, h + .003], [.026, h + .003], [.026, -h - .003]];
  const body = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 64); body.rotateZ(-PI / 2);
  mesh(body, mat(0x141517, { r: .62, t: 'bumper', ts: .5 }), { to: g, cast: true });
  const hub = new THREE.LatheGeometry([[.0262, -h - .0035], [.066, -h - .0035], [.066, h + .0035], [.0262, h + .0035], [.0262, -h - .0035]].map(p => new THREE.Vector2(p[0], p[1])), 40); hub.rotateZ(-PI / 2);
  mesh(hub, mat(0xc9ccd1, { m: .95, r: .22 }), { to: g });
  if (band) [-1, 1].forEach(sd => { const b = new THREE.RingGeometry(r * .8, r * .86, 64); b.rotateY(sd * PI / 2); mesh(b, mat(band, { r: .5 }), { p: [sd * (h + .0006), 0, 0], to: g, cast: false }); });
  return g;
}

export function week3(C, O, W) {
  const { cat, fx } = C, g = C.set(O), L = (x, y, z) => [O.x + x, O.y + y, O.z + z];
  const FLOOR = .045;
  /* ---- the room ---- */
  plane(40, 40, mat(0x1b1d20, { r: .88, t: 'rubber', ts: 1.2 }), { r: [-PI / 2, 0, 0], to: g });
  box(2.8, .04, 2.8, mat(0x121315, { r: .9, t: 'rubber', ts: .8 }), { p: [0, .02, 0], to: g });
  box(1.25, .046, 2.8, mat(0x8b6a43, { r: .5, t: 'wood', ts: .45 }), { p: [0, .023, 0], to: g });
  /* power rack behind him: four uprights with hole rows, J-hooks, safety arms */
  const steel = mat(0x1b1c1f, { r: .42, m: .65, t: 'metal' }), holeM = mat(0x050506, { r: .9 });
  [[-.68, -.6], [.68, -.6], [-.68, -1.45], [.68, -1.45]].forEach(([x, z]) => {
    box(.075, 2.4, .075, steel, { p: [x, 1.2, z], to: g, cast: true });
    for (let k = 0; k < 34; k++) box(.024, .024, .002, holeM, { p: [x, .35 + k * .057, z + .0385], to: g });
  });
  [-.6, -1.45].forEach(z => box(1.44, .075, .075, steel, { p: [0, 2.38, z], to: g, cast: true }));
  [-.68, .68].forEach(x => { box(.075, .075, .92, steel, { p: [x, 2.38, -1.02], to: g }); box(.05, .05, .9, steel, { p: [x, .62, -1.02], to: g, cast: true }); box(.06, .14, .09, steel, { p: [x, 1.42, -.53], to: g, cast: true }); });
  /* walls: painted block with the green and gold band, NO SHORTCUTS stencilled across */
  const wallM = mat(0x2c3034, { r: .9, t: 'block', ts: .9, c2: 0x1e2124 });
  plane(30, 8, wallM, { p: [0, 4, -4], to: g });
  plane(30, 8, wallM, { p: [-6, 4, 0], r: [0, PI / 2, 0], to: g });
  plane(30, .5, mat(0x0b5a31, { r: .8, t: 'block', ts: .9, c2: 0x083f23 }), { p: [0, 1.55, -3.99], to: g });
  plane(30, .1, mat(0xd9a51c, { r: .7, t: 'block', ts: .9, c2: 0xa07812 }), { p: [0, 1.25, -3.99], to: g });
  const sten = textTex(['NO SHORTCUTS'], 2048, 380, { bg: null, fg: '#e2b324', wear: 31 });
  plane(9, 1.67, new THREE.MeshStandardMaterial({ map: sten, transparent: true, alphaTest: .35, roughness: .8 }), { p: [0, 3.0, -3.985], to: g });
  plane(30, 30, mat(0x101113, { r: 1 }), { p: [0, 4.6, 0], r: [PI / 2, 0, 0], to: g });
  for (let z = -3.5; z < 6; z += 1.6) box(30, .22, .14, mat(0x1a1b1e, { r: .8, m: .3 }), { p: [0, 4.4, z], to: g });
  /* the mirror wall on his left, and the training log chalked up beside the stencil */
  const MX = 2.32;
  plane(6, 4.6, wallM, { p: [MX + .01, 2.3, -1.2], r: [0, -PI / 2, 0], to: g });
  const mirror = new Reflector(new THREE.PlaneGeometry(2.7, 1.95), { textureWidth: 1280, textureHeight: 924, color: 0xc9cdd1, multisample: 4, clipBias: .002 });
  mirror.position.set(MX - .005, 1.3, -.15); mirror.rotation.y = -PI / 2; mirror.userData.noAO = true; g.add(mirror);
  [[0, .99, 2.78, .045], [0, -.99, 2.78, .045]].forEach(([z, y, w, h]) => box(.03, h, w, mat(0x9aa0a6, { m: .9, r: .25 }), { p: [MX - .02, 1.3 + y, -.15 + z], to: g }));
  [-1.37, 1.37].forEach(z => box(.03, 2.03, .045, mat(0x9aa0a6, { m: .9, r: .25 }), { p: [MX - .02, 1.3, -.15 + z], to: g }));
  const cb = grp({ p: [-3.6, 1.72, -3.97], to: g });
  box(1.25, .95, .04, mat(0x3b2a1c, { r: .6, t: 'wood' }), { to: cb });
  plane(1.16, .87, new THREE.MeshStandardMaterial({ map: logTex(2, { chalk: true }), roughness: .85 }), { p: [0, 0, .021], to: cb });
  /* plate tree, dumbbell rack, chalk bowl on its stand */
  const R = rng(33);
  const tree = grp({ p: [-2.6, 0, -1.7], r: [0, .4, 0], to: g }); cyl(.03, .03, 1.3, steel, { p: [0, .65, 0], to: tree, cast: true });
  [[.35, .2], [.75, -.2], [1.1, .2]].forEach(([y, dz], k) => { bar([0, y, 0], [.3, y + .04, dz], .018, steel, { to: tree }); for (let i = 0; i < 3 - (k === 2 ? 1 : 0); i++) { const p = plate(.225, .062, k ? 0x0b6b3a : 0xd9a51c); p.position.set(.14 + i * .066, y + .02, dz * .5); p.rotation.y = Math.atan2(-dz, .3); tree.add(p); } });
  const rack = grp({ p: [2.7, 0, -2.6], r: [0, -.35, 0], to: g });
  [.42, .82].forEach(y => box(2.4, .04, .42, steel, { p: [0, y, 0], r: [-.18, 0, 0], to: rack, cast: true }));
  [-1.15, 1.15].forEach(x => box(.06, .9, .4, steel, { p: [x, .45, 0], to: rack }));
  for (let i = 0; i < 12; i++) { const x = -1.0 + (i % 6) * .4, y = i < 6 ? .5 : .9, s = .07 + (i % 6) * .008, dm = grp({ p: [x, y, 0], to: rack }); [-1, 1].forEach(sd => cyl(s, s, .09, mat(0x1d1e21, { r: .5, m: .4 }), { p: [0, 0, sd * .1], r: [PI / 2, 0, 0], to: dm, cast: true }, 6)); cyl(.018, .018, .14, mat(0xb8bcc2, { m: .9, r: .3, t: 'knurl' }), { r: [PI / 2, 0, 0], to: dm }, 10); }
  const bowl = grp({ p: [-1.75, 0, .95], to: g }); cyl(.04, .07, .78, steel, { p: [0, .39, 0], to: bowl, cast: true }); cyl(.21, .15, .16, mat(0x2a2b2e, { r: .5, m: .5 }), { p: [0, .86, 0], to: bowl, cast: true }, 28);
  cyl(.19, .19, .02, mat(0xf2efe8, { r: 1, t: 'chalk', ts: .3 }), { p: [0, .93, 0], to: bowl }, 28);
  /* hanging industrial lamps over the platform */
  const LAMPS = [[-1.6, 3.15, .2], [0, 3.25, -.4], [1.6, 3.15, .2]];
  LAMPS.forEach(([x, y, z]) => {
    g.add(bar([x, 4.4, z], [x, y + .2, z], .008, mat(0x111111)));
    mesh(new THREE.ConeGeometry(.34, .26, 32, 1, true), mat(0x2b3a34, { m: .6, r: .35, side: THREE.DoubleSide }), { p: [x, y + .1, z], to: g, cast: false });
    sph(.085, glow(0xffe2b0, 9), { p: [x, y - .02, z], to: g, cast: false });
  });

  /* ---- the barbell, in metres: shaft with knurling, collars, sleeves, and per side five big bumpers and two change plates ---- */
  const BB = C.prop(new THREE.Group());
  const seg64 = 96, shaftG = new THREE.CylinderGeometry(.0158, .0158, HB * 2 + .1, 18, seg64); shaftG.rotateZ(PI / 2);
  const shaft = mesh(shaftG, mat(0xb4b8be, { m: .95, r: .34, t: 'knurl' }), { to: BB, cast: true });
  const slvProf = [[0, END], [.022, END], [.026, END - .004], [.026, SLEEVE[0]], [.037, SLEEVE[0] - .002], [.037, SLEEVE[0] - .032], [.017, SLEEVE[0] - .034], [.017, HB - .05]];
  const sleeves = [-1, 1].map(sd => { const p = new THREE.LatheGeometry(slvProf.map(q => new THREE.Vector2(q[0], q[1])), 32); p.rotateZ(-sd * PI / 2); return mesh(p, mat(0xd2d6db, { m: 1, r: .16 }), { to: BB, cast: true }); });
  const bend = [shaft, ...sleeves].map(m => ({ m, base: m.geometry.attributes.position.array.slice(), nb: m.geometry.attributes.normal.array.slice() }));
  const LOAD = [[.31, .096, 0xd9a51c], [.31, .096, 0xd9a51c], [.31, .096, 0xd9a51c], [.31, .082, 0x0b8a4f], [.31, .082, 0x0b8a4f], [.18, .045, 0], [.14, .034, 0]];
  const plates = [];
  [-1, 1].forEach(sd => { let x = SLEEVE[0] + .006; LOAD.forEach(([r, th, band], i) => { const p = plate(r, th, band); x += th / 2; p.userData.s = x; p.userData.sd = sd; p.rotation.x = hr(i, sd + 3) * TAU; BB.add(p); plates.push(p); x += th / 2 + .002; });
    const clamp1 = cyl(.04, .04, .03, mat(0x1b1c1f, { r: .5, m: .5 }), { r: [0, 0, PI / 2], to: BB, cast: true }, 24); clamp1.userData.s = x + .016; clamp1.userData.sd = sd; plates.push(clamp1); });
  /* the bend: nothing between the paws, then a cantilever curve out to the ends; k = droop at the very end (metres) */
  const fN = s => { const u = clamp((s - HB) / (END - HB)); return u * u * (3 - u) / 2; };
  const fD = s => { const u = clamp((s - HB) / (END - HB)); return 3 * u * (2 - u) / 2 / (END - HB); };
  function bendBar(k) {
    for (const b of bend) {
      const P = b.m.geometry.attributes.position, N = b.m.geometry.attributes.normal, B = b.base, NB = b.nb;
      for (let i = 0; i < P.count; i++) {
        const x = B[i * 3], y = B[i * 3 + 1], s = Math.abs(x), a = -Math.sign(x) * Math.atan(k * fD(s)), c = Math.cos(a), sn = Math.sin(a);
        P.array[i * 3] = x - y * sn; P.array[i * 3 + 1] = -k * fN(s) + y * c;
        const nx = NB[i * 3], ny = NB[i * 3 + 1]; N.array[i * 3] = nx * c - ny * sn; N.array[i * 3 + 1] = nx * sn + ny * c;
      }
      P.needsUpdate = N.needsUpdate = true;
    }
    plates.forEach(p => { const s = p.userData.s, sd = p.userData.sd; p.position.set(sd * s, -k * fN(s), 0); p.rotation.z = -sd * Math.atan(k * fD(s)); });
  }

  /* ---- the reflection: the coach's Wildcat dressed as him at graduation (black gown with a gold stole, cap, diploma), shown only in
     the mirror. The gown is a pleated robe open down the front; the bell sleeves ride on the arms. A glint sweeps the glass as it changes. ---- */
  const twin = C.coach;
  const pleat = (geo, folds, amp) => {          /* push each point out along its spoke: soft folds that grow toward the hem */
    const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ph = Math.atan2(x, z), f = 1 + amp(y) * (.7 * Math.sin(ph * folds) + .3 * Math.sin(ph * folds * 2.3 + 1.7));
      P.setXYZ(i, x * f, y, z * f);
    }
    geo.computeVertexNormals(); return geo;
  };
  const gown = C.extra(new THREE.Group()); twin.torso.add(gown);
  const gownM = new THREE.MeshPhysicalMaterial({ color: 0x141518, roughness: .6, sheen: 1, sheenRoughness: .42, sheenColor: new THREE.Color(0x6a7382), side: THREE.DoubleSide });
  const gp = [[.97, -.62], [1.0, -.6], [.97, -.3], [.93, 0], [.93, .3], [.98, .55], [1.01, .76], [.96, .95], [.75, 1.12], [.46, 1.21], [.36, 1.24]];
  const GAP = .34;
  mesh(pleat(new THREE.LatheGeometry(gp.map(q => new THREE.Vector2(q[0], q[1])), 96, GAP / 2, TAU - GAP), 26, y => .045 * ss(y, .62, -.6)), gownM, { s: [1, 1, .74], to: gown, cast: true });
  const stoleM = new THREE.MeshPhysicalMaterial({ color: 0xf2b21c, roughness: .34, sheen: .6, sheenColor: new THREE.Color(0xfff0b0) });
  [-1, 1].forEach(sd => { box(.17, 1.36, .02, stoleM, { p: [sd * .2, .44, .745], r: [-.07, 0, sd * .04], to: gown }); box(.17, .03, .021, mat(0x0a6b40, { r: .5 }), { p: [sd * .2, -.17, .70], r: [-.07, 0, sd * .04], to: gown }); });
  const sleeve = (r0, r1, h) => pleat(new THREE.CylinderGeometry(r0, r1, h, 40, 6, true), 9, y => .07 * ss(y, h / 2, -h / 2));
  const gownArms = ["L", "R"].map(k => { const a = twin.arm[k], o = C.extra(new THREE.Group()); a.sh.add(o);
    mesh(sleeve(.23, .29, .6), gownM, { p: [0, -.26, 0], to: o });
    const b = C.extra(new THREE.Group()); a.el.add(b); mesh(sleeve(.27, .44, .44), gownM, { p: [0, -.19, 0], to: b }); return [o, b]; }).flat();
  /* the cap goes black to match the gown (its own copies of the materials) */
  twin.acc.gradcap.traverse(o => { if (o.isMesh && o.material.color) { const c = o.material.color; if (c.g > c.r * 1.2) { o.material = o.material.clone(); o.material.color.set(0x16171a); } } });
  const diploma = C.extra(new THREE.Group()); C.scene.add(diploma);
  cyl(.034, .034, .3, mat(0xf4efe2, { r: .7 }), { r: [PI / 2, 0, 0], to: diploma }, 20);
  cyl(.036, .036, .04, mat(0xd9a51c, { r: .3, m: .6 }), { r: [PI / 2, 0, 0], to: diploma }, 20);
  /* a glint of light sweeping the glass (a soft slanted band, bright enough to bloom), which covers the change */
  const gTex = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d');
    x.translate(512, 128); x.transform(1, 0, -.55, 1, 0, 0);
    [[110, .26], [22, .9]].forEach(([w, al]) => { const gr = x.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, `rgba(255,255,255,${al})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(-w, -140, 2 * w, 280); });
    x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(150, -140, 7, 280);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; })();
  const glint = mesh(new THREE.PlaneGeometry(2.7, 1.95), new THREE.MeshBasicMaterial({ map: gTex, color: new THREE.Color(1.6, 1.5, 1.3), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
    { p: [MX - .012, 1.3, -.15], r: [0, -PI / 2, 0], to: g });
  glint.userData.noAO = true;
  let mirrorOn = false;
  const rob = mirror.onBeforeRender;
  mirror.onBeforeRender = function (...args) {
    const gv = glint.visible; glint.visible = false;
    if (!mirrorOn) { rob.apply(this, args); glint.visible = gv; return; }
    const vis = [cat.root.visible, twin.root.visible, BB.visible];
    cat.root.visible = false; twin.root.visible = true; BB.visible = false; [gown, ...gownArms, diploma].forEach(o => { o.visible = true; });
    rob.apply(this, args);
    [cat.root.visible, twin.root.visible, BB.visible] = vis; [gown, ...gownArms, diploma].forEach(o => { o.visible = false; }); glint.visible = gv;
  };

  /* ---- the lift (action time a, seconds into the week) ---- */
  const depth = a => {
    if (a < .35) return 0;
    if (a < 1.25) { const x = (a - .35) / .9; return x * x * (3 - 2 * x) * (.6 + .4 * x); }
    if (a < 1.42) return 1 + .025 * Math.sin(PI * (a - 1.25) / .17);
    if (a < 2.08) { const x = (a - 1.42) / .66, e = x < .45 ? x * 1.25 : .5625 + (x - .45) * .7 + ss(x, .75, 1) * .0675; return 1 - ss(clamp(e), 0, 1); }
    return 0;
  };
  /* the bar's droop rings like a spring when the load speeds up or slows down (worked out from the start of the week, so any moment is the same every time) */
  const whip = a => {
    const dt = 1 / 240, K0 = .052, w = TAU * 3.2, z = .11; let y = K0, v = 0;
    const hgt = x => -.46 * depth(x);
    for (let s = 0; s < a; s += dt) {
      const acc = (hgt(s + dt) - 2 * hgt(s) + hgt(s - dt)) / (dt * dt), goal = K0 * (1 + clamp(acc, -6, 12) / 9.8);
      v += (-(w * w) * (y - goal) - 2 * z * w * v) * dt; y += v * dt;
    }
    return clamp(y, .01, .16);
  };
  const tmp = v3(), ax = v3();
  function act(a, t) {
    const d = depth(a), back = .17 * d;
    const foot = s => [s * .4, .16, .1 + back / S, .36, .52];
    const look = ss(a, 2.4, 2.75), puff = a > 2.08 ? .5 + .2 * Math.sin(t * 7) : 0;
    cat.wear(['headband']);
    const P = { bob: -.45 * d + Math.sin(t * 2.4) * .006 * (1 - d), lean: [.06 + .58 * d, 0, 0], head: [-.06 - .36 * d + .06 * look, .78 * look, -.05 * look], footL: foot(1), footR: foot(-1),
      look: [.6 * look, 0], jaw: a < .35 ? .18 : a < 1.18 ? .32 : a < 2.0 ? 1 : lerp(puff, .12, ss(a, 3.0, 3.3)), mood: lerp(1, .35, ss(a, 3.0, 3.4)), t, pos: L(0, FLOOR, -back), face: 0 };
    cat.pose({ ...P, armL: { to: [.9, 1.2, -.1], t: true }, armR: { to: [-.9, 1.2, -.1], t: true } });
    cat.root.scale.setScalar(S); cat.root.updateMatrixWorld(true);          /* no squash: the paws are planted */
    /* his reflection, posed where he stands (the mirror draws it), proud in cap and gown with the diploma */
    mirrorOn = a > 2.95;
    const gk = seg(a, 2.8, 3.1);
    glint.visible = gk > 0 && gk < 1; glint.material.opacity = Math.sin(PI * gk) ** .7; gTex.offset.x = lerp(-.62, .62, gk);
    if (mirrorOn) {
      const rz = ss(a, 3.0, 3.35);
      twin.wear(['gradcap'], 0x111214);
      twin.pose({ ...P, face: .5, lean: [-.04, 0, 0], head: [-.08 - .05 * rz, .78, -.04], look: [0, 0], jaw: lerp(.22, .55, ss(a, 3.05, 3.35)), mood: -.75,
        armR: { to: [lerp(-.5, -.96, rz), lerp(1.5, 2.2, rz), lerp(.62, .3, rz)], pole: [-1, -.5, -.4], thumb: [.25, .95, .3], curl: 1 },
        armL: { to: [.7, .98, -.04], pole: [1, -.1, -.5], thumb: [0, .3, 1], curl: 1 } });
      twin.root.scale.setScalar(S); twin.root.updateMatrixWorld(true);
      twin.hold('R', diploma); diploma.rotateX(PI / 2);
    }
    /* the bar rides on his upper back, square to his shoulders */
    BB.visible = true;
    torsoPoint(cat, BAR_AT, BB.position); cat.torso.getWorldQuaternion(BB.quaternion);
    BB.updateMatrixWorld(true);
    const k = whip(a); bendBar(k);
    /* both paws locked round the bar, thumbs toward the middle, elbows pulled down and back so they sit behind the bar (as a
       coach would cue it), never forward under it. The left paw re-grips first, in a puff of chalk */
    ax.set(1, 0, 0).applyQuaternion(BB.quaternion);
    const reg = ss(a, .02, .2), lift = (1 - reg) * .07;
    const pL = BB.localToWorld(tmp.set(GRIP, 0, 0)).clone().addScaledVector(torsoDir(cat, [0, 1, -.2]), lift), pR = BB.localToWorld(v3(-GRIP, 0, 0));
    lockArm(cat, 'L', pL, torsoDir(cat, [.12, -.9, -2]), ax.clone().negate(), lerp(.15, 1, reg));
    lockArm(cat, 'R', pR, torsoDir(cat, [-.12, -.9, -2]), ax.clone(), 1);
    /* chalk: a burst as the paw clamps on, a fall of fine dust when the bar rings at the top, and motes drifting in the lamp light */
    const gp = cat.gripPos('L');
    burst(fx.dust, a, .2, [gp.x, gp.y, gp.z], 46, 301, { dir: [0, .3, .2], spread: 1, speed: [.25, .9], drag: 3.2, grav: -.05, life: [.9, 1.9], size: [.04, .22], alpha: .34, color: [.98, .96, .92], fadeIn: .03 });
    [GRIP, -GRIP].forEach((x, j) => burst(fx.dust, a, 2.06, BB.localToWorld(v3(x, .02, 0)).toArray(), 18, 320 + j, { dir: [0, -.3, 0], spread: .8, speed: [.05, .3], drag: 2, grav: .25, life: [.8, 1.6], size: [.03, .14], alpha: .25, color: [.98, .96, .92] }));
    for (let i = 0; i < 70; i++) {
      const a0 = hr(i, 1) * TAU, rr = .4 + hr(i, 2) * 2.4, yy = .5 + hr(i, 3) * 2.8 + Math.sin(t * .3 + i) * .1;
      fx.glints.add(O.x + Math.cos(a0) * rr + Math.sin(t * .21 + i * 2) * .15, O.y + yy, O.z + Math.sin(a0) * rr * .6 + .2, .006 + hr(i, 4) * .008, [1, .9, .7], .35 * (.4 + .6 * Math.sin(t * 1.3 + i * 5) ** 2));
    }
    /* sweat flicked off his head as the bar rings at the lockout */
    const hp = cat.head.getWorldPosition(v3()).add(v3(0, .18, 0));
    burst(fx.drops, a, 2.04, hp.toArray(), 16, 340, { dir: [0, .8, .1], spread: .9, speed: [1.2, 2.6], drag: .4, grav: 9.8, life: [.35, .6], size: [.008, .011], alpha: .9, color: [.85, .92, 1], streak: 1 / 120 });
    /* teammates around the platform yelling him up; the AI coach logs the rep */
    const mid = [O.x, O.y + 1.1, O.z], up = a > 2.05 ? 'up' : null;
    const [m1, m2, m3] = C.mates;
    m1.wear([]); crewAt(m1, [O.x - 1.85, O.y, O.z + .55], mid, up || 'urge', t, .1);
    m2.wear(['headband'], 0xffffff); crewAt(m2, [O.x - 1.3, O.y, O.z - 2.15], mid, up || 'pump', t, .35, { scale: .95 });
    m3.wear([]); crewAt(m3, [O.x - 2.45, O.y, O.z - .75], mid, up || 'clap', t, .6, { scale: .97 });
    if (a > 1.1 && a < 2.22) C.buddy.show({ at: [O.x - .78, O.y + 1.52, O.z + 1.2], face: mid, cam: C.camera, stat: STATS[3], k: ss(a, 1.24, 1.5), count: ss(a, 1.3, 2.0), t, side: 1, size: .95, off: [.3, -.1] });
    return { focusAt: cat.root.position, bar: BB, k };
  }

  return {
    g, act,
    /* the speed ramp: it freezes at the bottom of the squat, snaps back, slow motion up out of the hole, then real time at the mirror */
    ramp: monoRamp([[0, 0], [1.0, 1.2], [1.28, 1.235], [1.4, 1.34], [1.95, 1.78], [2.15, 2.08], [2.4, 2.3], [3.9, 3.8]]),
    look: { top: 0x101113, mid: 0x141518, hor: 0x16171a, sun: [0, -1, 0], sunK: 0, fog: [0x17181a, .05], exp: 1.08, env: .55,
      key: [0xfff0dc, 2.6, [-.25, 1, .25]], rim: [0xffd2a8, 2.4, [.35, .55, -.75]], fill: [0x7f9ac8, .35, [.6, .3, .7]], hemi: [0xffe2c0, 0x121212, .3], gain: [1.06, 1.55, 1.06],
      pts: [[0xffd6a0, 5, LAMPS[0], 9], [0xffdcae, 6.5, LAMPS[1], 9], [0xffd6a0, 5, LAMPS[2], 9]], shadow: 3.5 },
    envAt: [0, 1.5, 1.2],
    post: { bloom: .5, bloomT: .9, ao: .9, dof: .35, grain: .03, vig: .4, sat: 1.05, con: .16, flare: 0 },
    shots: [
      /* a camera fixed to the bar, off its left end and a little in front: the plates fill one side of the frame, the paw clamps on
         in a puff of chalk, and the room rises behind as he sinks (focus moves from the paw to his face) */
      { a: 0, cam(u, a, I) {
        const B = I.bar, p = B.localToWorld(v3(1.32, .3, .78)), l = B.localToWorld(v3(.22, .06, .02));
        const f = lerp(B.localToWorld(v3(GRIP, 0, 0)).distanceTo(p), cat.head.getWorldPosition(v3()).distanceTo(p), ss(u, .5, 1.0));
        return { pos: [p.x - O.x, p.y - O.y, p.z - O.z], look: [l.x - O.x, l.y - O.y, l.z - O.z], fov: 46, focus: f, dof: .55, hand: .002 };
      } },
      /* low hero angle from the front right: frozen at the bottom, then he drives the bar out of the hole in slow motion, it rings at the top */
      { a: 1.2, cam(u) {
        const k = ss(u, 0, 1.2);
        return { pos: [lerp(1.9, 1.55, k), lerp(.28, .36, k), lerp(2.75, 2.3, k)], look: [0, lerp(.82, 1.05, k), .1], fov: 34, dof: .3, hand: .004, shake: u > .95 && u < 1.2 ? (1 - seg(u, .95, 1.2)) * .7 : 0 };
      } },
      /* the mirror: across him to the wall mirror as he glances at it; the reflection looks back in cap and gown */
      { a: 2.25, cam(u) {
        const k = ss(u, 0, 1.6);
        return { pos: [lerp(-.34, -.2, k), lerp(1.58, 1.54, k), lerp(1.42, 1.3, k)], look: [MX, lerp(1.32, 1.36, k), lerp(.66, .56, k)], fov: lerp(27, 23, k), focus: 2.75, dof: .55, hand: .004 };
      } },
    ],
  };
}
