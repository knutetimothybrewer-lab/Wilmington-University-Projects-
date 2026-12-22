/* Shared helpers: math, easing, materials, quick mesh builders, canvas textures. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export { THREE };

/* ---------- math ---------- */
export const PI = Math.PI, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = (t, a, b) => { const x = seg(t, a, b); return x * x * (3 - 2 * x); };
export const eOut = x => 1 - Math.pow(1 - x, 3);
export const eIn = x => x * x * x;
export const eIO = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eBack = x => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const eElastic = x => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 8 - .75) * (TAU / 3)) + 1);
export const eBounce = x => {
  const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375;
  return n * (x -= 2.625 / d) * x + .984375;
};
/* 0 → 1 → 0 window with soft edges */
export const win = (t, a, b, f = .25) => ss(t, a, a + f) * (1 - ss(t, b - f, b));
/* pop: scale that overshoots as it appears at time a */
export const pop = (t, a, d = .45) => { const x = seg(t, a, a + d); return x <= 0 ? 0 : eBack(x); };
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* piecewise keyframes: keys = [[time, value|array], ...]; eased with smoothstep between keys */
export function key(t, keys, ease = eIO) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const a = keys[i - 1], b = keys[i], k = ease(seg(t, a[0], b[0]));
      if (Array.isArray(a[1])) return a[1].map((v, j) => lerp(v, b[1][j], k));
      return lerp(a[1], b[1], k);
    }
  }
  return keys[keys.length - 1][1];
}

/* smooth camera path through keys [[time, value|array], ...]: the move keeps its speed through the
   middle keys instead of stopping at each one, and settles gently where a key starts a hold. */
export function path(t, keys) {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 1; while (t > keys[i][0]) i++;
  const arr = Array.isArray(keys[0][1]), dim = arr ? keys[0][1].length : 1;
  const val = (k, j) => (arr ? keys[k][1][j] : keys[k][1]);
  const sec = (k, j) => (val(k + 1, j) - val(k, j)) / Math.max(1e-6, keys[k + 1][0] - keys[k][0]);
  const slope = (k, j) => {
    if (k === 0) return sec(0, j);
    if (k === n - 1) return sec(n - 2, j);
    const a = sec(k - 1, j), b = sec(k, j);
    if (a * b <= 0) return 0;
    const h0 = keys[k][0] - keys[k - 1][0], h1 = keys[k + 1][0] - keys[k][0], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / a + w2 / b);
  };
  const t0 = keys[i - 1][0], h = keys[i][0] - t0, x = (t - t0) / h, x2 = x * x, x3 = x2 * x;
  const out = [];
  for (let j = 0; j < dim; j++) {
    const p0 = val(i - 1, j), p1 = val(i, j), m0 = slope(i - 1, j) * h, m1 = slope(i, j) * h;
    out.push((2 * x3 - 3 * x2 + 1) * p0 + (x3 - 2 * x2 + x) * m0 + (-2 * x3 + 3 * x2) * p1 + (x3 - x2) * m1);
  }
  return arr ? out : out[0];
}
/* two-pole smoothing filter state for a scalar or vector: follows a target with a soft start and stop */
export function follow(cur, mid, target, k) {
  for (let i = 0; i < cur.length; i++) { mid[i] += (target[i] - mid[i]) * k; cur[i] += (mid[i] - cur[i]) * k; }
  return cur;
}

/* ---------- palette ---------- */
export const C = {
  /* the Wildcat */
  gold: 0xf6bd1c, goldHi: 0xffd84f, goldDk: 0xc98a06, green: 0x14833f, greenDk: 0x0b5a2b, greenDeep: 0x07421f,
  ink: 0x1d1a16, cream: 0xfff8e6, muzzle: 0xffe48a, nose: 0x4a4a52, white: 0xffffff, red: 0xd6312a,
  /* the lab */
  bg: 0x0b1630, lab: 0x1d3468, panel: 0x162a58, grey: 0x4767ab, mid: 0x7d97cf, steel: 0xb4c4e4, dark: 0x070d1e, black: 0x04070f, paper: 0xc3cfea, cyan: 0x25d8ff,
  orange: 0xff5a1f, orangeHi: 0xffa066, navy: 0x8b6bff, navyDk: 0x5a3fd6, blue: 0x2f8fff, sky: 0xa8d6ff, mint: 0x1fe08a, amber: 0xffc21f,
};
/* ink is the text colour on the lab's dark blue surfaces; dark is the text colour on bright blocks and paper */
/* the one prompt that travels through every room */
export const PROMPT = 'The puppy dropped the ball because it was tired.';
export const CSS = { ink: '#eaf1ff', dark: '#050a16', paper: '#f0f4ff', sub: '#9fb2d9', line: '#2f477e', panel: '#13244c', bg: '#0b1630', orange: '#ff5a1f', navy: '#6f4fff', blue: '#2f8fff', mint: '#1fe08a', amber: '#ffc21f', red: '#ff4a40', cyan: '#25d8ff' };

/* ---------- looks: the same lab and the same lesson in a different outfit ----------
   The look is picked on the start card or with the Look button, remembered in the browser, and can be
   set by a link (?look=santa). A look changes the palette, a few scene values and adds its own props. */
export const LOOKS = [{ id: 'sketch', name: 'Simple Sketch', sub: 'calm and easy to read' }, { id: 'lab', name: 'Blue Lab', sub: 'the original' }, { id: 'santa', name: 'Santa’s Workshop', sub: 'snow, lights and presents' }];
export const LOOK_KEY = 'wu-llm-lab-look';
const lookAsk = (() => { try { return new URLSearchParams(location.search).get('look') || localStorage.getItem(LOOK_KEY); } catch (e) { return null; } })();
export const LOOK = LOOKS.some(l => l.id === lookAsk) ? lookAsk : 'sketch';   /* the calm look comes first for people new to AI */
export const SANTA = LOOK === 'santa', SKETCH = LOOK === 'sketch';
try { document.documentElement.dataset.look = LOOK; } catch (e) { /* no page yet */ }
/* the accent colour's name, for on-screen text that points at it */
export const ACC = SANTA ? 'red' : 'orange', ACCU = SANTA ? 'Red' : 'Orange';
/* scene values a look may change besides the palette */
export const SET = {
  hemi: [0xcfe0ff, 0x0a1433, .8], key: [0xfff1e2, 2.45], fill: [0x6fb0ff, .7], env: .6, bloom: [.48, .55, 1.04], coat: [1.28, 1.52, 1.1],
  draft: [0x3f5fa6, 0x33508f, 0x2b447d, 0x5b7cc4, 0x35528f], draftInk: 'rgba(170,198,250,.7)', draftDim: 'rgba(170,198,250,.55)',
  scr: '#0f1626', scrHi: '#10224c', scrBar: '#050a16', scrUp: '#1c3468', post: 0x5d76ad,
};
if (SANTA) {
  Object.assign(C, {
    bg: 0x0a1634, lab: 0x1d5a3e, panel: 0x143f2c, grey: 0xb08a4e, mid: 0xcda66c, steel: 0xe6c476, dark: 0x24130c, black: 0x140a06, paper: 0xc9bda2, cyan: 0x6fe6ff,
    orange: 0xff2638, orangeHi: 0xff8a90, navy: 0x17a85c, navyDk: 0x0e7a40, blue: 0x3aa0ff, sky: 0xd8f1ff, mint: 0x58f2b0, amber: 0xffc93c,
  });
  Object.assign(CSS, { ink: '#fff6e6', dark: '#1a0b08', paper: '#fff4e0', sub: '#cfc4a6', line: '#7a5a2c', panel: '#10301f', bg: '#0a1634', orange: '#ff2638', navy: '#12894a', blue: '#3aa0ff', mint: '#58f2b0', amber: '#ffc93c', cyan: '#6fe6ff' });
  Object.assign(SET, {
    hemi: [0xdce6ff, 0x3a2416, .8], key: [0xffe6cc, 2.3], fill: [0x7fa6ff, .85], coat: [1.2, 1.36, 1.02],
    draft: [0x9fb6e6, 0x7f97c9, 0x6f86b8, 0xb4c8f0, 0x8196c6], draftInk: 'rgba(30,48,92,.8)', draftDim: 'rgba(30,48,92,.6)',
    scr: '#1a100b', scrHi: '#12301f', scrBar: '#1a0b08', scrUp: '#1f5a3c', post: 0x8a7a5a,
  });
}

/* Simple Sketch: a pen drawing on warm paper. Everything is paper white or grey with an ink outline (drawn in
   sketch.js), and orange is the only accent, so the eye goes to the part that matters. */
if (SKETCH) {
  Object.assign(C, {
    bg: 0xe9e5de, lab: 0xf7f4ee, panel: 0xe9e4db, grey: 0xd8d2c7, mid: 0xc9c2b6, steel: 0xdfdad0, dark: 0xcdc6ba, black: 0x4a453f, paper: 0xffffff, cyan: 0xe3ddd2,
    orange: 0xe8642c, orangeHi: 0xf0905f, navy: 0x3b3732, navyDk: 0x2b2824, blue: 0xc4bcaf, sky: 0xe9e4db, mint: 0xb9b1a4, amber: 0xf3b491,
  });
  Object.assign(CSS, { ink: '#26231f', dark: '#26231f', paper: '#ffffff', sub: '#6b645b', line: '#cfc8bc', panel: '#ffffff', bg: '#e9e5de', orange: '#dd5a22', navy: '#3b3732', blue: '#8a8278', mint: '#2f7d57', amber: '#f3b491', cyan: '#8a8278' });
  Object.assign(SET, {
    hemi: [0xffffff, 0xcfc8bd, 2.15], key: [0xfffaf2, 1.5], fill: [0xffffff, 0], env: 0, coat: [1.45, 1.62, 1.2],
    draftInk: 'rgba(38,35,31,.5)', draftDim: 'rgba(38,35,31,.4)', post: 0xc9c2b6,
  });
}
/* props that are only there for atmosphere: the Simple Sketch look leaves them out */
export const extra = (...xs) => { if (SKETCH) xs.flat().forEach(x => { x.visible = false; x.userData.off = true; }); };
/* an attention weight (0 to 1) as a colour for the attention maps */
export const heatCSS = k => { const a = SKETCH ? [246, 243, 237] : [30, 52, 104], b = SKETCH ? [221, 90, 34] : [255, 90, 31]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`; };

/* ---------- materials ---------- */
const mcache = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (mcache.has(k)) return mcache.get(k);
  if (SKETCH) o = { ...o, r: 1, m: 0, phys: undefined };   /* paper has no shine */
  const P = o.phys ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const m = new P({ color, roughness: o.r ?? .72, metalness: o.m ?? 0 });
  if (o.e !== undefined) { m.emissive = new THREE.Color(o.e); m.emissiveIntensity = o.ei ?? 1; }
  if (o.o !== undefined) { m.transparent = true; m.opacity = o.o; m.depthWrite = o.dw ?? false; }
  if (o.side) m.side = o.side;
  if (o.flat) m.flatShading = true;
  if (o.phys) Object.assign(m, o.phys);
  if (o.env !== undefined) m.envMapIntensity = o.env;
  mcache.set(k, m);
  return m;
}
/* unlit, HDR-bright material: glows through the bloom pass. */
export function glow(color, k = 2.2, o = {}) {
  const c = new THREE.Color(color); if (!SKETCH) c.multiplyScalar(k);
  const m = new THREE.MeshBasicMaterial({ color: c, toneMapped: true, fog: o.fog ?? false });
  if (o.o !== undefined) { m.transparent = true; m.opacity = o.o; m.depthWrite = false; }
  if (o.add) { m.blending = THREE.AdditiveBlending; m.transparent = true; m.depthWrite = false; }
  if (o.side) m.side = o.side;
  return m;
}

/* ---------- mesh builders ---------- */
export function put(x, o = {}) {
  if (o.p) x.position.set(o.p[0], o.p[1], o.p[2]);
  if (o.r) x.rotation.set(o.r[0], o.r[1], o.r[2]);
  if (o.s !== undefined) { if (Array.isArray(o.s)) x.scale.set(o.s[0], o.s[1], o.s[2]); else x.scale.setScalar(o.s); }
  if (o.name) x.name = o.name;
  if (o.vis === false) x.visible = false;
  if (o.to) o.to.add(x);
  return x;
}
export function mesh(geo, m, o = {}) {
  const x = new THREE.Mesh(geo, m);
  x.castShadow = o.cast ?? true; x.receiveShadow = o.recv ?? true;
  return put(x, o);
}
const gcache = new Map();
const G = (k, f) => { if (!gcache.has(k)) gcache.set(k, f()); return gcache.get(k); };
/* boxes get a small bevel so edges catch the light (thin slabs and strips stay plain) */
export const box = (w, h, d, m, o) => mesh(G(`b${w},${h},${d}`, () => { const mn = Math.min(w, h, d); return mn < .09 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, Math.min(.03, mn * .1)); }), m, o);
export const rbox = (w, h, d, r, m, o) => mesh(G(`rb${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, r)), m, o);
export const cyl = (rt, rb, h, m, o, sg = 24) => mesh(G(`c${rt},${rb},${h},${sg}`, () => new THREE.CylinderGeometry(rt, rb, h, sg)), m, o);
export const sph = (r, m, o, ws = 28, hs = 18) => mesh(G(`s${r},${ws},${hs}`, () => new THREE.SphereGeometry(r, ws, hs)), m, o);
export const cone = (r, h, m, o, sg = 20) => mesh(G(`k${r},${h},${sg}`, () => new THREE.ConeGeometry(r, h, sg)), m, o);
export const cap = (r, len, m, o) => mesh(G(`p${r},${len}`, () => new THREE.CapsuleGeometry(r, len, 8, 18)), m, o);
export const torus = (R, r, m, o, arc = TAU, ts = 40) => mesh(G(`t${R},${r},${arc},${ts}`, () => new THREE.TorusGeometry(R, r, 12, ts, arc)), m, o);
export const plane = (w, h, m, o) => mesh(G(`pl${w},${h}`, () => new THREE.PlaneGeometry(w, h)), m, o);
export const disc = (r, m, o, sg = 32) => mesh(G(`d${r},${sg}`, () => new THREE.CircleGeometry(r, sg)), m, o);
export function grp(o = {}, ...kids) { const g = new THREE.Group(); kids.forEach(k => k && g.add(k)); return put(g, o); }
/* a bar (cylinder or box) stretched between two points */
export function bar(a, b, r, m, o = {}) {
  const A = v3(...a), B = v3(...b), d = B.clone().sub(A), L = d.length();
  const x = o.square ? mesh(new THREE.BoxGeometry(r * 2, L, r * 2), m, o) : mesh(new THREE.CylinderGeometry(r, r, L, o.sg || 12), m, o);
  x.position.copy(A).addScaledVector(d, .5);
  x.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize());
  return x;
}
export function tube(points, r, m, o = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => v3(...p)), false, 'catmullrom', o.tension ?? .5);
  return mesh(new THREE.TubeGeometry(curve, o.n || 48, r, o.rs || 10, false), m, o);
}
export function extrude(pts, depth, m, o = {}) {
  const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelSegments: 2 });
  return mesh(g, m, o);
}
export function lathe(profile, m, o = {}) {
  const g = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(p[0], p[1])), o.n || 40, o.phi0 || 0, o.phi || TAU);
  return mesh(g, m, o);
}
export function shadowOff(g) { g.traverse(x => { x.castShadow = false; }); return g; }

/* ---------- canvas textures ---------- */
export const FONT_D = "Anton, Impact, 'Arial Narrow', sans-serif";            /* the WU on the Wildcat's sweater */
export const FONT_H = "'Space Grotesk', 'Helvetica Neue', Arial, sans-serif";    /* headings and words */
export const FONT_M = "'JetBrains Mono', 'Courier New', monospace";              /* small technical labels and numbers */
export const FONT_T = FONT_H;
export function ctex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
  return t;
}
export const hex = c => '#' + new THREE.Color(c).getHexString();
export function fitText(g, text, maxW, size, font = FONT_D, weight = '') {
  let s = size;
  do { g.font = `${weight} ${s}px ${font}`; s -= 2; } while (g.measureText(text).width > maxW && s > 8);
}
/* a flat sign with text. w,h in world units. o: bg, fg, lines:[..], font, glow (emissive strength), pad, radius, border */
export function sign(lines, w, h, o = {}) {
  if (!Array.isArray(lines)) lines = [lines];
  const pxw = o.px || 768, pxh = Math.round(pxw * h / w);
  const t = ctex(pxw, pxh, (g) => {
    const r = (o.radius ?? .12) * pxh;
    if (o.bg !== null) {
      g.fillStyle = o.bg || '#0b5a2b';
      g.beginPath(); g.roundRect(0, 0, pxw, pxh, r); g.fill();
    }
    if (o.border) { g.lineWidth = pxh * .06; g.strokeStyle = o.border; g.beginPath(); g.roundRect(pxh * .05, pxh * .05, pxw - pxh * .1, pxh - pxh * .1, r * .8); g.stroke(); }
    const n = lines.length, pad = (o.pad ?? .12) * pxh;
    const sizes = o.sizes || lines.map(() => 1);
    const tot = sizes.reduce((a, b) => a + b, 0), lh = (pxh - pad * 2) / tot;
    let y = pad;
    lines.forEach((ln, i) => {
      const hgt = lh * sizes[i];
      const font = (o.fonts && o.fonts[i]) || o.font || FONT_D;
      fitText(g, ln, pxw - pad * 2.4, hgt * .86, font, font === FONT_T ? '700' : '');
      g.fillStyle = (o.fgs && o.fgs[i]) || o.fg || '#f9c31d';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      if (o.stroke) { g.lineWidth = hgt * .12; g.strokeStyle = o.stroke; g.lineJoin = 'round'; g.strokeText(ln, pxw / 2, y + hgt / 2 + hgt * .04); }
      g.fillText(ln, pxw / 2, y + hgt / 2 + hgt * .04);
      y += hgt;
    });
    if (o.draw) o.draw(g, pxw, pxh);
  });
  let m;
  if (o.glow) { m = new THREE.MeshBasicMaterial({ map: t, transparent: o.bg === null, toneMapped: true }); m.color.setScalar(o.glow); }
  else { m = new THREE.MeshStandardMaterial({ map: t, roughness: o.r ?? .6, transparent: o.bg === null, alphaTest: o.bg === null ? .02 : 0 }); }
  if (o.double) m.side = THREE.DoubleSide;
  const x = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  x.castShadow = false; x.receiveShadow = !o.glow;
  return put(x, o);
}

/* instanced helper: fn(i, dummy) positions each instance; optional per-instance colour */
export function inst(geo, m, n, fn, o = {}) {
  const im = new THREE.InstancedMesh(geo, m, n), d = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1);
    const c = fn(i, d); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
    if (c !== undefined && c !== null) im.setColorAt(i, col.set(c));
  }
  im.castShadow = o.cast ?? true; im.receiveShadow = o.recv ?? true;
  im.instanceMatrix.needsUpdate = true;
  return put(im, o);
}
/* animated instances: call upd(fn) each frame */
export function instDyn(geo, m, n, o = {}) {
  const im = new THREE.InstancedMesh(geo, m, n), d = new THREE.Object3D();
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.castShadow = o.cast ?? false; im.receiveShadow = false; im.frustumCulled = false;
  im.upd = fn => { for (let i = 0; i < n; i++) { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); fn(i, d); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.instanceMatrix.needsUpdate = true; };
  return put(im, o);
}

