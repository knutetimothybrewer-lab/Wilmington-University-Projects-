/* Week 1, HOW LLMs WORK: "Build the base". Flat-out sprints on an old stadium track before dawn in the rain, a training
   partner one lane over, breath steaming in the cold, puddles thrown up at every footfall.
   The stride is worked out once from the legs themselves: for every moment of the cycle the foot on the ground is found, the
   body is set at the height that keeps that paw on the track, and it moves forward exactly as far as that paw pushes back, so
   no paw ever slides or sinks. Shots: head-on down a long lens with the floodlights behind him, then a low tracking shot from
   ahead that freezes him in the air (rain hanging) and snaps back to full speed. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, v3, mat, glow, mesh, box, cyl, plane, grp, bar, rng, ctex, FONT_V } from '../kit.js';
import { lockArm, torsoPoint, torsoDir, loopKey, monoRamp } from './rig.js';
import { burst, hr, Sprites } from '../fx.js';
import { STATS } from './buddy.js';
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
const cycAt = (u, ph = 0) => { const P = u * CY + P0 + ph, n = Math.floor(P), f = P - n, kf = f * N, k = Math.min(N - 1, Math.floor(kf)), w = kf - k; return { f, bob: lerp(BOB[k], BOB[k + 1], w), z: (n * CYC + lerp(ZC[k], ZC[k + 1], w)) * S }; };
const rootX = u => X0 + cycAt(u).z;

export function week1(C, O, W) {
  const { cat, fx } = C, g = C.set(O), R = rng(11);
  /* ---- the track: seven lanes of worn red rubber, lines, hurdle marks; the curb and the infield; hurdles set out in the far lanes ---- */
  plane(320, 9.4, mat(0x7e3426, { r: .42, t: 'wettrack', ts: .8 }), { r: [-PI / 2, 0, 0], to: g });
  const lineM = mat(0xe2ddd2, { r: .3, t: 'grain', tk: .6 });
  [-4.27, -3.05, -1.83, -.61, .61, 1.83, 3.05, 4.27].forEach(z => plane(320, .05, lineM, { r: [-PI / 2, 0, 0], p: [0, .003, z], to: g }));
  { const n = 36 * 7, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(.06, .5), mat(0xffffff, { r: .6 }), n), M = new THREE.Matrix4(), cc = new THREE.Color(), cols = [0xe8c21c, 0x2f7fd0, 0x2a9a52];
    for (let i = 0; i < n; i++) { const x = -160 + (i % 36) * 9, l = Math.floor(i / 36); M.makeRotationX(-PI / 2).setPosition(x, .004, -3.66 + l * 1.22); im.setMatrixAt(i, M); im.setColorAt(i, cc.set(cols[(i % 36) % 3])); }
    im.receiveShadow = true; g.add(im); }
  box(320, .06, .1, mat(0xd8dde2, { r: .35, m: .85 }), { p: [0, .03, 4.75], to: g });
  plane(320, 90, mat(0x3a6a34, { r: .92, t: 'turf', ts: .9 }), { r: [-PI / 2, 0, 0], p: [0, -.004, 49.8], to: g });
  plane(320, 2, mat(0x6f2e22, { r: .45, t: 'wettrack', ts: .8 }), { r: [-PI / 2, 0, 0], p: [0, -.002, -5.6], to: g });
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
    for (let i = 0; i < 12; i++) plane(.8, .7, glow(0xf2f6ff, 7), { p: [-1.8 + (i % 4) * 1.2, -.8 + Math.floor(i / 4) * .9, .26], to: head });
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

  /* floodlight poles at the far end of the straight: they hang in the rain behind him in the long-lens shot */
  const FL = [[-92, 12.5, 7.5], [-92, 12.5, -8.5], [-150, 12.5, 7.5]];
  FL.forEach(([x, y, z]) => {
    cyl(.18, .26, y, mat(0x6b7178, { r: .5, m: .6 }), { p: [x, y / 2, z], to: g }, 10);
    const hd = grp({ p: [x + .5, y + .6, z], r: [0, PI / 2, 0], to: g }); box(3.4, 1.8, .35, mat(0x23262a, { r: .6 }), { to: hd });
    for (let i = 0; i < 8; i++) plane(.7, .6, glow(0xf2f6ff, 9), { p: [-1.2 + (i % 4) * .8, -.38 + Math.floor(i / 4) * .76, .19], to: hd });
  });

  /* ---- the run: him, and the training partner (#12) one lane over and a stride behind ---- */
  const L = 0, PL = -1.25, PBACK = .7, PPH = .41;
  const rootAt = u => v3(O.x + rootX(u), O.y, O.z + L);
  const SOLE_TOE = legFK(STANCE).pts;  /* toe-off: where the push leaves the track (root space) */
  const tmp = v3();
  function runner(w, u, t, lane, back, ph, jaw) {
    const cy = cycAt(u, ph), f = cy.f, A = legFK(f), B = legFK(f + .5);
    const kL = (1 + Math.cos(TAU * (f - .24))) / 2, kR = (1 + Math.cos(TAU * (f - .74))) / 2;
    const tw = (kR - kL) * .11, x = O.x + X0 + cy.z - back;
    w.root.visible = true;
    w.pose({ bob: cy.bob, legL: [A.sw, A.kn, A.an, .04], legR: [B.sw, B.kn, B.an, .04], lean: [.3, tw, Math.sin(TAU * f) * .02], head: [-.16, -tw * .8, 0],
      jaw: jaw + .2 * Math.sin(TAU * f * 2), mood: 1, t, pos: [x, O.y, O.z + lane], face: PI / 2 });
    w.root.scale.setScalar(S); w.root.updateMatrixWorld(true);
    /* arms: driven hard from the shoulder, opposite to the legs, elbows near a right angle, fists loose */
    [['L', 1, kL], ['R', -1, kR]].forEach(([k, s, a]) => {
      const B0 = [s * .8, .25, -.4], M0 = [s * .9, .52, .12], F0 = [s * .5, .86, .62], q = 1 - a;
      const to = [0, 1, 2].map(i => q * q * B0[i] + 2 * q * a * M0[i] + a * a * F0[i]);
      const pole = [s * lerp(.25, .3, a), lerp(.25, -.95, a), lerp(-1, -.45, a)], th = [-s * lerp(.1, .15, a), lerp(.9, .5, a), lerp(.3, .85, a)];
      lockArm(w, k, torsoPoint(w, to, tmp.clone()), torsoDir(w, pole), torsoDir(w, th), .9);
    });
    return { f, x, cy };
  }
  /* the rain: a field of drops fixed in the world (so the camera moves through it), falling on the action clock, so in the
     freeze they hang in the air; seen through a moving shutter they streak, and in the freeze they shrink to beads */
  const rain = new Sprites(3000, 'drop', { order: 6 }); C.scene.add(rain.mesh); rain.mesh.visible = false;
  const RV = [-1.1, -8.8, .35], RH = 6, RX = 26;
  const ramp = monoRamp([[0, 0], [1.95, 1.95], [2.32, 1.99], [2.44, 2.08], [3.1, 2.74]]);
  function act(u, t, real) {
    const slope = (ramp(real + .004) - ramp(real - .004)) / .008;
    cat.wear([]);
    const me = runner(cat, u, t, L, 0, 0, .55);
    const mate = C.mates[0]; mate.wear(['headband'], 0xffffff); runner(mate, u, t, PL, PBACK, PPH, .45);
    rain.mesh.visible = true; rain.begin();
    const cx = me.x + 6;
    for (let i = 0; i < 3000; i++) {
      const x0 = hr(i, 1) * RX, z = O.z - 4.5 + hr(i, 2) * 9.5, yph = hr(i, 3) * RH, sp = .85 + hr(i, 4) * .3;
      const y = RH - ((u * -RV[1] * sp + yph) % RH), dx = (y - RH) / RV[1] * RV[0];
      let x = O.x + x0 + dx; x += Math.round((cx - x) / RX) * RX;
      rain.add(x, O.y + y, z + (y - RH) / RV[1] * RV[2], .0045 + hr(i, 5) * .004, [.62, .68, .78], .34 + hr(i, 6) * .2, RV, slope / 40);
    }
    rain.end();
    /* splashes: drops landing all over the wet track near him, and crowns thrown up at every footfall */
    for (let j = Math.floor(u * 140); j > (u - .3) * 140 && j >= 0; j--) {
      const tj = j / 140, px = me.x - 3 + hr(j, 7) * 14, pz = O.z - 3 + hr(j, 8) * 6;
      burst(fx.drops, u, tj, [px, O.y + .01, pz], 3, 2000 + j, { dir: [0, 1, 0], spread: .7, speed: [.4, 1.1], drag: .5, grav: 9.8, life: [.12, .25], size: [.003, .005], alpha: .7, color: [.7, .76, .86], streak: slope / 120 });
    }
    [[cat, 0, L, 0], [mate, PPH, PL, PBACK]].forEach(([w, ph, lane, back], wi) => {
      for (let j = Math.floor((u * CY + P0 + ph) * 2); j >= 0; j--) {
        const tl = (j / 2 - P0 - ph) / CY; if (tl > u) continue; if (tl < u - .6) break;
        const side = j % 2 ? -1 : 1, at = [O.x + X0 + cycAt(tl, ph).z - back + .3 * S, O.y + .015, O.z + lane + side * .26 * S];
        burst(fx.drops, u, tl, at, wi ? 14 : 26, 3000 + j * 7 + wi * 500, { dir: [-.3, 1, 0], spread: .85, speed: [.7, 2.3], drag: .4, grav: 9.8, life: [.25, .5], size: [.004, .009], alpha: .85, color: [.74, .8, .9], streak: slope / 120 });
        burst(fx.mist, u, tl, at, 3, 3100 + j * 7 + wi * 500, { dir: [-1, .4, 0], spread: .6, speed: [.2, .6], drag: 3, grav: -.04, life: [.4, .8], size: [.05, .16], alpha: .08, color: [.78, .82, .9] });
      }
    });
    /* breath steaming in the cold, every second stride; it hangs in the air where he breathed it out */
    const mouth = cat.head.localToWorld(v3(0, -.18, .62)), here = rootAt(u);
    const per = 1 / CY;
    for (let j = Math.floor(u / per); j >= 0 && j * per > u - 1.1; j--) {
      const tj = j * per + .08, back = rootAt(tj).sub(here);
      burst(fx.mist, u, tj, [mouth.x + back.x, mouth.y, mouth.z], 7, 700 + j * 13, { dir: [.55, -.12, 0], spread: .35, speed: [.4, .8], drag: 2.5, grav: -.04, life: [.6, 1.1], size: [.05, .3], alpha: .2, color: [.9, .93, 1], fadeIn: .05 });
    }
    /* low mist over the infield and the far straight */
    for (let i = 0; i < 60; i++) {
      const x = O.x - 70 + ((hr(i, 1) * 170 + t * .4) % 170), z = O.z + (hr(i, 2) < .5 ? 7 + hr(i, 3) * 40 : -5 - hr(i, 3) * 2), s = 2.5 + hr(i, 4) * 5;
      fx.mist.add(x, .2 + hr(i, 5) * .9, z, s, [.62, .68, .78], .03 + hr(i, 6) * .03);
    }
    /* the AI coach pacing him in the tracking shot */
    if (real > 1.6) C.buddy.show({ at: [me.x - .45, O.y + 1.28, O.z + 1.25], face: [me.x + 3, O.y + 1.2, O.z], cam: C.camera, stat: STATS[1], k: ss(real, 1.68, 1.95), count: ss(real, 1.75, 2.5), t, side: -1, size: .95, tilt: .25 });
    return { focusAt: cat.root.position, me };
  }

  return {
    g, act, ramp,
    leave() { rain.mesh.visible = false; },
    look: { top: 0x0e1520, mid: 0x1c2836, hor: 0x334356, sun: [-1, .1, 0], sunC: 0xcfe0ff, sunK: 0, clouds: 1, cloudC: 0x3a4758,
      fog: [0x26313f, .02], exp: 1.02, env: .6,
      key: [0xe8efff, 2.5, [.55, .75, -.4]], rim: [0xd8e6ff, 3.4, [-.9, .45, -.3]], fill: [0x7d90b8, .55, [.3, .35, 1]], hemi: [0x52637d, 0x17120f, .5], gain: [1.0, 1.24, 1.0], shadow: 6 },
    envAt: [0, 1.4, 0],
    lightAt: [FL[0][0] + .5, FL[0][1] + .6, FL[0][2]],
    post: { bloom: .7, bloomT: .88, ao: .7, dof: .45, flare: .6, sunC: 0xdfe8ff, shaft: [.28, .95, 0, .7, .45], shaftTint: 0xcfe0ff, grain: .036, vig: .42, sat: .95, con: .18, warm: .25 },
    shots: [
      /* head-on down a long lens, low on the wet track, the floodlights haloed in the rain behind him; he eats up the distance */
      { a: 0, cam(du, au) {
        const x = rootX(au), d = lerp(15, 6.4, ss(du, 0, 1.6) * .5 + du / 1.6 * .5);
        return { pos: [x + d, .44, .38], look: [x + .3, 1.0, -.15], fov: 15, focus: d - .25, dof: .7, hand: .01 };
      } },
      /* low and ahead of him on the infield side, tracking back as he closes in: frozen in the air with the rain hanging, then gone */
      { a: 1.6, cam(du, au) {
        const x = rootX(au), lead = lerp(3.3, 2.15, ss(du, 0, 1.5));
        return { pos: [x + lead + du * .35, .52, 2.35], look: [x + .15, .9, -.1], fov: 31, focus: Math.hypot(lead + du * .35, 2.35), dof: .55, hand: .008, post: { flare: 0, shaft: [0] } };
      } },
    ],
  };
}
