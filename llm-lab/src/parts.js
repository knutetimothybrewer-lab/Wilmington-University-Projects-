/* Lab building blocks: materials, text, screens, gears, robot arms, pipes, token blocks, room shells. */
import { THREE, C, CSS, mat, glow, mesh, box, rbox, cyl, sph, cone, torus, plane, disc, grp, bar, tube, ctex, hex, put, v3, clamp, lerp, PI, TAU, FONT_H, FONT_M, SANTA, SKETCH, SET, rng, inst } from './kit.js';

/* small always-on animations (status lamps, running lights): each fn(t) is called a few times a second */
export const tickers = [];

/* ---------- materials ---------- */
export const M = {
  white: mat(C.lab, { r: .5 }),
  shell: mat(C.lab, { r: .32, phys: { clearcoat: .6, clearcoatRoughness: .25 } }),
  panel: mat(C.panel, { r: .6 }),
  grey: mat(C.grey, { r: .55 }),
  mid: mat(C.mid, { r: .5, m: .3 }),
  steel: mat(C.steel, { r: .28, m: .85 }),
  dark: mat(C.dark, { r: .45, m: .35 }),
  black: mat(C.black, { r: .5, m: .2 }),
  rubber: mat(0x202226, { r: .9 }),
  orange: mat(C.orange, { r: .42, phys: { clearcoat: .5, clearcoatRoughness: .3 } }),
  navy: mat(C.navy, { r: .5 }),
  navyDk: mat(C.navyDk, { r: .6 }),
  blue: mat(C.blue, { r: .45 }),
  mint: mat(C.mint, { r: .5 }),
  amber: mat(C.amber, { r: .45 }),
  glowO: glow(C.orange, 2.6),
  glowOs: glow(C.orange, 1.7),
  glowB: glow(0x38b6ff, 2.2),
  glowW: glow(0xdff0ff, 1.5),
  glowG: glow(0x2bffa0, 1.9),
};
M.glass = new THREE.MeshPhysicalMaterial({ color: 0x8fd4ff, transparent: true, opacity: .16, roughness: .06, metalness: 0, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide });
M.glassDk = new THREE.MeshPhysicalMaterial({ color: 0x7ea6e6, transparent: true, opacity: .3, roughness: .08, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide });
M.glassO = new THREE.MeshPhysicalMaterial({ color: 0xff9a6a, transparent: true, opacity: .28, roughness: .08, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide });
if (SKETCH) { M.glowB = M.glowG = M.glowW = mat(0xffffff); [M.glass, M.glassDk, M.glassO].forEach(m => { m.color.set(0xffffff); m.opacity = .35; m.roughness = 1; }); }

/* ---------- text ---------- */
/* A text label on a clear background. o: h (world height), font, weight, color, glow, px, bg, fg, padX. Call .set(text) to change it. */
export function label(text, o = {}) {
  if (SKETCH && !o.bg && (o.color === '#fff' || o.color === '#ffffff')) o = { ...o, color: CSS.ink };   /* white lettering turns to ink on paper */
  const px = o.px || 112, font = o.font || FONT_H, weight = o.weight || 700, h = o.h || .3;
  const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: true, side: o.double ? THREE.DoubleSide : THREE.FrontSide });
  if (o.k) m.color.setScalar(o.k);
  if (SKETCH && o.bg) { m.depthWrite = true; m.alphaTest = .5; }   /* a tag covers the pen lines behind it */
  const x = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
  x.castShadow = false; x.receiveShadow = false; x.userData.noAO = true;
  x.set = t => {
    if (x.text === t) return x; x.text = t;
    const c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = `${weight} ${px * .72}px ${font}`;
    const padX = (o.padX ?? (o.bg ? .5 : .12)) * px, w = Math.ceil(g.measureText(t).width + padX * 2);
    c.width = Math.max(8, w); c.height = px;
    if (o.bg) { g.fillStyle = o.bg; g.beginPath(); g.roundRect(0, 0, c.width, px, (o.radius ?? .5) * px); g.fill(); }
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = px * .05; g.beginPath(); g.roundRect(px * .03, px * .03, c.width - px * .06, px * .94, (o.radius ?? .5) * px * .94); g.stroke(); }
    g.font = `${weight} ${px * .72}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.color || CSS.ink;
    g.fillText(t, c.width / 2, px * .54);
    if (m.map) m.map.dispose();
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; m.map = tx; m.needsUpdate = true;
    x.scale.set(h * c.width / px, h, 1); x.userData.w = h * c.width / px;
    return x;
  };
  x.set(text);
  return put(x, o);
}
/* a label that always faces the camera (call face(camera) each frame, or add to a Billboards list) */
export const billboards = [];
export function tag(text, o = {}) { const l = label(text, o); billboards.push(l); return l; }

/* Simple Sketch: every display is drawn light-on-dark, so flip it to ink on paper as it is shown. Warm and green
   accents keep their colour; blues become ink. */
function paperScreen(m) {
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { vec3 c = pow(diffuseColor.rgb, vec3(1.0 / 2.2)); float hi = max(c.r, max(c.g, c.b)), ch = hi - min(c.r, min(c.g, c.b)), l = dot(c, vec3(.3, .59, .11));
      vec3 p = mix(vec3(1.0, .99, .97), vec3(.15, .137, .12), smoothstep(.14, .8, l)); float keep = smoothstep(.3, .5, ch) * step(c.b, hi - .1);
      diffuseColor.rgb = pow(mix(p, c.r > c.g ? vec3(.87, .353, .133) : vec3(.184, .49, .341), keep), vec3(2.2)); }`); };
}
/* A lit display: bezel plus a canvas you can redraw. draw(g, w, h). */
export function screen(w, h, draw, o = {}) {
  const g = grp(o), pxw = o.px || 768, pxh = Math.round(pxw * h / w);
  const c = document.createElement('canvas'); c.width = pxw; c.height = pxh;
  const ctx = c.getContext('2d');
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = new THREE.MeshBasicMaterial({ map: tx, toneMapped: true }); m.color.setScalar(o.k ?? 1.0);
  if (SKETCH) paperScreen(m);
  if (o.bezel !== false) rbox(w + .16, h + .16, .1, .04, o.bezelMat || M.black, { p: [0, 0, -.052], to: g });
  const face = mesh(new THREE.PlaneGeometry(w, h), m, { to: g, cast: false, recv: false });
  const api = { g, ctx, face, w: pxw, h: pxh, redraw(fn = draw) { ctx.save(); fn(ctx, pxw, pxh); ctx.restore(); tx.needsUpdate = true; } };
  api.redraw();
  return api;
}
/* screen drawing helpers */
export function scr(g, w, h, bg = SET.scr) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
export function scrText(g, t, x, y, size, o = {}) { g.font = `${o.weight || 700} ${size}px ${o.font || FONT_M}`; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'middle'; g.fillStyle = o.color || '#ffffff'; g.fillText(t, x, y); }

/* ---------- mechanics ---------- */
const gearCache = new Map();
export function gear(r, teeth, thick, m = M.dark, o = {}) {
  const k = `${r},${teeth},${thick}`;
  if (!gearCache.has(k)) {
    const sh = new THREE.Shape(), step = TAU / teeth, ri = r * (1 - 1.7 / teeth - .04);
    for (let i = 0; i < teeth; i++) {
      [[0, ri], [.16, r], [.36, r], [.52, ri]].forEach(([f, rr], j) => { const a = (i + f) * step, x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (!i && !j) sh.moveTo(x, y); else sh.lineTo(x, y); });
    }
    sh.closePath();
    const hole = new THREE.Path(); hole.absarc(0, 0, r * .22, 0, TAU, true); sh.holes.push(hole);
    if (r > .5) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, p = new THREE.Path(); p.absarc(Math.cos(a) * r * .55, Math.sin(a) * r * .55, r * .16, 0, TAU, true); sh.holes.push(p); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1, curveSegments: 10 });
    geo.translate(0, 0, -thick / 2);
    gearCache.set(k, geo);
  }
  const g = grp(o);
  mesh(gearCache.get(k), m, { to: g });
  cyl(r * .22, r * .22, thick * 1.5, o.hub || M.orange, { r: [PI / 2, 0, 0], to: g }, 16);
  return g;
}

/* A jointed robot arm. Zero pose points straight up. reach(v) bends it so the tool tip sits on v (in the arm's own space). */
export function robotArm(o = {}) {
  const L1 = o.l1 || 1.3, L2 = o.l2 || 1.15, s = o.thick || 1, g = grp(o), BASE = .62;
  const skin = o.skin || M.shell, joint = M.dark, accent = o.accent || M.orange;
  cyl(.44 * s, .5 * s, .16, joint, { p: [0, .08, 0], to: g }, 28);
  cyl(.34 * s, .38 * s, .3, skin, { p: [0, .3, 0], to: g }, 28);
  torus(.36 * s, .025, accent, { p: [0, .16, 0], r: [PI / 2, 0, 0], to: g });
  const yaw = grp({ p: [0, .45, 0], to: g });
  cyl(.3 * s, .34 * s, .1, joint, { p: [0, .03, 0], to: yaw }, 24);
  [-1, 1].forEach(k => rbox(.08, .34, .34 * s, .03, skin, { p: [k * .19 * s, .2, 0], to: yaw }));
  const sh = grp({ p: [0, BASE - .45, 0], to: yaw });
  const hubs = (to, r, w) => { cyl(r, r, w, joint, { r: [0, 0, PI / 2], to }, 24); [-1, 1].forEach(k => cyl(r * .62, r * .62, .03, accent, { p: [k * (w / 2 + .012), 0, 0], r: [0, 0, PI / 2], to }, 20)); };
  hubs(sh, .2 * s, .3 * s);
  rbox(.2 * s, L1, .24 * s, .06, skin, { p: [0, L1 / 2, 0], to: sh });
  rbox(.06, L1 * .62, .26 * s, .02, joint, { p: [.105 * s, L1 / 2, 0], to: sh });
  cyl(.035, .035, L1 * .7, M.steel, { p: [-.13 * s, L1 * .5, -.06], to: sh }, 8);
  const el = grp({ p: [0, L1, 0], to: sh });
  hubs(el, .17 * s, .28 * s);
  rbox(.16 * s, L2, .19 * s, .05, skin, { p: [0, L2 / 2, 0], to: el });
  rbox(.17 * s, .1, .2 * s, .02, accent, { p: [0, L2 * .78, 0], to: el });
  const wr = grp({ p: [0, L2, 0], to: el });
  hubs(wr, .12 * s, .22 * s);
  const tool = grp({ to: wr });
  cyl(.08 * s, .1 * s, .16, joint, { p: [0, .12, 0], to: tool }, 16);
  const TL = o.tool ?? .3;
  const api = { g, yaw, sh, el, wr, tool, L1, L2, TL,
    reach(v, down = true) {
      api.yaw.rotation.y = Math.atan2(v.x, v.z);
      const d = Math.hypot(v.x, v.z), hgt = v.y - BASE + (down ? TL : 0);
      const L = clamp(Math.hypot(d, hgt), Math.abs(L1 - L2) + .05, L1 + L2 - .01), phi = Math.atan2(d, hgt);
      const a = Math.acos(clamp((L1 * L1 + L * L - L2 * L2) / (2 * L1 * L), -1, 1)), b = Math.acos(clamp((L1 * L1 + L2 * L2 - L * L) / (2 * L1 * L2), -1, 1));
      api.sh.rotation.x = phi - a; api.el.rotation.x = PI - b;
      api.wr.rotation.x = down ? PI - (phi - a) - (PI - b) : 0;
    } };
  return api;
}
/* tools for the arm's wrist */
export function gripper(to, open = .12) {
  const g = grp({ to });
  box(.3, .06, .14, M.dark, { p: [0, .2, 0], to: g });
  const f = [-1, 1].map(k => { const j = grp({ p: [k * open, .2, 0], to: g }); box(.04, .2, .12, M.steel, { p: [0, .1, 0], to: j }); box(.05, .05, .13, M.orange, { p: [0, .2, 0], to: j }); return j; });
  g.fingers = f; return g;
}

/* a hydraulic piston: a housing with a rod that slides out. set(k) with k 0..1 */
export function piston(len = 1, r = .09, o = {}) {
  const g = grp(o);
  cyl(r, r, len * .55, M.dark, { p: [0, -len * .275, 0], to: g }, 16);
  cyl(r * 1.15, r * 1.15, .05, M.orange, { p: [0, -len * .55, 0], to: g }, 16);
  const rod = grp({ to: g }); cyl(r * .5, r * .5, len * .6, M.steel, { p: [0, -len * .3, 0], to: rod }, 12);
  g.set = k => { rod.position.y = -len * (.25 + .45 * k); };
  g.set(0); g.rod = rod; return g;
}

/* a round gauge with a needle. set(k) with k 0..1 */
export function dial(r = .3, o = {}) {
  const g = grp(o);
  cyl(r, r, .06, M.dark, { r: [PI / 2, 0, 0], to: g }, 28);
  const face = ctex(128, 128, (c, w) => {
    c.fillStyle = SKETCH ? '#ffffff' : o.face || '#0c1a3a'; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, TAU); c.fill();
    c.strokeStyle = SKETCH ? CSS.ink : '#dfe8ff'; c.lineWidth = 3;
    for (let i = 0; i <= 10; i++) { const a = PI * .75 + i / 10 * PI * 1.5, r0 = i % 5 ? .78 : .66; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * w * .5 * r0, w / 2 + Math.sin(a) * w * .5 * r0); c.lineTo(w / 2 + Math.cos(a) * w * .46, w / 2 + Math.sin(a) * w * .46); c.stroke(); }
    c.strokeStyle = CSS.orange; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, w / 2, w * .42, PI * 1.95, PI * 2.25); c.stroke();
  });
  mesh(new THREE.CircleGeometry(r * .9, 28), new THREE.MeshStandardMaterial({ map: face, roughness: .5 }), { p: [0, 0, .032], to: g, cast: false });
  const n = grp({ p: [0, 0, .045], to: g });
  box(r * .09, r * .8, .012, M.orange, { p: [0, r * .28, 0], to: n, cast: false });
  cyl(r * .1, r * .1, .03, M.black, { r: [PI / 2, 0, 0], to: n, cast: false }, 12);
  g.set = k => { n.rotation.z = lerp(PI * .75, -PI * .75, clamp(k)); };
  g.set(o.v ?? .5); g.needle = n; return g;
}

/* pipes */
export function pipe(points, r, m = M.steel, o = {}) {
  const g = grp(o);
  if (SANTA && m === M.orange) m = caneMat(points, r);
  g.add(tube(points, r, m, { n: o.n || points.length * 10, rs: 12, tension: o.tension ?? .2 }));
  if (o.flanges !== false) [points[0], points[points.length - 1]].forEach((p, i) => { const q = points[i ? points.length - 2 : 1], f = cyl(r * 1.35, r * 1.35, r * .5, o.fl || M.dark, { to: g }, 16); f.position.set(...p); f.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize()); });
  return g;
}
/* a straight see-through tube along X with ribs */
export function glassTube(len, r, o = {}) {
  const g = grp(o);
  const t = mesh(new THREE.CylinderGeometry(r, r, len, 32, 1, true), o.m || M.glass, { r: [0, 0, PI / 2], to: g, cast: false, recv: false }); t.userData.noAO = true;
  const n = o.ribs ?? Math.max(2, Math.round(len / 1.2));
  for (let i = 0; i <= n; i++) torus(r, .03, o.rib || M.steel, { p: [-len / 2 + i * len / n, 0, 0], r: [0, PI / 2, 0], to: g }, TAU, 32);
  return g;
}

/* a token block: a rounded tile with its text on the front and on top */
const TOK_COL = SKETCH ? [C.orange, C.amber] : [C.orange, C.navy, C.cyan, C.amber, C.mint];
export const tokColor = i => TOK_COL[((i % TOK_COL.length) + TOK_COL.length) % TOK_COL.length];
/* Santa's Workshop: orange pipes become candy canes (a stripe texture that spirals along the tube) */
let caneTex = null;
export function caneMat(points, r, turns = .55) {
  if (!caneTex) caneTex = ctex(128, 128, (c, W, H) => { c.fillStyle = '#d9dde8'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8101f'; for (let i = -2; i < 4; i++) { c.beginPath(); c.moveTo(i * W / 2, 0); c.lineTo(i * W / 2 + W / 4, 0); c.lineTo(i * W / 2 + W / 4 + W, H); c.lineTo(i * W / 2 + W, H); c.fill(); } });
  let len = 0; for (let i = 1; i < points.length; i++) len += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1], points[i][2] - points[i - 1][2]);
  const t = caneTex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(len / (r * 14) * turns * 2)), 1); t.needsUpdate = true;
  return new THREE.MeshPhysicalMaterial({ map: t, roughness: .3, clearcoat: .7, clearcoatRoughness: .2 });
}
const ribbonM = () => mat(C.amber, { r: .3, m: .5 });
export function tokenBlock(text, o = {}) {
  const hgt = o.h || .42, dep = o.d || .42, g = grp(o);
  const front = label(text, { h: hgt * .62, color: o.fg || CSS.dark, weight: 700, px: 96 });
  const pad = SANTA ? .16 : 0;   /* room for the ribbon in the Santa's Workshop look */
  const w = o.w || Math.max(hgt * .9, front.userData.w + hgt * .34 + pad);
  const body = rbox(1, hgt, dep, .06, mat(o.color ?? C.orange, { r: .4, phys: { clearcoat: .6, clearcoatRoughness: .3 } }), { to: g }); body.scale.x = w;
  front.position.set(pad * .45, 0, dep / 2 + .004); g.add(front);
  const top = label(text, { h: hgt * .5, color: o.fg || CSS.dark, weight: 700, px: 96 }); top.rotation.x = -PI / 2; top.position.set(pad * .45, hgt / 2 + .004, 0); g.add(top);
  /* Santa's Workshop: every block is a wrapped present, with a ribbon round one end and a bow on top */
  let rib = null;
  if (SANTA) {
    rib = grp({ to: g }); const rm = o.ribbon ? mat(o.ribbon, { r: .3, m: .4 }) : ribbonM();
    rbox(.07, hgt + .014, dep + .014, .012, rm, { to: rib, cast: false });
    [-1, 1].forEach(k => torus(.045, .018, rm, { p: [k * .04, hgt / 2 + .035, 0], r: [0, PI / 2 - k * .5, 0], to: rib, cast: false }, TAU, 14));
    sph(.026, rm, { p: [0, hgt / 2 + .02, 0], to: rib, cast: false }, 10, 8);
    rib.position.x = -w / 2 + .1;
  }
  g.userData.w = w; g.front = front; g.top = top; g.body = body;
  g.setText = t => { front.set(t); top.set(t); const nw = Math.max(hgt * .9, front.userData.w + hgt * .34 + pad); body.scale.x = nw; g.userData.w = nw; if (rib) rib.position.x = -nw / 2 + .1; };
  return g;
}

/* a slanted control desk with a live screen */
export function consoleDesk(w = 1.6, draw, o = {}) {
  const g = grp(o);
  rbox(w, .9, .5, .06, M.shell, { p: [0, .45, 0], to: g });
  rbox(w - .12, .5, .04, .015, M.dark, { p: [0, .45, .255], to: g });
  box(w - .3, .02, .03, M.glowOs, { p: [0, .14, .262], to: g, cast: false });
  const top = grp({ p: [0, .92, .02], r: [-.5, 0, 0], to: g });
  rbox(w + .08, .08, .7, .03, M.dark, { to: top });
  const s = screen(w - .25, .46, draw || ((c, W, H) => scr(c, W, H)), { p: [0, .045, -.06], r: [-PI / 2, 0, 0], px: 512, bezel: false, to: top });
  for (let i = 0; i < 5; i++) cyl(.035, .035, .03, i === 1 ? M.orange : M.grey, { p: [-w / 2 + .25 + i * .16, .055, .25], to: top }, 12);
  cyl(.05, .05, .08, M.orange, { p: [w / 2 - .2, .08, .25], to: top }, 14);
  g.screen = s; return g;
}

/* small parts */
export function beacon(o = {}) { const g = grp(o); cyl(.07, .08, .05, M.dark, { p: [0, .025, 0], to: g }, 12); const l = sph(.07, o.m || M.glowO, { p: [0, .08, 0], s: [1, 1.1, 1], to: g, cast: false }, 12, 8); g.lamp = l; return g; }
export function vent(w, h, o = {}) { const g = grp(o); rbox(w, h, .05, .02, M.dark, { to: g }); const n = Math.floor(h / .07); for (let i = 0; i < n; i++) box(w - .08, .025, .03, M.mid, { p: [0, -h / 2 + .06 + i * .07, .03], r: [.5, 0, 0], to: g, cast: false }); return g; }
export function bolts(to, pts, r = .025) { pts.forEach(p => cyl(r, r, .02, M.steel, { p, r: [PI / 2, 0, 0], to, cast: false }, 8)); }
/* thin drafting lines on the floor */
export function ring(r, color = 0xbdb9b0, o = {}) {
  const n = o.n || 128, pts = []; const a0 = o.a0 || 0, a1 = o.a1 ?? TAU;
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
  const m = o.dash ? new THREE.LineDashedMaterial({ color, dashSize: o.dash, gapSize: o.gap || o.dash, transparent: true, opacity: o.o ?? 1 }) : new THREE.LineBasicMaterial({ color, transparent: true, opacity: o.o ?? 1 }); m.depthWrite = !SKETCH;
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m); if (o.dash) l.computeLineDistances();
  l.userData.noAO = true; return put(l, o);
}
export function lines(pairs, color = 0xbdb9b0, o = {}) {
  const pts = []; pairs.forEach(p => pts.push(new THREE.Vector3(...p[0]), new THREE.Vector3(...p[1])));
  const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity: o.o ?? 1, depthWrite: !SKETCH }));
  l.userData.noAO = true; return put(l, o);
}

/* ---------- room shell ---------- */
export const ROOM = { W: 13, D: 11, GAP: 2, FLOOR: -.9 };
/* the Simple Sketch deck: a plain paper slab with the room's number on it */
function paperDeck(g, w, d, o) {
  const tex = ctex(1536, Math.round(1536 * d / w), (c, W, H) => {
    const u = W / w; c.fillStyle = hex(C.lab); c.fillRect(0, 0, W, H); if (!o.code) return;
    c.textBaseline = 'alphabetic'; c.fillStyle = CSS.orange; c.font = `700 ${u * 1.1}px ${FONT_H}`; c.fillText(String(Number(o.code)), W - 1.2 * u, H - .5 * u);
  });
  tex.anisotropy = 16;
  box(w, .5, d, M.white, { p: [0, -.25, 0], to: g }); box(w - .5, .42, d - .5, M.dark, { p: [0, -.7, 0], to: g });
  mesh(new THREE.PlaneGeometry(w - .06, d - .06), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }), { p: [0, .004, 0], r: [-PI / 2, 0, 0], to: g, cast: false });
  return g;
}
/* A raised white platform with a drafting-grid floor. Local origin is the centre of the floor, y = 0 on top. */
export function platform(w, d, o = {}) {
  const g = grp(o), rail = o.rail ?? 4.15;
  if (SKETCH) return paperDeck(g, w, d, o);
  const tex = ctex(1536, Math.round(1536 * d / w), (c, W, H) => {
    const u = W / w, rr = rng(Math.round(w * 31 + d * 7));
    if (SANTA) {
      /* workshop floorboards: warm planks with staggered joints, grain, knots and nail heads */
      const pw = u * .62;
      for (let y = 0, row = 0; y < H; y += pw, row++) {
        let x = -rr() * u * 3;
        while (x < W) {
          const len = u * (2.2 + rr() * 2.4), v = rr();
          c.fillStyle = `rgb(${Math.round(104 + v * 30)},${Math.round(58 + v * 20)},${Math.round(30 + v * 12)})`; c.fillRect(x, y, len - 2, pw - 2);
          c.strokeStyle = 'rgba(60,28,10,.16)'; c.lineWidth = 1;
          for (let k = 0; k < 4; k++) { const gy = y + pw * (.14 + .22 * k + rr() * .08); c.beginPath(); c.moveTo(x, gy); c.bezierCurveTo(x + len * .3, gy + (rr() - .5) * 5, x + len * .7, gy + (rr() - .5) * 5, x + len - 2, gy); c.stroke(); }
          if (rr() > .72) { const kx = x + len * (.2 + rr() * .6), ky = y + pw * (.3 + rr() * .4); c.fillStyle = 'rgba(52,24,10,.5)'; c.beginPath(); c.ellipse(kx, ky, pw * .11, pw * .07, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(52,24,10,.25)'; c.beginPath(); c.ellipse(kx, ky, pw * .22, pw * .13, 0, 0, TAU); c.stroke(); }
          c.fillStyle = 'rgba(255,214,150,.07)'; c.fillRect(x, y, len - 2, 2);
          c.fillStyle = 'rgba(40,18,8,.55)'; c.fillRect(x + len - 2, y, 2, pw);
          c.fillStyle = 'rgba(30,14,6,.7)'; [x + 7, x + len - 10].forEach(nx => [.28, .72].forEach(f => { c.beginPath(); c.arc(nx, y + pw * f, 1.7, 0, TAU); c.fill(); }));
          x += len;
        }
        c.fillStyle = 'rgba(40,18,8,.6)'; c.fillRect(0, y + pw - 2, W, 2);
      }
      /* a red runner with a gold edge and snowflakes, under the visitor rail */
      const y0 = (d / 2 + rail - .68) * u, rh = 1.36 * u;
      c.fillStyle = '#8f1420'; c.fillRect(.3 * u, y0, W - .6 * u, rh);
      c.fillStyle = 'rgba(0,0,0,.12)'; for (let x = .3 * u; x < W - .3 * u; x += 5) c.fillRect(x, y0, 2, rh);
      c.strokeStyle = '#d9a93a'; c.lineWidth = u * .05; c.strokeRect(.3 * u + u * .09, y0 + u * .09, W - .6 * u - u * .18, rh - u * .18);
      c.strokeStyle = 'rgba(255,236,200,.5)'; c.lineWidth = 1.6;
      for (let x = 8.4 * u; x < W - .8 * u; x += 1.5 * u) for (let k = 0; k < 3; k++) { const a = k * PI / 3, r = u * .2, cx = x, cy = y0 + rh / 2; c.beginPath(); c.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.stroke(); }
    } else {
      /* a deck that is a little brighter in the middle, as if lit from above */
      const gr = c.createRadialGradient(W / 2, H * .46, 0, W / 2, H * .46, W * .62); gr.addColorStop(0, '#1e387a'); gr.addColorStop(.6, '#182d5e'); gr.addColorStop(1, '#122249'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    }
    const FL = SANTA ? '255,226,170' : '160,196,255';
    if (!SANTA) {
      c.strokeStyle = 'rgba(160,196,255,.09)'; c.lineWidth = 1;
      for (let x = 0; x <= w * 2; x++) { c.beginPath(); c.moveTo(x * u / 2, 0); c.lineTo(x * u / 2, H); c.stroke(); }
      for (let y = 0; y <= d * 2; y++) { c.beginPath(); c.moveTo(0, y * u / 2); c.lineTo(W, y * u / 2); c.stroke(); }
      c.strokeStyle = 'rgba(160,196,255,.2)'; c.lineWidth = 1.5;
      for (let x = .5; x <= w; x += 2) { c.beginPath(); c.moveTo(x * u, 0); c.lineTo(x * u, H); c.stroke(); }
      for (let y = .5; y <= d; y += 2) { c.beginPath(); c.moveTo(0, y * u); c.lineTo(W, y * u); c.stroke(); }
      /* deck plates: seams, a screw in each corner, and the scuffs of a floor that gets used */
      c.strokeStyle = 'rgba(4,9,26,.5)'; c.lineWidth = 2.5;
      for (let x = 2.5; x < w; x += 4) { c.beginPath(); c.moveTo(x * u, .22 * u); c.lineTo(x * u, H - .22 * u); c.stroke(); }
      for (let y = 2.5; y < d; y += 4) { c.beginPath(); c.moveTo(.22 * u, y * u); c.lineTo(W - .22 * u, y * u); c.stroke(); }
      c.fillStyle = 'rgba(170,200,255,.35)';
      for (let x = 2.5; x < w; x += 4) for (let y = 2.5; y < d; y += 4) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { c.beginPath(); c.arc(x * u + a * u * .16, y * u + b * u * .16, u * .032, 0, TAU); c.fill(); });
      c.lineCap = 'round';
      for (let i = 0; i < 70; i++) { const x = rr() * W, y = rr() * H, a = rr() * TAU, l = u * (.3 + rr() * 1.1); c.strokeStyle = `rgba(200,220,255,${(.02 + rr() * .035).toFixed(3)})`; c.lineWidth = 1 + rr() * 2.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + (rr() - .5) * 14, y + Math.sin(a) * l * .5 + (rr() - .5) * 14, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
      /* the glow strips round the deck spill a little light onto it */
      const eg = c.createLinearGradient(0, H, 0, H - 1.5 * u); eg.addColorStop(0, 'rgba(255,110,50,.2)'); eg.addColorStop(1, 'rgba(255,110,50,0)'); c.fillStyle = eg; c.fillRect(0, H - 1.5 * u, W, 1.5 * u);
      /* the visitor lane: where the Wildcat's pod runs */
      c.setLineDash([u * .34, u * .22]); c.strokeStyle = 'rgba(160,196,255,.32)'; c.lineWidth = 2;
      [-.62, .62].forEach(k => { const y = (d / 2 + rail + k) * u, x0 = k > 0 ? 8.2 * u : .5 * u; c.beginPath(); c.moveTo(x0, y); c.lineTo(W - .5 * u, y); c.stroke(); });
      c.setLineDash([]);
    }
    c.strokeStyle = `rgba(${FL},.55)`; c.lineWidth = 2;
    for (let x = .5; x <= w; x += 2) for (let y = .5; y <= d; y += 2) { c.beginPath(); c.moveTo(x * u - 6, y * u); c.lineTo(x * u + 6, y * u); c.moveTo(x * u, y * u - 6); c.lineTo(x * u, y * u + 6); c.stroke(); }
    /* room number and name, printed on the floor like a drawing sheet */
    if (o.code) {
      c.fillStyle = SANTA ? '#e9b949' : CSS.orange; c.fillRect(.5 * u, H - 1.62 * u, .12 * u, 1.1 * u);
      c.fillStyle = 'rgba(234,241,255,.9)'; c.font = `700 ${u * .95}px ${FONT_H}`; c.textBaseline = 'alphabetic'; c.fillText(o.code, .78 * u, H - .62 * u);
      c.font = `700 ${u * .26}px ${FONT_M}`; c.fillStyle = 'rgba(234,241,255,.8)'; c.fillText((o.name || '').toUpperCase(), 2.15 * u, H - 1.2 * u);
      c.font = `500 ${u * .2}px ${FONT_M}`; c.fillStyle = SANTA ? 'rgba(255,236,200,.7)' : 'rgba(190,210,250,.6)'; c.fillText((o.sub || '').toUpperCase(), 2.15 * u, H - .8 * u);
    }
    c.strokeStyle = CSS.orange; c.lineWidth = 4; c.strokeRect(.22 * u, .22 * u, W - .44 * u, H - .44 * u);
    /* the deck is darker toward its edges */
    const vg = c.createRadialGradient(W / 2, H / 2, W * .3, W / 2, H / 2, W * .72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.26)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  });
  tex.anisotropy = 16;
  rbox(w, .5, d, .1, M.white, { p: [0, -.25, 0], to: g });
  /* a sealed floor: a thin clear coat picks up a soft sheen from the lights */
  mesh(new THREE.PlaneGeometry(w - .2, d - .2), new THREE.MeshPhysicalMaterial({ map: tex, roughness: .5, clearcoat: SANTA ? .45 : .28, clearcoatRoughness: .3, envMapIntensity: SANTA ? .8 : .55 }), { p: [0, .003, 0], r: [-PI / 2, 0, 0], to: g, cast: false });
  box(w - .7, .42, d - .7, M.dark, { p: [0, -.7, 0], to: g });
  box(w - .5, .05, .04, M.glowOs, { p: [0, -.3, d / 2 + .012], to: g, cast: false });
  /* feet and corner bumpers */
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { rbox(.5, .14, .5, .04, M.orange, { p: [a * (w / 2 - .18), -.2, b * (d / 2 - .18)], to: g }); });
  /* skirt: ribs and access hatches along the sides of the deck, so it reads as a built thing */
  const ribs = []; for (let x = -w / 2 + .9; x <= w / 2 - .9; x += 1.2) ribs.push([x, d / 2 - .34, 0], [x, -d / 2 + .34, 0]); for (let z = -d / 2 + .9; z <= d / 2 - .9; z += 1.2) ribs.push([w / 2 - .34, z, 1], [-w / 2 + .34, z, 1]);
  g.add(inst(new THREE.BoxGeometry(.1, .4, .06), M.grey, ribs.length, (i, dd) => { dd.position.set(ribs[i][0], -.7, ribs[i][1]); if (ribs[i][2]) dd.rotation.y = PI / 2; }, { cast: false }));
  if (!SANTA) {
    /* running lights along the front edge: a pulse that travels the way the prompt does, left to right */
    const n = Math.floor((w - .8) / .4), col = new THREE.Color(), cA = new THREE.Color(C.orange), cB = new THREE.Color(0x24407f);
    const studs = inst(new THREE.BoxGeometry(.14, .024, .05), new THREE.MeshBasicMaterial(), n, (i, dd) => { dd.position.set(-w / 2 + .4 + (i + .5) * (w - .8) / n, .012, d / 2 - .09); return 0x24407f; }, { cast: false, recv: false });
    studs.userData.noAO = true; g.add(studs);
    tickers.push(t => { const hd = (t * 9) % (n + 10); for (let i = 0; i < n; i++) { const k = clamp(1 - Math.abs(hd - i) / 3.2); studs.setColorAt(i, col.copy(cB).lerp(cA, k).multiplyScalar(1 + k * 1.3)); } studs.instanceColor.needsUpdate = true; });
  }
  return g;
}
/* A back wall made of panels, with a dark service band and a name sign. Built along X, centred, bottom at y = 0. */
export function backWall(w, h, o = {}) {
  const g = grp(o), n = o.n || Math.round(w / 1.6), pw = w / n;
  if (SKETCH) { box(w, h, .24, M.white, { p: [0, h / 2, 0], to: g }); box(w + .16, .2, .42, M.white, { p: [0, h + .1, 0], to: g }); return g; }
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + pw * (i + .5);
    rbox(pw - .05, h - .5, .22, .04, M.white, { p: [x, .5 + (h - .5) / 2, 0], to: g });
    box(pw - .05, .08, .03, M.grey, { p: [x, h * .62, .115], to: g, cast: false });
  }
  box(w, .5, .3, M.dark, { p: [0, .25, 0], to: g });
  box(w, .05, .03, M.glowOs, { p: [0, .46, .16], to: g, cast: false });
  rbox(w + .1, .16, .34, .04, M.dark, { p: [0, h + .06, 0], to: g });
  for (let i = 0; i <= n; i++) box(.06, h, .3, M.grey, { p: [-w / 2 + pw * i, h / 2, 0], to: g });
  /* bolts at the corners of every panel and service slots along the base */
  const bolt = [], slot = [];
  for (let i = 0; i < n; i++) { const x = -w / 2 + pw * (i + .5); [-1, 1].forEach(a => [.72, h - .2].forEach(y => bolt.push([x + a * (pw / 2 - .15), y]))); for (let k = 0; k < 4; k++) slot.push(x - .27 + k * .18); }
  g.add(inst(new THREE.CylinderGeometry(.03, .03, .024, 8), M.steel, bolt.length, (i, d) => { d.position.set(bolt[i][0], bolt[i][1], .112); d.rotation.x = PI / 2; }, { cast: false }));
  g.add(inst(new THREE.BoxGeometry(.1, .2, .02), M.black, slot.length, (i, d) => { d.position.set(slot[i], .2, .152); }, { cast: false }));
  if (!SANTA) {
    /* a row of status lamps on the cap: mostly quiet, a few blinking */
    const nl = Math.floor((w - .5) / .3), col = new THREE.Color(), seed = Math.round(w * 13 + h * 7), LC = [0x2b4d96, 0x2b4d96, 0x25d8ff, 0x2b4d96, 0xff5a1f, 0x2b4d96, 0x1fe08a];
    const lamps = inst(new THREE.BoxGeometry(.09, .035, .02), new THREE.MeshBasicMaterial(), nl, (i, d) => { d.position.set(-w / 2 + .25 + (i + .5) * (w - .5) / nl, h + .06, .176); return LC[0]; }, { cast: false, recv: false });
    lamps.userData.noAO = true; g.add(lamps);
    tickers.push(t => { for (let i = 0; i < nl; i++) { const c = LC[(i * 5 + seed) % LC.length], quiet = c === 0x2b4d96, on = quiet || Math.sin(t * (1.3 + ((i * 7 + seed) % 5) * .7) + i * 2.1) > -.2; lamps.setColorAt(i, col.set(on ? c : 0x16264f).multiplyScalar(on && !quiet ? 1.7 : 1)); } lamps.instanceColor.needsUpdate = true; });
  }
  return g;
}
/* a wall sign: orange code tab plus the name */
export function wallSign(code, name, sub, o = {}) {
  const w = o.w || 4.2, h = o.h || .9;
  const t = ctex(1024, Math.round(1024 * h / w), (c, W, H) => {
    c.fillStyle = SKETCH ? '#ffffff' : '#050a16'; c.fillRect(0, 0, W, H);
    c.fillStyle = CSS.orange; c.fillRect(0, 0, H * 1.05, H);
    c.fillStyle = '#fff'; c.font = `700 ${H * .56}px ${FONT_H}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(code, H * .525, H * .54);
    if (SKETCH) { c.fillStyle = CSS.ink; c.textAlign = 'left'; let s = H * .5; do { c.font = `700 ${s}px ${FONT_H}`; s -= 2; } while (c.measureText(name).width > W - H * 1.6); c.fillText(name, H * 1.3, H * .54); return; }
    c.textAlign = 'left'; c.font = `700 ${H * .4}px ${FONT_H}`; c.fillText(name.toUpperCase(), H * 1.3, H * .4);
    c.font = `500 ${H * .17}px ${FONT_M}`; c.fillStyle = 'rgba(255,255,255,.65)'; c.fillText(sub.toUpperCase(), H * 1.32, H * .76);
  });
  const g = grp(o);
  rbox(w + .12, h + .12, .08, .03, M.dark, { p: [0, 0, -.04], to: g });
  mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }), { p: [0, 0, .003], to: g, cast: false, recv: false });
  return g;
}
/* a half-height glass side screen with a round port for the data line */
export function sideScreen(d, h, o = {}) {
  const g = grp(o); if (SKETCH) return g;
  const gl = box(.06, h, d, M.glass, { p: [0, h / 2, 0], to: g, cast: false, recv: false }); gl.userData.noAO = true;
  box(.12, .12, d, M.dark, { p: [0, .06, 0], to: g });
  box(.1, .06, d, M.steel, { p: [0, h, 0], to: g });
  [-1, 1].forEach(k => box(.12, h, .12, M.dark, { p: [0, h / 2, k * d / 2], to: g }));
  return g;
}
