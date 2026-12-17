/* The start page's scene. It is not part of the film: the homepage start page ("Hey! Click me to start our journey") plays a
   short loop filmed from this scene (open the page with ?only=start), and a click on it starts the film.
   The Wildcat waits on the walk in front of the school at golden hour: doors open, lanterns on the steps, lights strung
   between the columns. Homey, collegiate, inviting.
   Everything here repeats exactly every LOOP seconds, so the loop closes without a jump: each rhythm is a whole number of
   beats per loop (n * W), and the Wildcat's own idle motion is told the loop length (pose({ loop })). */
import { THREE, C, mat, glow, box, rbox, cyl, sph, cone, torus, plane, grp, bar, tube, lathe, ctex, inst, instDyn, foliage, flowers, FONT_D, PI, TAU, rng, lerp, ss, clamp } from '../kit.js';
import { mix, ARM } from '../cat.js';
import { buildSchool } from './school.js';
import { ENV, clock } from './index.js';

export const LOOP = 10;
const W = TAU / LOOP;
/* 1 between a and b seconds of the loop (b may run past the loop's end and wrap round), easing in and out over e seconds */
const span = (t, a, b, e = .55) => { const u = (((t - a) % LOOP) + LOOP) % LOOP, len = b - a; return ss(u, 0, e) * (1 - ss(u, len - e, len)); };

export default function start({ cat }) {
  const Q = new URLSearchParams(location.search), num = (k, d) => (Q.get(k) ? Q.get(k).split(',').map(Number) : d);      /* ?spot= ?cam= ?look= ?fov= try another framing without a rebuild */
  const S = buildSchool({ evening: true }), g = S.g;
  S.doors.forEach(d => { d.rotation.y = d.userData.s * 1.32; });                 /* the doors stand open: the lit lobby is the invitation */
  const sp = num('spot', [.78, 5.3]), SPOT = [sp[0], 0, sp[1]];
  const CAM = num('cam', [-.42, .98, 9.55]), LOOK = num('look', [.02, 1.52, 4.6]), FOV = num('fov', [35])[0];
  const iron = mat(0x1d2024, { r: .45, m: .7, t: 'metal' }), R = rng(77);

  /* ---------- lights strung between the columns: warm bulbs on a sagging wire ---------- */
  const wire = mat(0x1a1c1f, { r: .7, t: 0 }), bulbs = [];
  const swag = (a, b, sag, n) => {
    const pts = Array.from({ length: 15 }, (_, i) => { const k = i / 14; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(k * PI) * sag, lerp(a[2], b[2], k)]; });
    g.add(tube(pts, .011, wire, { n: 28, rs: 5, cast: false }));
    for (let i = 0; i < n; i++) { const k = (i + .5) / n; bulbs.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(k * PI) * sag - .07, lerp(a[2], b[2], k)]); }
  };
  const CX = [-3.7, -1.75, 1.75, 3.7], zs = -1.36;
  swag([CX[0], 4.62, zs], [CX[1], 4.62, zs], .34, 6); swag([CX[1], 4.62, zs], [CX[2], 4.62, zs], .5, 10); swag([CX[2], 4.62, zs], [CX[3], 4.62, zs], .34, 6);
  /* and down both handrails to the foot of the steps */
  [-1, 1].forEach(s => swag([s * 3.1, 1.86, -1.3], [s * 3.1, 1.12, .62], .1, 7));
  const bulbM = glow(0xffd9a0, 3.4);
  const bulbI = instDyn(new THREE.SphereGeometry(.052, 10, 8), bulbM, bulbs.length); g.add(bulbI);
  g.add(inst(new THREE.CylinderGeometry(.02, .026, .05, 6), wire, bulbs.length, (i, d) => { d.position.set(bulbs[i][0], bulbs[i][1] + .062, bulbs[i][2]); }, { cast: false }));
  const bulbPh = bulbs.map(() => [R() * TAU, 2 + Math.floor(R() * 4)]);

  /* ---------- lanterns: an iron frame, glass, a candle and its flame ---------- */
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xfff1cf, roughness: .08, transmission: 0, transparent: true, opacity: .16, depthWrite: false, emissive: 0xffb45a, emissiveIntensity: .5 });
  const wax = mat(0xfff3d6, { r: .6, e: 0xffc878, ei: .55 }), flameM = glow(0xffc46a, 4.2), flames = [];
  const lantern = (x, y, z, k = 1, ry = 0) => {
    const l = grp({ p: [x, y, z], r: [0, ry, 0], s: k, to: g }), w = .2, h = .34;
    box(w + .05, .03, w + .05, iron, { p: [0, .015, 0], to: l }); box(w + .05, .03, w + .05, iron, { p: [0, h + .045, 0], to: l });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(.022, h, .022, iron, { p: [a * w / 2, h / 2 + .03, b * w / 2], to: l }));
    cone(.19, .13, iron, { p: [0, h + .125, 0], r: [0, PI / 4, 0], to: l }, 4); torus(.05, .009, iron, { p: [0, h + .235, 0], to: l, cast: false }, TAU, 14);
    box(w - .02, h - .01, w - .02, glass, { p: [0, h / 2 + .03, 0], to: l, cast: false });
    cyl(.05, .05, .17, wax, { p: [0, .115, 0], to: l, cast: false }, 12);
    const f = sph(.03, flameM, { p: [0, .245, 0], s: [1, 2.1, 1], to: l, cast: false }, 10, 8); flames.push([f, R() * TAU, k]);
    return l;
  };
  /* ---------- potted mums, a stack of books with an apple, a welcome board ---------- */
  const terra = mat(0xb9603a, { r: .85, t: 'concrete', ts: .5 });
  const mums = (x, y, z, k, cols, seed) => {
    const p = grp({ p: [x, y, z], s: k, to: g }), Rm = rng(seed);
    lathe([[.0, 0], [.17, 0], [.2, .04], [.26, .34], [.285, .36], [.285, .41], [.25, .41]], terra, { n: 20, to: p });
    p.add(foliage([[0, .52, 0, .25, .72], [.14, .47, .08, .16, .8], [-.13, .48, -.07, .16, .8]], 0x2f7f3f, { seed, density: 80, leaf: .07, floor: .4 }));
    const fl = []; for (let i = 0; i < 46; i++) { const a = Rm() * TAU, r = Math.sqrt(Rm()) * .27, top = .72 - r * r * 2.3; fl.push([Math.cos(a) * r, top + Rm() * .04, Math.sin(a) * r, 1.0 + Rm() * .5, cols[Math.floor(Rm() * cols.length)]]); }
    p.add(flowers(fl, { seed: seed + 1, ground: .45, cast: true }));
    return p;
  };
  const books = (x, y, z, ry) => {
    const b = grp({ p: [x, y, z], r: [0, ry, 0], to: g }); let h = 0;
    [[.34, .06, .25, 0x0e6b34, .1], [.31, .05, .23, 0x8a2b22, -.16], [.33, .055, .24, 0xe9b21c, .05], [.28, .045, .21, 0x24406e, -.3]].forEach(([w, t, d, c, a]) => {
      const k = grp({ p: [0, h + t / 2, 0], r: [0, a, 0], to: b }); rbox(w, t, d, .008, mat(c, { r: .6, t: 'fabric', ts: .3, tl: true }), { to: k }); box(w - .02, t - .016, d - .006, mat(0xf6efdc, { r: .9, t: 0 }), { p: [.012, 0, .006], to: k, cast: false }); h += t; });
    sph(.075, mat(0xc62f2a, { r: .28, phys: { clearcoat: .8, clearcoatRoughness: .2 } }), { p: [.02, h + .068, 0], s: [1, .92, 1], to: b }, 18, 14);
    cyl(.006, .008, .045, mat(0x5a3a1e, { r: .8, t: 0 }), { p: [.02, h + .15, 0], r: [0, 0, .25], to: b, cast: false }, 6);
    return b;
  };
  /* both sides of the steps: tall lantern, small lantern, mums in WU gold and white */
  [-1, 1].forEach(s => {
    lantern(s * 2.5, .2, .42, 1.45, s * .3); lantern(s * 2.95, .6, -.58, 1.05, -s * .2);
    mums(s * 3.02, .2, .38, 1.0, [0xffc425, 0xffd84f, 0xf6bd1c], 11 + s); mums(s * 2.38, .4, -.1, .82, [0xffffff, 0xfff6dc, 0xffe9a8], 15 + s);
    const cl = new THREE.PointLight(0xffb45a, 0, 4.2, 1.7); cl.position.set(s * 2.6, .75, .5); g.add(cl); flames.push([cl, R() * TAU, 0]);
  });
  books(2.02, .2, .44, -.5);
  /* the board: a chalk welcome on an A-frame at the foot of the steps */
  {
    const bd = grp({ p: [-1.42, 0, 1.75], r: [0, .34, 0], to: g }), wood = mat(0x8a5a2e, { r: .6, t: 'wood', ts: .5, tl: true });
    const tx = ctex(512, 720, (c, w, h) => {
      c.fillStyle = '#1b2622'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(235,240,230,${(.012 + R() * .03).toFixed(3)})`; c.beginPath(); c.ellipse(R() * w, R() * h, 30 + R() * 90, 8 + R() * 22, R() * PI, 0, TAU); c.fill(); }      /* wiped chalk dust */
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      const chalk = (txt, y, px, col, font = FONT_D) => { c.font = `${px}px ${font}`; c.fillStyle = col; c.fillText(txt, w / 2, y); };
      chalk('WELCOME', 118, 124, '#fdf6e3'); chalk('WILDCATS!', 232, 104, '#ffc425');
      c.strokeStyle = '#fdf6e3'; c.lineWidth = 7; c.beginPath(); c.moveTo(70, 300); c.quadraticCurveTo(w / 2, 318, w - 70, 300); c.stroke();
      /* a chalk paw */
      c.fillStyle = '#ffc425'; const e = (x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); };
      e(256, 452, 74, 60); e(166, 384, 30, 38, -.35); e(222, 330, 30, 40, -.1); e(290, 330, 30, 40, .1); e(346, 384, 30, 38, .35);
      chalk('YOUR JOURNEY', 566, 66, '#fdf6e3'); chalk('STARTS HERE', 644, 66, '#fdf6e3');
      /* chalk is never solid: rub tiny gaps into everything */
      c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 5200; i++) { c.fillStyle = `rgba(0,0,0,${(.25 + R() * .5).toFixed(2)})`; c.fillRect(R() * w, R() * h, 1 + R() * 2.2, 1 + R() * 2.2); }
      c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#1b2622'; c.fillRect(0, 0, w, h);
    });
    const slate = new THREE.MeshStandardMaterial({ map: tx, roughness: .92 });
    [1, -1].forEach(s => {
      const leaf = grp({ p: [0, 0, s * .27], r: [-s * .24, s > 0 ? 0 : PI, 0], to: bd });
      rbox(.74, 1.12, .035, .012, wood, { p: [0, .58, 0], to: leaf }); plane(.64, .9, s > 0 ? slate : mat(0x1b2622, { r: .92 }), { p: [0, .62, .019], to: leaf, cast: false });
    });
    bar([-.36, .5, .15], [-.36, .5, -.15], .006, iron, { to: bd, sg: 5, cast: false }); bar([.36, .5, .15], [.36, .5, -.15], .006, iron, { to: bd, sg: 5, cast: false });
  }
  /* ---------- a welcome mat at the top of the steps, and ivy starting up the two inner columns ---------- */
  box(1.9, .025, .8, mat(0x7a5a36, { r: 1, t: 'fabric', ts: .5 }), { p: [0, .812, -2.2], to: g, cast: false });
  box(1.66, .027, .58, mat(0x0e6b34, { r: 1, t: 'fabric', ts: .5 }), { p: [0, .813, -2.2], to: g, cast: false });
  /* ---------- ivy climbing the brick either side of the portico ---------- */
  const ivy = (x0, x1, z, top, seed) => {
    const Ri = rng(seed), lumps = [];
    for (let v = 0; v < 7; v++) { let x = lerp(x0, x1, (v + .5) / 7) + (Ri() - .5) * .25, y = .55, h = top * (.45 + Ri() * .55);
      while (y < h) { const r = lerp(.3, .13, y / top) * (.8 + Ri() * .5); lumps.push([x, y, 0, r, .9]); y += r * (.9 + Ri() * .5); x += (Ri() - .5) * .34; x = clamp(x, x0 - .1, x1 + .1); } }
    g.add(foliage(lumps, 0x2c7a3d, { seed, density: 46, leaf: .1, cast: false, p: [0, 0, z + .04], s: [1, 1, .3] }));      /* pressed flat against the wall */
  };
  ivy(-5.15, -4.5, -3.98, 5.4, 41); ivy(4.5, 5.15, -3.98, 5.0, 43); ivy(-4.36, -4.3, -3.3, 3.2, 45);
  /* the doorway spills its warm light out over the porch and the steps */
  const spill = new THREE.PointLight(0xffd29a, 5, 10, 1.6); spill.position.set(0, 2.5, -2.4); g.add(spill);
  /* ---------- motes: specks of warm light adrift in the evening air ---------- */
  const NM = 54, mote = Array.from({ length: NM }, () => [lerp(-4.2, 4.6, R()), lerp(.35, 3.9, R()), lerp(-1.2, 7.6, R()), R() * TAU, R() * TAU, R() * TAU, 1 + Math.floor(R() * 2), 1 + Math.floor(R() * 3), 2 + Math.floor(R() * 4), .6 + R() * .9]);
  const motes = instDyn(new THREE.SphereGeometry(.013, 6, 5), glow(0xffe2a8, 3.0, { add: true }), NM); g.add(motes);

  /* ---------- the Wildcat's turn: wave hello, thumbs up, "come on in" ---------- */
  const faceCam = Math.atan2(CAM[0] - SPOT[0], CAM[2] - SPOT[2]);
  const idle = t => ({ bob: Math.sin(t * 4 * W) * .008, lean: [Math.sin(t * 2 * W) * .012, Math.sin(t * W + 1) * .02, Math.sin(t * 2 * W + 2) * .012], head: [0, 0, 0], legL: [0, 0, 0, .05], legR: [0, 0, 0, .05] });
  const WV = 14 * W;                              /* his paw waves 14 times a loop */
  const waveArm = (s, t) => ({ to: [s * (1.16 + Math.sin(t * WV) * .2), 2.4 + Math.cos(t * WV) * .04, .1], pole: [s, -.6, -.2], thumb: [-s, .2, 0], curl: 0 });

  return {
    id: 'start', dur: LOOP * 2 + 1, clock: clock([LOOP * 2 + 1, 1]), group: g, track: false, loop: LOOP,
    /* golden hour; coat = the gain that brings his lit fur to the official gold in this light (measured on the picture) */
    env: ENV({ sky: [0x4d6fc4, 0xffb884, 0x5f8a58], sun: [0xffc890, .25, .16, -.95], fog: [0xe9b48e, 60, 300], hemi: [0xbccbff, 0x5c4838, .5],
      key: [0xffcf9a, 2.05, -.5, .4, .76], rim: [0xffb070, 1.55, .6, .36, -.72], env: .22, shadow: 9, center: [0, 0, 3.4], bloom: .36, dof: .62, coat: [.98, 1.66, .64] }),
    update(t, f) {
      S.wave(Math.sin(t * W) * 1.1);              /* the breeze leans the grass one way and back, so it too repeats */
      /* bulbs shimmer, candles flicker */
      bulbI.upd((i, d) => { const b = bulbs[i]; d.position.set(b[0], b[1], b[2]); d.scale.setScalar(1 + .07 * Math.sin(t * bulbPh[i][1] * W + bulbPh[i][0])); });
      flames.forEach(([o, ph, k]) => { const fl = 1 + .14 * Math.sin(t * 13 * W + ph) + .09 * Math.sin(t * 19 * W + ph * 2.3) + .05 * Math.sin(t * 29 * W + ph * .7);
        if (o.isLight) o.intensity = 3.4 * fl; else { o.scale.set(fl, 2.1 * (1 + (fl - 1) * 1.6), fl); o.position.x = Math.sin(t * 7 * W + ph) * .004; } });
      motes.upd((i, d) => { const m = mote[i]; d.position.set(m[0] + Math.sin(t * m[6] * W + m[3]) * .32, m[1] + Math.sin(t * m[7] * W + m[4]) * .22, m[2] + Math.cos(t * m[6] * W + m[5]) * .3); d.scale.setScalar(m[9] * (.55 + .45 * Math.sin(t * m[8] * W + m[3] * 2))); });

      cat.wear(['backpack']);
      const base = { ...idle(t), pos: SPOT, face: faceCam, look: [0, 0], armL: ARM.hip(1), armR: ARM.hip(-1), jaw: .5, mood: -.85, wag: 1.5, loop: LOOP };
      /* hello: a big wave, and he says the line as the loop begins (eight beats: Hey, click me to start our jour-ney) */
      const kW = span(t, 8.9, 12.75), talk = span(t, .2, 2.55, .12), flap = .5 - .5 * Math.cos((t - .2) / 2.35 * 8 * TAU);
      const wave = { ...base, lean: [0, .06, -.035], head: [-.02, -.09, .08], armL: waveArm(1, t), armR: ARM.hip(-1), jaw: lerp(.62, lerp(.22, .98, flap), talk), mood: -1 };
      /* a thumbs up, with a little bounce */
      const kT = span(t, 3.35, 5.85), bounce = Math.pow(Math.sin(clamp((t - 3.75) / 1.1) * PI * 2), 2) * span(t, 3.6, 5.0, .2);
      const thumbs = { ...base, bob: base.bob - bounce * .035, lean: [.02, -.1, 0], head: [.05 * bounce, .06, -.05], armL: ARM.thumbsUp(1), armR: ARM.hip(-1), jaw: .42, mood: -.8 };
      /* "come on in": an open paw toward the open doors, and a glance that way */
      const kP = span(t, 6.3, 8.65), glance = span(t, 6.7, 7.9, .35);
      const present = { ...base, lean: [0, -.12, -.02], head: [0, -.2 - .16 * glance, 0], look: [-.5 * glance, 0], armR: { to: [-1.42, 1.66, .4], pole: [-.5, -1, -.3], thumb: [-.3, .2, 1], curl: .05 }, armL: ARM.hip(1), jaw: .58, mood: -.9 };
      let p = mix(mix(mix(base, wave, kW), thumbs, kT), present, kP);
      p.pos = SPOT; p.face = faceCam; p.t = t; p.loop = LOOP; p.wag = 1.5;
      cat.pose(p);

      /* the camera breathes: a slow, small push and sway that also closes the loop */
      f.pos = [CAM[0] + Math.sin(t * W) * .05, CAM[1] + Math.sin(t * 2 * W + 1) * .012, CAM[2] + Math.cos(t * W) * .07];
      f.look = [LOOK[0] + Math.sin(t * W + .6) * .02, LOOK[1], LOOK[2]]; f.fov = FOV; f.drift = 0;
    },
  };
}
