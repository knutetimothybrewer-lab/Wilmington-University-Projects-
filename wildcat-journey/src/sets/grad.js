/* Graduation: back out through the school doors at dusk, seven weeks done. */
import { THREE, C, mat, glow, box, cyl, sph, cone, bar, extrude, torus, grp, sign, inst, instDyn, PI, TAU, rng, lerp, ss, seg, key, pop, eOut, eIO, clamp, v3, path } from '../kit.js';
import { stand, mix, ARM, stroll, jump } from '../cat.js';
import { buildSchool } from './school.js';
import { ENV, WEEKS, clock } from './index.js';

export default function grad({ cat }) {
  const S = buildSchool({ evening: true }), g = S.g;
  const SPOT = [0, 0, 4.2];
  /* banner between the columns and bunting out to the lamp posts */
  const banner = sign(['CONGRATULATIONS, WILDCAT!'], 6.6, .62, { p: [0, 4.6, -1.38], bg: '#f9c31d', fg: '#07351a', px: 1024, radius: .1, pad: .16 }); g.add(banner);
  const lines = [[[-4.7, 6.2, -1.3], [-5.3, 3.35, 2.2]], [[4.7, 6.2, -1.3], [5.3, 3.35, 2.2]], [[-5.3, 3.35, 2.2], [-3.3, 3.35, 9.6]], [[5.3, 3.35, 2.2], [3.3, 3.35, 9.6]]];
  const NB = 13, flagM = mat(0xffffff, { r: .8, side: THREE.DoubleSide, t: 'fabric', ts: .6, tl: true });
  const flagPos = (l, k) => { const a = lines[l][0], b = lines[l][1]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(k * PI) * .55, lerp(a[2], b[2], k)]; };
  const bunt = instDyn(new THREE.CircleGeometry(.2, 3, -PI / 2), flagM, NB * 4); g.add(bunt);
  const bc = new THREE.Color(); for (let i = 0; i < NB * 4; i++) bunt.setColorAt(i, bc.set([0x14833f, 0xf9c31d, 0xffffff][i % 3]));
  lines.forEach((l, li) => { const pts = Array.from({ length: 13 }, (_, i) => flagPos(li, i / 12)); const cv = new THREE.CatmullRomCurve3(pts.map(p => v3(p[0], p[1] + .17, p[2]))); const m = new THREE.Mesh(new THREE.TubeGeometry(cv, 24, .012, 5), mat(0xf4f1e6, { r: .8 })); g.add(m); });
  /* the diploma */
  const dip = grp({ to: g }); cyl(.055, .055, .6, mat(0xfff8e6, { r: .6 }), { r: [PI / 2, 0, 0], to: dip }, 16);
  [-.3, .3].forEach(z => cyl(.058, .058, .015, mat(0xe9dcb8, { r: .6 }), { p: [0, 0, z], r: [PI / 2, 0, 0], to: dip }, 16));
  { const red = mat(0xc9302a, { r: .5, t: 'fabric', ts: .3, tl: true }); torus(.058, .016, red, { p: [0, 0, .2], to: dip }, TAU, 14);          /* a red ribbon tied in a bow */
    [-1, 1].forEach(s => { torus(.034, .012, red, { p: [s * .042, .082, .2], r: [0, PI / 2, s * .5], s: [1, .7, 1], to: dip, cast: false }, TAU, 12); dip.add(bar([0, .066, .2], [s * .06, -.05, .235], .009, red, { sg: 5, cast: false })); }); }
  /* a spare cap for the toss */
  const cap = grp({ to: g }), capM = mat(C.greenDeep, { r: .7 });
  cyl(.27, .3, .16, capM, { to: cap }, 24); box(.86, .035, .86, capM, { p: [0, .1, 0], r: [0, PI / 4, 0], to: cap }); cyl(.04, .04, .03, mat(C.gold, { r: .4, m: .5 }), { p: [0, .13, 0], to: cap }, 12);
  cap.add((() => { const t = grp({ p: [0, .125, 0] }); cyl(.012, .012, .5, mat(C.gold, { r: .5 }), { p: [.25, 0, 0], r: [0, 0, PI / 2], to: t }, 6); return t; })());
  /* one badge for every week */
  const badges = WEEKS.map((w, i) => { const b = grp({ to: g });
    cyl(.44, .44, .08, mat(w.col, { r: .4, e: w.col, ei: .55 }), { r: [PI / 2, 0, 0], to: b }, 36); torus(.44, .05, mat(C.gold, { r: .35, m: .6 }), { to: b }, TAU, 40);
    torus(.35, .011, mat(C.gold, { r: .35, m: .6 }), { p: [0, 0, .04], to: b, cast: false }, TAU, 40);                                             /* a fine ring on its face, and two ribbon tails behind */
    const rib = mat(new THREE.Color(w.col).multiplyScalar(.62).getHex(), { r: .6, t: 'fabric', ts: .4, tl: true });
    [-1, 1].forEach(sd => b.add(extrude([[-.1, 0], [.1, 0], [.1, -.5], [0, -.42], [-.1, -.5]], .012, rib, { p: [sd * .14, -.3, -.06], r: [0, 0, sd * .24] })));
    b.add(sign(['WEEK', String(w.n)], .6, .6, { p: [0, -.01, .045], bg: null, fg: '#ffffff', px: 256, sizes: [.42, 1], pad: .1 })); return b; });
  const arcPos = (i, wide) => { const a = lerp(PI * .86, PI * .14, i / 6); return [SPOT[0] + Math.cos(a) * lerp(2.25, 3.9, wide), lerp(1.15, 1.2, wide) + Math.sin(a) * lerp(2.15, 1.75, wide), SPOT[2] - .5]; };
  /* fireworks over the roof */
  const NF = 12, PF = 54, FR = rng(21), fw = Array.from({ length: NF }, (_, n) => ({ t: 5.5 + n * .58, c: [[-10, 15, -16], [9, 17, -20], [0, 20, -24], [-16, 13, -12], [15, 14, -13], [5, 16, -18]][n % 6].map((v, k) => v + (FR() - .5) * 3), r: 3.6 + FR() * 2, col: [0xf9c31d, 0x3ddc84, 0xffffff, 0xff7aa8, 0x39c6ff, 0xffa53a][n % 6] }));
  const fp = Array.from({ length: NF * PF }, () => { const u = FR() * 2 - 1, a = FR() * TAU, s = Math.sqrt(1 - u * u); return [Math.cos(a) * s, u, Math.sin(a) * s, .7 + FR() * .5]; });
  const fire = instDyn(new THREE.SphereGeometry(1, 6, 5).scale(.5, .5, 1), new THREE.MeshBasicMaterial({ fog: false }), NF * PF); g.add(fire);        /* sparks drawn out along their flight */
  const fc = new THREE.Color(); for (let i = 0; i < NF * PF; i++) fire.setColorAt(i, fc.set(fw[Math.floor(i / PF)].col).multiplyScalar(3.2));
  /* balloons tied to the two lamp posts by the steps */
  const balloons = [-1, 1].map(s => { const b = grp({ p: [s * 5.3, 1.05, 2.2], to: g }), R = rng(31 + s);
    [0x14833f, 0xf9c31d, 0xfdfbf2, 0x14833f, 0xf9c31d].forEach((c, i) => { const a = i / 5 * TAU + R(), rad = .26 + R() * .2, top = [s * (.62 + R() * .25) + Math.cos(a) * rad, .78 + i * .19 + R() * .14, Math.sin(a) * rad * .8 + .3];
      const m = mat(c, { r: .22, phys: { clearcoat: 1, clearcoatRoughness: .12 } });
      sph(.27, m, { p: top, s: [1, 1.2, 1], to: b }, 20, 14); cone(.035, .06, m, { p: [top[0], top[1] - .345, top[2]], to: b, cast: false }, 8);
      b.add(bar([0, 0, 0], [top[0], top[1] - .37, top[2]], .004, mat(0xf4f1e6, { r: .8, t: 0 }), { sg: 4, cast: false })); });
    return b; });
  /* confetti */
  const NC = 130, CR = rng(5), cf = Array.from({ length: NC }, () => [CR(), CR(), CR(), CR()]);
  const conf = instDyn(new THREE.PlaneGeometry(.14, .09), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), NC); g.add(conf);
  for (let i = 0; i < NC; i++) conf.setColorAt(i, fc.set(i % 3 ? (i % 3 === 1 ? 0xf9c31d : 0x2fd070) : 0xffffff));

  const TOSS = 7.45, CATCH = 9.95, CUT = 8.0;
  const hp = v3(), hq = new THREE.Quaternion(), hs = v3(), p0 = v3();
  return {
    id: 'grad', dur: 13.6, clock: clock(.5, [3.45, 1.25], [8.0, 1.32], [13.6, 1.35]), group: g, allDone: true, week: 8,
    label: 'GRADUATION DAY', line: 'Seven weeks done. One Wildcat, ready to teach with AI.',
    wipe: 'GRADUATION DAY', wipeSub: 'SEVEN WEEKS LATER',
    env: ENV({ sky: [0x18245e, 0xff9a62, 0x4f7a55], stars: .55, sun: [0xffb070, .1, .07, -.99], fog: [0x7a5f7c, 70, 330], hemi: [0x8fa0ff, 0x463c34, .4], key: [0xffc090, 1.45, -.5, .5, .7], rim: [0xffa868, 1.2, .35, .4, -.85], env: .2, shadow: 16, center: [0, 0, 3], bloom: .3 }),
    update(t, f) {
      S.wave(t);
      S.clouds.forEach((c, i) => { c.position.x = [-22, 16, 40, -48, 2][i] + 6 + t * (.4 + i * .1); });
      const open = ss(t, .3, .95) * (1 - ss(t, 3.2, 4.2) * .75);   /* the doors swing open as the wipe clears, so the lobby is seen behind him */
      S.doors.forEach(d => { d.rotation.y = d.userData.s * open * 1.5; });
      const wide = ss(t, CUT - .01, CUT);
      /* the Wildcat: out the doors, diploma high, cap in the air */
      const carry = { to: [-.62, 1.5, .5], pole: [-1, -.7, -.2], thumb: [.2, 1, .1], curl: 1 };
      const w = stroll(t, .7, 3.5, [0, 0, -4.4], SPOT, { stride: 1.3, amp: 1.1 });
      w.pos[1] = S.groundY(w.pos[2]); w.armR = carry; w.jaw = .8; w.mood = -.9; w.head = [-.06, Math.sin(t * 1.6) * .12, 0];
      const up = ARM.up(-1);
      const raise = { ...stand(t), pos: SPOT, face: 0, armR: { ...up, to: [up.to[0], up.to[1] + Math.sin(t * 6) * .05, up.to[2]] }, armL: mix({ armL: ARM.hip(1) }, { armL: ARM.cheer(1, t) }, ss(t, 5.05, 5.5)).armL, jaw: .95, mood: -1, head: [-.12, 0, Math.sin(t * 3) * .05], bob: Math.sin(t * 6) * .012 };
      const crouch = ss(t, 6.95, 7.3) * (1 - ss(t, 7.36, 7.5));
      const air = clamp((t - 7.4) / .62), jy = t > 7.4 && t < 8.02 ? Math.sin(air * PI) * .75 : 0;
      const J = jump(t, 8.06, { period: .66, h: .3, k: 1 - ss(t, 8.95, 9.35) });
      const toss = { ...stand(t), pos: [SPOT[0], jy + J.y, SPOT[2]], face: 0, bob: -crouch * .155 + J.bob, armR: up, armL: { to: [.95, 2.62, .1], pole: [1, -.3, -.4], thumb: [-1, 0, .2], curl: t > TOSS && t < CATCH - .15 ? 0 : .9 }, jaw: 1, mood: -1, head: [-.2 * (1 - ss(t, 9.3, 9.9)), 0, 0], legL: [.78 * crouch + jy * .5 + J.legL[0], 1.56 * crouch + jy * .9 + J.legL[1], -.78 * crouch + J.legL[2], .1], legR: [.78 * crouch + jy * .5 + J.legL[0], 1.56 * crouch + jy * .9 + J.legL[1], -.78 * crouch + J.legL[2], .1] };
      const proud = { ...stand(t), pos: SPOT, face: 0, armR: up, armL: ARM.thumbsUp(1), jaw: .9, mood: -.9, head: [-.04, 0, Math.sin(t * 2.6) * .05], bob: Math.sin(t * 5) * .01 };
      let p = mix(w, raise, ss(t, 3.3, 3.75)); p.pos = t < 3.5 ? w.pos : SPOT; p.face = 0;
      if (t > 6.9) { const k = ss(t, 6.9, 7.15); p = mix(raise, toss, k); p.pos = toss.pos; p.face = 0; }
      if (t > CATCH + .1) { const k = ss(t, CATCH + .1, CATCH + .55); p = mix(toss, proud, k); p.pos = SPOT; p.face = 0; }
      const flying = t > TOSS && t < CATCH;
      cat.wear(['gradcap']); cat.pose({ ...p, t });
      cat.hold('R', dip);
      /* the cap goes up, spins, and lands right back on the Wildcat's head */
      const gc = cat.acc.gradcap; gc.getWorldPosition(hp); gc.getWorldQuaternion(hq); gc.getWorldScale(hs);
      if (flying) { const k = (t - TOSS) / (CATCH - TOSS); if (k < .02) p0.copy(hp); cap.visible = true; gc.visible = false;
        cap.position.set(lerp(p0.x, hp.x, k) + Math.sin(k * PI) * .5, lerp(p0.y, hp.y, k) + 4 * 3.3 * k * (1 - k), lerp(p0.z, hp.z, k) - Math.sin(k * PI) * .6);
        cap.quaternion.copy(hq); cap.rotateX(eIO(k) * TAU * 3); cap.rotateY(k * TAU * 2); cap.scale.copy(hs);
      } else cap.visible = false;
      /* badges fly out of the doors and hang in an arc */
      badges.forEach((b, i) => { const t0 = 3.9 + i * .3, k = seg(t, t0, t0 + .95), e = eOut(k), q = arcPos(i, wide);
        b.visible = k > 0; if (!b.visible) return;
        const sx = 0, sy = 2.6, sz = -3.0;
        b.position.set(lerp(sx, q[0], e) + Math.sin(k * PI) * (i - 3) * .25, lerp(sy, q[1], e) + Math.sin(k * PI) * 1.6 + Math.sin(t * 2.2 + i) * .06 * e, lerp(sz, q[2], e));
        b.rotation.set(0, (1 - e) * TAU * 2 + Math.sin(t * 1.7 + i * .9) * .22 * e, Math.sin(t * 1.3 + i) * .06);
        b.scale.setScalar(lerp(.3, 1, e) * (1 + .28 * Math.sin(clamp((t - t0 - .9) * 5, 0, PI)))); });
      balloons.forEach((b, i) => b.rotation.set(Math.sin(t * .8 + i) * .04, 0, Math.sin(t * 1.1 + i * 2) * .05));
      /* bunting flutter */
      bunt.upd((i, d) => { const l = Math.floor(i / NB), k = (i % NB + .5) / NB, q = flagPos(l, k); d.position.set(q[0], q[1], q[2]); d.rotation.set(Math.sin(t * 4 + i * 1.3) * .25, l < 2 ? 0 : PI / 2 * .9, Math.sin(t * 3 + i) * .12); });
      /* fireworks */
      fire.upd((i, d) => { const b = fw[Math.floor(i / PF)], q = fp[i], k = (t - b.t) / 1.55; if (k <= 0 || k >= 1) { d.scale.setScalar(.0001); return; }
        const r = eOut(k) * b.r * q[3]; d.position.set(b.c[0] + q[0] * r, b.c[1] + q[1] * r - k * k * 1.6, b.c[2] + q[2] * r); const w = .3 * Math.pow(1 - k, .6) * (1 + .4 * Math.sin(t * 30 + i)); d.lookAt(b.c[0], b.c[1] - k * k * 1.6, b.c[2]); d.scale.set(w, w, w * (1.2 + 5 * Math.pow(1 - k, 2))); });
      conf.upd((i, d) => { const c = cf[i], k = (t - 7.35) * (.42 + c[3] * .45); if (k < 0) { d.scale.setScalar(.001); return; } d.position.set(SPOT[0] + (c[0] - .5) * 8 + Math.sin(t * 2 + i) * .15, 5.4 - k * 2.0 + c[1] * 2.4, SPOT[2] + (c[2] - .5) * 5); d.rotation.set(t * 5 + i, t * 3 + i * 2, i); if (d.position.y < .05) d.scale.setScalar(.001); });
      /* camera */
      banner.position.y = t < CUT ? 4.6 : 5.3;      /* hung low for the close shots, raised above the badges for the wide finale (the change hides in the cut) */
      if (t < 3.45) { f.coat = path(t, [[.6, [1.8, 2.9, 1.17]], [1.6, [1.42, 2.47, .92]]]); f.pos = path(t, [[0, [1.9, 1.25, 10.6]], [3.45, [1.1, 1.2, 9.4]]]); f.look = path(t, [[0, [0, 2.1, -3]], [3.45, [0, 1.3, 4]]]); f.fov = 36; }
      else if (t < CUT) { f.coat = [1.39, 2.43, .91]; f.pos = path(t, [[3.45, [-1.7, 1.15, 10.3]], [7.0, [-.3, 1.25, 11.3]], [CUT, [0, 1.25, 11.4]]]); f.look = path(t, [[3.45, [0, 1.35, 4]], [5.2, [0, 1.75, 4]], [CUT, [0, 1.9, 4]]]); f.fov = 38; }
      else { /* the wide finale: a quick crane back that settles before the end card is up, then only a slow drift, so the card never slides across the school's signs */
        const k = eIO(seg(t, CUT, CUT + 1.6)), d = seg(t, CUT, 13.6);
        f.coat = [1.39, 2.43, .91];
        f.pos = [0, lerp(1.15, 1.0, k), lerp(14.6, 17.3, k) + d * .5]; f.look = [0, lerp(3.1, 4.55, k) + d * .1, 0]; f.fov = lerp(41.5, 45, k); }
      f.lower = 1 - ss(t, CUT - .45, CUT - .05);
      f.end = ss(t, CUT + .8, CUT + 1.5);
      f.bloom = .3;
    },
  };
}
