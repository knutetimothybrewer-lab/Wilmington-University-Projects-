/* Shared helpers: math, easing, materials, quick mesh builders, canvas-texture signs. */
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
  gold: 0xf6bd1c, goldHi: 0xffd84f, goldDk: 0xc98a06, green: 0x14833f, greenDk: 0x0b5a2b, greenDeep: 0x07421f,
  ink: 0x1d1a16, cream: 0xfff8e6, muzzle: 0xffe48a, nose: 0x4a4a52, white: 0xffffff, red: 0xd6312a,
  brick: 0xa8482f, stone: 0xd9d2c2, wood: 0x9a6a3a, woodDk: 0x6b4423, steel: 0x8b9099, dark: 0x23262b,
};

/* ---------- materials ---------- */
const mcache = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (mcache.has(k)) return mcache.get(k);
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
  const c = new THREE.Color(color); c.multiplyScalar(k);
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
export const FONT_D = "Anton, Impact, 'Arial Narrow', sans-serif";
export const FONT_T = "'Atkinson Hyperlegible', Arial, sans-serif";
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
  const cut = o.bg !== null && (o.radius ?? .12) > 0 ? .5 : 0;   /* a rounded sign has empty corners: cut them away instead of drawing them black */
  if (o.glow) { m = new THREE.MeshBasicMaterial({ map: t, transparent: o.bg === null, alphaTest: cut, toneMapped: true }); m.color.setScalar(o.glow); }
  else { m = new THREE.MeshStandardMaterial({ map: t, roughness: o.r ?? .6, transparent: o.bg === null, alphaTest: o.bg === null ? .02 : cut }); }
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

/* ---------- grass ----------
   A lawn of real blades: thin shells stacked over the ground, each keeping only the dots where a blade passes through it.
   Blades lean and sway in a breeze, and thin out with distance so that far lawns stay calm. */
export const GRASS = { time: { value: 0 } };
export function grass(w, d, color, o = {}) {
  const n = o.layers || 10, len = o.len || .12, cell = o.cell || .07, far = o.far || 34;
  const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(w, d);
  g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('normal', p.attributes.normal); g.setAttribute('uv', p.attributes.uv);
  const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = (n - i) / n;
  g.setAttribute('aLayer', new THREE.InstancedBufferAttribute(a, 1)); g.instanceCount = n;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1, alphaToCoverage: true });
  m.onBeforeCompile = sh => {
    sh.uniforms.gTime = GRASS.time;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aLayer; varying float vLayer; varying vec3 vGW;')
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position) + normal * (aLayer * ${len.toFixed(4)}); vLayer = aLayer; vGW = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float gTime; varying float vLayer; varying vec3 vGW;\nfloat gh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float gLod = 1.0 - smoothstep(${(far * .6).toFixed(2)}, ${far.toFixed(2)}, distance(vGW, cameraPosition));
        vec2 gq = vGW.xz / ${cell.toFixed(4)};
        float gWave = sin(gTime * 1.25 + vGW.x * .33 + vGW.z * .21) * .5 + sin(gTime * .7 + vGW.z * .5 - vGW.x * .13) * .3;
        gq += vec2(.7 + gWave * .8, .3) * vLayer;
        vec2 gid = floor(gq); gq = fract(gq) - .5;
        float g1 = gh(gid), g2 = gh(gid + 13.7), g3 = gh(gid + 71.3);
        gq += (vec2(g1, g2) - .5) * .6;
        float gHgt = vLayer / max(mix(.45, 1.0, g3) * gLod, .0001);
        float gd = length(gq), gaa = max(fwidth(gd), .0001);
        diffuseColor.a = gHgt > 1.0 ? 0.0 : smoothstep(-gaa, gaa, .44 * (1.0 - gHgt) + .03 - gd);
        if (diffuseColor.a < .03) discard;
        diffuseColor.rgb *= mix(vec3(.7, .93, .62), vec3(1.14, 1.1, .7), g2) * mix(.58, 1.14, vLayer);`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + vec3(g1 - .5, g3 - .5, g2 - .5) * .5);');
  };
  const x = new THREE.Mesh(g, m); x.rotation.x = -PI / 2; x.castShadow = false; x.receiveShadow = true; x.userData.fur = true; x.frustumCulled = false;
  return put(x, { ...o, r: undefined });
}

/* ---------- common scenery ---------- */
export function tree(x, z, s = 1, tint = 0x2f8f4a) {
  const g = grp({ p: [x, 0, z], s });
  cyl(.16, .24, 1.6, mat(0x7a5230, { r: .9 }), { p: [0, .8, 0], to: g }, 10);
  const leaf = mat(tint, { r: .85 }), leaf2 = mat(new THREE.Color(tint).offsetHSL(.02, 0, .06).getHex(), { r: .85 });
  sph(1.05, leaf, { p: [0, 2.3, 0], s: [1, .92, 1], to: g }, 18, 12);
  sph(.78, leaf2, { p: [.62, 2.0, .28], to: g }, 16, 10);
  sph(.74, leaf, { p: [-.6, 1.95, -.2], to: g }, 16, 10);
  sph(.66, leaf2, { p: [.1, 3.05, -.1], to: g }, 16, 10);
  return g;
}
export function cloud(x, y, z, s = 1) {
  const g = grp({ p: [x, y, z], s }), m = mat(0xffffff, { r: 1, e: 0xffffff, ei: .35 });
  [[0, 0, 0, 1.2], [1.3, .1, .1, .95], [-1.3, 0, 0, .9], [.5, .55, 0, .85], [-.5, .45, .1, .7], [2.2, -.1, 0, .6], [-2.1, -.15, 0, .55]].forEach(c => sph(c[3], m, { p: [c[0], c[1], c[2]], s: [1, .72, .8], to: g, cast: false, recv: false }, 14, 10));
  return g;
}
