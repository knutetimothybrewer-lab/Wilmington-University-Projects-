/* Shared helpers: math, easing, materials, quick mesh builders, canvas-texture signs. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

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
export const SETS = { auto: false };            /* true while the sets are being built: their plain matte surfaces then get a fine grain. The Wildcat is built before, so his materials stay as they are */
/* o.t: the surface's kind of detail (see KIND below); ts: its size, 1 = life size; tk: its strength; c2: its second colour (mortar, grout, gaps) and tmk how much of it shows;
   tv: how much the tone varies; tl: true = it travels with the object; tx: true = turned a quarter turn */
export function mat(color, o = {}) {
  let t = o.t;
  if (t === undefined && SETS.auto && o.o === undefined && o.e === undefined && !o.phys && (o.r ?? .72) >= .4 && !(o.m > .4)) t = 'grain';
  const k = color + JSON.stringify(o) + (t && o.t === undefined ? '|a' : '');
  if (mcache.has(k)) return mcache.get(k);
  const P = o.phys ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const m = new P({ color, roughness: o.r ?? .72, metalness: o.m ?? 0 });
  if (o.e !== undefined) { m.emissive = new THREE.Color(o.e); m.emissiveIntensity = o.ei ?? 1; }
  if (o.o !== undefined) { m.transparent = true; m.opacity = o.o; m.depthWrite = o.dw ?? false; }
  if (o.side) m.side = o.side;
  if (o.flat) m.flatShading = true;
  if (o.phys) Object.assign(m, o.phys);
  if (o.env !== undefined) m.envMapIntensity = o.env;
  if (t) detail(m, t, o);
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

/* soft puff for dust, smoke and steam: a ball that thins out toward its rim and is eaten away by a wispy pattern of its own,
   so a cluster of them reads as a cloud and not as a pile of balls. o: opacity; soft: how fast the rim fades; e, ei: a glow that fills its dark side. */
export function puff(color, o = {}) {
  const k = 'puff' + color + JSON.stringify(o);
  if (mcache.has(k)) return mcache.get(k);
  const m = new THREE.MeshLambertMaterial({ color, transparent: true, opacity: o.o ?? .6, depthWrite: false });
  if (o.e !== undefined) { m.emissive = new THREE.Color(o.e); m.emissiveIntensity = o.ei ?? 1; }
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPuff;\nvarying float vSeed;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPuff = normalize(position);\nvSeed = float(gl_InstanceID);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPuff; varying float vSeed;
float puffH(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float puffN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(puffH(i), puffH(i + vec3(1, 0, 0)), f.x), mix(puffH(i + vec3(0, 1, 0)), puffH(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(puffH(i + vec3(0, 0, 1)), puffH(i + vec3(1, 0, 1)), f.x), mix(puffH(i + vec3(0, 1, 1)), puffH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <opaque_fragment>', `{ float rim = abs(dot(normalize(normal), normalize(vViewPosition)));
  float wisp = puffN(vPuff * 2.6 + vSeed * 3.71) * .62 + puffN(vPuff * 6.3 - vSeed * 1.37) * .38;
  diffuseColor.a *= pow(rim, ${(o.soft ?? 1.7).toFixed(2)}) * smoothstep(.12, .62, wisp + rim * .42); }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => k;
  mcache.set(k, m);
  return m;
}

/* ---------- surface detail ----------
   Set surfaces carry a fine texture of their own kind: brick courses, wood grain, the pores of concrete, the weave of cloth.
   Each kind is drawn once by a small shader into a tile that repeats (tone, second-colour mask, roughness, height) and is then
   wrapped onto shapes from their own sides. Nothing needs unwrapping, and because it is a real texture it is filtered at any
   distance, so nothing shimmers in the film. */
let RDR = null;
export const useRenderer = r => { RDR = r; };
const F = x => (+x).toFixed(5);
const BK = `precision highp float; varying vec2 vUv;
float h21(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float pn(vec2 p, vec2 per) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(mod(i, per)), h21(mod(i + vec2(1.0, 0.0), per)), f.x), mix(h21(mod(i + vec2(0.0, 1.0), per)), h21(mod(i + vec2(1.0, 1.0), per)), f.x), f.y); }
float pf(vec2 uv, vec2 f0, int oct, float seed) { float s = 0.0, a = .5, n = 0.0; vec2 f = f0; for (int i = 0; i < 6; i++) { if (i >= oct) break; s += a * pn(uv * f + seed + float(i) * 19.0, f); n += a; a *= .5; f *= 2.0; } return s / n; }
vec2 wor(vec2 p, vec2 per) { vec2 i = floor(p), f = fract(p); float d1 = 9.0, id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), c = mod(i + g, per), r = g + vec2(h21(c), h21(c + 31.7)) - f; float d = dot(r, r); if (d < d1) { d1 = d; id = h21(c + 7.3); } }
  return vec2(sqrt(d1), id); }`;
/* bricks, pavers and blocks laid in courses: nx by ny to a tile, each bw by bh metres, half a joint j wide, edges rounded over bev, tone varying by vr */
const courses = (nx, ny, bw, bh, j, bev, vr) => ({ s: [nx * bw, ny * bh], planar: 1, px: 1024, code: `
  vec2 b = uv * vec2(${nx}.0, ${ny}.0); float row = floor(b.y); b.x += mod(row, 2.0) * .5; vec2 id = mod(floor(b), vec2(${nx}.0, ${ny}.0)); vec2 q = fract(b);
  vec2 e = min(q, 1.0 - q) * vec2(${F(bw)}, ${F(bh)}); float face = smoothstep(${F(j)}, ${F(j + bev)}, min(e.x, e.y));
  float rnd = h21(id + 3.0), rn2 = h21(id + 11.0), grit = pn(uv * vec2(${nx * 46}.0, ${ny * 15}.0), vec2(${nx * 46}.0, ${ny * 15}.0)), blot = pf(uv, vec2(${nx * 2}.0, ${ny * 2}.0), 3, 4.0);
  v = mix(.5 + (grit - .5) * .2, .5 + (rnd - .5) * ${F(vr)} + (grit - .5) * .16 + (blot - .5) * .14, face);
  m = 1.0 - face; r = .5 + (rn2 - .5) * .4 * face + (1.0 - face) * .3; h = face * (.82 + (rn2 - .5) * .2 + (grit - .5) * .12);` });
/* amp: how deep the relief is, in metres. val, mask, rough, mac: how strongly the tile moves tone, second colour and shine, and how much the tone drifts over metres.
   dark: with no second colour given, the mask darkens the surface's own colour by this much */
const KIND = {
  grain: { s: 1.5, amp: .0011, val: .3, rough: .22, mac: .1, code: `
    v = .5 + (pf(uv, vec2(6.0), 4, 0.0) - .5) * .55 + (pn(uv * 200.0, vec2(200.0)) - .5) * .22; r = .5 + (pf(uv, vec2(12.0), 3, 5.0) - .5) * .8;
    h = .5 + (pf(uv, vec2(48.0), 3, 9.0) - .5) * .75 + (pn(uv * 250.0, vec2(250.0)) - .5) * .25;` },
  stucco: { s: 1.2, amp: .0045, val: .3, rough: .2, mac: .14, code: `
    float a = pf(uv, vec2(22.0), 4, 0.0), b2 = pn(uv * 150.0, vec2(150.0)); v = .5 + (pf(uv, vec2(4.0), 4, 6.0) - .5) * .5 + (a - .5) * .3; r = .5 + (a - .5) * .5; h = a * .8 + b2 * .2;` },
  brick: { ...courses(6, 12, .46, .153, .007, .009, .5), amp: .009, val: 1, mask: 1, rough: .3, mac: .12, c2: 0xcfc0aa },
  paver: { ...courses(4, 8, .6, .3, .005, .01, .34), amp: .006, val: 1, mask: .8, rough: .3, mac: .12, dark: .5 },
  block: { ...courses(3, 6, .8, .4, .006, .012, .22), amp: .006, val: 1, mask: .85, rough: .25, mac: .12, dark: .55 },
  wood: { s: [2.4, 1.2], planar: 1, px: 1024, amp: .0032, val: 1, mask: .85, rough: .3, mac: .08, dark: .3, code: `
    float a = uv.y * 8.0; float id = mod(floor(a), 8.0); float q = fract(a); float al = uv.x + h21(vec2(id, 5.0)); float jq = fract(al); float rnd = h21(vec2(id, 7.0));
    float gap = smoothstep(0.0, .022, min(q, 1.0 - q)) * smoothstep(0.0, .0016, min(jq, 1.0 - jq));
    float wob = pn(vec2(uv.x * 3.0 + floor(rnd * 16.0), id), vec2(3.0, 8.0));
    float g = pn(vec2(uv.x * 5.0 + floor(rnd * 16.0), (q + wob * .35) * 22.0 + id * 7.0), vec2(5.0, 4096.0)), g2 = pn(vec2(uv.x * 40.0, q * 90.0 + id * 13.0), vec2(40.0, 4096.0));
    v = .5 + (rnd - .5) * .34 + (g - .5) * .3 + (g2 - .5) * .1; m = 1.0 - gap; r = .5 + (g - .5) * .5; h = gap * (.75 + (g - .5) * .3 + (g2 - .5) * .1);` },
  concrete: { s: 2, amp: .0016, val: .55, rough: .3, mac: .16, code: `
    float c1 = pf(uv, vec2(3.0), 4, 0.0), c2 = pn(uv * 160.0, vec2(160.0)), p = smoothstep(.8, .95, pn(uv * 90.0 + 40.0, vec2(90.0)));
    v = .5 + (c1 - .5) * .5 + (c2 - .5) * .18 - p * .22; r = .5 + (pf(uv, vec2(5.0), 3, 7.0) - .5) * .6; h = .6 + (pf(uv, vec2(20.0), 3, 3.0) - .5) * .5 - p * .5;` },
  asphalt: { s: 2, amp: .003, val: 1, rough: .5, mac: .2, code: `
    float st = smoothstep(.58, .82, pn(uv * 170.0, vec2(170.0))), st2 = pn(uv * 240.0 + 9.0, vec2(240.0));
    v = .42 + st * .42 * st2 + (pf(uv, vec2(4.0), 3, 0.0) - .5) * .3; r = .55 - st * .35; h = pn(uv * 110.0, vec2(110.0)) * .6 + st * .4;` },
  shingle: { s: [2.4, 1.6], planar: 1, px: 1024, amp: .016, val: 1, mask: .7, rough: .3, mac: .1, dark: .25, code: `
    vec2 b = uv * 8.0; float row = mod(floor(b.y), 8.0); b.x += h21(vec2(row, 2.0)); vec2 id = vec2(mod(floor(b.x), 8.0), row); vec2 q = fract(b);
    float rnd = h21(id + 5.0), tab = smoothstep(0.0, .035, min(q.x, 1.0 - q.x)), lip = smoothstep(0.0, .06, q.y), shade = smoothstep(.7, 1.0, q.y), gr = pn(uv * vec2(320.0, 224.0), vec2(320.0, 224.0));
    v = .5 + (rnd - .5) * .4 + (gr - .5) * .25; m = max(1.0 - tab, shade * .8); r = .5 + (gr - .5) * .4; h = (1.0 - q.y) * (.7 + rnd * .3) * tab * lip + (gr - .5) * .08;` },
  siding: { s: [2.4, 1.28], planar: 1, px: 1024, amp: .014, val: 1, mask: .7, rough: .25, mac: .08, dark: .45, code: `
    float a = uv.y * 8.0; float id = mod(floor(a), 8.0); float q = fract(a); float rnd = h21(vec2(id, 9.0));
    float g = pn(vec2(uv.x * 6.0 + floor(rnd * 9.0), q * 14.0 + id * 5.0), vec2(6.0, 4096.0)), lip = smoothstep(0.0, .07, q), shade = smoothstep(.78, 1.0, q);
    v = .5 + (rnd - .5) * .12 + (g - .5) * .14; m = shade * .75; r = .5 + (g - .5) * .3; h = (1.0 - q) * lip + (g - .5) * .05;` },
  metal: { s: 1, amp: .0003, val: .6, rough: .5, mac: .06, code: `
    float s1 = pn(uv * vec2(6.0, 300.0), vec2(6.0, 300.0)), s2 = pn(uv * vec2(14.0, 120.0) + 20.0, vec2(14.0, 120.0)), sp = pf(uv, vec2(5.0), 3, 2.0);
    v = .5 + (s1 - .5) * .1 + (s2 - .5) * .08 + (sp - .5) * .12; r = .5 + (s1 - .5) * .5 + (s2 - .5) * .3 + (sp - .5) * .25; h = .5 + (s1 - .5) * .5;` },
  plastic: { s: .8, amp: .0004, val: .6, rough: .4, mac: .04, code: `
    float o1 = pf(uv, vec2(30.0), 2, 0.0), sc = max(smoothstep(.97, 1.0, pn(uv * vec2(4.0, 380.0), vec2(4.0, 380.0))), smoothstep(.97, 1.0, pn(uv * vec2(380.0, 4.0) + 70.0, vec2(380.0, 4.0))));
    v = .5 - sc * .06 + (o1 - .5) * .04; r = .5 + sc * .5 + (pf(uv, vec2(7.0), 3, 4.0) - .5) * .35; h = .5 + (o1 - .5) * .8 - sc * .3;` },
  tile: { s: 1.3, planar: 1, px: 1024, amp: .0022, val: 1, mask: 1, rough: .5, mac: .05, code: `
    vec2 b = uv * 2.0; vec2 id = mod(floor(b), 2.0); vec2 q = fract(b); float t = smoothstep(.006, .016, min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y)));
    float rnd = h21(id + 2.0), cl = pf(uv, vec2(6.0), 3, 0.0); v = mix(.24, .5 + (rnd - .5) * .08 + (cl - .5) * .1, t); m = mod(id.x + id.y, 2.0) * t;
    r = mix(.95, .5 + (rnd - .5) * .2 + (cl - .5) * .25, t); h = t * (.9 + (rnd - .5) * .1);` },
  dirt: { s: 3, amp: .02, val: .9, rough: .3, mac: .2, code: `
    float d1 = pf(uv, vec2(3.0), 5, 0.0), d2 = pf(uv, vec2(14.0), 4, 6.0), pb = smoothstep(.72, .9, pn(uv * 60.0 + 30.0, vec2(60.0)));
    v = .5 + (d1 - .5) * .6 + (d2 - .5) * .3 - pb * .12 + (pn(uv * 256.0, vec2(256.0)) - .5) * .15; r = .5 + (d2 - .5) * .4; h = d1 * .55 + d2 * .3 + pb * .15;` },
  fabric: { s: .5, amp: .0009, val: .7, rough: .2, mac: .08, code: `
    vec2 w = uv * 96.0; float wv = .5 + .5 * sin(w.x * 6.2832) * sin(w.y * 6.2832); v = .5 + (wv - .5) * .3 + (pf(uv, vec2(5.0), 3, 0.0) - .5) * .25; r = .6; h = wv;` },
  leaf: { s: 1.2, px: 1024, amp: .03, val: 1, mask: .75, rough: .3, mac: .16, dark: .3, code: `
    vec2 w = wor(uv * 11.0, vec2(11.0)); float L = 1.0 - smoothstep(.2, .66, w.x); v = .3 + L * .45 + (w.y - .5) * .3; m = 1.0 - smoothstep(0.0, .45, L); r = .5 - L * .3; h = L * (.7 + w.y * .3);` },
  bark: { s: 1, amp: .014, val: 1, mask: .6, rough: .1, mac: .1, dark: .35, code: `
    float rg = 1.0 - abs(2.0 * pn(uv * vec2(12.0, 2.0) + vec2(pn(uv * vec2(3.0, 5.0), vec2(3.0, 5.0)) * 1.2, 0.0), vec2(12.0, 2.0)) - 1.0), fine = pn(uv * vec2(90.0, 14.0), vec2(90.0, 14.0));
    v = .34 + rg * .4 + (fine - .5) * .2; m = 1.0 - smoothstep(.1, .5, rg); r = .6; h = rg * .8 + fine * .2;` },
  turf: { s: 6, amp: .004, val: .7, mask: .16, rough: .1, mac: .22, c2: 0xb8e070, code: `
    float t1 = pf(uv, vec2(4.0), 5, 0.0), t2 = pn(uv * 240.0, vec2(240.0)); v = .5 + (t1 - .5) * .5 + (t2 - .5) * .3; m = step(.5, fract(uv.x * 2.0)); h = t2;` },
  rubber: { s: 1, amp: .0012, val: .5, mask: .8, rough: .25, mac: .06, c2: 0x8f9aa6, code: `
    float fl = smoothstep(.8, .92, pn(uv * 140.0, vec2(140.0))), fl2 = smoothstep(.84, .95, pn(uv * 90.0 + 50.0, vec2(90.0)));
    v = .5 + (pf(uv, vec2(5.0), 3, 0.0) - .5) * .25 + (pn(uv * 250.0, vec2(250.0)) - .5) * .2; m = max(fl, fl2 * .7); r = .55 - fl * .2; h = .5 + (pn(uv * 200.0, vec2(200.0)) - .5) * .6;` },
  chalk: { s: [3, 2], planar: 1, amp: 0, val: .9, mask: .35, rough: .2, mac: 0, c2: 0xcfd6d0, code: `
    v = .5 + (pf(uv, vec2(3.0, 2.0), 5, 0.0) - .5) * .9; m = smoothstep(.5, .85, pf(uv, vec2(2.0, 5.0), 4, 8.0)); r = .5 + (pf(uv, vec2(6.0, 4.0), 3, 3.0) - .5) * .6;` },
  wet: { s: 4, amp: .002, val: .5, rough: 1, mac: .1, code: `
    float pd = smoothstep(.46, .58, pf(uv, vec2(3.0), 4, 0.0)), gr = pn(uv * 200.0, vec2(200.0)); v = .5 - pd * .25 + (gr - .5) * .2 * (1.0 - pd); r = .78 - pd * .6; h = (1.0 - pd) * (.5 + (pf(uv, vec2(30.0), 3, 5.0) - .5) * .8);` },
  water: { s: 5, amp: .012, val: .3, rough: .25, mac: .25, code: `
    float w1 = pf(uv, vec2(3.0, 11.0), 4, 0.0), w2 = pf(uv, vec2(8.0, 26.0), 3, 7.0); v = .5 + (w1 - .5) * .5; r = .5 + (w2 - .5) * .5; h = w1 * .65 + w2 * .35;` },
  flake: { s: .35, amp: .00025, val: .5, rough: .3, mac: 0, code: `
    float f1 = pn(uv * 256.0, vec2(256.0)), f2 = pn(uv * 180.0 + 31.0, vec2(180.0)); v = .5 + (f1 - .5) * .5 * step(.6, f2); r = .5 + (f2 - .5) * .7; h = f1;` },
};
let BCAM = null, MAC = null;
function bake(code, px = 512) {
  const rt = new THREE.WebGLRenderTarget(px, px, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  rt.texture.anisotropy = Math.min(8, RDR.capabilities.getMaxAnisotropy());
  const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `${BK}\nvoid main(){ vec2 uv = vUv; float v = .5, m = 0.0, r = .5, h = .5;\n${code}\n gl_FragColor = vec4(v, m, r, h); }`, depthTest: false, depthWrite: false });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), sc = new THREE.Scene(); q.frustumCulled = false; sc.add(q);
  BCAM = BCAM || new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const prev = RDR.getRenderTarget(); RDR.setRenderTarget(rt); RDR.render(sc, BCAM); RDR.setRenderTarget(prev);
  m.dispose(); q.geometry.dispose();
  return rt.texture;
}
function detail(m, kind, o) {
  const K = KIND[kind]; if (!K || !RDR) return;
  K.tex = K.tex || bake(K.code, K.px); MAC = MAC || bake('v = pf(uv, vec2(4.0), 5, 0.0);', 256);
  const k = o.tk ?? 1, sc = o.ts ?? 1, sx = (K.s[0] || K.s) * sc, sy = (K.s[1] || K.s) * sc, local = o.tl ?? !K.planar;
  const c2 = new THREE.Color(o.c2 ?? K.c2 ?? m.color); if (o.c2 === undefined && K.c2 === undefined) c2.multiplyScalar(K.dark ?? 1);
  const amp = K.amp * k * (o.th ?? 1), val = K.val * (o.tv ?? 1), mask = (K.mask || 0) * (o.tmk ?? 1), rough = K.rough, mac = K.mac * (o.tm ?? 1);
  m.onBeforeCompile = sh => {
    sh.uniforms.tDet = { value: K.tex }; sh.uniforms.tMac = { value: MAC }; sh.uniforms.dC2 = { value: c2 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDp; varying vec3 vDn;').replace('#include <begin_vertex>', `#include <begin_vertex>\n` + (local ? `
  vec3 dSc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vDp = position;
#ifdef USE_INSTANCING
  dSc *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vDp += vec3(float(gl_InstanceID) * .37);
#endif
  vDp *= dSc; vDn = normal;` : `
  vec4 dW = vec4(position, 1.0); vec3 dNw = normal;
#ifdef USE_INSTANCING
  dW = instanceMatrix * dW; dNw = mat3(instanceMatrix) * dNw;
#endif
  vDp = (modelMatrix * dW).xyz; vDn = normalize(mat3(modelMatrix) * dNw);`));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tDet; uniform sampler2D tMac; uniform vec3 dC2; varying vec3 vDp; varying vec3 vDn;
vec3 dBump(vec3 sp, vec3 sn, vec2 dH, float fd) {
  vec3 dx = dFdx(sp), dy = dFdy(sp); float lx = dot(dx, dx), ly = dot(dy, dy); if (lx < 1e-18 || ly < 1e-18) return sn;
  vec3 sx = dx * inversesqrt(lx), sy = dy * inversesqrt(ly), r1 = cross(sy, sn), r2 = cross(sn, sx); float det = dot(sx, r1) * fd;
  /* seen edge-on the relief has no room to show and the sum below would be 0/0 (a spark that the glow pass spreads over the frame): fade it out there */
  vec3 n = abs(det) * sn - sign(det) * (dH.x * r1 + dH.y * r2) * smoothstep(.015, .16, abs(det)); float l = dot(n, n);
  return l > 1e-12 ? n * inversesqrt(l) : sn; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  vec3 dNn = normalize(vDn);
  ${K.planar ? `vec2 dHz = vec2(-dNn.z, dNn.x); float dL = length(dHz); vec3 dT = dL > .02 ? vec3(dHz.x, 0.0, dHz.y) / dL : vec3(1.0, 0.0, 0.0);
  vec4 dS = texture2D(tDet, vec2(dot(vDp, dT), dot(vDp, cross(dT, dNn)))${o.tx ? '.yx' : ''} * vec2(${F(1 / sx)}, ${F(1 / sy)}));`
    : `vec3 dQ = vDp * ${F(1 / sx)}; vec3 dWt = pow(abs(dNn), vec3(6.0)); dWt /= max(dWt.x + dWt.y + dWt.z, 1e-6);
  vec4 dS = texture2D(tDet, dQ.zy) * dWt.x + texture2D(tDet, dQ.xz) * dWt.y + texture2D(tDet, dQ.xy) * dWt.z;`}
  float dMc = texture2D(tMac, vDp.xz * .13 + vDp.y * vec2(.11, .07)).r;
  diffuseColor.rgb *= (1.0 + (dS.r - .5) * ${F(val)}) * (1.0 + (dMc - .5) * ${F(mac)});
  diffuseColor.rgb = mix(diffuseColor.rgb, dC2 * (1.0 + (dS.r - .5) * ${F(val * .5)}), clamp(dS.g * ${F(mask)}, 0.0, 1.0));
  float dHt = dS.a * ${F(amp)};`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + (dS.b - .5) * ${F(rough)}, .04, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n  normal = dBump(-vViewPosition, normal, vec2(dFdx(dHt), dFdy(dHt)), faceDirection);`);
  };
  m.customProgramCacheKey = () => ['det', kind, sx, sy, amp, val, mask, rough, mac, local, !!o.tx].join('|');
}

/* ---------- polished and wet floors ----------
   A scene with such a floor asks for a mirror picture (mirror: { y } in its description): main.js then draws the set once more from under the
   floor, and a floor material made glossy() shows that picture, stronger at a glancing angle, blurred by the floor's roughness and stirred by its relief. */
export const MIRROR = { tex: { value: null }, mat: { value: new THREE.Matrix4() }, on: { value: 0 } };
export function glossy(m, o = {}) {
  const prev = m.onBeforeCompile, pk = m.customProgramCacheKey ? m.customProgramCacheKey() : '', f0 = o.f0 ?? .05;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.tMir = MIRROR.tex; sh.uniforms.mMir = MIRROR.mat; sh.uniforms.kMir = MIRROR.on;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 mMir; varying vec4 vMir;').replace('#include <project_vertex>', '#include <project_vertex>\n  vMir = mMir * modelMatrix * vec4(transformed, 1.0);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tMir; uniform float kMir; varying vec4 vMir;')
      .replace('#include <opaque_fragment>', `{ float mNv = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), mFr = ${F(f0)} + ${F(1 - f0)} * pow(1.0 - mNv, 5.0);
  vec2 mUv = vMir.xy / vMir.w + (normal.xy - nonPerturbedNormal.xy) * ${F(o.ripple ?? .5)};
  vec3 mC = textureLod(tMir, mUv, ${F(o.blur ?? .5)} + roughnessFactor * ${F(o.spread ?? 6)}).rgb; if (!(mC.r + mC.g + mC.b < 60.0)) mC = vec3(0.0);
  outgoingLight += mC * mFr * kMir * ${F(o.k ?? 1)} * (1.0 - roughnessFactor * ${F(o.dull ?? .8)}) * step(0.0, vMir.w); }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => pk + '|gloss' + [f0, o.ripple, o.blur, o.spread, o.k, o.dull].join();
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
/* a rolled steel section (two flanges and a web) lying along X: h tall, w wide across the flanges */
export const hsec = (len, h, w, m, o, tf = .045, tw = .04) => mesh(G(`h${len},${h},${w},${tf},${tw}`, () => mergeGeometries([
  new RoundedBoxGeometry(len, tf, w, 1, .008).translate(0, h / 2 - tf / 2, 0), new RoundedBoxGeometry(len, tf, w, 1, .008).translate(0, -h / 2 + tf / 2, 0), new THREE.BoxGeometry(len, h - 2 * tf + .004, tw).toNonIndexed()])), m, o);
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
  else { m = new THREE.MeshStandardMaterial({ map: t, roughness: typeof o.r === 'number' ? o.r : (o.r2 ?? .6), transparent: o.bg === null, alphaTest: o.bg === null ? .02 : cut }); }     /* r is a roughness when it is a number, and the sign's turn when it is a list (then r2 is the roughness) */
  if (o.double) m.side = THREE.DoubleSide;
  const x = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  x.castShadow = false; x.receiveShadow = !o.glow;
  return put(x, typeof o.r === 'number' ? { ...o, r: undefined } : o);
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
  m.customProgramCacheKey = () => ['grass', len, cell, far].join('|');
  const x = new THREE.Mesh(g, m); x.rotation.x = -PI / 2; x.castShadow = false; x.receiveShadow = true; x.userData.fur = true; x.frustumCulled = false;
  return put(x, { ...o, r: undefined });
}

/* ---------- common scenery ---------- */
/* a crown, hedge or bush: dark lumps for the mass and, over them, single leaves that catch the light and stir in the breeze.
   lumps: [[x, y, z, radius, squash], ...]. o: density (leaves per square metre), leaf (size), floor (no leaves below this height), cast */
const leafGeo = () => { const g = new THREE.BufferGeometry();       /* a pointed oval, folded a little along its midrib: stem, three points up each side, tip, two on the rib */
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -.22, .18, 0, -.36, .42, 0, -.3, .7, 0, 0, 1, 0, .3, .7, 0, .36, .42, 0, .22, .18, 0, 0, .3, .09, 0, .65, .07], 3));
  g.setIndex([0, 8, 1, 1, 8, 2, 2, 8, 9, 2, 9, 3, 3, 9, 4, 0, 7, 8, 7, 6, 8, 6, 9, 8, 6, 5, 9, 5, 4, 9]); g.computeVertexNormals(); return g; };
let LEAFM = null;
function leafMat() {
  if (LEAFM) return LEAFM;
  const m = LEAFM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .6, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.uniforms.gTime = GRASS.time;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aN; uniform float gTime;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  float lw = sin(gTime * 2.6 + float(gl_InstanceID) * 1.37) * .5 + sin(gTime * 1.7 + float(gl_InstanceID) * .61) * .5; transformed.z += lw * .16 * position.y * position.y; transformed.x += lw * .05 * position.y;')
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n  transformedNormal = normalize(mix(transformedNormal, normalMatrix * aN, .7));');       /* shade each leaf mostly as part of the round crown, so the crown reads as one soft mass */
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''));
  };
  m.customProgramCacheKey = () => 'leafcard';
  return m;
}
export function foliage(lumps, tint, o = {}) {
  const g = grp(o), R = rng(o.seed ?? 5), base = new THREE.Color(tint), dark = base.clone().multiplyScalar(.5), lite = base.clone().lerp(new THREE.Color(0xd8e86a), .3).multiplyScalar(1.12);
  const lm = mat(base.clone().multiplyScalar(.62).getHex(), { r: .9, t: 'leaf' });
  lumps.forEach(l => sph(l[3] * .94, lm, { p: [l[0], l[1], l[2]], s: [1, l[4] ?? 1, 1], to: g, cast: o.cast ?? true }, 14, 10));
  const size = o.leaf ?? .19, per = o.density ?? 44, spots = [];
  lumps.forEach((l, li) => {
    const sy = l[4] ?? 1, n = Math.round(4 * PI * l[3] * l[3] * per);
    for (let i = 0; i < n; i++) {
      const u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u), nx = q * Math.cos(a), ny = u, nz = q * Math.sin(a);
      const px = l[0] + nx * l[3], py = l[1] + ny * l[3] * sy, pz = l[2] + nz * l[3];
      if (py < (o.floor ?? -1e9) || (ny < -.6 && !o.under)) continue;
      let hid = false;
      for (let j = 0; j < lumps.length && !hid; j++) if (j !== li) { const m2 = lumps[j], dx = px - m2[0], dy = (py - m2[1]) / (m2[4] ?? 1), dz = pz - m2[2]; hid = dx * dx + dy * dy + dz * dz < m2[3] * m2[3] * .8; }
      if (!hid) spots.push([px, py, pz, nx, ny, nz]);
    }
  });
  const geo = leafGeo(), aN = new Float32Array(spots.length * 3), im = new THREE.InstancedMesh(geo, leafMat(), spots.length), d = new THREE.Object3D(), col = new THREE.Color();
  const X = v3(), Y = v3(), Z = v3(), N = v3(), M = new THREE.Matrix4(), roll = new THREE.Quaternion();
  spots.forEach((sp, i) => {
    N.set(sp[3], sp[4], sp[5]); aN.set([sp[3], sp[4], sp[5]], i * 3);
    Y.set(sp[3] * .6 + (R() - .5) * .7, sp[4] * .6 - .45 + (R() - .5) * .5, sp[5] * .6 + (R() - .5) * .7).normalize();           /* each leaf hangs outward and a little down */
    Z.copy(N).addScaledVector(Y, -N.dot(Y)); if (Z.lengthSq() < 1e-4) Z.set(1, 0, 0); Z.normalize(); X.crossVectors(Y, Z);
    d.position.set(sp[0], sp[1], sp[2]); d.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)).multiply(roll.setFromAxisAngle(v3(0, 1, 0), (R() - .5) * 1.1));
    d.scale.setScalar(size * (.7 + R() * .6)); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
    im.setColorAt(i, col.copy(dark).lerp(lite, clamp(.5 + .4 * sp[4] + (R() - .5) * .22)));
  });
  geo.setAttribute('aN', new THREE.InstancedBufferAttribute(aN, 3));
  im.castShadow = o.cast ?? true; im.receiveShadow = true; im.frustumCulled = false; g.add(im);
  return g;
}
export function tree(x, z, s = 1, tint = 0x2f8f4a, o = {}) {
  const g = grp({ p: [x, 0, z], s }), bk = mat(0x74502f, { r: .95, t: 'bark' });
  lathe([[.36, 0], [.26, .1], [.2, .38], [.17, 1.0], [.14, 1.7], [.09, 2.3]], bk, { n: 12, to: g });         /* a trunk with a flared foot, and two boughs into the crown */
  bar([0, 1.25, 0], [.52, 2.0, .22], .07, bk, { to: g, sg: 8 }); bar([0, 1.4, 0], [-.5, 1.95, -.16], .065, bk, { to: g, sg: 8 });
  g.add(foliage([[0, 2.3, 0, 1.05, .92], [.62, 2.0, .28, .78], [-.6, 1.95, -.2, .74], [.1, 3.05, -.1, .66]], tint, { seed: Math.round(Math.abs(x * 7 + z * 13)) + 1, density: o.density ?? 40, leaf: o.leaf ?? .2, cast: o.cast }));
  return g;
}
/* flower heads on stems: spots = [[x, y, z, size, colour], ...] with y the height of the bloom */
export function flowers(spots, o = {}) {
  const g = grp(o), R = rng(o.seed ?? 3), rot = spots.map(() => [(R() - .5) * .6, R() * TAU, (R() - .5) * .6]);
  const pet = mergeGeometries([0, 1, 2, 3, 4].map(i => { const q = new THREE.SphereGeometry(.5, 7, 5); q.scale(.55, .16, 1); q.translate(0, 0, .62); q.rotateX(-.35); q.rotateY(i * TAU / 5); return q; }));
  const mid = new THREE.SphereGeometry(.4, 8, 6); mid.scale(1, .6, 1); mid.translate(0, .08, 0);
  const stem = new THREE.CylinderGeometry(.06, .08, 1, 5); stem.translate(0, -.5, 0);
  const place = (i, d, k) => { const s = spots[i]; d.position.set(s[0], s[1], s[2]); d.rotation.set(rot[i][0], rot[i][1], rot[i][2]); d.scale.setScalar(s[3] * k); };
  g.add(inst(pet, mat(0xffffff, { r: .55, t: 0 }), spots.length, (i, d) => { place(i, d, .085); return spots[i][4]; }, { cast: o.cast ?? false }));
  g.add(inst(mid, mat(0xf2b01e, { r: .7, t: 0 }), spots.length, (i, d) => place(i, d, .085), { cast: false }));
  g.add(inst(stem, mat(0x3f8a3a, { r: .8, t: 0 }), spots.length, (i, d) => { const s = spots[i]; d.position.set(s[0], s[1], s[2]); d.scale.set(s[3] * .16, s[1] - (o.ground ?? 0), s[3] * .16); }, { cast: false }));
  return g;
}
/* a round column with flutes down it */
export const fluted = (rt, rb, h, m, o, n = 18) => mesh(G(`fl${rt},${rb},${h},${n}`, () => {
  const g = new THREE.CylinderGeometry(rt, rb, h, n * 6, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (Math.hypot(x, z) < 1e-4) continue; const k = 1 - .06 * Math.pow(Math.abs(Math.sin(Math.atan2(z, x) * n / 2)), 1.5); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals(); return g; }), m, o);
/* a lit window seen from outside: warm light, a blind half down, curtains. Returns a glass material that glows with it */
export function litWindow(lit = 1, seed = 1, warm = '#ffd98a') {
  const R = rng(seed * 17 + 3), blind = .2 + R() * .45, cur = R() < .6;
  const t = ctex(128, 160, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff3c8'); gr.addColorStop(.6, warm); gr.addColorStop(1, '#c98a3c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(120,70,20,.16)'; for (let y = 0; y < h * blind; y += 7) g.fillRect(0, y, w, 2);            /* the slats of a blind */
    g.fillStyle = 'rgba(255,250,225,.5)'; g.fillRect(0, 0, w, h * blind * .08 + 3);
    if (cur) { g.fillStyle = 'rgba(160,60,40,.42)'; [[0, 1], [w, -1]].forEach(([x, s]) => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + s * w * .3, 0); g.quadraticCurveTo(x + s * w * .1, h * .5, x + s * w * .16, h); g.lineTo(x, h); g.fill(); }); }
    else { g.fillStyle = 'rgba(40,80,40,.5)'; g.beginPath(); g.ellipse(w * (.3 + R() * .4), h * .98, w * .16, h * .2, 0, 0, TAU); g.fill(); }     /* a plant on the sill */
  });
  const m = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .12, metalness: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: lit, envMapIntensity: 1.6 });
  return m;
}
export function cloud(x, y, z, s = 1) {
  const g = grp({ p: [x, y, z], s }), m = mat(0xffffff, { r: 1, e: 0xffffff, ei: .35 });
  [[0, 0, 0, 1.2], [1.3, .1, .1, .95], [-1.3, 0, 0, .9], [.5, .55, 0, .85], [-.5, .45, .1, .7], [2.2, -.1, 0, .6], [-2.1, -.15, 0, .55]].forEach(c => sph(c[3], m, { p: [c[0], c[1], c[2]], s: [1, .72, .8], to: g, cast: false, recv: false }, 14, 10));
  return g;
}
