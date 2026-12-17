/* Week 7, Go for Launch: the capstone lesson is cleared for launch. The Wildcat hits the button. */
import { THREE, C, mat, glow, box, rbox, cyl, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, torus, eOut, eIO, eIn, eBounce, clamp, FONT_D, FONT_T, extrude, lathe, path, mesh, glossy, tube } from '../kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { stand, mix, ARM, jump } from '../cat.js';
import { ENV, wk, clock } from './index.js';

export default function w7({ cat }) {
  const g = new THREE.Group();
  const PAD = [9, 0, -58];
  const steel = mat(0xd7dbe0, { m: .7, r: .3, t: 'metal', tl: true }), dk = mat(0x23262b, { r: .5, m: .3 }), conc = mat(0x8e9299, { r: .9, t: 'concrete', ts: 3 });
  /* ground: the deck in front, a lagoon that mirrors the sky and the launch, the pad on the far shore */
  plane(600, 400, mat(0x3f6a4a, { r: 1, t: 0 }), { r: [-PI / 2, 0, 0], p: [0, -.05, -100], to: g, cast: false });
  plane(600, 60, glossy(mat(0x24426a, { r: .2, m: .25, t: 'water', ts: 3 }), { k: 1, blur: .4, ripple: 3, spread: 4, f0: .04 }), { r: [-PI / 2, 0, 0], p: [0, -.03, -26], to: g, cast: false }).userData.noMirror = true;
  cyl(11, 12, .5, conc, { p: [PAD[0], .2, PAD[2]], to: g, cast: false }, 40);
  box(60, .12, 5, conc, { p: [PAD[0] - 30, .02, PAD[2] + 6], to: g, cast: false });
  box(10, .5, 8, mat(0x7d838c, { r: .7, m: .3, t: 0 }), { p: [PAD[0], .7, PAD[2] - .2], to: g, cast: false });                 /* the launch platform */
  box(3.2, .06, 7.4, mat(0x26282d, { r: .9, t: 0 }), { p: [PAD[0], .46, PAD[2] + 7.2], to: g, cast: false });                  /* the flame trench */
  /* round the pad: lightning masts, floodlights, a water tower, a fuel sphere, the big assembly hall, a line of trees, sunset clouds */
  const far = grp({ to: g }), wht = mat(0xe9ecef, { r: .6, t: 0 }), grey = mat(0x8b9099, { m: .5, r: .5, t: 0 }), grn = mat(0x0e6b34, { r: .6, t: 0 });
  [[-12.5, 7], [13.5, 8.5], [1, -14]].forEach(q => { const x = PAD[0] + q[0], z = PAD[2] + q[1]; [[-1, -1], [1, -1], [0, 1.2]].forEach(c => far.add(bar([x + c[0] * 1.3, .4, z + c[1] * 1.3], [x, 30, z], .1, grey, { sg: 5, cast: false }))); far.add(bar([x, 30, z], [x, 38, z], .06, grey, { sg: 5, cast: false })); });
  [[-16, -4], [17, -5]].forEach(q => { const x = PAD[0] + q[0], z = PAD[2] + q[1]; cyl(.14, .2, 13, grey, { p: [x, 6.9, z], to: far, cast: false }, 8); box(.4, 1.3, 2.4, dk, { p: [x, 13.6, z], to: far, cast: false });
    for (let k = 0; k < 6; k++) sph(.24, glow(0xfff1d0, 3), { p: [x - Math.sign(q[0]) * .25, 13.3 + Math.floor(k / 3) * .6, z - .8 + (k % 3) * .8], to: far, cast: false }, 8, 6); });
  { const x = PAD[0] - 21, z = PAD[2] - 9; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(c => far.add(bar([x + c[0] * 2.6, 0, z + c[1] * 2.6], [x + c[0] * 1.7, 15, z + c[1] * 1.7], .16, wht, { sg: 6, cast: false })));
    cyl(3, 3, 4.5, wht, { p: [x, 17.2, z], to: far, cast: false }, 20); cone(3.1, 1.6, mat(0xc9412e, { r: .6, t: 0 }), { p: [x, 20.25, z], to: far, cast: false }, 20); cyl(3.03, 3.03, .7, grn, { p: [x, 17.2, z], to: far, cast: false }, 20); cyl(.25, .25, 15, grey, { p: [x, 7.5, z], to: far, cast: false }, 8); }
  { const x = PAD[0] - 34, z = PAD[2] - 15; sph(3.4, wht, { p: [x, 4.4, z], to: far, cast: false }, 24, 16); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; cyl(.12, .12, 4, grey, { p: [x + Math.cos(a) * 2.6, 2, z + Math.sin(a) * 2.6], to: far, cast: false }, 6); }
    torus(3.42, .08, grn, { p: [x, 4.4, z], r: [PI / 2, 0, 0], to: far, cast: false }); far.add(bar([x + 3, 1.2, z], [PAD[0] - 5.2, 1.2, PAD[2] - 2], .12, grey, { sg: 6, cast: false })); }
  { const x = -62, z = -168; box(30, 44, 34, mat(0xb9bdc6, { r: .9, t: 0 }), { p: [x, 22, z], to: far, cast: false }); box(9, 36, .4, mat(0x6f7480, { r: .9, t: 0 }), { p: [x + 4, 18, z + 17.1], to: far, cast: false }); box(30.2, 3, 34.2, grn, { p: [x, 40, z], to: far, cast: false }); box(16, 9, 14, mat(0xa9aeb8, { r: .9, t: 0 }), { p: [x + 24, 4.5, z + 6], to: far, cast: false }); }
  { const TR = rng(73); far.add(inst(new THREE.SphereGeometry(1, 9, 6), mat(0xffffff, { r: 1, t: 0 }), 92, (i, d) => { const x = -176 + i * 3.9 + TR() * 2; d.position.set(x, 1.5 + TR() * 1.2, -84 - TR() * 26 - Math.abs(x - PAD[0]) * .04); d.scale.set(3 + TR() * 2.5, 2.4 + TR() * 2.8, 3 + TR() * 2); return [0x2b4f36, 0x35603f, 0x254530][i % 3]; }, { cast: false })); }
  { const CQ = rng(75), cm = mat(0xf2b9a0, { r: 1, e: 0xff7a4a, ei: .45 }); for (let i = 0; i < 6; i++) { const c = grp({ p: [-190 + i * 76 + CQ() * 30, 34 + CQ() * 40, -250 - CQ() * 60], s: 9 + CQ() * 6, to: far }); [[0, 0, 0, 1.2], [1.6, .05, .1, .95], [-1.7, 0, 0, .9], [3.1, -.05, 0, .7], [-3.2, -.1, 0, .6], [.6, .35, 0, .8]].forEach(q => sph(q[3], cm, { p: [q[0], q[1], q[2]], s: [1.3, .42, .8], to: c, cast: false, recv: false }, 12, 8)); } }
  /* observation deck: concrete slabs, a painted line, a railing with a strip of light under its handrail, two viewers and a windsock */
  box(18, .3, 7, mat(0x555a63, { r: .8, t: 'concrete', ts: 1.1 }), { p: [0, .15, 1.2], to: g });
  const joint = mat(0x2a2d33, { r: 1, t: 0 }); for (let i = -4; i <= 4; i++) box(.02, .004, 7, joint, { p: [i * 2 + .7, .301, 1.2], to: g, cast: false }); box(18, .004, .02, joint, { p: [0, .301, .2], to: g, cast: false });
  box(18, .005, .1, mat(0xf9c31d, { r: .6, t: 0 }), { p: [0, .302, -1.75], to: g, cast: false });
  for (let i = 0; i < 13; i++) { const x = -9 + i * 1.5; cyl(.04, .04, 1.0, steel, { p: [x, .8, -2.2], to: g }, 10); box(.16, .02, .16, steel, { p: [x, .31, -2.2], to: g, cast: false }); }
  [1.3, 1.03, .76, .49].forEach((y, i) => g.add(bar([-9, y, -2.2], [9, y, -2.2], i ? .013 : .035, steel, { sg: 8, cast: !i })));
  box(18, .012, .03, glow(0xffd9a0, 1.15), { p: [0, 1.258, -2.2], to: g, cast: false });
  [6.4, -6.2].forEach(x => { const vw = grp({ p: [x, .3, -1.55], r: [0, x > 0 ? -.2 : .25, 0], to: g }); cyl(.16, .2, .05, steel, { p: [0, .025, 0], to: vw }, 16); cyl(.05, .065, 1.05, steel, { p: [0, .55, 0], to: vw }, 12); cyl(.03, .03, .34, steel, { p: [0, 1.1, 0], r: [0, 0, PI / 2], to: vw }, 8);
    const hd = grp({ p: [0, 1.22, 0], r: [-.12, 0, 0], to: vw }); rbox(.3, .26, .42, .09, mat(0xc9cdd3, { m: .8, r: .28, t: 'metal', tl: true }), { to: hd }); [-.075, .075].forEach(q => { cyl(.05, .05, .07, dk, { p: [q, 0, .24], r: [PI / 2, 0, 0], to: hd }, 12); cyl(.06, .055, .06, dk, { p: [q, 0, -.23], r: [PI / 2, 0, 0], to: hd }, 12); }); });
  cyl(.035, .05, 3.3, steel, { p: [8.3, 1.95, -1.9], to: g }, 10); const sock = grp({ p: [8.3, 3.55, -1.9], to: g });
  { const st = ctex(64, 256, (c, w, h) => { for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#f4f4f0' : '#ff6a1a'; c.fillRect(0, i * h / 5, w, h / 5 + 1); } }), sg = new THREE.CylinderGeometry(.17, .07, 1.3, 14, 6, true); sg.translate(0, -.65, 0);
    mesh(sg, new THREE.MeshStandardMaterial({ map: st, roughness: .8, side: THREE.DoubleSide }), { r: [0, 0, -PI / 2 + .35], to: sock }); torus(.17, .012, steel, { r: [0, PI / 2, 0], to: sock, cast: false }, TAU, 16); }
  /* launch tower: nine levels with decks, rails and cross braces, and two swing arms */
  const tw = grp({ p: [PAD[0] + 6.5, .4, PAD[2]], to: g }), red = mat(0xc9412e, { r: .6, t: 0 }), wh = mat(0xe9ecef, { r: .6, t: 0 }), tgrey = mat(0x59606c, { m: .5, t: 0 });
  for (let i = 0; i < 9; i++) { box(2.6, 3, 2.6, i % 2 ? red : wh, { p: [0, 1.5 + i * 3, 0], to: tw, cast: false }); box(3.5, .16, 3.5, tgrey, { p: [0, i * 3 + 3, 0], to: tw, cast: false }); box(3.5, .06, .06, tgrey, { p: [0, i * 3 + 3.95, 1.72], to: tw, cast: false }); box(.06, .06, 3.5, tgrey, { p: [-1.72, i * 3 + 3.95, 0], to: tw, cast: false });
    [[-1.72, 1.72], [1.72, 1.72], [-1.72, -1.72]].forEach(c => box(.06, .9, .06, tgrey, { p: [c[0], i * 3 + 3.5, c[1]], to: tw, cast: false }));
    tw.add(bar([-1.5, i * 3, 1.34], [1.5, i * 3 + 3, 1.34], .09, tgrey, { sg: 5, cast: false }), bar([-1.34, i * 3 + 3, 1.5], [-1.34, i * 3, -1.5], .09, tgrey, { sg: 5, cast: false })); }
  cyl(.12, .12, 9, mat(0xd7dbe0, { m: .7 }), { p: [0, 31.5, 0], to: tw, cast: false }, 8); sph(.3, glow(0xff3b30, 3), { p: [0, 36.1, 0], to: tw, cast: false }, 10, 8);
  const arms = [12, 19].map((y, k) => { const a = grp({ p: [-1.5, y, 0], to: tw }); box(3.3, .5, .8, mat(0x8b9099, { m: .5, t: 0 }), { p: [-1.65, 0, 0], to: a, cast: false }); box(3.3, .1, .1, tgrey, { p: [-1.65, .8, .35], to: a, cast: false });
    for (let i = 0; i < 3; i++) a.add(bar([-i * 1.1, .25, .35], [-i * 1.1 - 1.1, .8, .35], .04, tgrey, { sg: 4, cast: false })); if (k) box(1.3, 1.5, 1.3, wh, { p: [-2.9, .4, .5], to: a, cast: false }); return a; });
  /* the shuttle stack (original design, Wildcat colours) */
  const ship = grp({ p: [PAD[0], .5, PAD[2]], to: g }), white = mat(0xf4f6f8, { r: .45, t: 0 }), black = mat(0x15171b, { r: .5, t: 0 }), gr = mat(0x0e6b34, { r: .5, t: 0 }), gd = mat(0xf9c31d, { r: .4, m: .3 }), foam = mat(0xe2862e, { r: .8, t: 'stucco', ts: 2.5, tk: 2, tl: true }), ring = mat(0x9aa0a8, { r: .5, m: .3, t: 0 });
  cyl(2.0, 2.0, 15, foam, { p: [0, 9.5, -1.3], to: ship }, 28); cone(2.0, 4.2, foam, { p: [0, 19.1, -1.3], to: ship }, 28);
  cyl(2.02, 2.02, .6, gr, { p: [0, 14, -1.3], to: ship }, 28); cyl(2.02, 2.02, .25, gd, { p: [0, 14.6, -1.3], to: ship }, 28);
  [5.2, 11.6, 16.6].forEach(y => cyl(2.015, 2.015, .09, mat(0xb9661f, { r: .8, t: 0 }), { p: [0, y, -1.3], to: ship, cast: false }, 28)); cyl(.05, .05, 1.3, ring, { p: [0, 21.7, -1.3], to: ship, cast: false }, 6);
  [-1, 1].forEach(s => { cyl(.85, .85, 14, white, { p: [s * 2.85, 8.4, -1.3], to: ship }, 18); cone(.85, 2.4, white, { p: [s * 2.85, 16.6, -1.3], to: ship }, 18); cyl(.87, .87, .5, gr, { p: [s * 2.85, 12, -1.3], to: ship }, 18); cone(1.15, 1.6, black, { p: [s * 2.85, 1.3, -1.3], to: ship }, 18);
    [3.6, 6.4, 9.2].forEach(y => cyl(.865, .865, .1, ring, { p: [s * 2.85, y, -1.3], to: ship, cast: false }, 18)); cone(.3, .8, ring, { p: [s * 2.85, 17.45, -1.3], to: ship, cast: false }, 12); });
  const orb = grp({ p: [0, 3.2, 1.2], to: ship });
  cyl(1.15, 1.15, 9, white, { p: [0, 4.5, 0], s: [1, 1, .85], to: orb }, 24); sph(1.15, white, { p: [0, 9, 0], s: [1, 1.7, .85], to: orb }, 24, 16); sph(.8, black, { p: [0, 10.1, .1], s: [1, 1.2, .85], to: orb }, 20, 14);
  box(1.3, .5, .1, black, { p: [0, 8.9, .96], to: orb, cast: false });
  orb.add(extrude([[1.0, 0], [4.3, 0], [4.3, 1.2], [1.0, 6.2]], .3, white, { p: [0, .2, -.2] })); orb.add(extrude([[-1.0, 0], [-4.3, 0], [-4.3, 1.2], [-1.0, 6.2]].reverse(), .3, white, { p: [0, .2, -.2] }));
  orb.add(extrude([[0, 0], [2.6, 0], [3.2, 2.9], [2.4, 2.9]], .25, white, { p: [-.12, .3, .9], r: [0, -PI / 2, 0] }));
  [-1, 1].forEach(s => { orb.add(bar([s * 4.3, 1.4, -.05], [s * 1.0, 6.4, -.05], .17, black, { sg: 8, cast: false })); box(3.1, .06, .34, ring, { p: [s * 2.65, .75, -.05], to: orb, cast: false }); box(.03, 6.6, .03, ring, { p: [s * .62, 4.9, .83], to: orb, cast: false }); sph(.5, white, { p: [s * .72, .9, .55], s: [1, 1.7, 1], to: orb, cast: false }, 14, 10); });
  const nm = sign(['WILDCAT 7'], 4.2, .9, { bg: null, fg: '#0e6b34', px: 512 }); nm.rotation.z = PI / 2; nm.position.set(0, 4.6, 1.0); orb.add(nm);
  [-.7, 0, .7].forEach(x => cone(.5, 1.0, black, { p: [x, -.3, x ? 0 : .5], to: orb }, 14));
  /* engine flames and their light */
  const flames = [[0, 3.0, 1.2, 1.0], [-2.85, .2, -1.3, 1.5], [2.85, .2, -1.3, 1.5]].map(fl => { const c = cone(.9 * fl[3], 9, glow(0xffc36a, 4.5, { o: .95 }), { p: [fl[0], fl[1] - 4.5, fl[2]], r: [PI, 0, 0], to: ship, cast: false }, 16); const c2 = cone(.5 * fl[3], 6, glow(0xfff4d6, 6), { p: [fl[0], fl[1] - 3, fl[2]], r: [PI, 0, 0], to: ship, cast: false }, 12); return [c, c2]; });
  const fireL = new THREE.PointLight(0xffb060, 0, 62, 0); fireL.position.set(0, -2, 4); ship.add(fireL);
  /* smoke: billows at the pad, then a trail. Each puff is a cluster of lumps, turned its own way, so the cloud boils and does not look like a pile of balls */
  const NS = 110, SR = rng(71), sm = Array.from({ length: NS }, () => [SR(), SR(), SR(), SR()]);
  const puffG = (() => { const q = rng(77), parts = [new THREE.SphereGeometry(.7, 14, 10)]; for (let i = 0; i < 10; i++) { const u = q() * 2 - 1, a = q() * TAU, w = Math.sqrt(1 - u * u), r = .3 + q() * .24, s = new THREE.SphereGeometry(r, 10, 8); s.translate(w * Math.cos(a) * .6, u * .6, w * Math.sin(a) * .6); parts.push(s); } return mergeGeometries(parts); })();
  const smoke = instDyn(puffG, mat(0xf1ece6, { r: 1, e: 0xffc890, ei: .25 }), NS); g.add(smoke);
  /* console: a desk of switches and lamps under three monitors, the countdown clock and the big button */
  const con = grp({ p: [1.5, .3, 1.0], r: [0, -.35, 0], to: g }), desk = mat(0x2f3540, { r: .5, m: .3, t: 'metal', tl: true }), ink = mat(0x15171b, { r: .6, t: 0 });
  rbox(2.6, .9, .9, .06, desk, { p: [0, .45, 0], to: con }); rbox(2.7, .08, 1.0, .03, dk, { p: [0, .93, 0], to: con }); box(2.5, .1, .84, dk, { p: [0, .05, 0], to: con, cast: false });
  [-.44, .44].forEach(x => box(.008, .68, .01, ink, { p: [x, .5, .452], to: con, cast: false })); [-.5, .38, .5].forEach(x => box(.02, .12, .02, steel, { p: [x, .56, .462], to: con, cast: false }));
  [-.86, .86].forEach(x => con.add(inst(new THREE.BoxGeometry(.5, .012, .012), ink, 9, (i, d) => d.position.set(x, .2 + i * .03, .452), { cast: false })));
  con.add(sign(['WILDCAT 7 · FLIGHT DESK'], .62, .075, { p: [0, .8, .453], bg: '#d7dbe0', fg: '#1d1a16', px: 512, radius: .15 }));
  const pan = grp({ p: [0, 1.0, .25], r: [.2, 0, 0], to: con }); rbox(2.0, .05, .46, .015, mat(0x3a404b, { r: .45, m: .4, t: 'metal', tl: true }), { to: pan });
  rbox(.58, .016, .2, .006, ink, { p: [0, .033, .08], to: pan, cast: false });
  pan.add(inst(new THREE.BoxGeometry(.03, .012, .034), mat(0x3c4149, { r: .5, t: 0 }), 56, (i, d) => d.position.set(-.26 + (i % 14) * .04, .046, .017 + Math.floor(i / 14) * .042), { cast: false }));
  { const KR = rng(79), lampG = new THREE.CylinderGeometry(.017, .019, .016, 10), bank = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) bank.push([-.92 + c * .08, .033, -.07 + r * .075]); for (let c = 0; c < 18; c++) bank.push([-.36 + c * .075, .033, -.175]);
    const pick = bank.map(() => Math.floor(KR() * 6)), place = own => (i, d) => d.position.set(own[i][0], own[i][1], own[i][2]);
    [0x3ddc84, 0xffb02e, 0x39e6ff, 0xff3b30].forEach((c, k) => { const own = bank.filter((_, i) => pick[i] === k); if (own.length) pan.add(inst(lampG, glow(c, 1.5), own.length, place(own), { cast: false })); });
    const off = bank.filter((_, i) => pick[i] > 3); pan.add(inst(lampG, mat(0x59606c, { r: .5, t: 0 }), off.length, place(off), { cast: false })); }
  [.5, .66].forEach((x, i) => { cyl(.042, .046, .03, dk, { p: [x, .04, .09], to: pan }, 18); box(.006, .004, .034, mat(0xf4f6f8, { t: 0 }), { p: [x + (i ? .012 : -.01), .057, .078], r: [0, i ? -.6 : .5, 0], to: pan, cast: false }); });
  for (let i = 0; i < 5; i++) { cyl(.012, .012, .008, steel, { p: [.46 + i * .07, .03, -.06], to: pan, cast: false }, 8); pan.add(bar([.46 + i * .07, .03, -.06], [.46 + i * .07, .07, -.06 + (i % 2 ? .018 : -.018)], .005, steel, { sg: 6, cast: false })); }
  rbox(.07, .03, .09, .008, mat(0xe2281e, { r: .4, t: 0 }), { p: [.86, .04, .08], to: pan }); box(.085, .006, .1, mat(0xf9c31d, { r: .5, t: 0 }), { p: [.86, .026, .08], to: pan, cast: false });
  const scr = [-.85, 0, .85].map((x, i) => { const m = grp({ p: [x, 1.45, -.25], r: [-.12, (1 - i) * -.25, 0], to: con }); rbox(.78, .56, .06, .03, dk, { to: m }); box(.05, .3, .05, dk, { p: [0, -.38, 0], to: m }); cyl(.13, .15, .02, dk, { p: [x, .98, -.25], to: con, cast: false }, 18); box(.018, .008, .004, glow(0x3ddc84, 2), { p: [.33, -.255, .031], to: m, cast: false });
    const t = ctex(256, 180, (c, w, h) => { c.fillStyle = '#06131f'; c.fillRect(0, 0, w, h); c.strokeStyle = ['#39e6ff', '#3ddc84', '#ffd84f'][i]; c.lineWidth = 5; c.beginPath(); for (let k = 0; k <= 12; k++) { const y = h * .55 - Math.sin(k * (1 + i * .6)) * 28 - k * (i === 1 ? 4 : 0); k ? c.lineTo(20 + k * 18, y) : c.moveTo(20 + k * 18, y); } c.stroke(); c.font = `28px ${FONT_D}`; c.fillStyle = '#bfefff'; c.fillText(['LESSON', 'CHECKS', 'FEEDBACK'][i], 18, 34); c.fillStyle = '#3ddc84'; c.fillText('GO', w - 58, h - 16); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(.7, .48), new THREE.MeshBasicMaterial({ map: t })); p.material.color.setScalar(1.5); p.position.z = .035; m.add(p); return p; });
  /* on the desk: a mug and the launch checklist */
  { const mug = mat(0x0e6b34, { r: .4, t: 0 }); lathe([[0, 0], [.04, 0], [.045, .01], [.045, .1], [.04, .1], [.04, .015], [0, .015]], mug, { n: 18, p: [1.17, .97, .28], to: con }); torus(.03, .008, mug, { p: [1.215, 1.02, .28], to: con, cast: false }, TAU, 12); disc(.039, mat(0x2a1a10, { r: .3, t: 0 }), { p: [1.17, 1.055, .28], r: [-PI / 2, 0, 0], to: con, cast: false }, 14);
    const cl = ctex(256, 340, (c, w, h) => { c.fillStyle = '#fbf7ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#0e6b34'; c.font = `34px ${FONT_D}`; c.fillText('LAUNCH CHECKS', 22, 52); c.font = `700 24px ${FONT_T}`; ['Lesson redesigned', 'AI use checked', 'Feedback ready', 'Sources shown', 'Students first'].forEach((s, i) => { c.fillStyle = '#1d1a16'; c.fillText(s, 60, 104 + i * 46); c.strokeStyle = '#0e6b34'; c.lineWidth = 5; c.beginPath(); c.moveTo(24, 96 + i * 46); c.lineTo(34, 106 + i * 46); c.lineTo(50, 84 + i * 46); c.stroke(); }); });
    const cbd = grp({ p: [-1.17, .975, .26], r: [0, .35, 0], to: con }); rbox(.26, .012, .35, .01, mat(0x8a5a2b, { r: .7, t: 'wood', ts: .3, tl: true }), { to: cbd }); plane(.23, .3, new THREE.MeshStandardMaterial({ map: cl, roughness: .8 }), { p: [0, .008, .012], r: [-PI / 2, 0, 0], to: cbd, cast: false }); box(.1, .02, .03, steel, { p: [0, .016, -.155], to: cbd, cast: false }); }
  const ped = grp({ p: [-1.0, .3, 1.75], to: g }); cyl(.28, .36, .95, desk, { p: [0, .475, 0], to: ped }, 28); cyl(.36, .36, .08, mat(0xf9c31d, { r: .35, m: .5 }), { p: [0, .98, 0], to: ped }, 28);
  cyl(.43, .45, .04, dk, { p: [0, .02, 0], to: ped }, 28); ped.add(inst(new THREE.CylinderGeometry(.022, .022, .03, 6), steel, 8, (i, d) => d.position.set(Math.cos(i / 8 * TAU + .39) * .4, .05, Math.sin(i / 8 * TAU + .39) * .4), { cast: false }));
  { const hz = ctex(256, 32, (c, w, h) => { c.fillStyle = '#f9c31d'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1a16'; for (let i = -1; i < 9; i++) { c.beginPath(); c.moveTo(i * 32, h); c.lineTo(i * 32 + 16, h); c.lineTo(i * 32 + 32, 0); c.lineTo(i * 32 + 16, 0); c.fill(); } }, { repeat: [3, 1] });
    cyl(.336, .347, .12, new THREE.MeshStandardMaterial({ map: hz, roughness: .6 }), { p: [0, .25, 0], to: ped, cast: false }, 28); }
  torus(.292, .02, steel, { p: [0, 1.03, 0], r: [PI / 2, 0, 0], to: ped, cast: false });
  g.add(tube([[.3, .325, .58], [0, .322, 1.0], [-.3, .322, 1.5], [-.62, .325, 1.72]], .02, ink, { cast: false }));
  const btn = cyl(.26, .28, .16, mat(0xe2281e, { r: .3, e: 0xff2a1a, ei: .6 }), { p: [0, 1.08, 0], to: ped }, 24);
  ped.add(sign(['LAUNCH'], .5, .16, { p: [0, .7, .345], bg: '#f9c31d', fg: '#1d1a16', px: 256, radius: .2 }));
  /* countdown board on the deck, with feet, a brace, a hood and two announcer horns */
  const cb = grp({ p: [4.3, .3, -1.2], r: [0, -.5, 0], to: g }); [-.9, .9].forEach(x => { box(.1, 2.2, .1, dk, { p: [x, 1.1, 0], to: cb }); box(.5, .04, .5, dk, { p: [x, .02, 0], to: cb }); }); rbox(2.6, 1.5, .2, .06, dk, { p: [0, 2.7, 0], to: cb });
  cb.add(bar([-.9, .25, 0], [.9, 1.75, 0], .022, dk, { sg: 6 }), bar([.9, .25, 0], [-.9, 1.75, 0], .022, dk, { sg: 6 })); box(2.74, .06, .36, dk, { p: [0, 3.49, .06], to: cb });
  [-1.05, 1.05].forEach(x => { const hn = grp({ p: [x, 3.72, .05], r: [.1, x * -.3, 0], to: cb }); mesh(new THREE.CylinderGeometry(.16, .04, .3, 16, 1, true), mat(0x9aa0a8, { r: .5, m: .4, side: THREE.DoubleSide, t: 0 }), { r: [PI / 2, 0, 0], to: hn }); cyl(.05, .05, .14, dk, { p: [0, 0, -.2], r: [PI / 2, 0, 0], to: hn }, 10); box(.04, .2, .04, dk, { p: [0, -.12, -.1], to: hn, cast: false }); });
  const cnt = ['T-3', 'T-2', 'T-1', 'LIFTOFF!'].map((tx, i) => { const s = sign([tx], 2.3, 1.2, { p: [0, 2.7, .11], bg: '#0a0c10', fg: i === 3 ? '#3ddc84' : '#ffb02e', px: 512, glow: 2, radius: .08 }); cb.add(s); return s; });
  const hold = sign(['GO FOR LAUNCH'], 2.3, 1.2, { p: [0, 2.7, .11], bg: '#0a0c10', fg: '#39e6ff', px: 512, glow: 1.6, radius: .08 }); cb.add(hold);
  /* confetti for the celebration */
  const NC = 90, CR = rng(9), cf = Array.from({ length: NC }, () => [CR(), CR(), CR(), CR()]);
  const conf = instDyn(new THREE.PlaneGeometry(.14, .09), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), NC); g.add(conf);
  const cc = new THREE.Color(); cf.forEach((c, i) => conf.setColorAt(i, cc.set(i % 3 ? (i % 3 === 1 ? 0xf9c31d : 0x2fd070) : 0xffffff)));

  const T = [.9, 1.6, 2.3], PRESS = 3.0, LIFT = 3.75, alt = t => (t < LIFT ? 0 : 2.1 * Math.pow(t - LIFT, 2.1));
  const CP = [-1.75, .3, 1.55];
  return {
    id: 'w7', dur: 10.6, clock: clock(.65, [3.0, 1.28], [6.0, 1.32], [10.6, 1.24]), group: g, mirror: { y: -.03 }, ...wk(7),
    env: ENV({ sky: [0x0a1c4a, 0xff9858, 0x3f6a4a], stars: .7, sun: [0xffb070, .25, .04, -.95], fog: [0x8a6a7a, 90, 420], hemi: [0xa9b8ff, 0x4a3a3a, .55], key: [0xffc890, 1.5, .45, .4, -.6], rim: [0xcfdcff, 1.55, -.45, .5, .7], env: .25, shadow: 9, center: [0, 0, 1], bloom: .5 }),
    update(t, f) {
      cat.wear(['headset']);
      const burn = ss(t, PRESS + .05, PRESS + .5), y = alt(t), rumble = burn * (1 - ss(t, 6.5, 9)) ;
      /* the Wildcat: paw hovering, slam, look back, then pure joy */
      const press = ss(t, PRESS - .16, PRESS) * (1 - ss(t, PRESS + .12, PRESS + .4));
      const bx = -1.0, bz = 1.75, by = 1.47;
      const ready = { ...stand(t), pos: CP, face: .25, armL: { to: [bx + .02, by + .62 - (.5 + .5 * Math.sin(t * 6)) * .1 - press * .6, bz], w: true, pole: [1, -.2, -.6], thumb: [-.6, .3, .6], curl: .05 }, armR: ARM.hip(-1), head: [.05, .25, 0], look: [.4, -.3], jaw: .4, mood: -.15, lean: [.05 + press * .12, .12, 0] };
      const back = { ...stand(t), pos: CP, face: .25 + 1.9, lean: [-.1, 0, 0], head: [-.45, .2, 0], armL: { to: [.8, 1.9, .5], pole: [1, -.6, 0], curl: 0 }, armR: { to: [-.8, 1.9, .5], pole: [-1, -.6, 0], curl: 0 }, jaw: .9, mood: -.9 };
      const J = jump(t, 6.2, { h: .34, k: ss(t, 6.2, 6.45) });
      const joy = { ...stand(t), pos: [CP[0], CP[1] + J.y, CP[2]], face: .15, armL: ARM.cheer(1, t), armR: ARM.cheer(-1, t + .3), jaw: 1, mood: -1, bob: J.bob, legL: J.legL, legR: J.legR };
      const k1 = ss(t, PRESS + .35, PRESS + .8), k2 = ss(t, 5.9, 6.3);
      let p = mix(mix(ready, back, k1), joy, k2); p.pos = k2 > 0 ? joy.pos : CP; p.face = lerp(lerp(ready.face, back.face, k1), joy.face, k2);
      p.pos = [p.pos[0] + Math.sin(t * 38) * .006 * rumble, p.pos[1], p.pos[2]];
      cat.pose({ ...p, t });
      btn.position.y = 1.08 - press * .08; btn.material.emissiveIntensity = .6 + Math.sin(t * 8) * .3 + press * 3;
      /* countdown board */
      const stage = t < T[0] ? -1 : t < T[1] ? 0 : t < T[2] ? 1 : t < PRESS ? 2 : 3;
      hold.visible = stage < 0; cnt.forEach((c, i) => { c.visible = i === stage; if (c.visible) c.scale.setScalar(1 + .12 * Math.sin(clamp((t - (i < 3 ? T[i] : PRESS)) * 6, 0, PI))); });
      scr.forEach((s, i) => s.material.color.setScalar(1.3 + .3 * Math.sin(t * 7 + i * 2)));
      sock.rotation.set(0, PI - .3 + Math.sin(t * 1.3) * .14, Math.sin(t * 2.3) * .05);
      /* liftoff */
      ship.position.set(PAD[0] + Math.sin(t * 50) * .04 * burn * (y < 3 ? 1 : 0), .5 + y, PAD[2]); ship.rotation.z = -ss(t, 6, 11.2) * .1;
      arms.forEach((a, i) => a.rotation.y = -ss(t, PRESS - .6 + i * .2, PRESS + .3 + i * .2) * 1.3);
      flames.forEach(([a, b], i) => { const fl = burn * (1 + .15 * Math.sin(t * 43 + i * 2)); a.scale.set(fl, fl * (1 + ss(t, LIFT, LIFT + 2) * .8), fl); b.scale.copy(a.scale); a.visible = b.visible = burn > .02; a.position.y = (i ? .2 : 3.0) - 4.5 * a.scale.y; b.position.y = (i ? .2 : 3.0) - 3 * b.scale.y; });
      fireL.intensity = burn * 1.1 * (1 + .1 * Math.sin(t * 40)) * (1 - ss(t, 6.5, 9.5) * .6);
      smoke.upd((i, d) => { const s = sm[i];
        if (i < 60) { const k = seg(t, PRESS + s[0] * .9, PRESS + s[0] * .9 + 4.6); if (k <= 0) { d.scale.setScalar(.001); return; } const a = s[1] * TAU, r = eOut(k) * (9 + s[2] * 22); d.position.set(PAD[0] + Math.cos(a) * r, 1 + eOut(k) * (2 + s[3] * 9), PAD[2] + Math.sin(a) * r * .6 + 3); d.scale.setScalar((1.5 + s[2] * 3.2) * (.3 + eOut(k)) * (1 - ss(k, .8, 1) * .4)); d.rotation.set(s[0] * 6, s[1] * 6 + k * .7, s[3] * 6); }
        else { const te = LIFT + (i - 60) / 50 * 6.4, k = seg(t, te, te + 4.5); if (k <= 0) { d.scale.setScalar(.001); return; } d.position.set(PAD[0] + (s[0] - .5) * 2.4 * k + k * 3 * s[2], .5 + alt(te) - 5 + k * 2, PAD[2] + (s[1] - .5) * 2.4 * k); d.scale.setScalar((1.1 + s[2] * 1.6) * (.5 + k * 1.8)); d.rotation.set(s[1] * 6, s[0] * 6 + k * .5, s[3] * 6); } });
      conf.upd((i, d) => { const c = cf[i], k = (t - 6.25) * (.45 + c[3] * .5); if (k < 0) { d.scale.setScalar(.001); return; } d.position.set(CP[0] + (c[0] - .5) * 6, 4.6 - k * 2.2 + c[1] * 2, CP[2] + (c[2] - .5) * 4); d.rotation.set(t * 5 + i, t * 3 + i * 2, i); if (d.position.y < .35) d.scale.setScalar(.001); });
      /* camera: over the console to the pad, tilt up with the climb, then back to the Wildcat */
      const sh = rumble * .03;
      /* the coat's gain for this light, measured on the picture: his lit fur reads as the official gold */
      f.coat = path(t, [[0, [1.23, 1.72, .8]], [1.5, [1.17, 1.68, .76]], [3.3, [1.13, 1.67, .73]], [3.9, [1.5, 2.1, .98]], [4.5, [1.5, 2.1, .98]], [5.4, [1.35, 1.95, .88]], [6.3, [1.27, 1.72, .83]], [10.6, [1.29, 1.72, .84]]]);
      f.pos = path(t, [[0, [-3.6, 1.6, 6.4]], [PRESS, [-3.2, 1.55, 5.9]], [6.0, [-3.9, 1.3, 6.6]], [11.2, [-3.4, 1.45, 6.2]]]); f.shake = sh;
      f.look = path(t, [[0, [.6, 2.3, 0]], [PRESS, [.8, 2.5, 0]], [4.4, [3.2, 4.5, -20]], [6.0, [3.4, 6.5 + Math.min(y, 26) * .16, -20]], [7.0, [.2, 3.2, 0]], [11.2, [.4, 3.6, 0]]]); f.fov = path(t, [[0, 40], [4.4, 44], [11.2, 44]]);
      f.exposure = 1 + burn * .05; f.bloom = .5 - burn * .15;
      /* big countdown */
      if (stage >= 0 && stage < 3) { const k = (t - T[stage]) / .7; f.big = String(3 - stage); f.bigS = lerp(1.5, .9, eOut(clamp(k * 2.2))); f.bigA = 1 - ss(k, .7, 1); }
      else if (t >= PRESS && t < PRESS + 1.7) { const k = (t - PRESS) / 1.7; f.big = 'LIFTOFF!'; f.bigY = -11.5; f.bigS = lerp(.5, .62, eOut(clamp(k * 3))); f.bigA = 1 - ss(k, .75, 1); }
    },
  };
}
