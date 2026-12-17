/* Santa's Workshop look, part two: who lives there and where it is.
   Elves at work in every room and out on the snow, a reindeer team hitched to the big sleigh behind the
   workshop, and the North Pole around it: night sky with northern lights, mountains, pine forest, cabins.
   Characters are original low-poly figures. Each rigid piece is one fused mesh with painted vertices, so a
   whole elf costs five draw calls. Nothing here changes the lesson or the missions. */
import { THREE, mat, glow, mesh, grp, ctex, inst, v3, clamp, PI, TAU } from './kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { label } from './parts.js';

export const SPH = new THREE.SphereGeometry(1, 14, 10), BOX = new THREE.BoxGeometry(1, 1, 1), CONE = new THREE.ConeGeometry(1, 1, 12), TOR = new THREE.TorusGeometry(1, .25, 8, 18);
export const cylG = (rt, rb, h, s = 10) => new THREE.CylinderGeometry(rt, rb, h, s);
const VC = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78 });
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
/* one painted piece: a geometry moved into place and given a flat colour */
export function P(geo, color, p = [0, 0, 0], r = [0, 0, 0], s = 1) {
  const g = geo.clone(); _m.compose(v3(...p), _q.setFromEuler(_e.set(...r)), typeof s === 'number' ? v3(s, s, s) : v3(...s)); g.applyMatrix4(_m);
  _c.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
export const fuse = (list, o = {}) => mesh(mergeGeometries(list), VC, o);
export const tubeG = (pts, r, n = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v3(...p))), n, r, 5, false);

export const RED = 0xc8141f, GRN = 0x15934f, GOLD = 0xe0b040, FUR = 0xc4cbdc, DK = 0x2a1a12, WOOD = 0x7a4a26, CREAM = 0xb3a78e;
const SKIN = [0xf0c49a, 0xd29a6a, 0xa66d48, 0x7b4b2f, 0xe3b089];
const GIFTS = [[RED, GOLD], [GRN, RED], [GOLD, GRN], [0x3d8fe0, FUR], [FUR, RED]];
export const giftG = (w, h, d, i, p = [0, 0, 0]) => { const c = GIFTS[i % GIFTS.length]; return [P(BOX, c[0], [p[0], p[1] + h / 2, p[2]], [0, 0, 0], [w, h, d]), P(BOX, c[1], [p[0], p[1] + h / 2, p[2]], [0, 0, 0], [w + .012, h + .012, d * .18]), P(BOX, c[1], [p[0], p[1] + h / 2, p[2]], [0, 0, 0], [w * .18, h + .012, d + .012]), P(SPH, c[1], [p[0], p[1] + h + .03, p[2]], [0, 0, 0], [w * .16, .035, d * .16])]; };

/* ---------- an elf: about 1.45 tall with the hat, facing +z ---------- */
export function elf(i) {
  const tun = i % 2 ? RED : GRN, hat = i % 2 ? GRN : RED, skin = SKIN[i % SKIN.length], g = grp(), up = grp({ p: [0, .36, 0], to: g });
  fuse([
    P(cylG(.12, .21, .4, 12), tun, [0, .2, 0]), P(cylG(.2, .215, .05, 12), DK, [0, .1, 0]), P(BOX, GOLD, [0, .1, .205], [0, 0, 0], [.07, .06, .02]),
    P(TOR, FUR, [0, .4, 0], [PI / 2, 0, 0], .11),
    P(SPH, skin, [0, .56, 0], [0, 0, 0], .17), P(CONE, skin, [.175, .59, 0], [0, 0, -1.1], [.04, .16, .04]), P(CONE, skin, [-.175, .59, 0], [0, 0, 1.1], [.04, .16, .04]),
    P(SPH, 0xe89a86, [0, .545, .165], [0, 0, 0], .03), P(SPH, DK, [.06, .6, .152], [0, 0, 0], .019), P(SPH, DK, [-.06, .6, .152], [0, 0, 0], .019),
    P(SPH, 0xe58f86, [.1, .53, .125], [0, 0, 0], [.03, .022, .02]), P(SPH, 0xe58f86, [-.1, .53, .125], [0, 0, 0], [.03, .022, .02]),
    P(TOR, FUR, [0, .685, -.01], [PI / 2 - .12, 0, 0], .135), P(CONE, hat, [0, .88, -.05], [-.22, 0, 0], [.15, .4, .15]), P(SPH, FUR, [0, 1.07, -.095], [0, 0, 0], .046),
  ], { to: up });
  const arm = k => { const a = grp({ p: [k * .165, .36, 0], to: up }); fuse([P(cylG(.045, .04, .26, 8), tun, [0, -.13, 0]), P(SPH, skin, [0, -.29, 0], [0, 0, 0], .052)], { to: a }); return a; };
  const leg = k => { const l = grp({ p: [k * .09, .36, 0], to: g }); fuse([P(cylG(.058, .052, .16, 8), tun, [0, -.08, 0]), P(cylG(.052, .048, .15, 8), FUR, [0, -.235, 0]), P(SPH, hat, [0, -.33, .045], [0, 0, 0], [.068, .05, .12]), P(CONE, hat, [0, -.3, .17], [.9, 0, 0], [.03, .1, .03])], { to: l }); return l; };
  return { g, up, armL: arm(1), armR: arm(-1), legL: leg(1), legR: leg(-1), i };
}
/* a little workbench with a toy on it */
function bench(i) {
  const toys = [
    [P(BOX, RED, [-.1, .64, 0], [0, 0, 0], [.2, .12, .13]), P(BOX, 0x3d8fe0, [.1, .62, 0], [0, 0, 0], [.16, .09, .13]), P(cylG(.035, .035, .08, 8), DK, [-.14, .7, 0]), ...[-.15, -.04, .06, .15].map(x => P(cylG(.035, .035, .15, 10), GOLD, [x, .575, 0], [PI / 2, 0, 0]))],
    [P(SPH, 0x9a6a3c, [0, .66, 0], [0, 0, 0], [.09, .1, .08]), P(SPH, 0x9a6a3c, [0, .8, 0], [0, 0, 0], .07), P(SPH, 0x9a6a3c, [.05, .86, 0], [0, 0, 0], .028), P(SPH, 0x9a6a3c, [-.05, .86, 0], [0, 0, 0], .028), P(SPH, RED, [0, .73, .06], [0, 0, 0], .025)],
    [P(BOX, 0x3d8fe0, [0, .62, 0], [0, 0, 0], [.15, .15, .15]), P(BOX, GOLD, [.05, .76, .02], [0, .5, 0], [.12, .12, .12]), P(BOX, RED, [-.12, .6, .1], [0, .3, 0], [.1, .1, .1])],
  ];
  return fuse([P(BOX, WOOD, [0, .52, 0], [0, 0, 0], [.74, .05, .46]), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => P(BOX, 0x5a3418, [a * .32, .25, b * .18], [0, 0, 0], [.05, .5, .05])), ...toys[i % toys.length]]);
}

/* what each elf is doing; every job returns the function that moves it */
export const JOBS = {
  hammer(e, ph) {
    const b = bench(e.i); b.position.z = .47; e.g.add(b);
    fuse([P(cylG(.016, .016, .24, 6), WOOD, [0, -.38, 0]), P(cylG(.05, .05, .13, 10), 0x4a3020, [0, -.5, 0], [0, 0, PI / 2])], { to: e.armR });
    return t => { const a = Math.pow(.5 + .5 * Math.sin(t * 6.5 + ph), 2); e.armR.rotation.x = -2.25 + a * 1.1; e.armL.rotation.x = -1.0; e.armL.rotation.z = -.25; e.up.rotation.x = .1 + a * .07; e.up.position.y = .36 - a * .012; };
  },
  list(e, ph) {
    fuse([P(BOX, CREAM, [0, .3, .3], [-.55, 0, 0], [.26, .4, .012]), P(cylG(.022, .022, .3, 8), CREAM, [0, .46, .2], [0, 0, PI / 2]), P(cylG(.022, .022, .3, 8), CREAM, [0, .14, .4], [0, 0, PI / 2])], { to: e.up });
    return t => { e.armL.rotation.x = e.armR.rotation.x = -1.15; e.armL.rotation.z = -.3; e.armR.rotation.z = .3; e.up.rotation.y = Math.sin(t * .7 + ph) * .45; e.up.rotation.x = .1 + Math.sin(t * 1.9 + ph) * .05; e.legL.rotation.x = 0; };
  },
  sit(e, ph) {
    const wave = e.i % 2 === 0;
    return t => { e.legL.rotation.x = Math.sin(t * 3.6 + ph) * .4 - .15; e.legR.rotation.x = Math.sin(t * 3.6 + ph + PI) * .4 - .15; if (wave) { e.armR.rotation.z = -2.5 + Math.sin(t * 7 + ph) * .35; e.armL.rotation.z = .3; } else { e.armL.rotation.x = e.armR.rotation.x = -.9 + Math.sin(t * 3.6 + ph) * .25; } e.up.rotation.z = Math.sin(t * 1.8 + ph) * .06; };
  },
  /* pats snow onto a snowman */
  pat(e, ph) { return t => { const a = Math.sin(t * 5 + ph); e.armL.rotation.x = -1.35 + a * .35; e.armR.rotation.x = -1.35 - a * .35; e.up.rotation.x = .22 + Math.abs(a) * .05; e.up.rotation.y = Math.sin(t * .8 + ph) * .2; }; },
  /* throws his arms up and cheers */
  cheer(e, ph) { return t => { const a = Math.sin(t * 6 + ph); e.armL.rotation.z = 2.6 + a * .3; e.armR.rotation.z = -2.6 - a * .3; e.up.position.y = .36 + Math.max(0, a) * .09; e.legL.rotation.x = Math.max(0, a) * .3; e.legR.rotation.x = Math.max(0, -a) * .3; }; },
  /* walks back and forth between two points; carries a present or pulls a sled of them */
  walk(e, ph, o) {
    const [x0, z0, x1, z1] = o.path, len = Math.hypot(x1 - x0, z1 - z0), dur = len / 1.15, yaw = Math.atan2(x1 - x0, z1 - z0);
    if (o.sled) { const s = fuse([P(BOX, WOOD, [0, .12, 0], [0, 0, 0], [.5, .04, .8]), ...[-1, 1].map(k => P(BOX, RED, [k * .22, .04, .02], [0, 0, 0], [.04, .05, .95])), ...[-1, 1].map(k => P(CONE, RED, [k * .22, .09, .5], [.8, 0, 0], [.03, .14, .03])), ...giftG(.34, .26, .3, e.i, [0, .14, -.18]), ...giftG(.26, .2, .26, e.i + 2, [.04, .14, .2]), ...giftG(.2, .16, .2, e.i + 3, [-.02, .4, -.18]), P(cylG(.008, .008, .62, 4), CREAM, [0, .42, .78], [1.05, 0, 0])]); s.position.z = -1.25; e.g.add(s); }
    else fuse(giftG(.3, .24, .26, e.i + 1, [0, .2, .33]), { to: e.up });
    return t => {
      const u = ((t + ph * 3) / dur) % 2, f = u < 1 ? u : 2 - u, dir = u < 1 ? 1 : -1, edge = Math.min(u % 1, 1 - (u % 1)) * dur;   /* seconds from a turn */
      e.g.position.x = x0 + (x1 - x0) * f; e.g.position.z = z0 + (z1 - z0) * f;
      const turn = clamp(edge / .35), tgt = yaw + (dir > 0 ? 0 : PI); e.g.rotation.y = tgt + (1 - turn) * (u % 1 < .5 ? -PI / 2 : PI / 2);
      const s = Math.sin(t * 9 + ph); e.legL.rotation.x = s * .6; e.legR.rotation.x = -s * .6; e.up.position.y = .36 + Math.abs(s) * .03;
      if (o.sled) { e.armR.rotation.x = .55; e.armL.rotation.x = -s * .5; } else { e.armL.rotation.x = e.armR.rotation.x = -1.2; e.armL.rotation.z = -.2; e.armR.rotation.z = .2; }
    };
  },
};

/* ---------- elves: two on the floor of every room, one or two on its back wall, more out on the snow ---------- */
const CREW = {
  tokens: { floor: [['hammer', -3.4, 1.9, .35], ['list', .9, 1.75, -.15]], wall: [-5.1, 5.3] },
  galaxy: { floor: [['hammer', -4.4, 3.0, .5], ['list', 1.3, 3.3, 0]], wall: [] },
  attention: { floor: [['hammer', -4.5, 2.7, .4], ['list', -2.0, 3.2, .1]], wall: [4.9] },
  tower: { floor: [['hammer', -5.1, 2.7, .5], ['list', -1.0, 3.1, 0]], wall: [5.4] },
  training: { floor: [['hammer', -6.4, 2.3, .4], ['list', 5.8, 2.4, -.3]], wall: [-7.5, 7.3] },
};
export const WALKS = [[-27, 7.4, -16.5, 7.4, 1], [-13, 8.7, -1.5, 8.7, 0], [1.5, 7.4, 13, 7.4, 1], [15.5, 8.7, 27.5, 8.7, 0], [-33, -17.6, -24.5, -18.4, 0], [33, 9, 39, 2, 1]];
export function crew({ rooms, group, G, WALL, R }) {
  const ups = []; let n = 0;
  const add = (job, host, p, ry, o) => { const e = elf(n++); e.g.position.set(...p); e.g.rotation.y = ry; host.add(e.g); ups.push(JOBS[job](e, R() * TAU, o)); return e; };
  rooms.forEach(r => {
    const c = CREW[r.id], host = r.shell || r.group; if (!c) return;
    c.floor.forEach(([job, x, z, ry]) => add(job, host, [x, 0, z], ry));
    const wl = WALL[r.id]; if (wl) c.wall.forEach(x => add('sit', host, [x, wl[0] + .27 - .6, wl[1] + .34], 0));
  });
  /* out on the snow: sled pullers and present carriers along the front of the workshop, and two by the sleigh */
  WALKS.forEach(([x0, z0, x1, z1, sled]) => add('walk', group, [x0, G, z0], 0, { path: [x0, z0, x1, z1], sled }));
  add('list', group, [-30.6, G, -19.2], -2.2); add('hammer', group, [38.5, G, -9.5], -.9);
  /* two building the snowman out front, and two cheering the toy train on */
  add('pat', group, [-8.75, G, 21.9], 1.75); add('pat', group, [-6.6, G, 22.75], 2.9); add('cheer', group, [5.1, G, 24.2], -1.4); add('cheer', group, [-3.6, G, 29.6], 2.6);
  return t => ups.forEach(f => f(t));
}

/* ---------- a reindeer, facing +x, about 2.3 tall to the antler tips ---------- */
function reindeer(i, lead) {
  const coat = [0x8a5a36, 0x7a4c2c, 0x96673f][i % 3], pale = 0xc2a07a, bone = 0xcdb992, g = grp();
  fuse([
    P(SPH, coat, [0, 1.02, 0], [0, 0, 0], [.6, .33, .3]), P(SPH, coat, [.36, 1.05, 0], [0, 0, 0], [.3, .34, .29]), P(SPH, coat, [-.38, 1.02, 0], [0, 0, 0], [.3, .32, .29]), P(SPH, pale, [0, .9, 0], [0, 0, 0], [.5, .22, .24]), P(SPH, FUR, [-.68, 1.12, 0], [0, 0, 0], .075),
    ...[[.4, .15], [.4, -.15], [-.42, .15], [-.42, -.15]].flatMap(([x, z]) => [P(cylG(.075, .045, .8, 8), coat, [x, .48, z]), P(cylG(.052, .06, .1, 8), DK, [x, .05, z])]),
    P(TOR, RED, [.5, 1.2, 0], [0, PI / 2, .5], [.2, .2, .17]), ...[-1, 0, 1].map(k => P(SPH, GOLD, [.6, 1.05 + Math.abs(k) * .04, k * .1], [0, 0, 0], .035)),
  ], { to: g });
  const neck = grp({ p: [.5, 1.15, 0], to: g });
  const ant = k => [tubeG([[.3, .64, k * .07], [.26, .86, k * .16], [.16, 1.08, k * .3], [.02, 1.2, k * .42]], .022), tubeG([[.25, .9, k * .18], [.36, 1.02, k * .2], [.42, 1.16, k * .24]], .018), tubeG([[.15, 1.09, k * .31], [.22, 1.22, k * .36], [.2, 1.36, k * .44]], .016), tubeG([[.28, .72, k * .1], [.42, .78, k * .14], [.5, .9, k * .16]], .016)].map(x => P(x, bone));
  fuse([
    P(cylG(.11, .16, .56, 10), coat, [.15, .23, 0], [0, 0, -.6]), P(SPH, coat, [.36, .52, 0], [0, 0, 0], [.2, .155, .145]), P(cylG(.07, .095, .22, 10), pale, [.56, .47, 0], [0, 0, -PI / 2]),
    P(CONE, coat, [.27, .66, .15], [.5, 0, 0], [.04, .15, .025]), P(CONE, coat, [.27, .66, -.15], [-.5, 0, 0], [.04, .15, .025]), P(SPH, DK, [.44, .56, .115], [0, 0, 0], .022), P(SPH, DK, [.44, .56, -.115], [0, 0, 0], .022),
    ...(lead ? [] : [P(SPH, DK, [.675, .485, 0], [0, 0, 0], .05)]), ...ant(1), ...ant(-1),
  ], { to: neck });
  if (lead) { const nose = mesh(SPH, glow(0xff1a1a, 3), { p: [.675, .485, 0], s: [.06, .06, .06], to: neck, cast: false }); nose.userData.noAO = true; }
  g.scale.setScalar(1.15);
  return { g, neck };
}

/* ---------- the reindeer team hitched to the big sleigh, behind the workshop; a few more grazing ---------- */
export function herd({ group, G, R }) {
  const ups = [], X0 = -28.6, Z = -21.2;
  const sl = grp({ p: [X0, G, Z], to: group }), brass = mat(GOLD, { r: .3, m: .7 });
  fuse([
    P(BOX, RED, [0, .95, 0], [0, 0, 0], [2.5, .7, 1.4]), P(SPH, RED, [1.2, 1.22, 0], [0, 0, 0], [.5, .72, .7]), P(BOX, RED, [-1.2, 1.5, 0], [0, 0, 0], [.22, 1.15, 1.4]), P(BOX, GRN, [-.6, 1.32, 0], [0, 0, 0], [.9, .12, 1.2]),
    P(BOX, GOLD, [0, 1.3, .705], [0, 0, 0], [2.5, .05, .03]), P(BOX, GOLD, [0, 1.3, -.705], [0, 0, 0], [2.5, .05, .03]), P(BOX, GOLD, [0, .62, .705], [0, 0, 0], [2.5, .05, .03]), P(BOX, GOLD, [0, .62, -.705], [0, 0, 0], [2.5, .05, .03]),
    P(SPH, 0x7a4a26, [.25, 1.72, 0], [0, 0, 0], [.72, .78, .6]), P(TOR, CREAM, [.25, 2.38, 0], [PI / 2, 0, 0], .12),
    ...giftG(.42, .34, .4, 0, [.1, 2.2, .18]), ...giftG(.34, .3, .3, 1, [.52, 2.1, -.2]), ...giftG(.3, .26, .3, 3, [-.14, 2.14, -.22]),
  ], { to: sl });
  [-1, 1].forEach(k => {
    const z = k * .62; sl.add(mesh(tubeG([[-1.45, .62, z], [-1.5, .22, z], [-1.25, .06, z], [1.2, .06, z], [1.75, .16, z], [2.05, .5, z], [1.98, .92, z], [1.72, 1.0, z]], .05), brass));
    [-.8, .7].forEach(x => sl.add(mesh(cylG(.035, .035, .56, 8), brass, { p: [x, .33, z] })));
  });
  /* three pairs and the leader with the red nose */
  const spots = [[4.6, .85], [4.6, -.85], [7.5, .85], [7.5, -.85], [10.4, .85], [10.4, -.85], [13.4, 0]];
  spots.forEach(([dx, dz], i) => { const d = reindeer(i, i === 6); d.g.position.set(X0 + dx, G, Z + dz); group.add(d.g); const ph = R() * TAU; ups.push(t => { d.neck.rotation.z = Math.sin(t * 1.1 + ph) * .09 + Math.max(0, Math.sin(t * .37 + ph) - .8) * 1.2; d.neck.rotation.y = Math.sin(t * .5 + ph) * .25; }); });
  const rein = mat(0x8a0f16, { r: .7 });
  [-1, 1].forEach(k => group.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[1.9, 1.25], [4.6, 1.42], [7.5, 1.42], [10.4, 1.42], [13.6, 1.38]].map(([x, y], j) => v3(X0 + x, G + y, Z + k * (j === 4 ? .05 : j === 0 ? .4 : .5)))), 40, .022, 5, false), rein, { cast: false })));
  for (let x = 3; x < 13; x += 1.25) group.add(mesh(SPH, brass, { p: [X0 + x, G + 1.36, Z + .5], s: [.05, .05, .05], cast: false }), mesh(SPH, brass, { p: [X0 + x, G + 1.36, Z - .5], s: [.05, .05, .05], cast: false }));
  /* grazing on the far side */
  [[23, -22.5, 2.4], [27, -25, .6], [20.5, -26, -2.2], [-41, -14, .9]].forEach(([x, z, ry], i) => { const d = reindeer(i + 1, false); d.g.position.set(x, G, z); d.g.rotation.y = ry; group.add(d.g); const ph = R() * TAU; ups.push(t => { const gz = .5 + .5 * Math.sin(t * .45 + ph); d.neck.rotation.z = -1.25 * gz * gz - .05 + Math.sin(t * 5 + ph) * .03 * gz; }); });
  /* the pole itself */
  const pole = grp({ p: [-13.2, G, -24.4], to: group });
  const ptex = ctex(64, 64, (c, W, H) => { c.fillStyle = '#d9dde8'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8101f'; for (let i = -2; i < 4; i++) { c.beginPath(); c.moveTo(i * W / 2, 0); c.lineTo(i * W / 2 + W / 4, 0); c.lineTo(i * W / 2 + W / 4 + W, H); c.lineTo(i * W / 2 + W, H); c.fill(); } }); ptex.wrapS = ptex.wrapT = THREE.RepeatWrapping; ptex.repeat.set(2, 5);
  pole.add(mesh(cylG(.2, .2, 4.2, 16), new THREE.MeshPhysicalMaterial({ map: ptex, roughness: .3, clearcoat: .7 }), { p: [0, 2.1, 0] }), mesh(SPH, brass, { p: [0, 4.45, 0], s: [.34, .34, .34] }));
  pole.add(mesh(new THREE.BoxGeometry(2.7, .72, .1), mat(RED, { r: .5 }), { p: [0, 3.3, .22] }));
  const pl = label('NORTH POLE', { h: .42, weight: 700, color: '#fff6e6', px: 96 }); pl.position.set(0, 3.3, .28); pole.add(pl);
  pole.rotation.y = .5;
  return t => ups.forEach(f => f(t));
}

export const CABINS = [[-56, -26, .5, 1], [50, -34, -.6, 1.15], [-22, -46, .15, 1], [30, -47, -.2, .9], [62, 2, -1.2, 1]];
/* ---------- the North Pole around the workshop: sky with northern lights, mountains, forest, cabins ---------- */
export function landscape({ group, G, R }) {
  const sky = ctex(2048, 1024, (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H * .52); g.addColorStop(0, '#040818'); g.addColorStop(.55, '#0a1838'); g.addColorStop(1, '#16406a'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#0a1634'; c.fillRect(0, H * .52, W, H * .48);
    for (let i = 0; i < 1500; i++) { const y = Math.pow(R(), 1.4) * H * .5, s = R(); c.fillStyle = `rgba(${220 + R() * 35 | 0},${230 + R() * 25 | 0},255,${.35 + s * .65})`; c.fillRect(R() * W, y, s > .93 ? 2.4 : 1.3, s > .93 ? 2.4 : 1.3); }
    /* northern lights: curtains of thin vertical strokes that follow slow waves */
    c.globalCompositeOperation = 'lighter';
    [[.37, 170, 110, 255, .1], [.42, 90, 255, 200, .14], [.455, 60, 255, 170, .18]].forEach(([v, r, gg, b, al], k) => {
      for (let x = 0; x < W; x += 3) { const u = x / W * TAU, y = H * (v + .022 * Math.sin(u * 2 + k) + .014 * Math.sin(u * 5 + k * 2.1)), hgt = H * (.07 + .035 * Math.sin(u * 3 + k * 1.3) + .02 * Math.sin(u * 9.1)), a = al * (.45 + .55 * Math.pow(.5 + .5 * Math.sin(u * 4 + k * .7), 2)) * (.7 + .3 * Math.sin(u * 37));
        const gr = c.createLinearGradient(0, y - hgt, 0, y + hgt * .5); gr.addColorStop(0, `rgba(${r},${gg},${b},0)`); gr.addColorStop(.72, `rgba(${r},${gg},${b},${a})`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`); c.fillStyle = gr; c.fillRect(x, y - hgt, 3, hgt * 1.5); }
    });
    c.globalCompositeOperation = 'source-over';
  });
  const dome = mesh(new THREE.SphereGeometry(520, 48, 24), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, depthWrite: false, fog: false }), { p: [0, G - 6, 0], to: group, cast: false, recv: false }); dome.userData.noAO = true; dome.renderOrder = -5;

  /* mountains on the horizon, with snow on the peaks */
  const rock = new THREE.MeshStandardMaterial({ color: 0x4c5b82, roughness: .95, flatShading: true }), cap = new THREE.MeshStandardMaterial({ color: 0xb4bdd2, roughness: .95, flatShading: true }), snow = mat(0xb4bdd2, { r: .95 }), NM = 54, mt = [];
  for (let i = 0; i < NM; i++) { const a = i / NM * TAU + R() * .08, rr = 250 + R() * 70, h = 30 + R() * 46, w = 34 + R() * 34; mt.push([Math.cos(a) * rr, Math.sin(a) * rr, w, h, R() * PI]); }
  const mg = new THREE.ConeGeometry(1, 1, 7);
  inst(mg, rock, NM, (i, d) => { const [x, z, w, h, ry] = mt[i]; d.position.set(x, G + h / 2 - 2, z); d.scale.set(w, h, w); d.rotation.y = ry; }, { to: group, cast: false, recv: false });
  inst(mg, cap, NM, (i, d) => { const [x, z, w, h, ry] = mt[i]; d.position.set(x, G + h * .78 - 2, z); d.scale.set(w * .47, h * .45, w * .47); d.rotation.y = ry; }, { to: group, cast: false, recv: false });
  /* rolling snow hills between the workshop and the mountains */
  const hills = []; for (let i = 0; i < 30; i++) { const a = R() * TAU, rr = 88 + R() * 70; hills.push([Math.cos(a) * rr, Math.sin(a) * rr, 26 + R() * 34, 4 + R() * 9, 20 + R() * 30]); }
  inst(new THREE.SphereGeometry(1, 24, 12), snow, hills.length, (i, d) => { const [x, z, sx, sy, sz] = hills[i]; d.position.set(x, G - sy * .2, z); d.scale.set(sx, sy, sz); d.rotation.y = R() * PI; }, { to: group, cast: false });

  /* pine forest: kept clear of the front, where the room cameras stand */
  const pines = []; let guard = 0;
  while (pines.length < 120 && guard++ < 4000) { const a = R() * TAU, rr = 50 + R() * 85, x = Math.cos(a) * rr, z = -5 + Math.sin(a) * rr; if (z > 9 && Math.abs(x) < 56 && z < 60) continue; pines.push([x, z, 4.5 + R() * 6]); }
  const pine = mat(0x14553a, { r: .95 }), trunk = mat(0x3d2414, { r: .9 });
  inst(new THREE.CylinderGeometry(.12, .16, 1, 6), trunk, pines.length, (i, d) => { const [x, z, h] = pines[i]; d.position.set(x, G + h * .1, z); d.scale.set(h * .2, h * .2, h * .2); }, { to: group, cast: false });
  [[.36, .5, .34, 0], [.27, .44, .58, 0], [.18, .38, .8, 0], [.25, .3, .42, 1], [.18, .26, .66, 1], [.11, .24, .88, 1]].forEach(([r, hh, y, sn]) => inst(new THREE.ConeGeometry(1, 1, 8), sn ? snow : pine, pines.length, (i, d) => { const [x, z, h] = pines[i]; d.position.set(x, G + h * (y + (sn ? .045 : 0)), z); d.scale.set(h * r, h * hh, h * r); }, { to: group, cast: false, recv: false }));

  /* cabins with lit windows */
  const lit = glow(0xffc46a, 1.7), logm = mat(0x5a3418, { r: .9 });
  CABINS.forEach(([x, z, ry, s]) => {
    const c = grp({ p: [x, G, z], to: group }); c.rotation.y = ry; c.scale.setScalar(s * 1.5);
    fuse([P(BOX, 0x6a3e1e, [0, 1.1, 0], [0, 0, 0], [4.2, 2.2, 3]), P(cylG(2.05, 2.05, 4.5, 3), 0xb4bdd2, [0, 2.9, 0], [-PI / 2, 0, PI / 2], [1, 1, .72]), P(BOX, 0x4a2a14, [1.2, 3.6, -.4], [0, 0, 0], [.5, 1.3, .5]), P(BOX, 0xb4bdd2, [1.2, 4.3, -.4], [0, 0, 0], [.62, .14, .62]), P(BOX, RED, [-.9, .85, 1.52], [0, 0, 0], [.8, 1.7, .06])], { to: c });
    [[.8, 1.25, 1.52], [2.12, 1.25, .3]].forEach((p, k) => { const w = mesh(BOX, lit, { p, s: k ? [.06, .8, .9] : [.9, .8, .06], to: c, cast: false }); w.userData.noAO = true; });
    c.add(mesh(BOX, logm, { p: [0, .05, 0], s: [4.4, .1, 3.2], cast: false }));
  });
}
