/* Moves for the training montage Wildcat, on top of the shared model's pose(): exact paw placement on props (no lag, so a
   paw never slides on a bar, rope or pole), and a small helper for looping keyframes. */
import { THREE, v3, clamp, lerp, PI, TAU } from '../kit.js';

const _q = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();

/* Put the centre of paw k's palm exactly on world point P, with the thumb along world direction th and the elbow toward world
   direction pole. pose() smooths every arm a little so gestures flow; for a paw on a prop that smoothing reads as sliding,
   so this sets the arm outright (and hands the smoothing the same numbers, so the next frame carries on from here). */
export function lockArm(cat, k, P, pole, th, curl = 1, tcurl = curl) {
  cat.root.updateMatrixWorld(true);
  const T = cat.torso; T.getWorldQuaternion(_q).invert();
  const B = T.worldToLocal(_a.copy(P)), pl = _b.copy(pole).applyQuaternion(_q).normalize(), tb = _c.copy(th).applyQuaternion(_q).normalize();
  const W = cat.wristFor(k, [B.x, B.y, B.z], [pl.x, pl.y, pl.z], [tb.x, tb.y, tb.z]);
  cat._reach(k, v3(W[0], W[1], W[2]), pl.clone(), tb.clone());
  cat.setCurl(k, curl, tcurl);
  const D = cat.dyn[k];
  for (let i = 0; i < 3; i++) { D.T[i] = D.Tm[i] = W[i]; D.P[i] = D.Pm[i] = pl.getComponent(i); D.H[i] = D.Hm[i] = tb.getComponent(i); }
  D.c[0] = D.cm[0] = curl; D.c[1] = D.cm[1] = tcurl;
  cat.root.updateMatrixWorld(true);
}
/* the same, blended in by w (0 = leave the paw where pose() put it, 1 = exactly on P) */
export function lockBlend(cat, k, P, pole, th, w, curl = 1, tcurl = curl) {
  if (w <= 0) return;
  if (w >= 1) return lockArm(cat, k, P, pole, th, curl, tcurl);
  cat.root.updateMatrixWorld(true);
  const D = cat.dyn[k], T = cat.torso, q = T.getWorldQuaternion(new THREE.Quaternion());
  const cur = cat.gripPos(k), cp = v3(D.P[0], D.P[1], D.P[2]).applyQuaternion(q), ch = v3(D.H[0], D.H[1], D.H[2]).applyQuaternion(q);
  lockArm(cat, k, cur.lerp(P, w), cp.lerp(pole, w).normalize(), ch.lerp(th, w).normalize(), lerp(D.c[0], curl, w), lerp(D.c[1], tcurl, w));
}
/* where a point fixed to the torso is in the world (torso space, cat units) */
export function torsoPoint(cat, p, out = v3()) { cat.root.updateMatrixWorld(true); return cat.torso.localToWorld(out.set(p[0], p[1], p[2])); }
export function torsoDir(cat, d, out = v3()) { cat.torso.getWorldQuaternion(_q); return out.set(d[0], d[1], d[2]).applyQuaternion(_q).normalize(); }

/* a looping keyframe track: keys [[phase 0..1, value], ...] with the first key at 0; Catmull-Rom through them, wrapping round */
export function loopKey(p, keys) {
  p = ((p % 1) + 1) % 1;
  const n = keys.length; let i = 0; while (i < n - 1 && keys[i + 1][0] <= p) i++;
  const k0 = keys[(i - 1 + n) % n], k1 = keys[i], k2 = keys[(i + 1) % n], k3 = keys[(i + 2) % n];
  const t1 = k1[0], t2 = i + 1 < n ? k2[0] : 1, u = (p - t1) / (t2 - t1 || 1), u2 = u * u, u3 = u2 * u;
  const f = (a, b, c, d) => .5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
  return Array.isArray(k1[1]) ? k1[1].map((_, j) => f(k0[1][j], k1[1][j], k2[1][j], k3[1][j])) : f(k0[1], k1[1], k2[1], k3[1]);
}

/* a planted foot given in the world: the ankle point P (world; a flat paw's ankle is .16 cat units above the floor), for a body
   standing at pos facing face, at scale s. Returns the root-space [x, y, z, toe-out, knee-out] that pose() plants. */
export function footW(P, pos, face, s, out = .35, ko = out) {
  const dx = (P[0] - pos[0]) / s, dz = (P[2] - pos[2]) / s, c = Math.cos(face), n = Math.sin(face);
  return [dx * c - dz * n, (P[1] - pos[1]) / s, dx * n + dz * c, out, ko];
}
/* a foot that steps: from ankle a to ankle b between t0 and t1, lifting h at the middle (world, metres) */
export function stepW(t, t0, t1, a, b, h = .08) {
  const k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))), e = k * k * (3 - 2 * k);
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(Math.PI * k) * h, a[2] + (b[2] - a[2]) * e];
}

/* a speed ramp (slow motion and catch-up) through points [[real time, action time], ...]: a monotone cubic, so time never runs backwards */
export function monoRamp(P) {
  const n = P.length, d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  return x => {
    if (x <= P[0][0]) return P[0][1] + (x - P[0][0]) * m[0];
    if (x >= P[n - 1][0]) return P[n - 1][1] + (x - P[n - 1][0]) * m[n - 1];
    let i = 0; while (P[i + 1][0] < x) i++;
    const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
