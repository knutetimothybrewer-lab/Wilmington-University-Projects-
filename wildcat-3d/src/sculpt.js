/* Sculpting: shapes are described as soft blends of simple solids (a signed distance field) and then
   skinned with a smooth mesh. This is what gives the Wildcat a modelled head, paws and feet
   instead of balls stuck together. */
import * as THREE from 'three';

/* ---------- solids: each returns f(x, y, z) = distance to its surface (negative inside) ---------- */
export function ell(cx, cy, cz, rx, ry, rz) {
  const m = Math.min(rx, ry, rz);
  return (x, y, z) => {
    const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz, k0 = Math.sqrt(px * px + py * py + pz * pz);
    if (k0 < 1e-6) return -m;
    const qx = px / rx, qy = py / ry, qz = pz / rz, k1 = Math.sqrt(qx * qx + qy * qy + qz * qz);
    return k0 * (k0 - 1) / k1;
  };
}
/* a capsule whose two ends can have different radii (a rounded cone) */
export function rcone(a, b, r1, r2) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2], yy = px * bx + py * by + pz * bz, zz = yy - l2;
    const ex = px * l2 - bx * yy, ey = py * l2 - by * yy, ez = pz * l2 - bz * yy, x2 = ex * ex + ey * ey + ez * ez;
    const y2 = yy * yy * l2, z2 = zz * zz * l2, k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
    if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
    return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
  };
}
/* squash a solid about a point: s = [sx, sy, sz] */
export function squash(f, o, s) {
  const m = Math.min(s[0], s[1], s[2]);
  return (x, y, z) => f(o[0] + (x - o[0]) / s[0], o[1] + (y - o[1]) / s[1], o[2] + (z - o[2]) / s[2]) * m;
}
/* the same solid on both sides of the body */
export const both = f => (x, y, z) => f(Math.abs(x), y, z);

/* a sculpt: solids added and carved in order, each with its own softness k */
export class Sculpt {
  constructor() { this.ops = []; }
  add(f, k = 0) { this.ops.push([f, k, 1]); return this; }
  cut(f, k = 0) { this.ops.push([f, k, -1]); return this; }
  fn() {
    const ops = this.ops, n = ops.length;
    return (x, y, z) => {
      let d = ops[0][0](x, y, z);
      for (let i = 1; i < n; i++) {
        const o = ops[i], k = o[1];
        if (o[2] > 0) { const e = o[0](x, y, z); if (k > 0) { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } else d = Math.min(d, e); }
        else { const e = -o[0](x, y, z); if (k > 0) { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.max(d, e) + h * h * k * .25; } else d = Math.max(d, e); }
      }
      return d;
    };
  }
}

/* walk from far out towards a centre until the surface is met; returns the distance along dir from c */
export function castIn(f, c, d, far = 2) {
  let t = far;
  for (let i = 0; i < 48; i++) { const v = f(c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t); if (v < 1e-4) break; t -= v * .8; if (t < 0) return 0; }
  return t;
}
export function gradient(f, x, y, z, e, out) {
  out[0] = f(x + e, y, z) - f(x - e, y, z); out[1] = f(x, y + e, z) - f(x, y - e, z); out[2] = f(x, y, z + e) - f(x, y, z - e);
  const l = Math.hypot(out[0], out[1], out[2]) || 1; out[0] /= l; out[1] /= l; out[2] /= l; return out;
}

/* Skin a sculpt with a mesh (surface nets): lo/hi = the box to search, h = the size of a mesh cell.
   paint(x, y, z, nx, ny, nz, out) may fill out = [r, g, b, furLength, flowX, flowY, flowZ] for each point. */
export function skin(f, lo, hi, h, paint) {
  const B = 4, up = n => Math.ceil(n / B) * B + 1;
  const nx = up((hi[0] - lo[0]) / h), ny = up((hi[1] - lo[1]) / h), nz = up((hi[2] - lo[2]) / h), sxy = nx * ny;
  const V = new Float32Array(nx * ny * nz), done = new Uint8Array(nx * ny * nz);
  const at = (i, j, k) => i + nx * j + sxy * k, X = i => lo[0] + i * h, Y = j => lo[1] + j * h, Z = k => lo[2] + k * h;
  /* a coarse look first, so the fine work is only done near the surface */
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) { const q = at(i, j, k); V[q] = f(X(i), Y(j), Z(k)); done[q] = 1; }
  const far = B * h * 1.74 * 1.8, live = [];
  for (let k = 0; k < nz - 1; k += B) for (let j = 0; j < ny - 1; j += B) for (let i = 0; i < nx - 1; i += B) {
    let big = 0;
    for (let c = 0; c < 8; c++) { const v = V[at(i + (c & 1) * B, j + ((c >> 1) & 1) * B, k + (c >> 2) * B)]; if (Math.abs(v) > Math.abs(big)) big = v; }
    if (Math.abs(big) > far) { for (let c = 0; c <= B; c++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) { const q = at(i + a, j + b, k + c); if (!done[q]) V[q] = big; } }
    else live.push(i, j, k);
  }
  for (let m = 0; m < live.length; m += 3) {
    const i = live[m], j = live[m + 1], k = live[m + 2];
    for (let c = 0; c <= B; c++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) { const q = at(i + a, j + b, k + c); if (!done[q]) { V[q] = f(X(i + a), Y(j + b), Z(k + c)); done[q] = 1; } }
  }
  /* one mesh point in every cell the surface passes through */
  const cellV = new Int32Array(nx * ny * nz).fill(-1), P = [], v = new Float32Array(8);
  const EA = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3], EB = [1, 3, 5, 7, 2, 3, 6, 7, 4, 5, 6, 7];
  for (let m = 0; m < live.length; m += 3) for (let c = 0; c < B; c++) for (let b = 0; b < B; b++) for (let a = 0; a < B; a++) {
    const i = live[m] + a, j = live[m + 1] + b, k = live[m + 2] + c; let mask = 0;
    for (let q = 0; q < 8; q++) { v[q] = V[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (v[q] < 0) mask |= 1 << q; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (let e = 0; e < 12; e++) {
      const A = EA[e], Bq = EB[e], va = v[A], vb = v[Bq]; if ((va < 0) === (vb < 0)) continue;
      const t = va / (va - vb);
      sx += (A & 1) + ((Bq & 1) - (A & 1)) * t; sy += ((A >> 1) & 1) + (((Bq >> 1) & 1) - ((A >> 1) & 1)) * t; sz += (A >> 2) + ((Bq >> 2) - (A >> 2)) * t; n++;
    }
    cellV[at(i, j, k)] = P.length / 3; P.push(X(i) + sx / n * h, Y(j) + sy / n * h, Z(k) + sz / n * h);
  }
  /* join the points with quads wherever a grid edge crosses the surface */
  const I = [], quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let m = 0; m < live.length; m += 3) for (let c = 0; c < B; c++) for (let b = 0; b < B; b++) for (let a = 0; a < B; a++) {
    const i = live[m] + a, j = live[m + 1] + b, k = live[m + 2] + c, v0 = V[at(i, j, k)] < 0;
    if (i + 1 < nx && j > 0 && k > 0 && v0 !== (V[at(i + 1, j, k)] < 0)) quad(cellV[at(i, j, k)], cellV[at(i, j - 1, k)], cellV[at(i, j - 1, k - 1)], cellV[at(i, j, k - 1)], !v0);
    if (j + 1 < ny && i > 0 && k > 0 && v0 !== (V[at(i, j + 1, k)] < 0)) quad(cellV[at(i, j, k)], cellV[at(i, j, k - 1)], cellV[at(i - 1, j, k - 1)], cellV[at(i - 1, j, k)], !v0);
    if (k + 1 < nz && i > 0 && j > 0 && v0 !== (V[at(i, j, k + 1)] < 0)) quad(cellV[at(i, j, k)], cellV[at(i - 1, j, k)], cellV[at(i - 1, j - 1, k)], cellV[at(i, j - 1, k)], !v0);
  }
  /* settle each point exactly onto the surface and read its true normal */
  const n = P.length / 3, pos = new Float32Array(P), nor = new Float32Array(n * 3), g = [0, 0, 0], e = h * .5;
  const col = paint ? new Float32Array(n * 3) : null, len = paint ? new Float32Array(n) : null, flow = paint ? new Float32Array(n * 3) : null, out = [1, 1, 1, 1, 0, -1, 0];
  for (let q = 0; q < n; q++) {
    let x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2];
    for (let it = 0; it < 2; it++) { gradient(f, x, y, z, e, g); const d = f(x, y, z); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; }
    gradient(f, x, y, z, e, g);
    pos[q * 3] = x; pos[q * 3 + 1] = y; pos[q * 3 + 2] = z; nor[q * 3] = g[0]; nor[q * 3 + 1] = g[1]; nor[q * 3 + 2] = g[2];
    if (paint) {
      out[0] = out[1] = out[2] = out[3] = 1; out[4] = 0; out[5] = -1; out[6] = 0;
      paint(x, y, z, g[0], g[1], g[2], out);
      col[q * 3] = out[0]; col[q * 3 + 1] = out[1]; col[q * 3 + 2] = out[2]; len[q] = out[3];
      flow[q * 3] = out[4]; flow[q * 3 + 1] = out[5]; flow[q * 3 + 2] = out[6];
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (paint) { geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aLen', new THREE.BufferAttribute(len, 1)); geo.setAttribute('aFlow', new THREE.BufferAttribute(flow, 3)); }
  geo.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(I), 1) : new THREE.BufferAttribute(new Uint16Array(I), 1));
  geo.computeBoundingSphere(); geo.computeBoundingBox();
  return geo;
}
