/* Fur. Two layers work together:
   1. an undercoat of thin shells standing off the skin, each keeping only the dots where a hair passes through it;
   2. guard hairs: real strands, each a slim curved ribbon that turns to face the camera, grown in clumps.
   Every fur mesh carries a colour, a hair length and a combing direction at each point, so the coat can be
   painted (cream muzzle, dark ear tips, stripes) and groomed (short round the eyes, long on the cheek ruff). */
import * as THREE from 'three';
import { clamp, rng } from './kit.js';

export const FUR = { lod: { value: 1 }, viewH: { value: 1080 }, time: { value: 0 }, gain: { value: new THREE.Color(1, 1, 1) } };

/* give a geometry its coat data. paint(x, y, z, nx, ny, nz, out) fills out = [r, g, b, length, flowX, flowY, flowZ]
   (linear colour; flow is the way the hair is combed, in the mesh's own space). Geometry from skin() has it already. */
export function dress(geo, paint) {
  const P = geo.attributes.position, N = geo.attributes.normal, n = P.count;
  let col = geo.attributes.color, len = geo.attributes.aLen, flow = geo.attributes.aFlow;
  if (!col || paint) {
    col = new THREE.BufferAttribute(new Float32Array(n * 3), 3); len = new THREE.BufferAttribute(new Float32Array(n), 1); flow = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    const out = [1, 1, 1, 1, 0, -1, 0];
    for (let i = 0; i < n; i++) {
      out[0] = out[1] = out[2] = out[3] = 1; out[4] = 0; out[5] = -1; out[6] = 0;
      if (paint) paint(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), out);
      col.setXYZ(i, out[0], out[1], out[2]); len.setX(i, out[3]); flow.setXYZ(i, out[4], out[5], out[6]);
    }
    geo.setAttribute('color', col); geo.setAttribute('aLen', len); geo.setAttribute('aFlow', flow);
  }
  /* the comb direction lies along the skin: the flow with its "straight out" part removed */
  const comb = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i), fx = flow.getX(i), fy = flow.getY(i), fz = flow.getZ(i), d = fx * nx + fy * ny + fz * nz;
    comb[i * 3] = fx - nx * d; comb[i * 3 + 1] = fy - ny * d; comb[i * 3 + 2] = fz - nz * d;
  }
  geo.setAttribute('aComb', new THREE.BufferAttribute(comb, 3));
  return geo;
}

/* ---------- undercoat shells ---------- */
const shellMats = new Map();
function shellMat(o) {
  const key = JSON.stringify(o); if (shellMats.has(key)) return shellMats.get(key);
  const m = new THREE.MeshPhysicalMaterial({ color: o.color ?? 0xffffff, vertexColors: true, roughness: o.rough ?? .9, sheen: o.sheen ?? .2, sheenRoughness: .5, sheenColor: new THREE.Color(o.sheenColor ?? 0xffc864), alphaToCoverage: true });
  const comb = (o.comb ?? .9).toFixed(3), root = (o.root ?? .74).toFixed(3), fill = (o.fill ?? .7).toFixed(3);
  m.onBeforeCompile = sh => {
    sh.uniforms.furLod = FUR.lod; sh.uniforms.furGain = FUR.gain;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 aFur; attribute float aLen; attribute vec3 aComb; uniform float furLod; varying float vLayer; varying vec3 vCellP;`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position);
        vLayer = aFur.x; float fLen = aFur.y * aLen * furLod;
        transformed += (normalize(objectNormal) * vLayer + aComb * (${comb} * vLayer * vLayer)) * fLen;
        /* short fur gets finer hairs, and a gentle warp keeps the hairs from lining up in rows */
        vCellP = position / (aFur.z * mix(.5, 1.0, smoothstep(.12, .7, aLen))) + sin(position.yzx * 61.0) * .45;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vLayer; varying vec3 vCellP; uniform vec3 furGain;
        float fh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 fq = vCellP; vec3 fid = floor(fq); fq = fract(fq) - .5;
        float fr1 = fh(fid), fr2 = fh(fid + 19.7), fr3 = fh(fid + 41.3);
        fq += (vec3(fr1, fr2, fr3) - .5) * .42;
        float fhgt = vLayer / mix(.55, 1.0, fr1);
        float fd = length(fq), frad = ${fill} * (1.0 - fhgt * fhgt), faa = max(fwidth(fd), .0001);
        /* from far away the hairs are finer than a pixel: use the share of the cell they cover, so the coat keeps its colour at any size */
        float fcov = clamp(3.1416 * frad * frad, 0.0, 1.0);
        diffuseColor.a = fhgt > 1.0 ? 0.0 : mix(smoothstep(-faa, faa, frad - fd), fcov, smoothstep(.3, .9, faa));
        if (diffuseColor.a < .03) discard;
        diffuseColor.rgb *= mix(${root}, 1.06, pow(vLayer, .8)) * mix(1.0, mix(.93, 1.07, fr2), vLayer) * furGain;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(normal + (vec3(fr1, fr2, fr3) - .5) * (.3 * vLayer));`);
  };
  m.customProgramCacheKey = () => 'wcShell' + key;
  shellMats.set(key, m);
  return m;
}
/* len = hair length, cell = spacing between hairs (both in the mesh's own units), layers = how many shells */
export function shells(base, len, cell, layers, o = {}) {
  const g0 = base.geometry, g = new THREE.InstancedBufferGeometry();
  g.index = g0.index; ['position', 'normal', 'color', 'aLen', 'aComb'].forEach(k => g.setAttribute(k, g0.attributes[k]));
  const a = new Float32Array(layers * 3);
  for (let i = 0; i < layers; i++) a.set([(i + 1) / layers, len, cell], i * 3);
  g.setAttribute('aFur', new THREE.InstancedBufferAttribute(a, 3)); g.instanceCount = layers;
  if (!g0.boundingSphere) g0.computeBoundingSphere();
  g.boundingSphere = g0.boundingSphere.clone(); g.boundingSphere.radius += len * 2.5;
  const m = new THREE.Mesh(g, shellMat(o));
  m.castShadow = false; m.receiveShadow = true; m.userData.fur = true; base.add(m);
  return m;
}

/* ---------- guard hairs ---------- */
const strandMats = new Map();
function strandMat(o) {
  const key = JSON.stringify(o); if (strandMats.has(key)) return strandMats.get(key);
  const m = new THREE.MeshPhysicalMaterial({ color: o.color ?? 0xffffff, vertexColors: true, roughness: o.rough ?? .85, sheen: o.sheen ?? .15, sheenRoughness: .45, sheenColor: new THREE.Color(o.sheenColor ?? 0xffd27a), side: THREE.DoubleSide, alphaToCoverage: true });
  const F = (v, d) => (v ?? d).toFixed(4);
  m.onBeforeCompile = sh => {
    sh.uniforms.furLod = FUR.lod; sh.uniforms.uViewH = FUR.viewH; sh.uniforms.furGain = FUR.gain;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 aDir; attribute vec4 aSt; uniform float furLod; uniform float uViewH; varying float vT; varying float vSide; varying float vFade; varying float vSeed;`)
      .replace('#include <begin_vertex>', `float sT = aSt.x, sL = aSt.z * furLod;
        vec3 sN = normalize(objectNormal);
        vec3 sD0 = normalize(sN + aDir * ${F(o.lean, .55)});
        vec3 sD1 = normalize(aDir + sN * ${F(o.tipUp, .3)});
        float sC = ${F(o.curl, 1.1)};
        vec3 transformed = position + sL * (sD0 * sT + (sD1 - sD0) * (sC * sT * sT * .5));
        vec3 sTan = normalize(mix(sD0, sD1, min(1.0, sC * sT)));
        vT = sT; vSide = aSt.y; vSeed = aSt.w;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec3 sTv = normalize((modelViewMatrix * vec4(sTan, 0.0)).xyz);
        vec3 sV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(-mvPosition.xyz);
        vec3 sS = cross(sTv, sV); float sSl = length(sS); sS = sSl > 1e-4 ? sS / sSl : vec3(1.0, 0.0, 0.0);
        float sW = ${F(o.width, .0035)} * length(modelViewMatrix[0].xyz) * pow(1.0 - sT, .75);
        float sMin = (isOrthographic ? 1.0 : -mvPosition.z) * 1.3 / (projectionMatrix[1][1] * uViewH);
        vFade = clamp(sW / sMin, 0.0, 1.0); sW = max(sW, sMin);
        mvPosition.xyz += sS * (aSt.y * sW);
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vT; varying float vSide; varying float vFade; varying float vSeed; uniform vec3 furGain;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.a = vFade * smoothstep(1.0, .45, abs(vSide)) * smoothstep(1.0, .9, vT);
        if (diffuseColor.a < .04) discard;
        diffuseColor.rgb *= mix(${F(o.root, .62)}, ${F(o.tip, .92)}, pow(vT, .7)) * (.88 + vSeed * .24) * furGain;`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        normal = normalize(vNormal); nonPerturbedNormal = normal;`);
  };
  m.customProgramCacheKey = () => 'wcStrand' + key;
  strandMats.set(key, m);
  return m;
}
/* grow strands over a dressed mesh. o: density (hairs per square unit), len, width, clump (size of a tuft),
   clumpK (how strongly tips gather), segs, seed, plus the look options passed to the material. */
export function strands(base, o = {}) {
  const g0 = base.geometry, P = g0.attributes.position, N = g0.attributes.normal, Cc = g0.attributes.color, Ln = g0.attributes.aLen, Cb = g0.attributes.aComb, I = g0.index;
  const tris = I ? I.count / 3 : P.count / 3, R = rng(o.seed || 7), K = o.segs || 3, dens = o.density || 6000, L0 = o.len || .05, cs = o.clump || .05, ck = o.clumpK ?? .5;
  const pos = [], nor = [], col = [], dir = [], st = [], idx = [];
  const hsh = (a, b, c) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };
  let count = 0;
  for (let t = 0; t < tris; t++) {
    const a = I ? I.getX(t * 3) : t * 3, b = I ? I.getX(t * 3 + 1) : t * 3 + 1, c = I ? I.getX(t * 3 + 2) : t * 3 + 2;
    const ax = P.getX(a), ay = P.getY(a), az = P.getZ(a), ux = P.getX(b) - ax, uy = P.getY(b) - ay, uz = P.getZ(b) - az, vx = P.getX(c) - ax, vy = P.getY(c) - ay, vz = P.getZ(c) - az;
    const area = .5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    let n = area * dens; n = Math.floor(n) + (R() < n - Math.floor(n) ? 1 : 0);
    for (let q = 0; q < n; q++) {
      const r1 = Math.sqrt(R()), r2 = R(), wa = 1 - r1, wb = r1 * (1 - r2), wc = r1 * r2;
      const mix3 = (A, f) => A[f](a) * wa + A[f](b) * wb + A[f](c) * wc;
      const ln = mix3(Ln, 'getX'); if (ln < .04) continue;
      const x = ax + ux * wb + vx * wc, y = ay + uy * wb + vy * wc, z = az + uz * wb + vz * wc;
      let nx = mix3(N, 'getX'), ny = mix3(N, 'getY'), nz = mix3(N, 'getZ'); const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      let dx = mix3(Cb, 'getX'), dy = mix3(Cb, 'getY'), dz = mix3(Cb, 'getZ');
      const len = L0 * ln * (.65 + R() * .55);
      /* tips lean towards the middle of their tuft */
      const ci = Math.floor(x / cs), cj = Math.floor(y / cs), ck2 = Math.floor(z / cs);
      let tx = (ci + .5 + (hsh(ci, cj, ck2) - .5) * .7) * cs - x, ty = (cj + .5 + (hsh(cj, ck2, ci) - .5) * .7) * cs - y, tz = (ck2 + .5 + (hsh(ck2, ci, cj) - .5) * .7) * cs - z;
      const td = tx * nx + ty * ny + tz * nz; tx -= nx * td; ty -= ny * td; tz -= nz * td;
      const kk = ck / Math.max(len, cs * .6); dx += tx * kk + (R() - .5) * .3; dy += ty * kk + (R() - .5) * .3; dz += tz * kk + (R() - .5) * .3;
      const r = mix3(Cc, 'getX'), g = mix3(Cc, 'getY'), bl = mix3(Cc, 'getZ'), seed = R(), v0 = count * (K + 1) * 2;
      for (let s = 0; s <= K; s++) for (let e = -1; e <= 1; e += 2) { pos.push(x, y, z); nor.push(nx, ny, nz); col.push(r, g, bl); dir.push(dx, dy, dz); st.push(s / K, e, len, seed); }
      for (let s = 0; s < K; s++) { const p = v0 + s * 2; idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
      count++;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3)); g.setAttribute('aDir', new THREE.BufferAttribute(new Float32Array(dir), 3));
  g.setAttribute('aSt', new THREE.BufferAttribute(new Float32Array(st), 4)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  if (!g0.boundingSphere) g0.computeBoundingSphere();
  g.boundingSphere = g0.boundingSphere.clone(); g.boundingSphere.radius += L0 * 2.5;
  const { density, len, clump, clumpK, segs, seed, ...look } = o;
  const m = new THREE.Mesh(g, strandMat(look));
  m.castShadow = false; m.receiveShadow = true; m.userData.fur = true; m.userData.strands = count; base.add(m);
  return m;
}
/* call once a frame (or before a still) so hairs never get thinner than a pixel */
export function furView(renderer) { FUR.viewH.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; }
export { clamp };
