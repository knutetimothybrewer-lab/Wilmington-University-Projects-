/* Week 6, The Skyline Job: AI is the crane, a power tool. The Wildcat directs it, and the thinking beam goes in last. */
import { THREE, C, mat, glow, box, rbox, cyl, hsec, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, torus, eOut, eIO, eIn, eBounce, clamp, FONT_D, FONT_T, cloud, path, mesh } from '../kit.js';
import { stand, mix, ARM, jump } from '../cat.js';
import { ENV, wk, clock } from './index.js';

export default function w6({ cat }) {
  const g = new THREE.Group();
  /* trodden earth, lighter and darker where it has been dug and dumped; heaps of spoil with stones at their feet */
  plane(240, 200, mat(0xb58d5c, { r: 1, t: 'dirt', ts: 1.3 }), { r: [-PI / 2, 0, 0], to: g, cast: false });
  const R = rng(61);
  for (let i = 0; i < 26; i++) disc(1.5 + R() * 3, mat(i % 2 ? 0xa67f50 : 0xc09a68, { r: 1, t: 'dirt', ts: .8 }), { r: [-PI / 2, 0, 0], p: [R() * 60 - 30, .01 + i * .0004, R() * 30 - 20], to: g, cast: false }, 18);
  const heapG = new THREE.LatheGeometry([[1.5, 0], [1.28, .2], [.92, .55], [.5, .86], [.2, .97], [0, 1]].map(q => new THREE.Vector2(q[0], q[1])), 18), stoneG = new THREE.DodecahedronGeometry(.2, 0), spoil = mat(0x9a744a, { r: 1, t: 'dirt', ts: .5 }), stone = mat(0x8b8377, { r: .95, t: 'concrete', ts: .4, flat: true });
  [[-9, -9, 2.6], [-12, -6, 1.8], [13, 3, 1.5], [-6.5, -10.5, 1.3]].forEach((m, n) => { mesh(heapG, spoil, { p: [m[0], -.05, m[1]], s: [m[2] * (1 + R() * .25), m[2], m[2] * (1 + R() * .25)], r: [0, R() * 3, 0], to: g });
    for (let k = 0; k < 7; k++) { const a = R() * TAU, d = m[2] * (1.3 + R() * .5); mesh(stoneG, stone, { p: [m[0] + Math.cos(a) * d, .08, m[1] + Math.sin(a) * d], s: [.6 + R() * 1.2, .5 + R() * .6, .6 + R() * 1.1], r: [R() * 3, R() * 3, 0], to: g }); } });
  /* far city in the haze: every block has rows of windows, a few of them lit */
  const cg = grp({ to: g });
  const facT = ctex(64, 64, c => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#b9bccb'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) c.fillRect(x * 16 + 3, y * 16 + 3, 10, 9); }), litT = ctex(256, 256, c => { c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); const q = rng(63); c.fillStyle = '#ffd9a0'; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (q() < .16) c.fillRect(x * 16 + 3, y * 16 + 3, 10, 9); });
  const city = (col, w, h) => { const a = facT.clone(), e = litT.clone(); [a, e].forEach((t, k) => { t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w / 3.2)) / (k ? 4 : 1), Math.max(2, Math.round(h / 3.4)) / (k ? 4 : 1)); }); return new THREE.MeshStandardMaterial({ color: col, map: a, emissive: 0xffffff, emissiveMap: e, emissiveIntensity: .55, roughness: 1 }); };
  for (let i = 0; i < 34; i++) { const w = 3 + R() * 4, h = 8 + R() * 26, x = -80 + i * 5 + R() * 2, z = -62 - R() * 22; box(w, h, w, city([0x6d6f8f, 0x7b7596, 0x857a8f][i % 3], w, h), { p: [x, h / 2, z], to: cg, cast: false });
    if (i % 3 === 0) box(w * .5, 1.6, w * .5, mat(0x5f6180, { r: 1, t: 0 }), { p: [x, h + .8, z], to: cg, cast: false }); if (i % 5 === 0) cyl(.08, .08, 5, mat(0x5f6180, { r: 1, t: 0 }), { p: [x + .5, h + 2.5, z], to: cg, cast: false }, 5); }
  /* the site fence along the back: mesh panels on concrete feet */
  { const meshT = ctex(64, 64, c => { c.strokeStyle = 'rgba(210,214,220,.85)'; c.lineWidth = 1.6; for (let k = -64; k < 128; k += 8) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 64, 64); c.moveTo(k + 64, 0); c.lineTo(k, 64); c.stroke(); } }, { repeat: [9, 6] }), mm = new THREE.MeshStandardMaterial({ map: meshT, transparent: true, alphaTest: .25, side: THREE.DoubleSide, roughness: .5, metalness: .6 }), tubeM = mat(0xaab0b8, { r: .4, m: .7 });
    for (let i = 0; i < 12; i++) { const fx = -19 + i * 3.1, fz = -13.2; plane(3.0, 2.0, mm, { p: [fx, 1.1, fz], to: g, cast: false }); [-1.5, 1.5].forEach(dx => cyl(.03, .03, 2.15, tubeM, { p: [fx + dx, 1.07, fz], to: g, cast: false }, 6)); [.1, 2.1].forEach(y => g.add(bar([fx - 1.5, y, fz], [fx + 1.5, y, fz], .025, tubeM, { sg: 6, cast: false }))); rbox(.7, .14, .26, .03, mat(0x9a9ea6, { r: .9, t: 'concrete', ts: .5 }), { p: [fx + 1.5, .07, fz], to: g, cast: false }); } }
  const clouds = [[-30, 24, -70, 3.6], [22, 30, -80, 4.4], [55, 20, -60, 3]].map(c => { const k = cloud(c[0], c[1], c[2], c[3]); g.add(k); return k; });
  /* steel frame: rolled sections bolted at every joint. The left bay stands two floors high, the right bay three, and the
     top front beam of the left bay is still missing, so nothing is above its slot: the crane can lower the last beam straight in. */
  const gold = mat(0xc4472d, { r: .5, m: .25, e: 0xffb02e, ei: 0, t: 'metal', tl: true, tk: 5 });        /* red-oxide primer; the whole frame glows gold when the last beam is in */
  const XS = [2, 5.2, 8.4], ZS = [-3, -6.2], FL = [2.9, 5.8, 8.7], CW = .3, BH = .34, BW = .26, BL = XS[1] - XS[0] - CW, DZ = ZS[0] - ZS[1];
  const TOPS = [FL[1] + .3, FL[2] + .3, FL[2] + .3], members = [], plate = mat(0x8b9099, { r: .7, m: .5 }), cleats = [], bolts = [];
  /* the joint at one end of a beam: an angle cleat on each side of the web, three bolts each. ax 0 = beam along X, 1 = along Z */
  const joint = (x, y, z, ax, dir, into = cleats, bl = bolts) => [-1, 1].forEach(sd => {
    const off = sd * .032, back = dir * .055;
    into.push(ax ? [x + off, y, z + back, 1] : [x + back, y, z + off, 0]);
    [-.08, 0, .08].forEach(dy => bl.push(ax ? [x + sd * .05, y + dy, z + back, 1] : [x + back, y + dy, z + sd * .05, 0]));
  });
  XS.forEach((x, xi) => ZS.forEach(z => {
    members.push(hsec(TOPS[xi], CW, CW, gold, { p: [x, TOPS[xi] / 2, z], r: [0, 0, PI / 2], to: g }));
    box(.7, .06, .7, plate, { p: [x, .03, z], to: g }); [[-.24, -.24], [.24, -.24], [-.24, .24], [.24, .24]].forEach(b => cyl(.035, .035, .1, mat(0x59606c, { m: .7, r: .4 }), { p: [x + b[0], .08, z + b[1]], to: g }, 6));
    box(CW + .04, .03, CW + .04, plate, { p: [x, TOPS[xi] + .015, z], to: g });
  }));
  FL.forEach((y, fi) => {
    ZS.forEach(z => [0, 1].forEach(i => {
      if (fi === 2 && i === 0) return;                 /* the left bay stops at the second floor */
      if (fi === 1 && z === ZS[0] && i === 0) return;  /* the slot for the last beam */
      const cx = (XS[i] + XS[i + 1]) / 2; members.push(hsec(BL, BH, BW, gold, { p: [cx, y, z], to: g })); joint(cx - BL / 2, y, z, 0, 1); joint(cx + BL / 2, y, z, 0, -1);
    }));
    XS.forEach((x, xi) => { if (fi === 2 && xi === 0) return; const cz = (ZS[0] + ZS[1]) / 2, L = DZ - .04; members.push(hsec(L, BH, BW, gold, { p: [x, y, cz], r: [0, PI / 2, 0], to: g })); joint(x, y, cz - L / 2, 1, 1); joint(x, y, cz + L / 2, 1, -1); });
    /* floor decks: concrete on steel, on every finished floor */
    [0, 1].forEach(i => { if ((fi === 2) || (fi === 1 && i === 0)) return; members.push(box(BL + CW - .34, .1, DZ - .34, mat(0x9a9ea6, { r: .9, t: 'concrete', ts: 1.2 }), { p: [(XS[i] + XS[i + 1]) / 2, y + BH / 2 + .05, (ZS[0] + ZS[1]) / 2], to: g })); });
  });
  /* tie rods across the back and the far end */
  const rodM = mat(0x7d2a1a, { r: .5, m: .4 }), lev = [.15, FL[0], FL[1], FL[2]], tie = (a, b) => { const r = bar(a, b, .022, rodM, { sg: 6 }); g.add(r); members.push(r); };
  for (let k = 0; k < 3; k++) {
    tie([XS[1] + .2, lev[k] + .25, ZS[1]], [XS[2] - .2, lev[k + 1] - .25, ZS[1]]); tie([XS[2] - .2, lev[k] + .25, ZS[1]], [XS[1] + .2, lev[k + 1] - .25, ZS[1]]);
    tie([XS[2], lev[k] + .25, ZS[0] - .2], [XS[2], lev[k + 1] - .25, ZS[1] + .2]); tie([XS[2], lev[k] + .25, ZS[1] + .2], [XS[2], lev[k + 1] - .25, ZS[0] - .2]);
    if (k < 2) { tie([XS[0] + .2, lev[k] + .25, ZS[1]], [XS[1] - .2, lev[k + 1] - .25, ZS[1]]); tie([XS[1] - .2, lev[k] + .25, ZS[1]], [XS[0] + .2, lev[k + 1] - .25, ZS[1]]); }
  }
  /* the last beam, hung from the crane: same section, its own cleats, and the sign it carries */
  const beam = grp({ to: g }); beam.name = 'beam';
  const beamBody = hsec(BL, BH, BW, gold, { to: beam });
  beam.add(sign(['THE THINKING'], 2.5, .64, { p: [0, 0, BW / 2 + .03], bg: '#fff8e6', fg: '#0b5a2b', px: 1024, border: '#0b5a2b', radius: .16, pad: .16 }));
  [-.9, .9].forEach(x => box(.06, .5, .03, plate, { p: [x, 0, BW / 2 + .012], to: beam }));
  const bCle = [], bBol = []; joint(-BL / 2, 0, 0, 0, 1, bCle, bBol); joint(BL / 2, 0, 0, 0, -1, bCle, bBol);
  const cleatG = new THREE.BoxGeometry(.11, .24, .014), boltG = new THREE.CylinderGeometry(.02, .02, .03, 6).rotateX(PI / 2), boltM = mat(0xd7dbe0, { m: .85, r: .35 });
  const place = (list, d) => (i, o) => { const c = list[i]; o.position.set(c[0], c[1], c[2]); o.rotation.y = c[3] ? PI / 2 : 0; };
  g.add(inst(cleatG, plate, cleats.length, place(cleats), { cast: false })); g.add(inst(boltG, boltM, bolts.length, place(bolts), { cast: false }));
  beam.add(inst(cleatG, plate, bCle.length, place(bCle), { cast: false })); beam.add(inst(boltG, boltM, bBol.length, place(bBol), { cast: false }));
  /* rigging: two lifting clamps on the top flange, a sling from each up to the hook. The slings belong to the hook and leave with it. */
  const SX = BL * .3, HK = 1.25, rig = mat(0x23262b, { m: .6 });
  [-1, 1].forEach(s => rbox(.12, .07, BW + .04, .02, mat(0xffc81a, { r: .4 }), { p: [s * SX, BH / 2 + .035, 0], to: beam }));
  const hook = grp({ p: [0, HK, 0], to: beam }); rbox(.3, .42, .22, .05, mat(0xffc81a, { r: .4 }), { p: [0, .22, 0], to: hook }); torus(.1, .03, mat(0x23262b, { m: .7 }), { p: [0, -.02, 0], to: hook }, PI * 1.4, 14);
  [-1, 1].forEach(s => hook.add(bar([s * SX, BH / 2 + .07 - HK, 0], [0, 0, 0], .018, rig)));
  const cable = cyl(.02, .02, 1, rig, { to: g, cast: false }, 6);
  g.userData.members = members; g.userData.moving = () => { const m = [cable]; beam.traverse(o => { if (o.isMesh && !o.isInstancedMesh) m.push(o); }); return m; };   /* for the clearance check */
  /* tower crane */
  const CR = [11.5, 0, -8.5], JH = 15.5, crane = grp({ p: CR, to: g }), cy = mat(0xffc81a, { r: .5 }), lat = [];
  [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]].forEach(c => box(.14, JH, .14, cy, { p: [c[0], JH / 2, c[1]], to: crane }));
  for (let y = 0; y < JH - 1; y += 1.1) { crane.add(bar([-.5, y, .5], [.5, y + 1.1, .5], .04, cy, { sg: 5 })); crane.add(bar([.5, y, -.5], [-.5, y + 1.1, -.5], .04, cy, { sg: 5 })); crane.add(bar([.5, y, .5], [.5, y + 1.1, -.5], .04, cy, { sg: 5 })); crane.add(bar([-.5, y, -.5], [-.5, y + 1.1, .5], .04, cy, { sg: 5 })); }
  box(2.4, .5, 2.4, mat(0x8b9099, { r: .8 }), { p: [0, .25, 0], to: crane });
  const top = grp({ p: [0, JH, 0], to: crane });
  cyl(.8, .8, .4, mat(0x59606c, { m: .5 }), { to: top }, 18);
  rbox(1.3, 1.3, 1.1, .1, mat(0xf4f1e6, { r: .5 }), { p: [.3, .85, .9], to: top }); box(1.0, .6, .05, mat(0x7fc4e8, { r: .1, m: .4 }), { p: [.3, .95, 1.46], to: top, cast: false });
  top.add(sign(['AI'], 1.0, .5, { p: [.3, .42, 1.47], bg: '#0b5a2b', fg: '#f9c31d', px: 256 }));
  const JL = 15; [.35, -.35].forEach(z => top.add(bar([1.5, .6, z], [-JL, .6, z], .07, cy, { sg: 6 }))); top.add(bar([1.5, 1.5, 0], [-JL, .9, 0], .07, cy, { sg: 6 }));
  for (let x = 1; x > -JL; x -= 1.3) { top.add(bar([x, .6, .35], [x - .65, 1.5 - (1 - x) / (JL + 1) * .6, 0], .035, cy, { sg: 5 })); top.add(bar([x - .65, 1.5 - (1 - x) / (JL + 1) * .6, 0], [x - 1.3, .6, -.35], .035, cy, { sg: 5 })); }
  [.35, -.35].forEach(z => top.add(bar([1.5, .6, z], [5.5, .6, z], .07, cy, { sg: 6 }))); rbox(1.6, 1.2, 1.2, .08, mat(0x777c84, { r: .85, t: 'concrete', ts: .7, tl: true }), { p: [4.8, .2, 0], to: top });
  top.add(bar([0, .6, 0], [0, 3.4, 0], .1, cy)); top.add(bar([0, 3.4, 0], [-JL * .7, 1.2, 0], .03, mat(0x23262b))); top.add(bar([0, 3.4, 0], [4.8, .8, 0], .03, mat(0x23262b)));
  const trolley = box(.7, .3, .9, mat(0x23262b, { m: .5 }), { to: top });
  [-.2, .2].forEach(x => box(.03, JH - .6, .03, cy, { p: [x, JH / 2, .44], to: crane, cast: false })); crane.add(inst(new THREE.BoxGeometry(.4, .03, .03), cy, 38, (i, d) => d.position.set(0, .5 + i * .39, .44), { cast: false }));   /* the ladder up the mast */
  sph(.1, glow(0xff3a2a, 2.4), { p: [0, 3.5, 0], to: top, cast: false }, 10, 8);                                                                                    /* a red lamp at the very top */
  [[.3, 1.26, 1.47, 1.1, .06], [.3, .64, 1.47, 1.1, .06]].forEach(q => box(q[3], q[4], .05, mat(0x23262b, { m: .5 }), { p: [q[0], q[1], q[2]], to: top, cast: false })); [-.22, .82].forEach(x => box(.06, .68, .05, mat(0x23262b, { m: .5 }), { p: [x, .95, 1.47], to: top, cast: false }));
  [4.3, 4.8, 5.3].forEach(x => box(.03, 1.22, 1.22, mat(0x3c4149, { r: .8, t: 0 }), { p: [x - .25, .2, 0], to: top, cast: false }));                                 /* the counterweight is a stack of slabs */
  /* excavator at work */
  const ex = grp({ p: [10.8, 0, -4.2], r: [0, -2.3, 0], to: g }), ey = mat(0xffb81a, { r: .5 }), dk = mat(0x23262b, { r: .6, m: .3 });
  [-.85, .85].forEach(z => { rbox(3.2, .7, .6, .28, dk, { p: [0, .38, z], to: ex }); });
  const exTop = grp({ p: [0, .8, 0], to: ex }); rbox(2.6, 1.0, 1.9, .14, ey, { p: [-.3, .55, 0], to: exTop }); rbox(1.1, 1.2, .9, .1, ey, { p: [.5, 1.55, .45], to: exTop }); box(1.0, .8, .04, mat(0x7fc4e8, { r: .1, m: .4 }), { p: [.5, 1.6, .92], to: exTop, cast: false }); box(.04, .8, .8, mat(0x7fc4e8, { r: .1, m: .4 }), { p: [1.06, 1.6, .45], to: exTop, cast: false });
  const boom = grp({ p: [.9, .9, -.4], to: exTop }); boom.add(bar([0, 0, 0], [2.6, 1.9, 0], .17, ey, { square: true }));
  const stick = grp({ p: [2.6, 1.9, 0], to: boom }); stick.add(bar([0, 0, 0], [1.2, -1.9, 0], .13, ey, { square: true }));
  const bucket = grp({ p: [1.2, -1.9, 0], to: stick }); rbox(.8, .6, .9, .1, dk, { p: [.15, -.25, 0], to: bucket });
  for (let i = 0; i < 5; i++) cone(.05, .2, mat(0x8b9099, { m: .7, r: .4 }), { p: [.6, -.46, -.36 + i * .18], r: [0, 0, -PI / 2 - .5], to: bucket }, 6);                /* teeth */
  { const chromeH = mat(0xd7dbe0, { m: .95, r: .2 }), ram = (to, a, b) => { const m = [lerp(a[0], b[0], .58), lerp(a[1], b[1], .58), lerp(a[2], b[2], .58)]; to.add(bar(a, m, .075, dk), bar(m, b, .04, chromeH)); };
    ram(boom, [.25, -.3, .0], [1.5, .78, 0]); ram(boom, [1.3, 1.22, 0], [2.55, 2.12, 0]); ram(stick, [.15, .12, 0], [.95, -1.25, 0]);                                    /* hydraulic rams */
    [-.85, .85].forEach(z => { const sd = Math.sign(z); [-1.25, -.62, 0, .62, 1.25].forEach((x, i) => cyl(i % 4 ? .17 : .27, i % 4 ? .17 : .27, .06, mat(0x3c4149, { m: .5, r: .5 }), { p: [x, i % 4 ? .2 : .38, z + sd * .31], r: [PI / 2, 0, 0], to: ex }, 14));
      ex.add(inst(new THREE.BoxGeometry(.1, .05, .64), dk, 15, (i, d) => d.position.set(-1.33 + i * .19, .745, z), { cast: false })); });                                  /* rollers and track plates */
    for (let k = 0; k < 6; k++) box(.03, .04, 1.3, dk, { p: [-1.62, .25 + k * .1, 0], to: exTop, cast: false });                                                       /* engine grille */
    rbox(.5, .9, 1.9, .12, dk, { p: [-1.75, .5, 0], to: exTop }); cyl(.06, .06, .7, dk, { p: [-1.1, 1.4, -.6], to: exTop }, 10); cyl(.075, .075, .12, mat(0x8b9099, { m: .7, r: .4 }), { p: [-1.1, 1.78, -.6], to: exTop, cast: false }, 10);
    cyl(.08, .08, .1, glow(0xffa51f, 2.2), { p: [.5, 2.2, .45], to: exTop, cast: false }, 10); [[.5, 2.0, .92, 1.06, .05], [.5, 1.2, .92, 1.06, .05]].forEach(q => box(q[3], q[4], .05, dk, { p: [q[0], q[1], q[2]], to: exTop, cast: false })); [-.02, 1.02].forEach(x => box(.05, .85, .05, dk, { p: [x, 1.6, .92], to: exTop, cast: false })); }
  /* the tracks it has left in the earth */
  { const trT = ctex(32, 128, c => { c.fillStyle = 'rgba(70,48,28,.5)'; [[10, 42], [86, 118]].forEach(q => { c.fillRect(0, q[0], 14, q[1] - q[0]); }); c.fillStyle = 'rgba(70,48,28,.22)'; [[10, 42], [86, 118]].forEach(q => c.fillRect(14, q[0], 18, q[1] - q[0])); }, { repeat: [44, 1] });
    plane(11, 2.3, new THREE.MeshStandardMaterial({ map: trT, transparent: true, depthWrite: false, roughness: 1 }), { r: [-PI / 2, 0, 0], p: [-7.0, .02, 0], to: ex, cast: false }); }
  /* site kit: cones, barrier, blueprint table, rules sign */
  [[-3.4, 2.6], [-2.2, 3.4], [3.6, 2.8], [5, 1.6], [.8, 3.6]].forEach(c => { const k = grp({ p: [c[0], 0, c[1]], to: g }); box(.5, .05, .5, mat(0xff6a1a), { p: [0, .025, 0], to: k }); cone(.2, .62, mat(0xff6a1a, { r: .6 }), { p: [0, .36, 0], to: k }, 14); cyl(.125, .155, .12, mat(0xffffff, { r: .5 }), { p: [0, .32, 0], to: k }, 14); });
  const timber = mat(0xc79a62, { r: .8, t: 'wood', ts: .5, tl: true }), timberD = mat(0x9a6a3a, { r: .8, t: 'wood', ts: .5, tl: true });
  const tbl = grp({ p: [-3.1, 0, .3], r: [0, .5, 0], to: g }); box(1.7, .06, 1.0, timber, { p: [0, .72, 0], to: tbl }); [[-.7, -.4], [.7, -.4], [-.7, .4], [.7, .4]].forEach(l => box(.07, .72, .07, timberD, { p: [l[0], .36, l[1]], to: tbl })); [[-.7, .7, -.4], [-.7, .7, .4]].forEach(q => tbl.add(bar([q[0], .2, q[2]], [q[1], .62, q[2]], .02, timberD)));
  const bpT = ctex(512, 320, (c, w, h) => { c.fillStyle = '#1d4f91'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(120, 70, 280, 190); c.beginPath(); c.moveTo(120, 133); c.lineTo(400, 133); c.moveTo(120, 196); c.lineTo(400, 196); c.moveTo(260, 70); c.lineTo(260, 260); c.stroke(); c.font = `34px ${FONT_D}`; c.fillStyle = '#fff'; c.fillText('ASSIGNMENT REDESIGN', 120, 46); });
  plane(1.5, .9, new THREE.MeshStandardMaterial({ map: bpT, roughness: .8 }), { r: [-PI / 2, 0, 0], p: [0, .756, 0], to: tbl, cast: false });
  cyl(.06, .06, .9, mat(0xdfe9f5, { r: .7 }), { p: [.3, .81, -.5], r: [0, 0, PI / 2], to: tbl }, 10);
  cyl(.05, .05, .26, mat(0xb9bec6, { m: .8, r: .3 }), { p: [-.68, .88, -.3], to: tbl }, 12); cyl(.052, .045, .06, mat(0xd6312a, { r: .5 }), { p: [-.68, 1.04, -.3], to: tbl, cast: false }, 12);                           /* a flask, a radio, a pencil, a spare red hard hat */
  rbox(.08, .2, .05, .012, mat(0x23262b, { r: .6 }), { p: [.68, .86, .3], r: [0, .4, 0], to: tbl }); cyl(.006, .006, .14, mat(0x23262b), { p: [.7, 1.02, .29], to: tbl, cast: false }, 5);
  cyl(.007, .007, .2, mat(0xf9c31d, { r: .6 }), { p: [.1, .764, .36], r: [0, .5, PI / 2], to: tbl, cast: false }, 6);
  { const hat = grp({ p: [-.5, .75, .3], r: [0, .6, 0], to: tbl }), hm = mat(0xd6312a, { r: .4, t: 0 }); mesh(new THREE.SphereGeometry(.15, 18, 10, 0, TAU, 0, PI / 2), hm, { s: [1, .85, 1.12], to: hat }); cyl(.185, .185, .014, hm, { p: [0, .007, .02], s: [1, 1, 1.15], to: hat }, 20); box(.03, .012, .3, hm, { p: [0, .128, 0], to: hat, cast: false }); }
  const rs = grp({ p: [-3.45, 0, -3.2], r: [0, .12, 0], to: g }); [-1.2, 1.2].forEach(x => box(.1, 2.9, .1, timberD, { p: [x, 1.45, 0], to: rs })); box(2.96, 1.96, .04, timber, { p: [0, 2.05, .03], to: rs });
  rs.add(sign(['SITE RULES', '1. Think first', '2. Use the tool', '3. Say how you used it'], 2.9, 1.9, { p: [0, 2.05, .06], bg: '#fff8e6', fg: '#1d1a16', fgs: ['#0e6b34', '#1d1a16', '#1d1a16', '#1d1a16'], fonts: [FONT_D, FONT_T, FONT_T, FONT_T], sizes: [1.25, 1, 1, 1], px: 768, border: '#ff7a1a', radius: .06 }));
  /* more of the site: a stack of beams on timbers, a pallet of cement bags, a wheelbarrow, two barriers */
  { const stk = grp({ p: [7.3, 0, .9], r: [0, .3, 0], to: g }), primer = mat(0xc4472d, { r: .5, m: .25, t: 'metal', tl: true, tk: 5 });
    [-1.0, 1.0].forEach(x => box(.14, .12, 1.3, timberD, { p: [x, .06, 0], to: stk })); [-.4, 0, .4].forEach(z => hsec(3.2, BH, BW, primer, { p: [0, .12 + BH / 2, z], to: stk })); [-1.0, 1.0].forEach(x => box(.1, .06, 1.1, timberD, { p: [x, .12 + BH + .03, 0], to: stk })); [-.2, .2].forEach(z => hsec(3.2, BH, BW, primer, { p: [.1, .18 + BH * 1.5, z], to: stk }));
    const pal = grp({ p: [-2.5, 0, -1.7], r: [0, -.25, 0], to: g }); [-.5, 0, .5].forEach(x => box(.1, .1, 1.0, timberD, { p: [x, .05, 0], to: pal })); for (let i = 0; i < 5; i++) box(1.2, .025, .16, timber, { p: [0, .1125, -.42 + i * .21], to: pal });
    const bag = mat(0xc9bfa6, { r: .95, t: 'fabric', ts: 1.6, tk: 3, tl: true }); for (let l = 0; l < 3; l++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { if (l === 2 && (i || j)) continue; const turn = l % 2;
      const bg = grp({ p: [turn ? -.24 + j * .48 : -.29 + i * .58, .21 + l * .17, turn ? -.29 + i * .58 : -.24 + j * .48], r: [0, turn ? PI / 2 : 0, 0], to: pal }); rbox(.56, .17, .44, .06, bag, { to: bg }); box(.57, .1, .12, mat(0x2a6fd6, { r: .9 }), { p: [0, 0, 0], to: bg, cast: false }); }
    const wb = grp({ p: [2.5, 0, 3.5], r: [0, 2.5, 0], to: g }), green = mat(0x14833f, { r: .5, t: 'metal', tl: true });
    mesh(new THREE.CylinderGeometry(.48, .3, .32, 4, 1, true), mat(0x14833f, { r: .5, side: THREE.DoubleSide, t: 0 }), { p: [0, .56, 0], r: [0, PI / 4, 0], s: [1.25, 1, .85], to: wb }); box(.52, .02, .36, green, { p: [0, .41, 0], to: wb });
    mesh(heapG, spoil, { p: [0, .5, 0], s: [.3, .2, .2], to: wb }); cyl(.2, .2, .1, mat(0x15171c, { r: .8 }), { p: [.62, .2, 0], r: [PI / 2, 0, 0], to: wb }, 16); [-.24, .24].forEach(z => { wb.add(bar([.62, .2, z * .5], [-.95, .62, z], .02, green), bar([-.25, .4, z], [-.35, 0, z], .02, green)); cyl(.03, .03, .16, mat(0x15171c, { r: .8 }), { p: [-.98, .63, z], r: [0, 0, 1.3], to: wb }, 8); });
    const stripeT = ctex(256, 48, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d6312a'; for (let i = -1; i < 9; i++) { c.beginPath(); c.moveTo(i * 40, h); c.lineTo(i * 40 + 20, h); c.lineTo(i * 40 + 44, 0); c.lineTo(i * 40 + 24, 0); c.fill(); } });
    [[4.4, 2.2, -.35]].forEach(q => { const br = grp({ p: [q[0], 0, q[1]], r: [0, q[2], 0], to: g }); [-.8, .8].forEach(x => [-1, 1].forEach(sd => br.add(bar([x, 1.0, 0], [x, 0, sd * .3], .025, mat(0xaab0b8, { r: .4, m: .7 })))));
      box(1.9, .22, .03, new THREE.MeshStandardMaterial({ map: stripeT, roughness: .6 }), { p: [0, .86, 0], to: br }); box(1.9, .12, .03, new THREE.MeshStandardMaterial({ map: stripeT, roughness: .6 }), { p: [0, .5, 0], to: br }); cyl(.07, .07, .1, glow(0xffa51f, 1.8), { p: [.8, 1.07, 0], to: br, cast: false }, 10); }); }
  /* welding sparks, dust, the closing banner */
  const NSP = 44, SR = rng(8), sp = Array.from({ length: NSP }, () => [SR() * TAU, SR(), SR()]);
  const sparks = instDyn(new THREE.BoxGeometry(.04, .04, .16), glow(0xffd27a, 4), NSP); g.add(sparks);
  const ban = sign(['AI SUPPORTS THE THINKING.', 'IT NEVER REPLACES IT.'], 6.4, 1.25, { bg: '#0b5a2b', fg: '#f9c31d', fgs: ['#f9c31d', '#fff8e6'], px: 1024, border: '#f9c31d', glow: 1.05 }); g.add(ban); ban.rotation.order = 'YXZ';

  const SLOT = [(XS[0] + XS[1]) / 2, FL[1], ZS[0]], LAND = 5.4;
  return {
    id: 'w6', dur: 10.4, clock: clock(.5, [10.4, 1.32]), group: g, ...wk(6),
    env: ENV({ sky: [0x3f78c8, 0xffc98a, 0xb58d5c], sun: [0xffc27a, -.55, .28, -.8], fog: [0xf0b98a, 55, 210], hemi: [0xcfe0ff, 0x8a6a48, .6], key: [0xffd9a8, 2.0, -.55, .55, .6], rim: [0xffb46a, 1.2, .5, .4, -.75], env: .25, shadow: 16, center: [2, 0, -1], bloom: .25 }),
    update(t, f) {
      cat.wear(['hardhat', 'vest'], 0xf4f4f0);
      /* crane swings the beam over and lowers it into the gap */
      /* The beam swings in from the left above everything, lines up over its slot while it is still higher than the left
         bay's columns, and only then comes straight down between them. Its turn and its sway are gone before it gets close. */
      const k = eIO(seg(t, .8, LAND)), free = 1 - ss(t, 2.0, 3.2), sway = Math.sin(t * 2.2) * .35 * (1 - k) * free;
      const bx = path(t, [[0, -2.5], [.6, -2.5], [2.2, 2.3], [3.3, 3.45], [3.9, SLOT[0]]]) + sway * .6, by = path(t, [[0, 13.2], [.8, 13.2], [3.0, 7.9], [4.9, 6.0], [LAND, SLOT[1]]]), bz = SLOT[2] + sway * .25;
      const settle = t > LAND ? Math.abs(Math.sin((t - LAND) * 30)) * Math.exp(-(t - LAND) * 7) * .012 : 0;   /* a tiny ring as it seats; it never dips below its seat */
      beam.position.set(bx, by + settle, bz); beam.rotation.set(0, (1 - k) * .5 * free + sway * .15, sway * .06);
      const up = ss(t, LAND + .5, LAND + 2.2); hook.position.y = HK + up * 7;
      const tw = v(bx, JH + .45, bz).sub(v(CR[0], 0, CR[2])); top.rotation.y = Math.atan2(-tw.z, tw.x) + PI; trolley.position.set(-Math.hypot(tw.x, tw.z), .42, 0);
      const hy = by + settle + HK + up * 7 + .4, ty = JH + .42; cable.position.set(bx, (hy + ty) / 2, bz); cable.scale.y = Math.max(.01, ty - hy);
      /* excavator digs */
      const d = Math.sin(t * 1.7); exTop.rotation.y = Math.sin(t * .6) * .5; boom.rotation.z = -.15 + d * .22; stick.rotation.z = .1 - d * .5; bucket.rotation.z = -.4 + Math.cos(t * 1.7) * .7;
      /* the Wildcat signals "lower... lower... hold!", then celebrates */
      const sig = 1 - ss(t, LAND - .15, LAND + .2), yay = ss(t, LAND + .4, LAND + .8);
      let p = { ...stand(t), pos: [-.9, 0, 1.3], face: -.1, lean: [-.08 * sig, .35 * sig, 0], head: [-.42 * sig, .5 * sig, 0], look: [.5 * sig, .6 * sig],
        armL: { to: [1.0 + Math.cos(t * 6) * .16, 2.2 + Math.sin(t * 6) * .16 - ss(t, 3.6, LAND) * .5, .25], pole: [1, -.6, -.3], thumb: [-.7, .3, .4], curl: .1 }, armR: ARM.hip(-1), jaw: .5 + .3 * Math.max(0, Math.sin(t * 6)), mood: -.35 };
      const J = jump(t, LAND + .4, { h: .22, k: yay * (1 - ss(t, LAND + 2.2, LAND + 2.8)) });
      if (t > LAND - .15) p = mix(p, { ...stand(t), pos: [-.9, 0, 1.3], face: .1, armL: ARM.thumbsUp(1), armR: ARM.cheer(-1, t), jaw: 1, mood: -1, bob: J.bob, legL: J.legL, legR: J.legR }, yay), p.pos = [-.9, J.y, 1.3];
      cat.pose({ ...p, t });
      /* sparks at both ends as it locks in, then the whole frame glows */
      sparks.upd((i, dd) => { const s = sp[i], kk = seg(t, LAND + s[1] * .25, LAND + .7 + s[1] * .5); if (kk <= 0 || kk >= 1) { dd.scale.setScalar(.001); return; } const e = i % 2 ? XS[0] : XS[1], r = kk * (.6 + s[2] * 1.6); dd.position.set(e + Math.cos(s[0]) * r, SLOT[1] + Math.sin(s[0]) * r * .5 + .4 * Math.sin(kk * PI) - kk * kk * 1.6, SLOT[2] + .3 + s[2] * .8 * kk); dd.rotation.set(s[0], s[0] * 3, 0); dd.scale.setScalar(1.5 * (1 - kk)); });
      gold.emissiveIntensity = win(t, LAND + .1, LAND + 1.6, .35) * .9 + ss(t, LAND + 1.4, LAND + 2) * .12;
      ban.position.set(3.7, 3.2 + Math.sin(t * 2.6) * .04, 0); ban.rotation.set(.1, -.36, 0); ban.scale.setScalar(Math.max(.001, .92 * pop(t, LAND + 1.2)));
      clouds.forEach((c, i) => { c.position.x = [-30, 22, 55][i] + t * .5; });
      /* the coat's gain for this light, measured on the picture: his lit fur reads as the official gold */
      f.coat = path(t, [[5.1, [.94, 1.51, .61]], [6.3, [1.12, 1.75, .73]]]);
      f.pos = path(t, [[0, [-1.6, 11.4, 4.2]], [1.1, [-1.8, 10.8, 4.5]], [2.2, [-2.6, 5.8, 5.8]], [3.3, [-2.95, 1.9, 6.3]], [LAND + .6, [-2.7, 1.3, 6.6]], [10.2, [-2.0, 1.5, 7.4]]]);
      const wide = path(t, [[1.4, [1.0, 4.4, -2]], [3.1, [1.3, 3.2, -2]], [LAND, [1.5, 2.9, -1.5]], [10.2, [1.5, 2.35, -1]]]), w = ss(t, 1.4, 3.6);
      f.look = [lerp(bx, wide[0], w), lerp(by + .1, wide[1], w), lerp(bz, wide[2], w)]; f.fov = 50;
      f.focus = lerp(Math.hypot(f.pos[0] - bx, f.pos[1] - by, f.pos[2] - bz), Math.hypot(f.pos[0] + .9, f.pos[1] - 1.9, f.pos[2] - 1.3), ss(t, 1.9, 3.4));
    },
  };
}
function v(x, y, z) { return new THREE.Vector3(x, y, z); }
