/* The athlete's build of the Wildcat: new Wildcat({ build: 'athlete' }). It is the Wildcat of the homepage banner's training
   montage and of the course film: broad chest and delts, flared lats and a narrow waist, in a sweater that stops at the waist
   like a shirt and sits outside his legs, with gold fur hips below. Knute asked for both (Dec 16 2026): "the sweater should cut
   at the waist like a shirt" and its bottom "should be on the outside of his legs". The default build is untouched.
   This file holds the shapes and the drape; wildcat.js puts them together. (The banner's montage.js carries its own copy.) */
import { THREE, PI, TAU, ss } from './kit.js';
import { Sculpt, ell, both, skin, castIn } from './sculpt.js';

/* The sweater stops at his waist like a shirt, finished with a ribbed band there; below it his gold fur hips carry on into his
   legs. Torso space: his hips pivot at y = 0. */
export const WAIST = .12, HEM = [.07, .25];   /* the knit ends at WAIST, inside the ribbed band that runs from HEM[0] up to HEM[1] */
export function athleteTorso() {
  return new Sculpt().add(ell(0, .3, 0, .4, .52, .35))
    .add(ell(0, .22, -.01, .45, .28, .37), .12)          /* the sweater falls fairly straight from his lats to the hem, like a shirt */
    .add(ell(0, .78, .01, .72, .38, .46), .14)
    .add(both(ell(.26, .8, .29, .3, .19, .19)), .09)
    .add(both(ell(.47, .6, -.06, .22, .32, .28)), .14)
    .add(both(ell(.68, .94, 0, .3, .27, .28)), .12)
    .add(ell(0, 1.03, -.04, .47, .18, .32), .12).fn();
}
/* his hips under the hem: pelvis and glutes, flush with the hem's edge and narrowing as they go up inside the sweater */
export function athleteHips() {
  return new Sculpt().add(ell(0, -.08, -.04, .48, .22, .3))
    .add(both(ell(.18, -.1, -.13, .25, .24, .22)), .1)
    .add(ell(0, .02, .06, .36, .14, .24), .08).fn();       /* lower belly, so the hem does not hang over a hollow */
}
/* the ribbed band: a lathe (so the rib pattern and the seam at the back stay as they were), each point then pushed out to
   just outside the knit at its height (below the knit's edge, at the edge's width). Profile: how far outside the knit, bottom to top. */
export function hemGeo(F) {
  const prof = [[-.012, HEM[0] + .004], [.004, HEM[0]], [.014, HEM[0] + .012], [.019, HEM[0] + .04], [.02, HEM[0] + .08], [.019, HEM[0] + .12], [.015, HEM[1] - .03], [.008, HEM[1] - .008], [-.004, HEM[1]], [-.016, HEM[1] + .004]];
  const segs = 128, g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(1 + p[0], p[1])), segs, PI, TAU), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = Math.max(P.getY(i), WAIST + .02), z = P.getZ(i), r = Math.hypot(x, z), a = Math.atan2(x, z);
    const rr = castIn(F, [0, y, 0], [Math.sin(a), 0, Math.cos(a)], 1.2) + (r - 1);
    P.setXYZ(i, Math.sin(a) * rr, P.getY(i), Math.cos(a) * rr);
  }
  g.computeVertexNormals(); seamNormals(g, [segs, prof.length]);
  g.userData.seam = [segs, prof.length];
  return g;
}

/* the knit body: the torso cut off at the waist and left open there like a real sweater (the inside shows if you look up under the hem) */
export function waistCut(F, h) {
  const g = skin((x, y, z) => Math.max(F(x, y, z), WAIST - y), [-1.1, WAIST - .05, -.6], [1.1, 1.3, .6], h), I = g.index.array, Pp = g.attributes.position.array, keep = [];
  for (let k = 0; k < I.length; k += 3) {
    const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3;
    const ux = Pp[b] - Pp[a], uy = Pp[b + 1] - Pp[a + 1], uz = Pp[b + 2] - Pp[a + 2], vx = Pp[c] - Pp[a], vy = Pp[c + 1] - Pp[a + 1], vz = Pp[c + 2] - Pp[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1;
    if ((Pp[a + 1] + Pp[b + 1] + Pp[c + 1]) / 3 < WAIST + .03 && ny / nl < -.55) continue;
    keep.push(I[k], I[k + 1], I[k + 2]);
  }
  g.setIndex(keep);
  return g;
}

/* The sweater rides up over his legs. The athlete has big thighs, and as a thigh swings up (a sprint's knee drive,
   the bottom of a squat, sitting at the desk) it would pass straight through the knit. Every drawn frame, each point of the
   sweater's lower half (the knit body, the ribbed hem and the chest letters) that sits inside a thigh or shin, or under its
   top, is slid up the body (along the torso, the way a hem rides up) until it rests on top of that leg. The lift is limited,
   so cloth a leg has swung far into stays tucked out of sight behind the leg instead of being dragged across it, and cloth
   under a raised leg is left hanging. Each lift is then shared out to the neighbouring cloth (about 10 cm round), so the hem
   slopes off the sides of the leg instead of stepping. The knit pattern keeps its rest place on the cloth (aRest), so the stitches do not
   crawl while the hem moves. Rest shape: the waist-length sweater above, which clears the legs standing. */

const FUR = .055, CAP = .3, SPREAD = .1;
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();

/* the highest point (torso y) of the vertical line through (x, z) inside the capsule from A to B with radius R; -1e9 if none.
   Also the lowest, in lo[0]. */
function span(x, z, A, B, R, lo) {
  let top = -1e9, bot = 1e9;
  for (const C of [A, B]) {
    const h2 = (x - C.x) * (x - C.x) + (z - C.z) * (z - C.z);
    if (h2 < R * R) { const k = Math.sqrt(R * R - h2); top = Math.max(top, C.y + k); bot = Math.min(bot, C.y - k); }
  }
  const dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, Lc = Math.hypot(dx, dy, dz), ux = dx / Lc, uy = dy / Lc, uz = dz / Lc;
  const wx = x - A.x, wy = -A.y, wz = z - A.z, wu = wx * ux + wy * uy + wz * uz;
  const a = 1 - uy * uy, b = 2 * (wy - wu * uy), c = wx * wx + wy * wy + wz * wz - wu * wu - R * R;
  if (a > 1e-6) {
    const disc = b * b - 4 * a * c;
    if (disc >= 0) {
      const q = Math.sqrt(disc), y1 = (-b - q) / (2 * a), y2 = (-b + q) / (2 * a);
      let t0 = -1e9, t1 = 1e9;
      if (Math.abs(uy) > 1e-6) { const p = -wu / uy, r = (Lc - wu) / uy; t0 = Math.min(p, r); t1 = Math.max(p, r); }
      else if (wu < 0 || wu > Lc) t1 = -1e9;
      const ya = Math.max(y1, t0), yb = Math.min(y2, t1);
      if (ya <= yb) { top = Math.max(top, yb); bot = Math.min(bot, ya); }
    }
  } else if (c <= 0) { top = Math.max(top, A.y, B.y); bot = Math.min(bot, A.y, B.y); }
  lo[0] = bot;
  return top;
}

export function drape(cat, meshes) {   /* meshes: [[mesh, lift]], lift = how far this layer sits outside the knit */
  const caps = [];
  ['L', 'R'].forEach(k => {
    const L = cat.leg[k], th = L.hip.children[0], sh = L.knee.children[0];
    caps.push({ g: L.hip, a: [0, 0, 0], b: [0, -.34, 0], r: .205 * Math.max(th.scale.x, th.scale.z) + FUR, A: new THREE.Vector3(), B: new THREE.Vector3() });
    caps.push({ g: L.knee, a: [0, -.02, 0], b: [0, -.32, 0], r: .19 * Math.max(sh.scale.x, sh.scale.z) + FUR, A: new THREE.Vector3(), B: new THREE.Vector3() });
  });
  cat.torso.updateMatrixWorld(true);
  const parts = meshes.map(([m, lift]) => {
    const geo = m.geometry, P = geo.attributes.position, n = P.count, rest = new Float32Array(P.array);
    geo.setAttribute('aRest', new THREE.BufferAttribute(rest.slice(), 3));
    const restN = new Float32Array(geo.attributes.normal.array);
    /* rest places in torso space; only the lower body can meet a leg */
    const idx = [], tp = [], v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      v.fromArray(rest, i * 3).applyMatrix4(m.matrix);
      if (v.y < .85) { idx.push(i); tp.push(v.x, v.y, v.z); }
    }
    P.setUsage(THREE.DynamicDrawUsage);
    /* a lathe's first and last columns are the same points: their normals are averaged after each push */
    const seam = geo.userData.seam || null;
    const back = m.matrix.clone().invert();
    /* neighbours (along the mesh's edges) of each point that can move, for sharing the lifts out */
    const slot = new Int32Array(n).fill(-1); idx.forEach((i, j) => { slot[i] = j; });
    const nb = idx.map(() => new Set()), I = geo.index.array, link = (a, b) => { if (slot[a] >= 0 && slot[b] >= 0) { nb[slot[a]].add(slot[b]); nb[slot[b]].add(slot[a]); } };
    let el = 0, ec = 0;
    for (let k = 0; k < I.length; k += 3) {
      const t = [I[k], I[k + 1], I[k + 2]];
      for (let q = 0; q < 3; q++) {
        const a = t[q], b = t[(q + 1) % 3]; link(a, b);
        if (ec < 20000) { el += Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1], rest[a * 3 + 2] - rest[b * 3 + 2]); ec++; }
      }
    }
    if (seam) for (let j = 0; j < seam[1]; j++) link(j, seam[0] * seam[1] + j);
    const off = new Int32Array(idx.length + 1), adj = [];
    nb.forEach((S, j) => { off[j] = adj.length; S.forEach(o => adj.push(o)); }); off[idx.length] = adj.length;
    const iters = Math.max(2, Math.min(8, Math.round(SPREAD / (el / Math.max(ec, 1)))));
    return { m, geo, P, rest, restN, idx: Int32Array.from(idx), tp: Float32Array.from(tp), moved: false, lift, seam, back,
      off, adj: Int32Array.from(adj), iters, up: new Float32Array(idx.length), up2: new Float32Array(idx.length), raw: new Float32Array(idx.length) };
  });

  const ti = new THREE.Matrix4(), lo = [0];
  return function update() {
    cat.root.updateMatrixWorld(true);
    ti.copy(cat.torso.matrixWorld).invert();
    /* the legs' solid parts in torso space */
    for (const c of caps) {
      c.A.fromArray(c.a).applyMatrix4(c.g.matrixWorld).applyMatrix4(ti); c.B.fromArray(c.b).applyMatrix4(c.g.matrixWorld).applyMatrix4(ti);
      /* a leg hanging straight down never lifts the hem (the rest shape already clears it); a raised one does */
      const dx = c.B.x - c.A.x, dy = c.B.y - c.A.y, dz = c.B.z - c.A.z;
      c.ft = ss(Math.hypot(dx, dz) / Math.max(Math.hypot(dx, dy, dz), 1e-6), .2, .5);
    }
    for (const part of parts) {
      const { P, rest, idx, tp, lift, back, off, adj, raw } = part, a = P.array, e = back.elements;
      a.set(rest);
      let any = false;
      for (let j = 0; j < idx.length; j++) {
        const x = tp[j * 3], y = tp[j * 3 + 1], z = tp[j * 3 + 2];
        let up = 0;
        for (const c of caps) {
          /* the leg's top in this point's column; cloth inside the leg, or just under it, goes up onto it */
          if (c.ft <= 0) continue;
          const T = span(x, z, c.A, c.B, c.r + lift, lo);
          if (T <= y) continue;
          const w = 1 - ss(lo[0] - y, .02, .14);
          up = Math.max(up, Math.min(T - y, CAP) * w * c.ft);
        }
        raw[j] = up; if (up > 0) any = true;
      }
      if (any) {
        /* share the lifts with the neighbouring cloth: never less than a point's own lift */
        let s0 = raw, s1 = part.up;
        for (let it = 0; it < part.iters; it++) {
          for (let j = 0; j < idx.length; j++) {
            const o0 = off[j], o1 = off[j + 1]; let sum = 0;
            for (let q = o0; q < o1; q++) sum += s0[adj[q]];
            s1[j] = Math.max(raw[j], o1 > o0 ? sum / (o1 - o0) : 0);
          }
          s0 = s1; s1 = s1 === part.up ? part.up2 : part.up;
        }
        for (let j = 0; j < idx.length; j++) {
          const up = s0[j]; if (up <= 1e-5) continue;
          const x = tp[j * 3], ny = tp[j * 3 + 1] + up, z = tp[j * 3 + 2], i = idx[j] * 3;
          a[i] = e[0] * x + e[4] * ny + e[8] * z + e[12]; a[i + 1] = e[1] * x + e[5] * ny + e[9] * z + e[13]; a[i + 2] = e[2] * x + e[6] * ny + e[10] * z + e[14];
        }
      }
      if (any || part.moved) {
        P.needsUpdate = true;
        if (any) { part.geo.computeVertexNormals(); if (part.seam) seamNormals(part.geo, part.seam); } else { part.geo.attributes.normal.array.set(part.restN); part.geo.attributes.normal.needsUpdate = true; }
        part.geo.computeBoundingSphere();
      }
      part.moved = any;
    }
  };
}

export function seamNormals(geo, [cols, rows]) {
  const N = geo.attributes.normal.array;
  for (let j = 0; j < rows; j++) {
    const a = j * 3, b = (cols * rows + j) * 3;
    for (let q = 0; q < 3; q++) { const m = (N[a + q] + N[b + q]) * .5; N[a + q] = N[b + q] = m; }
  }
}

/* the knit's stitches follow the cloth's rest place (aRest) instead of where the point has been pushed to */
export function restKnit(m) {
  const ob = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    ob(sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aRest;').replace('vKnit = position;', 'vKnit = aRest;');
  };
  m.customProgramCacheKey = () => key + 'rest'; m.needsUpdate = true;
  return m;
}
