/* Small helpers for the game day scene: maths, easing, materials, mesh builders and canvas textures. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { detail } from './detail.js';

export { THREE };
export const PI = Math.PI, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = (t, a, b) => { const x = seg(t, a, b); return x * x * (3 - 2 * x); };
export const s5 = (t, a, b) => { const x = seg(t, a, b); return x * x * x * (x * (x * 6 - 15) + 10); };
export const eOut = x => 1 - Math.pow(1 - clamp(x), 3);
export const eIO = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eIn = x => x * x * x;
export const s5i = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const win = (t, a, b, f = .25) => ss(t, a, a + f) * (1 - ss(t, b - f, b));
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* keyframes: [[t, value or [values]], ...] with a smooth ease between neighbours */
export function key(t, keys, ease = eIO) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, b] = keys[i], [t0, a] = keys[i - 1];
    if (t <= t1) { const k = ease((t - t0) / (t1 - t0)); return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], k)) : lerp(a, b, k); }
  }
  return keys[keys.length - 1][1];
}
/* a smooth path through points (Catmull-Rom on the keyframe times) */
export function path(t, keys) {
  const n = keys.length; if (t <= keys[0][0]) return keys[0][1].slice(); if (t >= keys[n - 1][0]) return keys[n - 1][1].slice();
  let i = 1; while (keys[i][0] < t) i++;
  const P = j => keys[clamp(j, 0, n - 1)][1], t0 = keys[i - 1][0], t1 = keys[i][0], u = (t - t0) / (t1 - t0);
  const p0 = P(i - 2), p1 = P(i - 1), p2 = P(i), p3 = P(i + 1), u2 = u * u, u3 = u2 * u;
  return p1.map((_, k) => .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3));
}

/* ---------- materials ---------- */
const mcache = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (mcache.has(k) && !o.fresh) return mcache.get(k);
  const P = o.phys ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const m = new P({ color, roughness: o.r ?? .72, metalness: o.m ?? 0 });
  if (o.e !== undefined) { m.emissive = new THREE.Color(o.e); m.emissiveIntensity = o.ei ?? 1; }
  if (o.side) m.side = o.side;
  if (o.flat) m.flatShading = true;
  if (o.o !== undefined) { m.transparent = true; m.opacity = o.o; m.depthWrite = o.dw ?? false; }
  if (o.env !== undefined) m.envMapIntensity = o.env;
  if (o.phys) Object.assign(m, o.phys);
  if (o.map) m.map = o.map;
  if (o.t) detail(m, o.t, o);          /* surface detail drawn by detail.js: o.t = kind, ts = size, tk = strength, c2 = second colour */
  mcache.set(k, m);
  return m;
}
/* a surface that only glows (lamps, screens): unlit, bright enough to bloom */
export function glow(color, k = 2, o = {}) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: o.tm ?? true, transparent: !!o.op, opacity: o.op ?? 1, side: o.side || THREE.FrontSide, depthWrite: o.dw ?? true });
  if (o.map) m.map = o.map; if (o.add) m.blending = THREE.AdditiveBlending;
  return m;
}

/* ---------- mesh builders ---------- */
export function put(x, o = {}) {
  if (o.p) x.position.set(o.p[0], o.p[1], o.p[2]);
  if (o.r) x.rotation.set(o.r[0], o.r[1], o.r[2]);
  if (o.s !== undefined) { if (Array.isArray(o.s)) x.scale.set(o.s[0], o.s[1], o.s[2]); else x.scale.setScalar(o.s); }
  if (o.vis === false) x.visible = false;
  if (o.to) o.to.add(x);
  return x;
}
export function mesh(geo, m, o = {}) { const x = new THREE.Mesh(geo, m); x.castShadow = o.cast ?? false; x.receiveShadow = o.recv ?? true; return put(x, o); }
const G = new Map(), geo = (k, f) => G.get(k) || (G.set(k, f()), G.get(k));
export const box = (w, h, d, m, o) => mesh(geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), m, o);
export const rbox = (w, h, d, r, m, o) => mesh(geo(`rb${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, r)), m, o);
export const cyl = (rt, rb, h, m, o, sg = 24) => mesh(geo(`c${rt},${rb},${h},${sg}`, () => new THREE.CylinderGeometry(rt, rb, h, sg)), m, o);
export const sph = (r, m, o, ws = 24, hs = 16) => mesh(geo(`s${r},${ws},${hs}`, () => new THREE.SphereGeometry(r, ws, hs)), m, o);
export const cap = (r, len, m, o, cs = 6, rs = 14) => mesh(geo(`p${r},${len},${cs},${rs}`, () => new THREE.CapsuleGeometry(r, len, cs, rs)), m, o);
export const plane = (w, h, m, o) => mesh(geo(`pl${w},${h}`, () => new THREE.PlaneGeometry(w, h)), m, o);
export const torus = (R, r, m, o, arc = TAU, ts = 32) => mesh(geo(`t${R},${r},${arc},${ts}`, () => new THREE.TorusGeometry(R, r, 8, ts, arc)), m, o);
export function grp(o = {}) { return put(new THREE.Group(), o); }
export function bar(a, b, r, m, o = {}) {
  const A = v3(...a), B = v3(...b), len = A.distanceTo(B);
  const x = mesh(geo(`bar${r},${o.sg || 8}`, () => new THREE.CylinderGeometry(1, 1, 1, o.sg || 8)), m, o);
  x.scale.set(r, len, r); x.position.copy(A).add(B).multiplyScalar(.5);
  x.quaternion.setFromUnitVectors(v3(0, 1, 0), B.clone().sub(A).normalize());
  return x;
}

/* ---------- canvas textures ---------- */
export const FONT_V = "Graduate, 'Rockwell Extra Bold', Georgia, serif";      /* the collegiate block letters */
export const FONT_D = "Anton, Impact, 'Arial Narrow', sans-serif";
export function ctex(w, h, draw, o = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = o.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
  t.userData.draw = draw; t.userData.g = g;
  return t;
}
/* text that fits a width */
export function fitText(g, text, maxW, px, font) {
  g.font = `${px}px ${font}`; const w = g.measureText(text).width;
  if (w > maxW) { px = Math.floor(px * maxW / w); g.font = `${px}px ${font}`; }
  return px;
}
/* a soft round dot, for smoke and glints */
export function softDot(size = 128, k = 2) {
  return ctex(size, size, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    for (let i = 0; i <= 8; i++) { const x = i / 8; r.addColorStop(x, `rgba(255,255,255,${Math.pow(1 - x, k).toFixed(3)})`); }
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
}
