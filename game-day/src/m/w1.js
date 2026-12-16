/* Week 1, HOW LLMs WORK: "Build the base". Flat-out sprints on an old stadium track at dawn, breath steaming in the cold.
   The stride is worked out once from the legs themselves: for every moment of the cycle the foot on the ground is found, the
   body is set at the height that keeps that paw on the track, and it moves forward exactly as far as that paw pushes back, so
   no paw ever slides or sinks. Shots: head-on down a long lens with the low sun behind him, then a side tracking shot. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, v3, mat, glow, mesh, box, cyl, plane, grp, bar, rng, ctex, FONT_V } from '../kit.js';
import { lockArm, torsoPoint, torsoDir, loopKey } from './rig.js';
import { burst, hr } from '../fx.js';
import { textTex } from './common.js';

const S = .6, HIP_Y = .84, CY = 2.5, STANCE = .28;
/* one leg's stride: phase 0 the paw lands just ahead of the hip, the stance runs to STANCE (the leg sweeps back and pushes off
   through the toes), then the heel folds up under the seat, the knee drives up high and the shin reaches out to paw down again.
   Angles: hip swing (+ forward), knee bend, and the foot's own pitch to the ground (+ toes down) */
const HIPK = [[0, .48], [.14, -.08], [.28, -.7], [.42, -.42], [.58, .5], [.74, 1.12], [.88, .88]];
const KNEEK = [[0, .4], [.14, .58], [.28, .26], [.42, 1.6], [.58, 2.3], [.74, 1.75], [.88, .7]];
const PITCHK = [[0, .14], [.14, .04], [.28, .86], [.42, .78], [.58, .25], [.74, -.1], [.88, .02]];
/* points along the sole, in the foot's frame (cat units from the ankle): heel to the tips of the toes */
const SOLE = [[-.16, -.14], [-.165, .06], [-.162, .24], [-.15, .36], [-.13, .44], [-.11, .5]];
function legFK(p) {
  p = ((p % 1) + 1) % 1;
  const sw = loopKey(p, HIPK), kn = loopKey(p, KNEEK), th = loopKey(p, PITCHK);
  const ay = HIP_Y - .34 * Math.cos(sw) - .34 * Math.cos(sw - kn), az = .34 * Math.sin(sw) + .34 * Math.sin(sw - kn), c = Math.cos(th), s = Math.sin(th);
  return { sw, kn, an: th + sw - kn, pts: SOLE.map(([y, z]) => [ay + y * c - z * s, az + y * s + z * c]) };
}
/* the cycle table: body height (bob) and distance travelled at each moment of the stride */
const N = 720, BOB = new Float32Array(N + 1), ZC = new Float32Array(N + 1);
let CYC = 0;
(() => {
  const on = new Int8Array(N + 1), vz = new Float32Array(N + 1);
  const low = P => { let m = 0; for (let i = 1; i < P.length; i++) if (P[i][0] < P[m][0]) m = i; return m; };
  for (let k = 0; k <= N; k++) {
    const p = k / N, pl = p % 1, pr = (p + .5) % 1, leg = pl < STANCE ? 0 : pr < STANCE ? 1 : -1;
    on[k] = leg; if (leg < 0) continue;
    const q = leg ? pr : pl, A = legFK(q), i = low(A.pts), B = legFK(q + 1e-3);
    BOB[k] = -A.pts[i][0];
    vz[k] = -(B.pts[i][1] - A.pts[i][1]) / 1e-3;               /* the paw on the ground stays put: the body moves as far as it pushes back */
  }
  /* in the air: a smooth arc from take-off to landing, and the speed carried across */
  for (let k = 0; k <= N; k++) {
    if (on[k] >= 0) continue;
    let a = k; while (on[a] < 0) a--; let b = k; while (b <= N && on[b] < 0) b++;
    const fb = b > N ? b - N : b, ya = BOB[a], yb = BOB[fb], ma = (BOB[a] - BOB[a - 1]) * N, mb = (BOB[fb + 1] - BOB[fb]) * N, T = (b - a) / N, x = (k - a) / (b - a);
    const h00 = 2 * x ** 3 - 3 * x * x + 1, h10 = x ** 3 - 2 * x * x + x, h01 = -2 * x ** 3 + 3 * x * x, h11 = x ** 3 - x * x;
    BOB[k] = h00 * ya + h10 * T * ma + h01 * yb + h11 * T * mb;
    vz[k] = lerp(vz[a], vz[fb], x);
  }
  for (let k = 1; k <= N; k++) ZC[k] = ZC[k - 1] + (vz[k] + vz[k - 1]) / 2 / N;
  CYC = ZC[N];
})();
export const SPRINT_SPEED = CYC * S * CY;                       /* metres a second */
const P0 = .12, X0 = -5.2;
const cycAt = u => { const P = u * CY + P0, n = Math.floor(P), f = P - n, kf = f * N, k = Math.min(N - 1, Math.floor(kf)), w = kf - k; return { f, bob: lerp(BOB[k], BOB[k + 1], w), z: (n * CYC + lerp(ZC[k], ZC[k + 1], w)) * S }; };
const rootX = u => X0 + cycAt(u).z;

export function week1(C, O, W) {
  const { cat, fx } = C, g = C.set(O), R = rng(11);
  /* ---- the track: seven lanes of worn red rubber, lines, hurdle marks; the curb and the infield; hurdles set out in the far lanes ---- */
  plane(320, 9.4, mat(0x9c4632, { r: .86, t: 'track', ts: .8 }), { r: [-PI / 2, 0, 0], to: g });
  const lineM = mat(0xeee8dc, { r: .62, t: 'grain', tk: .6 });
  [-4.27, -3.05, -1.83, -.61, .61, 1.83, 3.05, 4.27].forEach(z => plane(320, .05, lineM, { r: [-PI / 2, 0, 0], p: [0, .003, z], to: g }));
  { const n = 36 * 7, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(.06, .5), mat(0xffffff, { r: .6 }), n), M = new THREE.Matrix4(), cc = new THREE.Color(), cols = [0xe8c21c, 0x2f7fd0, 0x2a9a52];
    for (let i = 0; i < n; i++) { const x = -160 + (i % 36) * 9, l = Math.floor(i / 36); M.makeRotationX(-PI / 2).setPosition(x, .004, -3.66 + l * 1.22); im.setMatrixAt(i, M); im.setColorAt(i, cc.set(cols[(i % 36) % 3])); }
    im.receiveShadow = true; g.add(im); }
  box(320, .06, .1, mat(0xd8dde2, { r: .35, m: .85 }), { p: [0, .03, 4.75], to: g });
  plane(320, 90, mat(0x3a6a34, { r: .92, t: 'turf', ts: .9 }), { r: [-PI / 2, 0, 0], p: [0, -.004, 49.8], to: g });
  plane(320, 2, mat(0x8d4030, { r: .9, t: 'track', ts: .8 }), { r: [-PI / 2, 0, 0], p: [0, -.002, -5.6], to: g });
  const white = mat(0xf2f2ee, { r: .5 }), black = mat(0x15171a, { r: .5 }), alu = mat(0xb9bec4, { r: .35, m: .9 });
  for (let x = -150; x <= 150; x += 9) [-2.44, -3.66].forEach(z => {
    const h = grp({ p: [x, 0, z], to: g });
    [-.5, .5].forEach(dz => { box(.03, .76, .03, alu, { p: [0, .38, dz], to: h, cast: true }); box(.42, .025, .03, alu, { p: [.12, .012, dz], to: h, cast: true }); });
    box(.025, .14, 1.12, white, { p: [-.01, .8, 0], to: h, cast: true }); [-.3, 0, .3].forEach(dz => box(.027, .14, .1, black, { p: [-.01, .8, dz], to: h }));
  });
  /* ---- the old stand on the far side: a wall with a sign, chain-link, concrete terraces with benches, light towers, a press box ---- */
  const conc = mat(0x8e8a84, { r: .92, t: 'concrete', ts: 1.2 }), concD = mat(0x6f6b66, { r: .95, t: 'concrete', ts: 1.2 });
  box(320, .95, .25, conc, { p: [0, .47, -6.75], to: g, cast: true });
  box(320, .08, .4, mat(0x0a5c33, { r: .7 }), { p: [0, .97, -6.75], to: g });
  const sign = textTex(['WILDCAT TRACK & FIELD'], 2048, 256, { edge: '#ffc425', wear: 5 });
  [-24, 26].forEach(x => plane(10, 1.25, new THREE.MeshStandardMaterial({ map: sign, roughness: .75 }), { p: [x, 2.0, -6.6], to: g }));
  const link = ctex(256, 256, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = '#c9ced3'; c.lineWidth = 5; for (let i = -1; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64 + 128, w); c.moveTo(i * 64 + 128, 0); c.lineTo(i * 64, w); c.stroke(); } }, { repeat: [400, 3] });
  plane(320, 2.4, new THREE.MeshStandardMaterial({ map: link, transparent: true, alphaTest: .4, roughness: .4, metalness: .7, side: THREE.DoubleSide }), { p: [0, 2.15, -6.8], to: g });
  for (let x = -150; x <= 150; x += 3) cyl(.03, .03, 2.5, alu, { p: [x, 2.2, -6.82], to: g }, 8);
  for (let r = 0; r < 11; r++) {
    box(320, .5, .85, r % 2 ? conc : concD, { p: [0, .25 + r * .5, -7.4 - r * .85], to: g, cast: r < 3 });
    box(320, .05, .3, alu, { p: [0, .58 + r * .5, -7.28 - r * .85], to: g });
  }
  for (let x = -150; x <= 150; x += 37) { cyl(.25, .35, 26, mat(0x7b8086, { r: .5, m: .6 }), { p: [x, 13, -18], to: g }, 10);
    const head = grp({ p: [x, 26.5, -17.6], to: g }); box(5, 3, .5, mat(0x2a2d31, { r: .6 }), { to: head });
    for (let i = 0; i < 12; i++) plane(.8, .7, (x / 37 + i) % 4 ? mat(0x9aa0a6, { r: .3, m: .4 }) : glow(0xfff1d6, 6), { p: [-1.8 + (i % 4) * 1.2, -.8 + Math.floor(i / 4) * .9, .26], to: head });
  }
  box(14, 4, 5, mat(0x3a3d42, { r: .8 }), { p: [8, 8.4, -18], to: g });
  plane(13, 1.2, glow(0xffe6b8, 1.4), { p: [8, 8.9, -15.49], to: g });
  /* ---- the town beyond, in the haze; trees at the far end of the straight; the scoreboard ---- */
  for (let i = 0; i < 90; i++) { const w = 5 + R() * 11, h = 6 + R() * 26; box(w, h, 6, mat(0x5d6378, { r: 1 }), { p: [-260 + i * 6.2 + R() * 4, h / 2, -95 - R() * 60], to: g }); }
  [-60, -22, 30, 75].forEach(x => cyl(1.1, 1.5, 30, mat(0x5d6378, { r: 1 }), { p: [x, 15, -120], to: g }, 10));
  const treeM = mat(0x24402c, { r: 1 }), trunkM = mat(0x3a2a1c, { r: 1 });
  for (let i = 0; i < 140; i++) { const x = (i % 2 ? -1 : 1) * (95 + R() * 60), z = -40 + R() * 100, h = 8 + R() * 10; cyl(.25, .4, h * .35, trunkM, { p: [x, h * .17, z], to: g }, 6);
    mesh(new THREE.ConeGeometry(h * .28, h * .8, 9), treeM, { p: [x, h * .62, z], to: g }); }
  const sb = grp({ p: [-110, 0, 8], r: [0, PI / 2, 0], to: g });
  [-5, 5].forEach(x => cyl(.35, .35, 9, mat(0x2a2d31, { r: .6, m: .5 }), { p: [x, 4.5, 0], to: sb }, 8));
  box(16, 6, .6, mat(0x15171a, { r: .7 }), { p: [0, 11, 0], to: sb });
  plane(14, 1.6, new THREE.MeshBasicMaterial({ map: textTex(['WILDCATS'], 1024, 128, { bg: '#0b0d0c', fg: '#ffc425' }), toneMapped: false }), { p: [0, 12.6, .31], to: sb });

  /* ---- the run ---- */
  const L = 0;      /* he runs down the middle lane */
  const rootAt = u => v3(O.x + rootX(u), O.y, O.z + L);
  const SOLE_TOE = legFK(STANCE).pts;  /* toe-off: where the push leaves the track (root space) */
  const tmp = v3();
  function act(u, t) {
    const cy = cycAt(u), f = cy.f, A = legFK(f), B = legFK(f + .5);
    const kL = (1 + Math.cos(TAU * (f - .24))) / 2, kR = (1 + Math.cos(TAU * (f - .74))) / 2;
    const tw = (kR - kL) * .11;
    cat.wear([]);
    cat.pose({ bob: cy.bob, legL: [A.sw, A.kn, A.an, .04], legR: [B.sw, B.kn, B.an, .04], lean: [.32, tw, Math.sin(TAU * f) * .02], head: [-.2, -tw * .8, 0],
      jaw: .55 + .2 * Math.sin(TAU * f * 2), mood: 1, t, pos: [O.x + X0 + cy.z, O.y, O.z + L], face: PI / 2 });
    cat.root.scale.setScalar(S); cat.root.updateMatrixWorld(true);
    /* arms: driven hard from the shoulder, opposite to the legs, elbows near a right angle, fists loose */
    [['L', 1, kL], ['R', -1, kR]].forEach(([k, s, a]) => {
      const B0 = [s * .8, .25, -.4], M0 = [s * .9, .52, .12], F0 = [s * .5, .86, .62], q = 1 - a;
      const to = [0, 1, 2].map(i => q * q * B0[i] + 2 * q * a * M0[i] + a * a * F0[i]);
      const pole = [s * lerp(.25, .3, a), lerp(.25, -.95, a), lerp(-1, -.45, a)], th = [-s * lerp(.1, .15, a), lerp(.9, .5, a), lerp(.3, .85, a)];
      lockArm(cat, k, torsoPoint(cat, to, tmp.clone()), torsoDir(cat, pole), torsoDir(cat, th), .9);
    });
    /* breath steaming in the cold, every second stride; it hangs in the air where he breathed it out */
    const mouth = cat.head.localToWorld(v3(0, -.18, .62)), here = rootAt(u);
    const per = 1 / CY;
    for (let j = Math.floor(u / per); j >= 0 && j * per > u - 1.1; j--) {
      const tj = j * per + .08, back = rootAt(tj).sub(here);
      burst(fx.mist, u, tj, [mouth.x + back.x, mouth.y, mouth.z], 7, 700 + j * 13, { dir: [.55, -.12, 0], spread: .35, speed: [.4, .8], drag: 2.5, grav: -.04, life: [.6, 1.1], size: [.05, .34], alpha: .2, color: [1, .93, .88], fadeIn: .05 });
    }
    /* grit thrown up behind each push-off */
    for (let j = Math.floor((u * CY + P0) * 2); j >= 0; j--) {
      const pp = j / 2 + STANCE, tj = (pp - P0) / CY; if (tj > u) continue; if (tj < u - .7) break;
      const side = j % 2 ? -1 : 1, c = SOLE_TOE[5], r = rootAt(tj), at = [r.x + (c[1] - .02) * S, .02, r.z - side * .26 * S];
      burst(fx.chips, u, tj, at, 10, 900 + j * 7, { dir: [-1, .9, 0], spread: .45, speed: [1.2, 3], drag: .6, grav: 9.8, life: [.25, .5], size: [.006, .011], alpha: 1, color: i => (hr(i, 3) < .5 ? [.36, .1, .07] : [.12, .06, .05]), streak: 1 / 120 });
      burst(fx.dust, u, tj, at, 4, 950 + j * 7, { dir: [-1, .5, 0], spread: .6, speed: [.3, .8], drag: 3, grav: -.05, life: [.4, .9], size: [.04, .16], alpha: .1, color: [.75, .5, .4] });
    }
    /* low mist over the infield and the far straight, and motes in the sun */
    for (let i = 0; i < 60; i++) {
      const x = O.x - 70 + ((hr(i, 1) * 170 + t * .4) % 170), z = O.z + (hr(i, 2) < .5 ? 7 + hr(i, 3) * 40 : -5 - hr(i, 3) * 2), s = 2.5 + hr(i, 4) * 5;
      fx.mist.add(x, .2 + hr(i, 5) * .9, z, s, [1, .86, .74], .05 + hr(i, 6) * .05);
    }
    for (let i = 0; i < 90; i++) { const x = O.x - 12 + hr(i, 7) * 34, y = .2 + hr(i, 8) * 2.4 + Math.sin(t * .4 + i) * .1, z = O.z + (hr(i, 9) - .5) * 9;
      fx.glints.add(x, y, z, .006 + hr(i, 10) * .01, [1, .85, .62], .3 * Math.sin(t * 1.1 + i * 3) ** 2); }
    return { focusAt: cat.root.position };
  }

  const SUN = [-1, .055, -.15];
  return {
    g, act,
    look: { top: 0x26395f, mid: 0xd48c6a, hor: 0xffc58c, sun: SUN, sunC: 0xffc27a, sunK: 1.4, sunR: 1.4, clouds: .55, cloudC: 0xffd2b4,
      fog: [0xd8a07f, .014], exp: 1.0, env: .5,
      key: [0xffb06c, 3.6, [-1, .32, -.16]], rim: [0xff9d5c, 2.2, [-1, .55, .55]], fill: [0x8196c8, .95, [1, .55, .35]], hemi: [0xffd6b8, 0x4a2a1c, .5], gain: 1.0, shadow: 6 },
    envAt: [0, 1.4, 0],
    sunAt: SUN.map(x => x * 800),
    post: { bloom: .55, bloomT: 1.0, ao: .8, dof: .45, flare: 1, sunC: 0xffc07a, shaft: [.55, .9, 1, .7, .55], shaftTint: 0xffc890, grain: .03, vig: .36, sat: 1.06, con: .15 },
    shots: [
      /* head-on down a long lens, low on the track, the sun rising right behind him; he eats up the distance to the camera */
      { a: 0, cam(du, au) {
        const x = rootX(au), d = lerp(15, 6.2, ss(du, 0, 1.45) * .5 + du / 1.45 * .5);
        return { pos: [x + d, .42, .35], look: [x + .3, 1.02, 0], fov: 14.5, focus: d - .25, dof: .7, hand: .01 };
      } },
      /* tracking beside him from the infield, a little ahead at first; he pulls through the frame */
      { a: 1.45, cam(du, au) {
        const x = rootX(au), lead = lerp(1.1, -.5, du / 1.45);
        return { pos: [x + lead, .92, 5.3], look: [x + lead * .35 + .15, .95, 0], fov: 25, focus: 5.3, dof: .5, hand: .012, post: { flare: 0, shaft: [0] } };
      } },
    ],
  };
}
