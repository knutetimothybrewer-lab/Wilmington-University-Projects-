/* Small shared helpers for the Wildcat model: math, materials, quick mesh builders, canvas textures. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export { THREE };

/* ---------- math ---------- */
export const PI = Math.PI, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = (t, a, b) => { const x = seg(t, a, b); return x * x * (3 - 2 * x); };
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/* two-pole smoothing filter state for a scalar or vector: follows a target with a soft start and stop */
export function follow(cur, mid, target, k) {
  for (let i = 0; i < cur.length; i++) { mid[i] += (target[i] - mid[i]) * k; cur[i] += (mid[i] - cur[i]) * k; }
  return cur;
}

/* ---------- palette (Wilmington green and gold) ---------- */
export const C = {
  gold: 0xf6b81a, goldHi: 0xffd65a, goldDk: 0xc07f06, goldDeep: 0x8a5406, cream: 0xffe9a6, creamHi: 0xfff6d8,
  green: 0x14833f, greenDk: 0x0b5a2b, greenDeep: 0x07421f,
  ink: 0x1d1a16, nose: 0x3d3d47, white: 0xffffff, red: 0xd6312a, dark: 0x23262b,
};

/* ---------- materials ---------- */
const mcache = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (mcache.has(k)) return mcache.get(k);
  const P = o.phys ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const m = new P({ color, roughness: o.r ?? .72, metalness: o.m ?? 0 });
  if (o.e !== undefined) { m.emissive = new THREE.Color(o.e); m.emissiveIntensity = o.ei ?? 1; }
  if (o.side) m.side = o.side;
  if (o.phys) Object.assign(m, o.phys);
  if (o.env !== undefined) m.envMapIntensity = o.env;
  mcache.set(k, m);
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
export const box = (w, h, d, m, o) => mesh(new THREE.BoxGeometry(w, h, d), m, o);
export const rbox = (w, h, d, r, m, o) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), m, o);
export const cyl = (rt, rb, h, m, o, sg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, sg), m, o);
export const sph = (r, m, o, ws = 28, hs = 18) => mesh(new THREE.SphereGeometry(r, ws, hs), m, o);
export const cone = (r, h, m, o, sg = 20) => mesh(new THREE.ConeGeometry(r, h, sg), m, o);
export const cap = (r, len, m, o, cs = 10, rs = 28) => mesh(new THREE.CapsuleGeometry(r, len, cs, rs), m, o);
export const torus = (R, r, m, o, arc = TAU, ts = 40) => mesh(new THREE.TorusGeometry(R, r, 12, ts, arc), m, o);
export function grp(o = {}, ...kids) { const g = new THREE.Group(); kids.forEach(k => k && g.add(k)); return put(g, o); }
/* a bar stretched between two points */
export function bar(a, b, r, m, o = {}) {
  const A = v3(...a), B = v3(...b), d = B.clone().sub(A), L = d.length();
  const x = mesh(new THREE.CylinderGeometry(r, r, L, o.sg || 12), m, o);
  x.position.copy(A).addScaledVector(d, .5);
  x.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize());
  return x;
}
/* a tube through points; r may be a number or a function of 0..1 along the tube (for tapered whiskers and claws) */
export function tube(points, r, m, o = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => v3(...p)), false, 'catmullrom', o.tension ?? .5);
  const n = o.n || 48, rs = o.rs || 10, g = new THREE.TubeGeometry(curve, n, 1, rs, false);
  const P = g.attributes.position, N = g.attributes.normal, c = v3();
  for (let i = 0; i <= n; i++) {
    const u = i / n, rr = typeof r === 'function' ? r(u) : r; curve.getPointAt(u, c);
    for (let j = 0; j <= rs; j++) { const q = i * (rs + 1) + j; P.setXYZ(q, c.x + N.getX(q) * rr, c.y + N.getY(q) * rr, c.z + N.getZ(q) * rr); }
  }
  return mesh(g, m, o);
}
export function lathe(profile, m, o = {}) {
  const g = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(p[0], p[1])), o.n || 64, o.phi0 || 0, o.phi || TAU);
  return mesh(g, m, o);
}
/* bake a mesh's own scale into its geometry, so shaders can treat every fur mesh alike */
export function bake(x) {
  const s = x.scale; if (s.x === 1 && s.y === 1 && s.z === 1) return x;
  const g = x.geometry.clone(); g.scale(s.x, s.y, s.z);
  const N = g.attributes.normal, n = v3();
  for (let i = 0; i < N.count; i++) { n.fromBufferAttribute(N, i); n.set(n.x / s.x, n.y / s.y, n.z / s.z).normalize(); if (s.x * s.y * s.z < 0) n.negate(); N.setXYZ(i, n.x, n.y, n.z); }
  if (s.x * s.y * s.z < 0 && g.index) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } }
  x.geometry = g; x.scale.set(1, 1, 1);
  return x;
}

/* ---------- canvas textures ---------- */
export const FONT_D = "Anton, Impact, 'Arial Narrow', 'Liberation Sans Narrow', sans-serif";
export function ctex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: !!o.read }); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
  return t;
}
/* turn a height function h(u, v) (0..1, tiling) into a tiling normal map */
export function normalTex(w, h, height, strength = 1, o = {}) {
  const H = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) H[j * w + i] = height((i + .5) / w, (j + .5) / h);
  return ctex(w, h, g => {
    const im = g.createImageData(w, h), d = im.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const l = H[j * w + (i + w - 1) % w], r = H[j * w + (i + 1) % w], u = H[((j + h - 1) % h) * w + i], dn = H[((j + 1) % h) * w + i];
      let nx = (l - r) * strength * w / 64, ny = (dn - u) * strength * h / 64, nz = 1; const k = 1 / Math.hypot(nx, ny, nz);
      const q = (j * w + i) * 4; d[q] = (nx * k * .5 + .5) * 255; d[q + 1] = (ny * k * .5 + .5) * 255; d[q + 2] = (nz * k * .5 + .5) * 255; d[q + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }, { ...o, data: true });
}
