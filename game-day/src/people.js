/* People for game day: a few detailed fans and teachers in the spirit line beside the tunnel, and a big
   instanced crowd for the stands. Stylized figures (no real people), in green and gold. */
import { THREE, mat, mesh, cap, sph, box, rbox, cyl, torus, grp, lerp, clamp, PI, TAU, rng, hash } from './kit.js';

export const SKIN = [0xf3d0b0, 0xe8b48a, 0xc98d5f, 0xa06a45, 0x7a4e32, 0x5a3825];
export const HAIR = [0x22170f, 0x3b2616, 0x5a3a1e, 0x8e5a2b, 0xc8964a, 0x9a9a9a, 0x15110d];
const L = 1, R = -1;

/* one person, about 1.72 tall, feet at y = 0, facing +Z.
   o: skin, hair, hairStyle (short|long|bun|bald|curly), shirt, pants, shoe, role ('fan' | 'teacher'),
      cardigan (colour, teachers), glasses, pom (pom-pom colour), sign (a mesh held overhead with both hands), h (height scale) */
export class Person {
  constructor(o = {}) {
    const S = this.S = o.h || 1;
    const skinM = mat(o.skin ?? SKIN[0], { r: .6 }), hairM = mat(o.hair ?? HAIR[0], { r: .55 }), shirtM = mat(o.shirt ?? 0x0b7a45, { r: .8 }),
      pantsM = mat(o.pants ?? 0x2b3140, { r: .85 }), shoeM = mat(o.shoe ?? 0xf2f2f2, { r: .6 });
    const root = this.root = grp({ s: S });
    const hips = this.hips = grp({ p: [0, .92, 0], to: root });
    /* legs */
    this.legs = [L, R].map(s => {
      const hip = grp({ p: [s * .1, 0, 0], to: hips });
      cap(.074, .34, pantsM, { p: [0, -.22, 0], to: hip, cast: true });
      const knee = grp({ p: [0, -.44, 0], to: hip });
      cap(.066, .34, pantsM, { p: [0, -.2, 0], to: knee, cast: true });
      rbox(.12, .08, .26, .035, shoeM, { p: [0, -.43, .05], to: knee, cast: true });
      return { hip, knee };
    });
    /* torso: a shirt with shoulders, chest and a waist (a lathe, flattened front to back) */
    const torso = this.torso = grp({ to: hips });
    const prof = [[.0, -.02], [.155, -.02], [.165, .08], [.17, .2], [.19, .33], [.205, .42], [.19, .48], [.13, .52], [.06, .54], [0, .545]].map(q => new THREE.Vector2(q[0], q[1]));
    mesh(new THREE.LatheGeometry(prof, 24), shirtM, { s: [1, 1, .66], to: torso, cast: true });
    sph(.17, pantsM, { p: [0, .0, 0], s: [1, .5, .7], to: torso });
    torus(.07, .02, shirtM, { p: [0, .53, .0], r: [PI / 2, 0, 0], s: [1, .8, 1], to: torso });           /* collar */
    if (o.cardigan !== undefined) {         /* an open cardigan over the shirt: the shirt shows down the front */
      const cm = mat(o.cardigan, { r: .9 });
      mesh(new THREE.LatheGeometry(prof.map(v => new THREE.Vector2(v.x * 1.05 + (v.x > 0 ? .006 : 0), v.y)), 24, PI * .62, PI * 1.76), cm, { s: [1, 1, .68], p: [0, -.01, 0], to: torso, cast: true });
    }
    if (o.stripe) box(.37, .05, .27, mat(o.stripe, { r: .7 }), { p: [0, .38, 0], to: torso });
    if (o.number) {
      const n = o.numberTex; if (n) mesh(new THREE.PlaneGeometry(.2, .16), new THREE.MeshStandardMaterial({ map: n, transparent: true, roughness: .8 }), { p: [0, o.numberY ?? .3, .123], to: torso });
    }
    if (o.role === 'teacher') {
      /* lanyard and an ID badge: the sign of a teacher on game day */
      const by = o.badgeY ?? .3;
      /* the strap lies on the shirt (or cardigan): up the chest from the badge in a V, over the shoulders beside the neck
         and round the back of the collar, never through the neck */
      const fz = (y, x) => {        /* the front of the shirt at height y, x to the side (cardigan included) */
        let r = prof[prof.length - 1].x;
        for (let i = 1; i < prof.length; i++) if (y <= prof[i].y) { const a = prof[i - 1], b = prof[i]; r = lerp(a.x, b.x, clamp((y - a.y) / (b.y - a.y))); break; }
        r = r * 1.05 + .006;
        return .68 * Math.sqrt(Math.max(r * r - x * x, 0));
      };
      const side = s => [[s * .05, by + .085, fz(by + .085, .05) + .007], [s * .1, (by + .44) / 2, fz((by + .44) / 2, .1) + .008], [s * .1, .44, fz(.44, .1) + .009],
        [s * .099, .505, fz(.505, .099) + .01], [s * .102, .548, .012], [s * .078, .556, -.06]];
      const pts = [[0, by + .052, fz(by + .052, 0) + .006], ...side(1), [0, .558, -.088], ...side(-1).reverse()].map(q => new THREE.Vector3(...q));
      const strap = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'centripetal'), 96, .0065, 6, true);
      mesh(strap, mat(o.lanyard ?? 0xf6b81a, { r: .6 }), { to: torso });
      rbox(.075, .1, .012, .008, mat(0xffffff, { r: .4 }), { p: [0, by, .132], to: torso });
      box(.06, .02, .014, mat(0x0b7a45, { r: .5 }), { p: [0, by + .035, .134], to: torso });
    }
    /* neck and head */
    const neck = grp({ p: [0, .52, 0], to: torso });
    cyl(.045, .05, .1, skinM, { p: [0, .04, 0], to: neck });
    const head = this.head = grp({ p: [0, .19, .01], to: neck });
    sph(.118, skinM, { s: [.9, 1.06, .96], to: head, cast: true }, 26, 18);
    sph(.07, skinM, { p: [0, -.06, .035], s: [1.05, .8, 1], to: head }, 16, 10);              /* jaw and cheeks */
    sph(.022, skinM, { p: [0, -.012, .113], s: [1, 1.2, 1], to: head }, 10, 8);              /* nose */
    const white = mat(0xfaf7f2, { r: .25 }), iris = mat(0x2a1c12, { r: .2 }), browM = mat(o.hair ?? HAIR[0], { r: .7 });
    [L, R].forEach(s => {
      sph(.021, white, { p: [s * .04, .022, .093], s: [1, 1.15, .6], to: head }, 12, 10);       /* eyes, looking a little up and out */
      sph(.012, iris, { p: [s * .04, .025, .106], to: head }, 10, 8);
      box(.04, .009, .012, browM, { p: [s * .042, .062, .101], r: [0, 0, -s * .12], to: head });
      sph(.026, skinM, { p: [s * .106, 0, -.005], s: [.45, 1, .75], to: head }, 8, 6);           /* ears */
    });
    if (o.glasses) [L, R].forEach(s => torus(.022, .004, mat(0x1d1d1d, { r: .4 }), { p: [s * .037, .018, .1], to: head }, TAU, 16));
    const smile = torus(.03, .008, mat(0x6b2a24, { r: .6 }), { p: [0, -.052, .1], r: [-.2, 0, PI], to: head }, PI, 12);
    smile.scale.set(1, .85, 1);
    const hs = o.hairStyle || 'short';
    if (hs !== 'bald') {
      const capH = new THREE.SphereGeometry(.124, 22, 12, 0, TAU, 0, PI * (hs === 'long' || hs === 'curly' ? .58 : .5));
      mesh(capH, hairM, { p: [0, .012, -.006], s: [.95, 1.08, 1.02], r: [-.25, 0, 0], to: head, cast: true });
      if (hs === 'long') cap(.1, .16, hairM, { p: [0, -.08, -.05], s: [1, 1, .55], to: head });
      if (hs === 'bun') sph(.05, hairM, { p: [0, .09, -.08], to: head }, 12, 10);
      if (hs === 'curly') for (let i = 0; i < 9; i++) sph(.045, hairM, { p: [Math.cos(i / 9 * TAU) * .09, .06 + Math.sin(i * 2.1) * .02, Math.sin(i / 9 * TAU) * .07 - .02], to: head }, 10, 8);
    }
    if (o.hat) { const hm = mat(o.hat, { r: .7 }); sph(.115, hm, { p: [0, .03, -.005], s: [.96, .8, 1.02], to: head }, 20, 10); cyl(.07, .07, .012, hm, { p: [0, .02, .1], r: [.25, 0, 0], s: [1, 1, 1.4], to: head }, 16); }
    /* arms */
    this.arms = [L, R].map(s => {
      const sh = grp({ p: [s * .195, .43, 0], to: torso });
      const sm = o.cardigan !== undefined ? mat(o.cardigan, { r: .9 }) : o.sleeve !== undefined ? mat(o.sleeve, { r: .8 }) : shirtM;
      sph(.062, sm, { to: sh });
      cap(.056, .22, sm, { p: [0, -.15, 0], to: sh, cast: true });
      const el = grp({ p: [0, -.29, 0], to: sh });
      cap(.048, .2, o.short ? skinM : sm, { p: [0, -.13, 0], to: el, cast: true });
      const hand = grp({ p: [0, -.27, 0], to: el });
      sph(.052, skinM, { p: [0, -.03, 0], s: [.75, 1.15, .55], to: hand }, 12, 10);
      sph(.022, skinM, { p: [-s * .03, -.02, .025], s: [1, 1.6, 1], r: [0, 0, s * .5], to: hand }, 8, 6);
      if (o.pom !== undefined && (o.pomBoth || s === L)) {
        const pm = mat(o.pom, { r: .45, m: .35 });
        for (let i = 0; i < 14; i++) { const a = i * 2.39996, r = Math.sqrt(i / 14) * .09; box(.012, .12, .03, pm, { p: [Math.cos(a) * r, -.05 - hash(i + s * 7) * .02, Math.sin(a) * r], r: [Math.cos(a) * .9, a, Math.sin(a) * .9], to: hand }); }
        sph(.075, pm, { p: [0, -.05, 0], s: [1, .8, 1], to: hand }, 10, 8);
      }
      return { sh, el, hand, s };
    });
    if (o.sign) { this.sign = o.sign; root.add(o.sign); }
    this.ph = o.phase ?? 0; this.style = o.style || 'cheer';
  }
  /* animate: t seconds, k = excitement 0 (standing) .. 1 (jumping, arms up) */
  pose(t, k = 1) {
    const ph = this.ph, w = t * (this.style === 'jump' ? 9 : 7.5) + ph;
    const bounce = Math.max(0, Math.sin(w)) * .06 * k;
    this.hips.position.y = .92 + bounce - (1 - Math.max(0, Math.sin(w))) * .02 * k;
    this.legs.forEach(({ hip, knee }, i) => { const b = (1 - Math.max(0, Math.sin(w))) * .25 * k; hip.rotation.x = -b * .6; knee.rotation.x = b; });
    this.torso.rotation.x = -.04 * k; this.torso.rotation.z = Math.sin(w * .5) * .04 * k;
    this.head.rotation.set(-.12 * k + Math.sin(w) * .04, Math.sin(t * 1.3 + ph) * .15, 0);
    this.arms.forEach(({ sh, el, s }, i) => {
      if (this.sign) {                     /* both hands up, holding the sign overhead */
        sh.rotation.set(0, 0, s * (2.75 + Math.sin(w) * .05)); el.rotation.set(0, 0, -s * .55);
        return;
      }
      const up = this.style === 'clap' ? .35 : clamp(k * 1.2);
      const wave = Math.sin(w + i * 1.7) * .35 * k;
      sh.rotation.set(-.2 * up, 0, s * lerp(.12, 2.6 + wave * .5, up));
      el.rotation.set(0, 0, s * lerp(.1, .35 + Math.max(0, wave), up));
      if (this.style === 'clap') { const c = Math.abs(Math.sin(w * 1.2)); sh.rotation.set(-1.1, 0, s * (.35 + c * .25)); el.rotation.set(-.8, 0, -s * .6); }
    });
    if (this.sign) this.sign.position.y = 2.22 + bounce * 1.2 + (this.signLift || 0);
  }
}

/* the stands crowd: instanced bodies, heads, hair and raised arms. rows = [{ seats: [[x, y, z, face], ...] }] */
export function crowd(seats, seed = 7, o = {}) {
  const N = seats.length, R = rng(seed);
  const shirts = [0x0b7a45, 0x0b7a45, 0x0e8a4f, 0xf6b81a, 0xffc425, 0xffffff, 0x07502c, 0x1e5fa8, 0x9b9b9b, 0x2b2b2b];
  const plain = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85 });
  const mk = (g, n) => { const m = new THREE.InstancedMesh(g, plain, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.receiveShadow = false; return m; };
  const lite = !!o.lite, body = mk(lite ? new THREE.CapsuleGeometry(.2, .32, 1, 5) : new THREE.CapsuleGeometry(.2, .32, 3, 8), N), head = mk(new THREE.SphereGeometry(.12, lite ? 5 : 8, lite ? 4 : 6), N);
  const hair = mk(new THREE.SphereGeometry(.128, lite ? 5 : 8, lite ? 3 : 5, 0, TAU, 0, PI * .55), N), arm = mk(new THREE.CapsuleGeometry(.05, .5, 1, lite ? 3 : 5), N * 2);
  const C = new THREE.Color(), info = seats.map((s, i) => ({ s, sh: shirts[Math.floor(R() * shirts.length)], sk: SKIN[Math.floor(R() * SKIN.length)], hr: HAIR[Math.floor(R() * HAIR.length)], ph: R() * TAU, up: R(), sc: .92 + R() * .16, ex: R(), phone: R() < (lite ? .12 : .22) }));
  info.forEach((p, i) => { body.setColorAt(i, C.set(p.sh)); head.setColorAt(i, C.set(p.sk)); hair.setColorAt(i, C.set(p.hr)); arm.setColorAt(i * 2, C.set(p.sh)); arm.setColorAt(i * 2 + 1, C.set(p.sh)); });
  const group = new THREE.Group(); group.add(body, head, hair, arm);
  /* phone lights for the lights-out moment */
  const phones = info.filter(p => p.phone);
  const ph = new THREE.InstancedMesh(new THREE.PlaneGeometry(.11, .11), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .98, .9).multiplyScalar(6), transparent: true, opacity: 1, depthWrite: false }), phones.length);
  ph.frustumCulled = false; group.add(ph);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Sv = new THREE.Vector3(), E = new THREE.Euler();
  function update(t, k = 1, phoneK = 0) {
    info.forEach((p, i) => {
      const [x, y, z, f] = p.s, w = t * (6 + p.ex * 3) + p.ph, b = Math.max(0, Math.sin(w)) * .07 * k * (.5 + p.ex);
      const sc = p.sc, cy = Math.cos(f), sy = Math.sin(f);
      P.set(x, y + .62 * sc + b, z); Q.setFromEuler(E.set(0, f, Math.sin(w * .5) * .05 * k)); Sv.set(sc, sc, sc * .75); body.setMatrixAt(i, M.compose(P, Q, Sv));
      P.set(x, y + 1.08 * sc + b, z); Sv.set(sc, sc * 1.1, sc); head.setMatrixAt(i, M.compose(P, Q, Sv));
      P.y += .012; hair.setMatrixAt(i, M.compose(P, Q, Sv));
      const up = (p.up < .55 ? 1 : p.up < .8 ? .5 : 0) * k;
      for (const s of [1, -1]) {
        const ang = s * lerp(.15, 2.75 + Math.sin(w + s) * .25, up);
        const ox = s * .24 * sc, ax = x + cy * ox, az = z - sy * ox;
        const dx = -Math.sin(ang) * .3 * sc, dy = -Math.cos(ang) * .3 * sc;
        P.set(ax + cy * dx, y + .86 * sc + b + dy, az - sy * dx); Q.setFromEuler(E.set(0, f, ang)); Sv.set(sc, sc, sc);
        arm.setMatrixAt(i * 2 + (s > 0 ? 0 : 1), M.compose(P, Q, Sv));
      }
    });
    phones.forEach((p, j) => {
      const [x, y, z, f] = p.s, w = t * 1.5 + p.ph;
      P.set(x + Math.sin(w) * .25 + Math.cos(f) * .2, y + 1.6 * p.sc + Math.cos(w * 1.3) * .08, z + .25 * Math.cos(f)); Q.setFromEuler(E.set(0, f, 0));
      const k2 = phoneK * (.6 + .4 * Math.sin(t * 3 + p.ph * 5)); Sv.set(k2, k2, k2); ph.setMatrixAt(j, M.compose(P, Q, Sv));
    });
    [body, head, hair, arm, ph].forEach(m => { m.instanceMatrix.needsUpdate = true; });
  }
  return { group, update };
}
