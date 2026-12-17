/* The crew: his teammates (Wildcats in practice sweaters with numbers) and the coach, cheering him on.
   cheer(t, kind, ph, k) gives a pose for a Wildcat cheering on the spot; spread it into cat.pose() with pos and face.
   Kinds: up (both arms up, bouncing on the toes), pump (one fist pumped overhead, other paw on the hip),
   clap (paws clapping in front of the chest), urge (leaning in, fists clenched, yelling him on), point (one paw aimed at him).
   Arm targets are cat units with the feet at 0 (the shoulders sit at about 1.74, the arms reach 0.96). */
import { TAU, clamp, lerp } from '../kit.js';
import { ARM, stand, jump, stroll } from '../../../wildcat-3d/src/wildcat.js';

export const faceTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const pulse = (x, sharp = 1) => Math.pow(.5 - .5 * Math.cos(TAU * x), sharp);

export function cheer(t, kind = 'up', ph = 0, k = 1) {
  const T = t + ph, b = stand(T);
  if (kind === 'up') {
    const j = jump(T, -100, { period: .64, h: .09 * k, k: .55 * k });
    return { ...b, y: j.y, bob: j.bob, legL: j.legL, legR: j.legR, head: [-.2, 0, 0],
      armL: ARM.cheer(1, T), armR: ARM.cheer(-1, T + .3), jaw: .62 + .3 * pulse(T * 1.55), mood: -.55 };
  }
  if (kind === 'pump') {
    const p = pulse(T / .56, 2.5);
    return { ...b, bob: -.02 * p, lean: [.05 - .07 * p, .12, 0], head: [-.12 - .1 * p, .05, 0],
      armR: { to: [-.9, lerp(1.72, 2.46, p), lerp(.5, .14, p)], pole: [-1, -.4, -.3], thumb: [.6, .2, .6], curl: 1 },
      armL: ARM.hip(1), jaw: .3 + .65 * p, mood: -.25 };
  }
  if (kind === 'clap') {
    const p = pulse(T / .42 + .5, .55);           /* 0 = paws together */
    return { ...b, bob: -.012 * (1 - p), head: [-.08, 0, 0],
      armL: { to: [.12 + .24 * p, 1.4, .64], pole: [1, -.7, -.2], thumb: [0, 1, .3], curl: .12, tcurl: 0 },
      armR: { to: [-.12 - .24 * p, 1.4, .64], pole: [-1, -.7, -.2], thumb: [0, 1, .3], curl: .12, tcurl: 0 },
      jaw: .3 + .55 * pulse(T / .84), mood: -.5 };
  }
  if (kind === 'point') {
    const p = pulse(T / .7, 2);
    return { ...b, lean: [.08, -.1, 0], head: [-.1, 0, 0], armL: { to: [.55, 1.95 + .05 * p, .82], pole: [.6, -1, -.2], thumb: [0, 1, .2], curl: .9 },
      armR: ARM.hip(-1), jaw: .45 + .45 * p, mood: -.35, point: 1 };
  }
  /* urge */
  const p = pulse(T / .5, 2);
  return { ...b, lean: [.2 + .05 * p, 0, 0], head: [-.24, 0, 0],
    armL: { to: [.6, 1.3 + .07 * p, .62], pole: [1, -1, -.1], thumb: [-.3, .6, .6], curl: 1 },
    armR: { to: [-.6, 1.3 + .07 * p, .62], pole: [-1, -1, -.1], thumb: [.3, .6, .6], curl: 1 },
    legL: [.12, .24, -.12, .14], legR: [.12, .24, -.12, .14], jaw: .72 + .28 * p, mood: .25 };
}

/* pose one crew member: m = Wildcat, at = [x, y, z] world (feet), toward = [x, y, z] world, kind/ph as cheer(), t seconds.
   Extra pose values in o override the cheer (o.scale sets his size). */
export function crewAt(m, at, toward, kind, t, ph = 0, o = {}) {
  const c = cheer(t, kind, ph, o.k ?? 1);
  m.root.visible = true;
  m.pose({ ...c, ...o, pos: [at[0], at[1] + (c.y || 0), at[2]], face: o.face ?? faceTo(at, toward), t });
  if (c.point) { const f = m.arm.L.fingers[0]; f[0].rotation.z = -.06; f[1].rotation.z = -.04; m.arm.L.curl = NaN; }     /* index finger out */
  return m;
}

/* walk a crew member from a to b between t0 and t1 (world feet positions), then cheer on arrival */
export function crewArrive(m, a, b, t0, t1, toward, kind, t, ph = 0, o = {}) {
  if (t >= t1 + .25) return crewAt(m, b, toward, kind, t, ph, o);
  const p = stroll(Math.max(t, t0), t0, t1, a, b, { amp: 1.15, fwd: .06 });
  m.root.visible = true;
  m.pose({ ...p, jaw: .55, mood: -.3, head: [-.08, 0, 0], ...o, t });
  return m;
}
