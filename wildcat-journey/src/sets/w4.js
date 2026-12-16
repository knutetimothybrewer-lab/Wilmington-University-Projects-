/* Week 4, The Custom Garage: one lesson (the car) tuned for every learner. Accommodate, then modify. */
import { THREE, C, mat, glow, puff, box, rbox, cyl, sph, cone, plane, disc, grp, sign, ctex, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, win, pop, bar, torus, eOut, eIO, eIn, clamp, tube, FONT_D, FONT_T, path } from '../kit.js';
import { stand, mix, ARM } from '../cat.js';
import { ENV, wk, clock } from './index.js';

function holo(title, sub, icon, col) {
  const t = ctex(768, 448, (c, w, h) => {
    c.fillStyle = 'rgba(8,20,40,.82)'; c.beginPath(); c.roundRect(0, 0, w, h, 30); c.fill();
    c.strokeStyle = col; c.lineWidth = 10; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 26); c.stroke();
    c.font = `92px ${FONT_D}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, w / 2, 76);
    c.font = `700 40px ${FONT_T}`; c.fillStyle = '#e8f6ff'; c.fillText(sub, w / 2, h - 54);
    c.strokeStyle = '#e8f6ff'; c.fillStyle = '#e8f6ff'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round'; icon(c, w, h);
  });
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide });
  return new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.69), m);
}
const flag = (c, x, y, col) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 74); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - 74); c.lineTo(x + 46, y - 58); c.lineTo(x, y - 40); c.fill(); };

function car(body) {
  const g = new THREE.Group(), paint = new THREE.MeshPhysicalMaterial({ color: body, roughness: .28, metalness: .55, clearcoat: 1, clearcoatRoughness: .12 });
  const dark = mat(0x0c0d10, { r: .25, m: .5 }), glass = mat(0x10202c, { r: .08, m: .7, env: 1.6 }), goldM = mat(0xf9c31d, { r: .3, m: .8 });
  rbox(4.3, .5, 1.86, .2, paint, { p: [0, .62, 0], to: g });
  rbox(1.5, .3, 1.8, .14, paint, { p: [-1.45, .86, 0], to: g });            /* rear deck */
  rbox(2.0, .5, 1.56, .22, glass, { p: [-.35, 1.05, 0], to: g });
  rbox(1.5, .08, 1.5, .03, paint, { p: [-.4, 1.31, 0], to: g });
  box(4.32, .07, 1.9, dark, { p: [0, .4, 0], to: g });
  box(4.2, .06, .06, goldM, { p: [0, .7, .935], to: g, cast: false }); box(4.2, .06, .06, goldM, { p: [0, .7, -.935], to: g, cast: false });
  /* spoiler */
  [-.7, .7].forEach(z => box(.08, .34, .08, dark, { p: [-1.95, 1.12, z], to: g })); rbox(.5, .06, 1.9, .02, paint, { p: [-1.98, 1.3, 0], to: g });
  /* wheels */
  const wheels = [];
  [[1.4, .93], [1.4, -.93], [-1.4, .93], [-1.4, -.93]].forEach(w => {
    const wh = grp({ p: [w[0], .44, w[1]], to: g });
    cyl(.44, .44, .34, dark, { r: [PI / 2, 0, 0], to: wh }, 28);
    cyl(.27, .27, .36, goldM, { r: [PI / 2, 0, 0], to: wh }, 20);
    for (let i = 0; i < 5; i++) box(.07, .5, .37, dark, { r: [0, 0, i / 5 * PI], to: wh, cast: false });
    cyl(.08, .08, .38, goldM, { r: [PI / 2, 0, 0], to: wh }, 10);
    wheels.push(wh);
  });
  /* lights */
  const head = [.62, -.62].map(z => box(.06, .12, .44, glow(0xeaf6ff, .3), { p: [2.13, .68, z], to: g, cast: false }));
  [.6, -.6].forEach(z => box(.06, .1, .5, glow(0xff2a3a, 1.6), { p: [-2.15, .72, z], to: g, cast: false }));
  box(.05, .16, .9, dark, { p: [2.15, .5, 0], to: g, cast: false });
  /* engine bay and hood */
  box(1.25, .05, 1.5, dark, { p: [1.3, .84, 0], to: g, cast: false });
  rbox(.7, .22, .9, .05, mat(0x8b9099, { m: .8, r: .3 }), { p: [1.3, .9, 0], to: g });
  const eng = [[1.3, 1.03, .25], [1.3, 1.03, -.25], [1.05, 1.0, 0]].map((p, i) => cyl(.09, .09, .1, glow(i === 2 ? 0x39e6ff : 0xc86bff, 1.2), { p, to: g, cast: false }, 12));
  const hood = grp({ p: [.62, .88, 0], to: g }); rbox(1.5, .06, 1.8, .03, paint, { p: [.76, 0, 0], to: hood });
  box(.9, .07, .16, goldM, { p: [.9, .012, 0], to: hood, cast: false });
  /* underglow */
  const ug = box(3.6, .02, 1.5, glow(0xa64dff, 1.5), { p: [0, .3, 0], to: g, cast: false });
  /* twin exhausts, and the flames they spit when the engine is pushed */
  const flames = [.5, -.5].map(z => { cyl(.07, .07, .26, mat(0xc9ced6, { m: .95, r: .2 }), { p: [-2.2, .4, z], r: [0, 0, PI / 2], to: g }, 14);
    const f = cone(.085, .7, glow(0x7fd4ff, 3, { add: true }), { p: [-2.7, .4, z], r: [0, 0, PI / 2], to: g, cast: false }, 12); f.geometry = f.geometry.clone().translate(0, .35, 0); f.position.x = -2.32; f.scale.setScalar(.001); return f; });
  return { g, wheels, head, hood, eng, ug, paint, flames };
}

export default function w4({ cat }) {
  const g = new THREE.Group();
  /* floor and walls */
  /* ---- the way out, worked out first because the door has to stand where it ends: straight out along the car's own nose until it is
     clear of the Wildcat, one long right-hand sweep that eases in and eases out, then straight through the back wall and down the street ---- */
  const WZ = -5.6, PSI = .3787, DW = 4.6, DH = 3.5;                  /* the back wall's line; the angle of the street beyond it; the door's width and height */
  const P0 = [1.7, -.7], YAW0 = PI + .42, D0 = [-Math.cos(.42), Math.sin(.42)], D3 = [-Math.sin(PSI), -Math.cos(PSI)], LS = 2.0, LT = 7.4;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), TH0 = Math.atan2(D0[1], D0[0]), DTH = wrap(Math.atan2(D3[1], D3[0]) - TH0);
  const NL = 400, LUT = [[P0[0] + D0[0] * LS, P0[1] + D0[1] * LS]];
  for (let i = 0; i < NL; i++) { const u = (i + .5) / NL, th = TH0 + DTH * u * u * (3 - 2 * u), q = LUT[i]; LUT.push([q[0] + Math.cos(th) * LT / NL, q[1] + Math.sin(th) * LT / NL]); }
  const PE = LUT[NL], SL = LS + LT + (WZ - PE[1]) / D3[1], DX = PE[0] + D3[0] * (WZ - PE[1]) / D3[1];     /* where the sweep ends; how far it is to the wall; where the door stands */
  const road = d => {                /* the point, and the direction of travel, d metres along the way out */
    if (d <= LS) return [P0[0] + D0[0] * d, P0[1] + D0[1] * d, D0[0], D0[1]];
    if (d >= LS + LT) return [PE[0] + D3[0] * (d - LS - LT), PE[1] + D3[1] * (d - LS - LT), D3[0], D3[1]];
    const u = (d - LS) / LT, k = u * NL, i = Math.min(NL - 1, Math.floor(k)), a = LUT[i], b = LUT[i + 1], th = TH0 + DTH * u * u * (3 - 2 * u);
    return [lerp(a[0], b[0], k - i), lerp(a[1], b[1], k - i), Math.cos(th), Math.sin(th)];
  };
  plane(40, 20.6, mat(0x16181d, { r: .3, m: .3, env: .7 }), { r: [-PI / 2, 0, 0], p: [0, 0, 4.7], to: g, cast: false });
  const wallT = ctex(256, 256, (c) => { c.fillStyle = '#1b1e27'; c.fillRect(0, 0, 256, 256); const R = rng(9); for (let r = 0; r < 8; r++) for (let k = -1; k < 4; k++) { c.fillStyle = ['#262a36', '#222632', '#2b2f3c'][Math.floor(R() * 3)]; c.fillRect(k * 64 + (r % 2 ? 32 : 0) + 2, r * 32 + 2, 60, 28); } }, { repeat: [10, 3] });
  const wallM = (w, h) => { const t = wallT.clone(); t.needsUpdate = true; t.repeat.set(w / 4, h / 2.667); return new THREE.MeshStandardMaterial({ map: t, roughness: .9 }); };
  [[-20, DX - DW / 2, 0, 8], [DX + DW / 2, 20, 0, 8], [DX - DW / 2, DX + DW / 2, DH, 8]].forEach(([x0, x1, y0, y1]) => box(x1 - x0, y1 - y0, .4, wallM(x1 - x0, y1 - y0), { p: [(x0 + x1) / 2, (y0 + y1) / 2, WZ], to: g, cast: false }));
  box(40, .08, .1, glow(0xff3dd0, 2.6), { p: [0, 4.9, -5.36], to: g, cast: false });
  [[-20, DX - DW / 2 - .34], [DX + DW / 2 + .34, 20]].forEach(([a, b]) => box(b - a, .08, .1, glow(0x39e6ff, 2.2), { p: [(a + b) / 2, .22, -5.36], to: g, cast: false }));
  /* the roller door: steel frame, hazard stripes, the slatted door itself (it rolls up into the wall above) and a warning beacon */
  const steelD = mat(0x15171c, { m: .6, r: .35 });
  [-1, 1].forEach(s => box(.28, DH + .2, .56, steelD, { p: [DX + s * (DW / 2 + .14), (DH + .2) / 2, WZ], to: g, cast: false }));
  box(DW + .56, .3, .56, steelD, { p: [DX, DH + .15, WZ], to: g, cast: false });
  rbox(DW + .4, .55, .5, .1, steelD, { p: [DX, DH + .6, WZ + .3], to: g, cast: false });
  const hazT = ctex(256, 32, (c, w, h) => { c.fillStyle = '#f5c518'; c.fillRect(0, 0, w, h); c.fillStyle = '#15171c'; for (let i = -1; i < 9; i++) { c.beginPath(); c.moveTo(i * 32, h); c.lineTo(i * 32 + 16, h); c.lineTo(i * 32 + 32, 0); c.lineTo(i * 32 + 16, 0); c.fill(); } }, { repeat: [4, 1] }), hazM = new THREE.MeshStandardMaterial({ map: hazT, roughness: .6 });
  box(DW, .02, .3, hazM, { p: [DX, .011, WZ + .36], to: g, cast: false }); box(DW + .56, .16, .02, hazM, { p: [DX, DH + .15, WZ + .29], to: g, cast: false });
  const slatT = ctex(64, 256, (c, w, h) => { for (let i = 0; i < 16; i++) { const y = i * 16, gr = c.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, '#5b6270'); gr.addColorStop(.7, '#303542'); gr.addColorStop(1, '#14161b'); c.fillStyle = gr; c.fillRect(0, y, w, 16); } });
  const door = box(DW, DH, .06, new THREE.MeshStandardMaterial({ map: slatT, roughness: .45, metalness: .6 }), { p: [DX, DH / 2, WZ], to: g, cast: false });
  const beacon = sph(.12, glow(0xffa51f, 1), { p: [DX, DH + 1.08, WZ + .42], to: g, cast: false }, 12, 8);
  cyl(.14, .16, .08, steelD, { p: [DX, DH + .93, WZ + .42], to: g, cast: false }, 12);
  const beaconL = new THREE.PointLight(0xffa51f, 0, 9, 1.6); beaconL.position.set(DX, DH + .7, WZ + 1.1); g.add(beaconL);
  /* the skyline, painted once: it fills the window and closes the far end of the street */
  const cityT = ctex(1024, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#120a2e'); gr.addColorStop(1, '#3a1458'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const R = rng(12); for (let i = 0; i < 16; i++) { const x = i * 66 - 10 + R() * 20, bw = 50 + R() * 50, bh = 140 + R() * 300; c.fillStyle = ['#0c0a1c', '#130f2a', '#0a0818'][i % 3]; c.fillRect(x, h - bh, bw, bh);
      for (let y = h - bh + 14; y < h - 10; y += 22) for (let xx = x + 8; xx < x + bw - 10; xx += 16) if (R() > .55) { c.fillStyle = ['#ffd27a', '#7ae6ff', '#ff7ae6'][Math.floor(R() * 3)]; c.fillRect(xx, y, 8, 11); } }
    c.strokeStyle = 'rgba(190,220,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = R() * w, y = R() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y + 34); c.stroke(); }
  });
  /* the street outside: wet road, lamps, shop signs with made-up names, tall dark blocks with lit windows, rain */
  plane(150, 150, mat(0x0a0b0f, { r: .2, m: .4, env: 1.1 }), { r: [-PI / 2, 0, 0], p: [-20, -.004, WZ - 75], to: g, cast: false });
  const out = grp({ p: [DX, 0, WZ], r: [0, PSI, 0], to: g });
  {
    const R = rng(21), addM = (col, k, t) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const poolT = ctex(128, 128, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const smearT = ctex(32, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.25, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const g2 = c.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g2; c.fillRect(0, 0, w, h); });
    const facT = ctex(256, 512, (c, w, h) => { c.fillStyle = '#0c0d15'; c.fillRect(0, 0, w, h); for (let y = 10; y < h - 20; y += 30) for (let x = 10; x < w - 14; x += 26) { const r = R(); c.globalAlpha = r > .6 ? .5 + R() * .5 : 1; c.fillStyle = r > .6 ? ['#ffd27a', '#7ae6ff', '#ff9ad8', '#ffe9c0'][Math.floor(R() * 4)] : '#12141e'; c.fillRect(x, y, 16, 20); } c.globalAlpha = 1; });
    const bm = h => { const t = facT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, h / 12); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .85, roughness: .8 }); };
    out.add(inst(new THREE.BoxGeometry(.16, .012, 1.7), glow(0xffe9a8, .55), 22, (i, d) => { d.position.set(0, .004, -5 - i * 4.2); }, { cast: false, recv: false }));
    const names = [['NOODLES', '#ff7ae6'], ['ARCADE', '#39e6ff'], ['OPEN 24H', '#ffd84f'], ['DINER', '#7dff9a'], ['TYRES', '#ff8a3d'], ['RECORDS', '#c58bff'], ['TEA BAR', '#39e6ff'], ['CINEMA', '#ff7ae6']];
    for (let i = 0; i < 7; i++) [-1, 1].forEach(sd => {
      const z = -(sd < 0 ? 14 : 9) - i * 13.5 - R() * 2, h = 10 + R() * 13, wd = 10.5 + R() * 2;
      box(8, h, wd, bm(h), { p: [sd * 11.6, h / 2, z], to: out, cast: false });
      box(8.3, .5, wd + .3, mat(0x08090d, { r: .7 }), { p: [sd * 11.6, h + .25, z], to: out, cast: false });
      const nm = names[(i * 2 + (sd > 0 ? 1 : 0)) % names.length], y = 3.6 + R() * 2.6;
      const sg = sign([nm[0]], 3.0, .78, { bg: 'rgba(6,8,16,.9)', fg: nm[1], px: 512, glow: 2.3, border: nm[1], radius: .16 }); sg.position.set(sd * 6.2, y, z + 2 + R() * 3); sg.material.fog = false; out.add(sg);
      box(.08, .08, 1.5, steelD, { p: [sd * 6.9, y + .5, z + 2], to: out, cast: false });
      const sm = plane(2.6, 9, addM(nm[1], .34, smearT), { r: [-PI / 2, 0, 0], p: [sd * 5.2, .012 + i * .0006, sg.position.z + 4.6], to: out, cast: false, recv: false });
      if (i < 6) { const lz = z + 5.5, lx = sd * 5.4; cyl(.05, .07, 5.4, steelD, { p: [lx, 2.7, lz], to: out, cast: false }, 8); box(1.3, .07, .07, steelD, { p: [lx - sd * .6, 5.38, lz], to: out, cast: false }); sph(.16, glow(0xffd9a0, 3.2, { fog: false }), { p: [lx - sd * 1.2, 5.3, lz], to: out, cast: false }, 10, 8);
        plane(7.5, 7.5, addM(0xffc98a, .3, poolT), { r: [-PI / 2, 0, 0], p: [lx - sd * 1.2, .016 + i * .0006, lz], to: out, cast: false, recv: false }); }
    });
    [-1, 1].forEach(sd => box(2.8, .16, 110, mat(0x1a1c24, { r: .5 }), { p: [sd * 6.2, .08, -62], to: out, cast: false }));
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(120, 52), new THREE.MeshBasicMaterial({ map: cityT, fog: false })); sky.material.color.setScalar(.75); sky.position.set(0, 24, -112); out.add(sky);
  }
  const NR = 260, RR = rng(33), rn = Array.from({ length: NR }, () => [RR() * 20 - 10, RR() * 9, -1 - RR() * 44, .7 + RR() * .6]);
  const rain = instDyn(new THREE.BoxGeometry(.014, .55, .014), glow(0xb9d4ff, .9, { o: .4 }), NR); out.add(rain);
  /* neon sign */
  const ns = grp({ p: [1.3, 4.1, -5.3], to: g }); ns.scale.setScalar(.64);   /* sits in the gap between the two screens from every camera position in this scene */
  ns.add(sign(['CUSTOM GARAGE'], 5.2, 1.0, { bg: null, fg: '#ff7ae6', px: 1024, glow: 2.6 }));
  { const W = 2.65, H = .6, fm = glow(0x39e6ff, 2.4); [[[-W, H], [W, H]], [[-W, -H], [W, -H]], [[-W, -H], [-W, H]], [[W, -H], [W, H]]].forEach(([a, b]) => ns.add(bar([a[0], a[1], 0], [b[0], b[1], 0], .032, fm, { sg: 8, cast: false }))); [[-W, H], [W, H], [-W, -H], [W, -H]].forEach(c => sph(.032, fm, { p: [c[0], c[1], 0], to: ns, cast: false }, 8, 6)); }   /* a real rectangle of neon tube around the words */
  /* window to the rainy neon city */
  const win1 = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new THREE.MeshBasicMaterial({ map: cityT })); win1.material.color.setScalar(1.25); win1.position.set(6.0, 2.9, -5.35); g.add(win1);
  [[6.0, 4.34, 5.8, .12], [6.0, 1.46, 5.8, .12]].forEach(b => box(b[2], b[3], .14, mat(0x0c0d10, { m: .5, r: .4 }), { p: [b[0], b[1], -5.3], to: g, cast: false }));
  [3.15, 5.05, 6.95, 8.85].forEach(x => box(.1, 2.9, .14, mat(0x0c0d10, { m: .5, r: .4 }), { p: [x, 2.9, -5.3], to: g, cast: false }));
  /* tool wall, toolbox, tyres */
  const tb = grp({ p: [-10.6, 0, -4.6], to: g });
  rbox(1.7, 1.25, .8, .05, mat(0xd6312a, { r: .35, m: .4 }), { p: [0, .78, 0], to: tb });
  for (let i = 0; i < 4; i++) { box(1.5, .22, .03, mat(0xb1241d, { r: .4, m: .4 }), { p: [0, .32 + i * .28, .41], to: tb, cast: false }); box(.7, .04, .05, mat(0xd7dbe0, { m: .8, r: .3 }), { p: [0, .37 + i * .28, .44], to: tb, cast: false }); }
  [-.7, .7].forEach(x => cyl(.1, .1, .08, mat(0x0c0d10), { p: [x, .1, .3], r: [0, 0, PI / 2], to: tb }, 12));
  [0, 1, 2].forEach(i => torus(.42, .2, mat(0x0c0d10, { r: .6 }), { p: [7.6, .2 + i * .4, -4.2], r: [PI / 2, 0, 0], to: g }));
  const peg = grp({ p: [-10.6, 2.6, -5.35], to: g }); box(2.4, 1.5, .06, mat(0x3a3f4c, { r: .8 }), { to: peg, cast: false });
  [[-.8, .2, .5], [-.3, .25, -.4], [.3, .1, .9], [.8, .2, -.2]].forEach(t => { const w = grp({ p: [t[0], t[1], .05], r: [0, 0, t[2]], to: peg }); box(.08, .8, .03, mat(0xd7dbe0, { m: .9, r: .25 }), { to: w, cast: false }); torus(.11, .04, mat(0xd7dbe0, { m: .9, r: .25 }), { p: [0, .45, 0], to: w, cast: false }, TAU * .78, 16); });
  /* turntable and the car */
  cyl(3.5, 3.6, .12, mat(0x23262d, { r: .3, m: .6 }), { p: [1.7, .06, -.7], to: g }, 48);
  torus(3.52, .04, glow(0x39e6ff, 2.2), { p: [1.7, .13, -.7], r: [PI / 2, 0, 0], to: g, cast: false }, TAU, 64);
  const spin = grp({ p: [1.7, .12, -.7], to: g }), K = car(0x0e7a3c); K.g.rotation.y = PI + .42; spin.add(K.g);
  const ugL = new THREE.PointLight(0xa64dff, 10, 6, 1.8); ugL.position.set(0, .25, 0); K.g.add(ugL);
  const hl = new THREE.PointLight(0xeaf6ff, 0, 7, 1.8); hl.position.set(2.8, .7, 0); K.g.add(hl);
  /* work light on the Wildcat */
  const wl = new THREE.PointLight(0xfff4e6, 10, 10, 1.5); wl.position.set(-1.2, 2.9, 2.4); g.add(wl);
  /* a step stool so the Wildcat can reach over the fender */
  rbox(.9, .3, .56, .05, mat(0xd6312a, { r: .4, m: .3 }), { p: [-.319, .27, -1.404], r: [0, .42, 0], to: g });   /* it stands just clear of the tyres, so the car can pull away past it */
  /* holo screens */
  const hA = holo('ACCOMMODATE', 'Same goal, a new way in', (c, w, h) => { c.beginPath(); c.moveTo(150, 300); c.lineTo(250, 300); c.lineTo(250, 255); c.lineTo(330, 255); c.lineTo(330, 210); c.lineTo(410, 210); c.stroke(); c.setLineDash([16, 16]); c.beginPath(); c.moveTo(640, 300); c.lineTo(430, 212); c.stroke(); c.setLineDash([]); flag(c, 420, 208, '#ffd84f'); }, '#39e6ff');
  const hB = holo('MODIFY', 'A goal that fits the learner', (c, w, h) => { c.beginPath(); c.moveTo(140, 300); c.lineTo(630, 300); c.stroke(); c.globalAlpha = .4; flag(c, 520, 296, '#e8f6ff'); c.globalAlpha = 1; flag(c, 300, 296, '#ffd84f'); c.beginPath(); c.moveTo(470, 250); c.lineTo(360, 250); c.moveTo(385, 232); c.lineTo(360, 250); c.lineTo(385, 268); c.stroke(); }, '#ff7ae6');
  hA.position.set(-2.5, 2.95, -2.6); hA.rotation.set(-.05, .26, 0); hB.position.set(4.1, 2.9, -2.2); hB.rotation.set(-.05, -.3, 0); g.add(hA, hB);
  const ok = [hA, hB].map(h => { const s = sign(['✓'], .54, .54, { bg: '#1f9d4d', fg: '#ffffff', font: FONT_T, px: 128, radius: .5, glow: 1.5 }); s.material.transparent = true; s.material.alphaTest = .08; s.position.set(1.36, .76, .05); h.add(s); return s; });
  /* robot helper */
  const bot = grp({ to: g });
  sph(.3, mat(0xb9c2d2, { r: .3, m: .2 }), { s: [1, .9, .9], to: bot }, 22, 16);
  rbox(.4, .16, .1, .05, mat(0x10202c, { r: .15 }), { p: [0, .03, .24], to: bot });
  const be = [-.09, .09].map(x => sph(.035, glow(0x39e6ff, 3), { p: [x, .04, .29], to: bot, cast: false }, 10, 8));
  cyl(.012, .012, .2, mat(0x8b9099, { m: .8 }), { p: [0, .36, 0], to: bot }, 6); sph(.045, glow(0xff7ae6, 3), { p: [0, .47, 0], to: bot, cast: false }, 10, 8);
  cone(.16, .22, glow(0x39e6ff, 1.6, { o: .55 }), { p: [0, -.38, 0], r: [PI, 0, 0], to: bot, cast: false }, 14);
  [-1, 1].forEach(s => { bot.add(bar([s * .28, -.02, .05], [s * .4, -.16, .18], .03, mat(0xd7dbe0, { m: .7, r: .3 }))); sph(.05, mat(0xd7dbe0, { m: .7, r: .3 }), { p: [s * .4, -.16, .18], to: bot }, 8, 6); });
  /* wrench */
  const wr = grp({ to: g }), steel = mat(0xd7dbe0, { m: .95, r: .22 });
  box(.05, .05, .62, steel, { p: [0, 0, .2], to: wr }); torus(.085, .035, steel, { p: [0, 0, .58], r: [0, PI / 2, 0], to: wr }, TAU * .76, 16); torus(.06, .03, steel, { p: [0, 0, -.16], r: [0, PI / 2, 0], to: wr }, TAU, 14);
  /* sparks */
  const NSP = 40, SR = rng(6), sp = Array.from({ length: NSP }, () => [SR() * TAU, SR(), SR(), SR()]);
  const sparks = instDyn(new THREE.BoxGeometry(.03, .03, .12), glow(0xffd27a, 4), NSP); g.add(sparks);

  const CP = [-.29, .42, -1.32];    /* the Wildcat works from behind the front fender, facing us, far enough toward the nose that its head is clear of the raised hood */
  const EP = new THREE.Vector3(.51, 1.2, -.17);  /* the engine */

  /* ---- the getaway ---- */
  const GO = 5.3, BURN = 4.92, A1 = 12, A2 = 30, TD = Math.sqrt(2 * SL / A1);        /* when it goes; when the tyres start to spin; how hard it pulls in the garage and on the street; how long it takes to reach the door */
  const gone = t => { const a = t - GO; return a <= 0 ? 0 : .5 * A1 * a * a * a / (a + .07) + (a > TD ? .5 * (A2 - A1) * (a - TD) * (a - TD) : 0); };   /* how far it has gone: the tyres bite over the first instant, it pulls hard, and harder still once the road is clear */
  const SLIDE0 = LS + .8, SLIDE1 = LS + LT + 1.6, slide = d => { const k = seg(d, SLIDE0, SLIDE1); return -.24 * Math.pow(Math.sin(PI * k), 2) * (1 - k * .35); };     /* the stretch where the tail hangs out, and by how much */
  const carAt = t => {               /* where the car is and how it sits at time t */
    const d = gone(t), r = road(d), yawP = YAW0 + wrap(Math.atan2(-r[3], r[2]) - YAW0), drift = slide(d);
    const r2 = road(d + .5), r1 = road(Math.max(0, d - .5)), turn = wrap(Math.atan2(-r2[3], r2[2]) - Math.atan2(-r1[3], r1[2])) / (d > .5 ? 1 : d + .5);
    return { d, x: r[0], z: r[1], yaw: yawP + drift, drift, turn, hx: r[2], hz: r[3] };
  };
  /* tyre smoke: each puff is born at a rear wheel, at the spot where that wheel was at its moment */
  const NSM = 84, SMR = rng(8), smk = Array.from({ length: NSM }, (_, i) => { const b = BURN + .04 + i * .0135, c = carAt(b), sd = i % 2 ? 1 : -1, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
    /* car-local (-1.4, ±.93) to the floor: local x runs along the nose, local z across */
    const x = c.x - 1.4 * cy + sd * .93 * sy, z = c.z + 1.4 * sy + sd * .93 * cy; return { b, x, z, y: Math.hypot(x - P0[0], z - P0[1]) < 3.5 ? .12 : 0, bx: -cy, bz: sy, r: [SMR(), SMR(), SMR()] }; });
  const smoke = instDyn(new THREE.SphereGeometry(.5, 16, 12), puff(0xd6d0de, { o: .5, e: 0x5a4f72, ei: .55 }), NSM); g.add(smoke);
  /* the black lines its tyres leave */
  const NSK = 64, skid = instDyn(new THREE.BoxGeometry(.3, .006, .2), mat(0x030304, { r: .95 }), NSK * 2); skid.receiveShadow = true; g.add(skid);
  const rearAt = (d, sd) => { const r = road(d), yaw = Math.atan2(-r[3], r[2]) + slide(d), cy = Math.cos(yaw), sy = Math.sin(yaw); return [r[0] - 1.4 * cy + sd * .93 * sy, r[1] + 1.4 * sy + sd * .93 * cy]; };
  const skAt = Array.from({ length: NSK }, (_, j) => { const d = .12 + j * .21; return [-1, 1].map(sd => { const a = rearAt(d - .1, sd), b = rearAt(d + .1, sd), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
    return [x, Math.hypot(x - P0[0], z - P0[1]) < 3.5 ? .124 : .004, z, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), d]; }); });      /* each mark lies along the line its own tyre took */
  K.g.rotation.order = 'YZX';
  g.userData.car = K.g; g.userData.doorX = DX;       /* for the clearance check: the car must never touch the Wildcat, the stool or the door posts */
  return {
    id: 'w4', dur: 8.6, clock: clock(.5, [4.0, 1.5], [8.6, 1.24]), group: g, ...wk(4),
    env: ENV({ sky: [0x07060f, 0x07060f, 0x07060f], fog: [0x0b0818, 30, 80], hemi: [0xb0a4ff, 0x1a1026, .5], key: [0xf0e8ff, 1.5, -.2, .85, .6], rim: [0xff4dd8, 1.4, .75, .4, -.4], env: .5, shadow: 9, center: [1, 0, 0], bloom: .36 }),
    update(t, f) {
      cat.wear([]);
      const b1 = win(t, .9, 1.9, .12), b2 = win(t, 2.3, 3.25, .12), work = Math.max(b1, b2), crank = Math.sin(t * 15) * work;
      const done = ss(t, 3.25, 3.68), show = ss(t, 4.5, 4.9);   /* the Wildcat straightens up before the hood comes down */
      const lean = { ...stand(t), pos: CP, face: .42, lean: [.3, 0, 0], bob: -.04,
        armR: { to: [EP.x - .12, EP.y + .1 + crank * .1, EP.z - .1 + crank * .06], w: true, pole: [-1, -.3, -.6], thumb: [.4, .6, .4], curl: 1 }, armL: { to: [.37, 1.15, -1.07], w: true, pole: [1, -.6, -.6], curl: .15 }, head: [.22 - .2 * (1 - work), 0, 0], look: [0, -.5 * work], jaw: .3 + work * .3, mood: .9 };
      const proud = { ...stand(t), pos: CP, face: .2, armL: ARM.thumbsUp(1), armR: { to: [-1.32, 2.2 + Math.sin(t * 7) * .05, .12], pole: [-1, -.5, -.3], thumb: [-.38, 1, .1], curl: 1 }, jaw: .9, mood: -.9, head: [-.05, 0, Math.sin(t * 3.5) * .06], bob: Math.sin(t * 7) * .012 * show };
      /* the engine roars: he looks round at it; it goes: he rocks back with his paws up; then he waves it off down the street */
      const heed = ss(t, BURN + .05, BURN + .3), blast = win(t, GO - .06, GO + .75, .2), bye = ss(t, GO + .5, GO + 1.05);
      const jolt = { ...stand(t), pos: CP, face: .05, lean: [-.26, 0, .05], bob: -.03, armL: { to: [1.0, 1.95, .5], pole: [1, -.4, -.5], curl: .1 }, armR: { to: [-1.05, 2.0, .45], pole: [-1, -.4, -.5], thumb: [-.38, 1, .1], curl: 1 }, jaw: 1, mood: .3, head: [-.12, -.35, 0], look: [-.6, 0] };
      const wave = { ...stand(t), pos: CP, face: -.5, lean: [-.03, 0, 0], armL: ARM.hip(1), armR: { ...ARM.wave(-1, t), curl: 1 }, jaw: .85, mood: -.9, head: [-.04, -.62, Math.sin(t * 3.2) * .04], look: [-.5, .05] };
      let p = mix(lean, proud, done); p.face = lerp(lean.face, proud.face, done);
      if (heed > 0) { p.head = [p.head[0] + .05 * heed, p.head[1] - .42 * heed, p.head[2] * (1 - heed)]; p.look = [-.7 * heed, 0]; p.jaw = lerp(p.jaw, .55, heed); p.mood = lerp(p.mood, .1, heed); }
      if (blast > 0) { const f0 = p.face; p = mix(p, jolt, blast); p.face = lerp(f0, jolt.face, blast); }
      if (bye > 0) { const f0 = p.face; p = mix(p, wave, bye); p.face = lerp(f0, wave.face, bye); }
      p.pos = CP;
      cat.pose({ ...p, t });
      cat.hold('R', wr);
      /* sparks fly when the wrench is working */
      sparks.upd((i, d) => { const s = sp[i], k = ((t * 2.6 + s[1]) % 1); if (work < .5 || s[3] > work) { d.scale.setScalar(.001); return; } const r = k * (.5 + s[2] * .9); d.position.set(EP.x + Math.cos(s[0]) * r * .8, EP.y + .1 + Math.sin(k * PI) * .5 * s[2] + k * .2 - k * k * .5, EP.z + Math.sin(s[0]) * r * .8); d.rotation.set(s[0], s[0] * 2, 0); d.scale.setScalar(1.3 * (1 - k)); });
      /* holo screens light up as each job is done */
      [[hA, 1.95], [hB, 3.3]].forEach(([h, t0], i) => { const on = ss(t, t0, t0 + .25); h.material.color.setScalar(lerp(.38, 1.5, on) + Math.sin(t * 5 + i) * .04); h.scale.setScalar(1 + .12 * Math.sin(clamp((t - t0) * 5, 0, PI))); h.position.y = (i ? 2.9 : 2.95) + Math.sin(t * 1.6 + i * 2) * .05; ok[i].scale.setScalar(Math.max(.001, pop(t, t0, .35))); });
      /* hood shuts, lights on, the engine idles, then is pushed hard with the brakes on, then let go */
      K.hood.rotation.z = lerp(1.16, 0, ss(t, 3.64, 4.06));
      const on = ss(t, 4.1, 4.2), burn = ss(t, BURN, BURN + .2) * (1 - ss(t, GO + .25, GO + .7)), rev = ss(t, 4.15, 4.35) * (.45 + burn) * (1 - ss(t, GO, GO + .3));
      K.head.forEach(h => h.material.color.setRGB(.92, .97, 1).multiplyScalar(lerp(.3, 1.7 + burn * .8, on))); hl.intensity = on * (5 + burn * 4);
      const c = carAt(t), a = t - GO, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
      /* the turntable is a step up from the floor: each axle drops off its rim in turn, and the springs take it up */
      const rF = Math.hypot(c.x + 1.4 * cy - P0[0], c.z - 1.4 * sy - P0[1]), rR = Math.hypot(c.x - 1.4 * cy - P0[0], c.z + 1.4 * sy - P0[1]), dF = ss(rF, 3.42, 3.78), dR = ss(rR, 3.42, 3.78);
      const boing = (u) => (u > 0 ? Math.exp(-u / .09) * Math.sin(u * 30) : 0), tF = GO + .62, tR = GO + .93;
      const squat = .016 * burn + (a > 0 ? .05 * ss(a, 0, .1) * (1 - .7 * ss(a, .12, .8)) : 0);                 /* the tail sits down as it digs in */
      K.g.position.set(c.x - P0[0], -.12 * (dF + dR) / 2 + Math.sin(t * 46) * .012 * rev - .012 * (boing(t - tF) + boing(t - tR)), c.z - P0[1]);
      K.g.rotation.set(c.drift * .22 + Math.sin(t * 31) * .004 * rev, c.yaw, squat - (dF - dR) * .12 / 2.8 + Math.sin(t * 38) * .006 * rev + .012 * (boing(t - tR) - boing(t - tF)));
      const roll = c.d / .44, wheelspin = 62 * Math.pow(clamp(t - BURN, 0, GO + .5 - BURN), 2) / (clamp(t - BURN, 0, GO + .5 - BURN) + .15), steer = clamp(c.turn * 2.8, -.5, .5) - c.drift * .9;
      K.wheels.forEach((w, i) => { w.rotation.set(0, i < 2 ? steer : 0, -(roll + (i < 2 ? 0 : wheelspin))); });
      K.flames.forEach((fl, i) => { const k = Math.max(burn, win(t, GO - .05, GO + .5, .12), 1.3 * win(t, GO + TD - .05, GO + TD + .6, .1)) * (.75 + .25 * Math.sin(t * 61 + i * 2)); fl.scale.set(Math.max(.001, k), Math.max(.001, k * (1 + .5 * Math.sin(t * 43 + i))), Math.max(.001, k)); });
      K.eng.forEach((e, i) => e.material.color.set(i === 2 ? 0x39e6ff : 0xc86bff).multiplyScalar(1.2 + work * 2 + Math.sin(t * 20 + i) * work));
      const pulse = 1 + .3 * Math.sin(t * 5) * on + rev * .3; K.ug.material.color.set(0xa64dff).multiplyScalar(1.4 * pulse); ugL.intensity = 9 * pulse;
      smoke.upd((i, d) => { const m = smk[i], age = t - m.b, life = 1.25 + m.r[0] * .5; if (age <= 0 || age >= life) { d.scale.setScalar(.001); return; } const e = eOut(age / life), w = 1 - Math.pow(1 - Math.min(1, age / .1), 2);
        d.position.set(m.x + m.bx * (.4 + m.r[0] * .9) * e + (m.r[1] - .5) * .7 * e, m.y + .16 + (.25 + m.r[2] * .95) * e, m.z + m.bz * (.4 + m.r[0] * .9) * e + (m.r[2] - .5) * .7 * e);
        const sz = w * (.34 + (.8 + m.r[1] * .55) * e) * (1 - ss(age, life * .5, life)) * (1 - .45 * ss(m.b, GO + .4, GO + .8));
        d.rotation.set(m.r[0] * 6 + age * .6, m.r[1] * 6, m.r[2] * 6); d.scale.set(sz * (1 + .3 * m.r[2]), sz * (.8 + .2 * m.r[0]), sz * (1 + .3 * m.r[1])); });
      skid.upd((i, d) => { const m = skAt[i >> 1][i & 1]; if (m[4] > c.d) { d.scale.setScalar(.001); return; } d.position.set(m[0], m[1], m[2]); d.rotation.y = m[3]; });
      /* the door rolls up while the engine idles; the beacon turns until the car has gone */
      const open = ss(t, 4.3, 5.0); door.position.y = DH / 2 + open * (DH - .04);
      const flash = ss(t, 4.25, 4.4) * (1 - ss(t, GO + 1.5, GO + 2.0)), bk = flash * (.5 + .5 * Math.sin(t * 9)); beacon.material.color.setRGB(1, .65, .12).multiplyScalar(.25 + 3.2 * bk); beaconL.intensity = 7 * bk;
      rain.upd((i, d) => { const r = rn[i], y = ((r[1] - t * 13 * r[3]) % 9 + 9) % 9; d.position.set(r[0] + y * .05, y, r[2]); d.rotation.z = -.05; });
      /* the robot hovers by the engine, does a happy spin, shoots up out of the car's way and is spun round by its wake, then watches it go */
      const dodge = win(t, GO - .02, GO + 1.25, .3), wake = eOut(seg(t, GO + .15, GO + 1.3));
      bot.position.set(lerp(-1.42, -2.2, done) - .35 * dodge, lerp(1.62, 1.5, done) + Math.sin(t * 2.6) * .08 + 1.15 * dodge, lerp(-.5, -.1, done) - .5 * dodge);
      bot.rotation.y = lerp(.9, .35, done) + show * TAU * eOut(seg(t, 4.9, 5.5)) + TAU * 2 * wake - 2.82 * ss(t, GO + .7, GO + 1.4); bot.rotation.z = Math.sin(t * 2) * .08 + .35 * Math.sin(wake * PI);
      be.forEach(e => e.scale.y = (t % 2.9) < .12 ? .15 : 1);
      f.pos = path(t, [[0, [-1.7, 1.8, 6.3]], [3.2, [-1.3, 1.85, 6.8]], [4.8, [-.5, 1.75, 7.5]], [5.5, [-.8, 1.8, 7.9]], [6.5, [-2.0, 2.1, 9.3]], [8.4, [-2.4, 2.15, 9.7]]]);
      f.look = path(t, [[0, [.25, 1.55, -.6]], [3.2, [.3, 1.6, -.6]], [4.8, [.5, 1.62, -.6]], [5.5, [.0, 1.55, -.7]], [6.5, [-3.1, 1.45, -2.4]], [8.4, [-3.6, 1.45, -3.0]]]); f.fov = 37;
      f.bloom = .36 + rev * .06;
      f.shake = .012 * burn + (a > 0 ? .02 * Math.exp(-a / .25) : 0);
    },
  };
}
