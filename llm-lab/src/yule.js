/* Santa's Workshop look, part three: the finishing detail.
   Northern lights that move, a moon, Santa in his sleigh, a toy train round the tree, snowmen, lantern posts,
   wreaths and icicles on the walls, tracks in the snow, chimney smoke and a sparkle on the snow.
   Nothing here changes the lesson or the missions. */
import { THREE, mat, glow, mesh, grp, ctex, inst, instDyn, v3, clamp, PI, TAU } from './kit.js';
import { SPH, BOX, CONE, TOR, cylG, P, fuse, tubeG, giftG, elf, RED, GRN, GOLD, FUR, DK, WOOD, CREAM, WALKS, CABINS } from './northpole.js';
import { dotTex } from './detail.js';

const SNOW = 0xb4bdd2;   /* mid-tone on purpose: true white blooms and washes the view out */

/* ---------- northern lights: tall curtains of light behind the mountains that ripple and drift ---------- */
function aurora(group, G) {
  const u = { t: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide, fog: false, toneMapped: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float t; varying vec2 vUv;
      void main(){
        float x = vUv.x * 16.0, y = vUv.y;
        float n = sin(x * 1.3 + t * .21) + sin(x * 2.7 - t * .33 + 1.3) * .6 + sin(x * 6.1 + t * .8) * .25;
        float base = .2 + .07 * n;
        float rays = .5 + .5 * sin(vUv.x * 420.0 + sin(t * .45 + vUv.x * 31.0) * 2.5);
        rays = mix(.55, 1.0, rays * rays);
        float band = smoothstep(base - .035, base, y) * (1.0 - smoothstep(base, base + .58 + .12 * n, y));
        float swell = .55 + .45 * sin(x * .9 - t * .16);
        vec3 c = mix(vec3(.18, 1.0, .55), vec3(.55, .3, 1.0), smoothstep(base + .05, base + .5, y));
        float edge = smoothstep(0.0, .1, vUv.x) * smoothstep(1.0, .9, vUv.x);
        gl_FragColor = vec4(c * band * rays * swell * edge * .62, 1.0);
      }`,
  });
  [[430, 36, 180, PI * .55, PI * .9], [455, 50, 215, PI * 1.2, PI * .62]].forEach(([r, y0, h, a0, arc]) => {
    const g = new THREE.CylinderGeometry(r, r, h, 96, 1, true, a0, arc); const x = mesh(g, m, { p: [0, G + y0 + h / 2, 0], to: group, cast: false, recv: false }); x.userData.noAO = true; x.renderOrder = -4; x.frustumCulled = false;
  });
  return t => { u.t.value = t; };
}

/* ---------- the moon, low over the mountains, with a soft ring round it ---------- */
function moon(group, G) {
  const az = -2.05, el = .46, r = 470, p = v3(Math.sin(az) * Math.cos(el) * r, G + Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r);
  const tex = ctex(256, 256, (c, W) => {
    c.clearRect(0, 0, W, W); const h = W / 2;
    const halo = c.createRadialGradient(h, h, W * .16, h, h, h); halo.addColorStop(0, 'rgba(190,215,255,.42)'); halo.addColorStop(.35, 'rgba(150,185,255,.12)'); halo.addColorStop(1, 'rgba(150,185,255,0)'); c.fillStyle = halo; c.fillRect(0, 0, W, W);
    c.fillStyle = '#f4f1e4'; c.beginPath(); c.arc(h, h, W * .17, 0, TAU); c.fill();
    c.fillStyle = 'rgba(170,175,190,.5)'; [[-.05, -.04, .04], [.06, .03, .03], [-.02, .08, .024], [.08, -.07, .02], [-.09, .04, .018]].forEach(([x, y, rr]) => { c.beginPath(); c.arc(h + x * W, h + y * W, rr * W, 0, TAU); c.fill(); });
  });
  const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }); m.color.setScalar(1.25);
  const x = mesh(new THREE.PlaneGeometry(150, 150), m, { to: group, cast: false, recv: false }); x.position.copy(p); x.lookAt(0, G, 0); x.userData.noAO = true; x.renderOrder = -3;
}

/* ---------- Santa: about 2.1 tall, facing +z. Original low-poly figure in the same style as the elves ---------- */
function santa() {
  const g = grp(), up = grp({ p: [0, .62, 0], to: g }), skin = 0xeab892, W = 0xb2b9cc;
  fuse([
    /* coat and belly */
    P(SPH, RED, [0, .42, 0], [0, 0, 0], [.47, .5, .43]), P(cylG(.4, .5, .3, 16), RED, [0, .06, 0]), P(TOR, W, [0, -.08, 0], [PI / 2, 0, 0], [.5, .5, .34]),
    P(BOX, W, [0, .36, .415], [0, 0, 0], [.1, .78, .05]), P(cylG(.47, .47, .1, 18), DK, [0, .26, 0]), P(BOX, GOLD, [0, .26, .46], [0, 0, 0], [.17, .15, .04]), P(BOX, DK, [0, .26, .475], [0, 0, 0], [.09, .08, .03]),
    P(TOR, W, [0, .86, 0], [PI / 2, 0, 0], [.27, .27, .3]),
    /* head, beard, face */
    P(SPH, skin, [0, 1.1, 0], [0, 0, 0], .245), P(SPH, W, [0, .98, .13], [0, 0, 0], [.25, .26, .17]), P(SPH, W, [0, .84, .16], [0, 0, 0], [.17, .2, .12]), P(SPH, W, [.2, 1.04, .05], [0, 0, 0], [.1, .16, .14]), P(SPH, W, [-.2, 1.04, .05], [0, 0, 0], [.1, .16, .14]),
    P(SPH, W, [.075, 1.075, .225], [0, 0, .3], [.085, .04, .04]), P(SPH, W, [-.075, 1.075, .225], [0, 0, -.3], [.085, .04, .04]),
    P(SPH, 0xe08a78, [0, 1.12, .245], [0, 0, 0], .045), P(SPH, 0xe58f86, [.14, 1.12, .19], [0, 0, 0], [.045, .034, .03]), P(SPH, 0xe58f86, [-.14, 1.12, .19], [0, 0, 0], [.045, .034, .03]),
    P(SPH, DK, [.085, 1.18, .215], [0, 0, 0], .024), P(SPH, DK, [-.085, 1.18, .215], [0, 0, 0], .024), P(SPH, W, [.09, 1.235, .2], [0, 0, -.25], [.06, .018, .02]), P(SPH, W, [-.09, 1.235, .2], [0, 0, .25], [.06, .018, .02]),
    /* hat */
    P(TOR, W, [0, 1.29, -.01], [PI / 2 - .1, 0, 0], [.2, .2, .26]), P(CONE, RED, [.03, 1.5, -.05], [-.15, 0, -.28], [.21, .46, .21]), P(CONE, RED, [.17, 1.66, -.08], [-.1, 0, -1.15], [.1, .26, .1]), P(SPH, W, [.31, 1.6, -.1], [0, 0, 0], .07),
  ], { to: up });
  const arm = k => { const a = grp({ p: [k * .43, .72, 0], to: up }); fuse([P(cylG(.11, .095, .46, 10), RED, [0, -.23, 0]), P(TOR, W, [0, -.46, 0], [PI / 2, 0, 0], [.1, .1, .22]), P(SPH, DK, [0, -.56, 0], [0, 0, 0], [.095, .1, .095])], { to: a }); return a; };
  const leg = k => { const l = grp({ p: [k * .19, .62, 0], to: g }); fuse([P(cylG(.14, .12, .34, 10), RED, [0, -.17, 0]), P(TOR, W, [0, -.33, 0], [PI / 2, 0, 0], [.12, .12, .2]), P(cylG(.115, .12, .22, 10), DK, [0, -.47, 0]), P(SPH, DK, [0, -.57, .07], [0, 0, 0], [.125, .07, .2])], { to: l }); return l; };
  return { g, up, armL: arm(1), armR: arm(-1), legL: leg(1), legR: leg(-1) };
}

/* ---------- a snowman with a scarf, a carrot nose and a hat ---------- */
function snowman(i) {
  const scarf = i % 2 ? GRN : RED;
  return fuse([
    P(SPH, SNOW, [0, .5, 0], [0, 0, 0], [.62, .56, .62]), P(SPH, SNOW, [0, 1.22, 0], [0, 0, 0], [.45, .42, .45]), P(SPH, SNOW, [0, 1.8, 0], [0, 0, 0], .31),
    ...[.95, 1.2, 1.42].map(y => P(SPH, DK, [0, y, .44 - Math.abs(y - 1.2) * .25], [0, 0, 0], .045)),
    P(SPH, DK, [.11, 1.88, .27], [0, 0, 0], .038), P(SPH, DK, [-.11, 1.88, .27], [0, 0, 0], .038), P(CONE, 0xe8741c, [0, 1.8, .42], [PI / 2, 0, 0], [.05, .26, .05]),
    ...[-2, -1, 0, 1, 2].map(k => P(SPH, DK, [k * .055, 1.69 + Math.abs(k) * .016, .285 - Math.abs(k) * .012], [0, 0, 0], .02)),
    P(TOR, scarf, [0, 1.56, 0], [PI / 2, 0, 0], [.28, .28, .34]), P(BOX, scarf, [.2, 1.36, .26], [0, 0, .25], [.11, .42, .04]),
    P(cylG(.34, .34, .035, 16), DK, [0, 2.06, 0]), P(cylG(.22, .23, .32, 16), DK, [0, 2.23, 0]), P(cylG(.235, .235, .06, 16), scarf, [0, 2.11, 0]),
    P(tubeG([[.4, 1.3, 0], [.75, 1.5, .05], [1.02, 1.82, .08]], .022, 6), WOOD), P(tubeG([[.86, 1.62, .06], [1.0, 1.6, .16]], .016, 3), WOOD), P(tubeG([[-.4, 1.3, 0], [-.78, 1.42, .1], [-1.05, 1.36, .2]], .022, 6), WOOD), P(tubeG([[-.85, 1.4, .13], [-.95, 1.56, .14]], .016, 3), WOOD),
  ]);
}

/* ---------- a toy train that runs round the tree out front, with an elf riding the last wagon ---------- */
function train(group, G, c, R0) {
  const g = grp({ p: [c[0], G, c[1]], to: group }), brass = mat(GOLD, { r: .3, m: .7 });
  [-.2, .2].forEach(k => g.add(mesh(new THREE.TorusGeometry(R0 + k, .03, 6, 96), brass, { p: [0, .09, 0], r: [PI / 2, 0, 0], cast: false })));
  const NS = 56; g.add(inst(new THREE.BoxGeometry(.62, .05, .13), mat(0x5a3418, { r: .9 }), NS, (i, d) => { const a = i / NS * TAU; d.position.set(Math.cos(a) * R0, .05, Math.sin(a) * R0); d.rotation.y = -a; }, { cast: false }));
  const wheels = xs => xs.flatMap(x => [-1, 1].map(k => P(cylG(.11, .11, .05, 12), DK, [x, .2, k * .21], [PI / 2, 0, 0])));
  /* cars are built facing +x and set on the circle facing along it */
  const engine = fuse([
    P(BOX, DK, [0, .26, 0], [0, 0, 0], [1.05, .08, .36]), P(cylG(.2, .2, .62, 14), RED, [.14, .5, 0], [0, 0, PI / 2]), P(cylG(.21, .21, .05, 14), GOLD, [.4, .5, 0], [0, 0, PI / 2]), P(cylG(.21, .21, .05, 14), GOLD, [-.02, .5, 0], [0, 0, PI / 2]),
    P(BOX, GRN, [-.32, .58, 0], [0, 0, 0], [.34, .56, .4]), P(BOX, RED, [-.32, .89, 0], [0, 0, 0], [.42, .06, .46]), P(BOX, 0xffd27a, [-.32, .62, .205], [0, 0, 0], [.18, .2, .01]), P(BOX, 0xffd27a, [-.32, .62, -.205], [0, 0, 0], [.18, .2, .01]),
    P(cylG(.075, .055, .24, 10), DK, [.3, .8, 0]), P(cylG(.1, .075, .06, 10), GOLD, [.3, .94, 0]), P(SPH, GOLD, [.05, .73, 0], [0, 0, 0], [.07, .06, .07]),
    P(CONE, GOLD, [.62, .26, 0], [0, 0, -PI / 2], [.19, .22, .19]), P(SPH, 0xffe9a8, [.46, .5, 0], [0, 0, 0], [.03, .07, .07]),
    ...wheels([-.3, .05, .34]),
  ]);
  const wagon = i => fuse([
    P(BOX, DK, [0, .26, 0], [0, 0, 0], [.82, .07, .34]), P(BOX, [GRN, 0x3d8fe0, RED][i % 3], [0, .42, 0], [0, 0, 0], [.76, .26, .4]), P(BOX, GOLD, [0, .56, 0], [0, 0, 0], [.8, .04, .44]),
    ...(i === 2 ? [] : [...giftG(.26, .22, .24, i, [-.18, .55, 0]), ...giftG(.22, .2, .22, i + 2, [.16, .55, .03]), ...giftG(.18, .15, .18, i + 4, [-.02, .76, -.02])]),
    P(BOX, DK, [.47, .3, 0], [0, 0, 0], [.14, .04, .05]), ...wheels([-.24, .24]),
  ]);
  const cars = [engine, wagon(0), wagon(1), wagon(2)]; cars.forEach(x => g.add(x));
  /* the rider */
  const rider = elf(3); rider.g.scale.setScalar(.82); cars[3].add(rider.g); rider.g.position.set(-.1, .29, 0); rider.g.rotation.y = PI / 2;
  rider.legL.rotation.x = rider.legR.rotation.x = -1.45;
  /* smoke from the chimney */
  const NPF = 9, puff = instDyn(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xa9b2c8, transparent: true, opacity: .5, depthWrite: false }), NPF, { to: g }); puff.userData.noAO = true;
  const SP = TAU / 15, GAP = [0, 1.02, 1.9, 2.78];
  const place = (x, a) => { x.position.set(Math.cos(a) * R0, 0, Math.sin(a) * R0); x.rotation.y = PI / 2 - a; };
  return t => {
    const a0 = -t * SP;
    cars.forEach((x, i) => place(x, a0 + GAP[i] / R0));
    rider.armR.rotation.z = -2.5 + Math.sin(t * 7) * .3; rider.armL.rotation.x = -1.0; rider.up.rotation.z = Math.sin(t * 2.2) * .06;
    puff.upd((i, d) => { const age = (t * .55 + i / NPF) % 1, a = -(t - age / .55) * SP - .3 / R0; d.position.set(Math.cos(a) * R0, .98 + age * 1.5, Math.sin(a) * R0); d.scale.setScalar(.06 + age * .2); if (age > .9) d.scale.multiplyScalar((1 - age) * 10); });
  };
}

/* ---------- a lantern post with a warm light and a pool of it on the snow ---------- */
let poolT = null;
function lanterns(group, G, spots) {
  const post = [], lamp = [];
  spots.forEach(([x, z]) => { post.push([x, z]); lamp.push([x, z]); });
  const pg = fuse([
    P(cylG(.06, .09, 2.3, 8), 0x1d4a34, [0, 1.15, 0]), P(cylG(.14, .16, .12, 10), 0x1d4a34, [0, .06, 0]), P(BOX, 0x1d4a34, [.22, 2.26, 0], [0, 0, 0], [.5, .05, .05]), P(SPH, GOLD, [0, 2.34, 0], [0, 0, 0], .07),
    P(BOX, DK, [.4, 2.2, 0], [0, 0, 0], [.03, .1, .03]), P(cylG(.02, .15, .1, 4), DK, [.4, 2.13, 0], [0, PI / 4, 0]), P(BOX, DK, [.4, 1.78, 0], [0, 0, 0], [.2, .03, .2]),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => P(BOX, DK, [.4 + a * .09, 1.94, b * .09], [0, 0, 0], [.02, .3, .02])),
    P(SPH, SNOW, [.4, 2.19, 0], [0, 0, 0], [.17, .06, .17]), P(TOR, GRN, [0, 1.5, .08], [0, 0, 0], [.14, .14, .2]), P(SPH, RED, [0, 1.36, .12], [0, 0, 0], .045),
  ]).geometry;
  const posts = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), post.length), d = new THREE.Object3D();
  post.forEach(([x, z, ry], i) => { d.position.set(x, G, z); d.rotation.set(0, spots[i][2] || 0, 0); d.updateMatrix(); posts.setMatrixAt(i, d.matrix); }); posts.castShadow = true; group.add(posts);
  const flame = inst(new THREE.BoxGeometry(.15, .26, .15), new THREE.MeshBasicMaterial(), lamp.length, (i, dd) => { const ry = spots[i][2] || 0; dd.position.set(spots[i][0] + Math.cos(ry) * .4, G + 1.94, spots[i][1] - Math.sin(ry) * .4); dd.rotation.y = ry; return 0xffffff; }, { to: group, cast: false, recv: false }); flame.userData.noAO = true;
  if (!poolT) poolT = ctex(128, 128, (c, W) => { const gr = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); gr.addColorStop(0, 'rgba(255,190,110,.5)'); gr.addColorStop(.5, 'rgba(255,170,90,.16)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); c.clearRect(0, 0, W, W); c.fillStyle = gr; c.fillRect(0, 0, W, W); });
  const pgeo = new THREE.PlaneGeometry(1, 1); pgeo.rotateX(-PI / 2);
  const pools = inst(pgeo, new THREE.MeshBasicMaterial({ map: poolT, transparent: true, depthWrite: false, opacity: .5 }), lamp.length, (i, dd) => { const ry = spots[i][2] || 0; dd.position.set(spots[i][0] + Math.cos(ry) * .4, G + .03 + i * .0004, spots[i][1] - Math.sin(ry) * .4); dd.scale.set(5.5, 1, 5.5); }, { to: group, cast: false, recv: false }); pools.userData.noAO = true;
  const col = new THREE.Color();
  return t => { for (let i = 0; i < lamp.length; i++) { const f = 1.55 + .3 * Math.sin(t * 9 + i * 2.3) * Math.sin(t * 5.3 + i); flame.setColorAt(i, col.set(0xffbe6a).multiplyScalar(f)); } flame.instanceColor.needsUpdate = true; };
}

/* ---------- a wreath with berries and a bow ---------- */
export function wreath(s = 1) {
  const R = .42, list = [P(new THREE.TorusGeometry(R, .13, 8, 26), 0x17663c), P(new THREE.TorusGeometry(R, .1, 6, 26), 0x1f7d49, [0, 0, .05])];
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .26; if (Math.abs(a - PI * 1.5) < .5) continue; list.push(P(SPH, RED, [Math.cos(a) * (R + (i % 2 ? .05 : -.04)), Math.sin(a) * (R + (i % 2 ? .05 : -.04)), .15], [0, 0, 0], .045)); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .8; list.push(P(SPH, GOLD, [Math.cos(a) * R, Math.sin(a) * R, .16], [0, 0, 0], .035)); }
  list.push(P(CONE, RED, [.16, -R, .17], [0, 0, PI / 2], [.11, .3, .05]), P(CONE, RED, [-.16, -R, .17], [0, 0, -PI / 2], [.11, .3, .05]), P(SPH, RED, [0, -R, .19], [0, 0, 0], .06), P(BOX, RED, [.08, -R - .22, .16], [0, 0, .25], [.07, .32, .02]), P(BOX, RED, [-.08, -R - .22, .16], [0, 0, -.25], [.07, .32, .02]));
  const g = fuse(list); g.scale.setScalar(s); return g;
}

/* ---------- icicles along the front of a snow-capped wall top ---------- */
export function icicles(w, R) {
  const n = Math.floor(w / .13), ice = new THREE.MeshPhysicalMaterial({ color: 0x9cc8ee, roughness: .12, metalness: .1, transparent: true, opacity: .82, clearcoat: 1 });
  const g2 = new THREE.ConeGeometry(1, 1, 6); g2.rotateX(PI); g2.translate(0, -.5, 0);
  return inst(g2, ice, n, (i, d) => { const big = R() > .8, l = big ? .3 + R() * .3 : .07 + R() * .16; d.position.set(-w / 2 + (i + .5) * w / n + (R() - .5) * .04, 0, 0); d.scale.set(big ? .045 : .03, l, big ? .045 : .03); }, { cast: false });
}

/* ---------- everything in this file, set out round the workshop ---------- */
const WREATHS = { tokens: [[-.82, 2.6, .8]], attention: [[.3, 4.15, 1.05]], tower: [[-.4, 5.7, 1.2]], training: [[-6.7, 4.45, 1.05]] };
export function yule({ group, rooms, G, WALL, R, sleigh }) {
  const ups = [];
  ups.push(aurora(group, G)); moon(group, G);

  /* Santa stands in the sleigh, one mitten on the reins, waving */
  const s = santa(); s.g.position.set(sleigh[0] - .62, G + 1.38, sleigh[1]); s.g.rotation.y = PI / 2; s.g.scale.setScalar(1.12); group.add(s.g);
  ups.push(t => { const ho = Math.max(0, Math.sin(t * 5.5)) * (Math.sin(t * .7) > 0 ? 1 : 0); s.up.position.y = .62 + ho * .035; s.up.rotation.x = -.04 - ho * .04; s.armR.rotation.z = -2.45 + Math.sin(t * 4.2) * .38; s.armR.rotation.x = -.2; s.armL.rotation.x = -1.15; s.armL.rotation.z = .12; s.up.rotation.y = -.6 + Math.sin(t * .45) * .35; });

  /* snowmen: the one the elves are building out front, and friends around the yard */
  [[-7.5, 21.85, .5, 1.05], [-4.6, 20.4, -.2, .62], [37.5, 13.2, -.9, .95], [-36.5, 15.5, .9, 1], [12.5, -27.5, .2, 1.1]].forEach(([x, z, ry, sc], i) => { const m = snowman(i); m.position.set(x, G - .04, z); m.rotation.y = ry; m.scale.setScalar(sc); group.add(m); });

  ups.push(train(group, G, [0, 25], 3.7));

  ups.push(lanterns(group, G, [[-29.2, 6.45, 0], [-14.5, 6.45, PI], [0, 6.45, 0], [14.5, 6.45, PI], [29.2, 6.45, PI], [-14.5, -7.2, 0], [0, -7.6, PI], [14.5, -7.2, PI], [-33.5, -15.5, .6], [-21.5, -15.8, 2.4], [-3.2, 20.2, 1.2], [4.8, 29.2, -2], [36.2, 6.5, -1]]));

  /* wreaths on the back walls, icicles under their snow caps */
  rooms.forEach(r => {
    const wl = WALL[r.id], host = r.shell || r.group; if (!wl) return;
    (WREATHS[r.id] || []).forEach(([x, y, sc]) => { const w = wreath(sc); w.position.set(x, y, wl[1] + .2); host.add(w); });
    const ic = icicles(wl[2], R); ic.position.set(0, wl[0] + .135, wl[1] + .2); host.add(ic);
  });

  /* tracks in the snow where the elves walk: boot prints, and runner lines behind the sleds */
  const ftex = sled => { const t = ctex(256, 96, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(64,84,136,.5)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(20 + i * 64, H * .36, 13, 7, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(52 + i * 64, H * .64, 13, 7, 0, 0, TAU); c.fill(); } if (sled) { c.fillStyle = 'rgba(64,84,136,.34)'; c.fillRect(0, H * .1, W, 5); c.fillRect(0, H * .9 - 5, W, 5); } }); t.wrapS = THREE.RepeatWrapping; return t; };
  const ft = [ftex(false), ftex(true)];
  WALKS.forEach(([x0, z0, x1, z1, sled], i) => { const len = Math.hypot(x1 - x0, z1 - z0) + 1.4, t = ft[sled ? 1 : 0].clone(); t.repeat.set(len / 2.4, 1); t.needsUpdate = true; const p = mesh(new THREE.PlaneGeometry(len, sled ? .86 : .56), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), { p: [(x0 + x1) / 2, G + .02 + i * .0005, (z0 + z1) / 2], to: group, cast: false, recv: false }); p.rotation.set(-PI / 2, 0, -Math.atan2(z1 - z0, x1 - x0)); p.userData.noAO = true; });

  /* smoke curling from the cabin chimneys */
  const NPF = 9, puffs = instDyn(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0x8f99b4, transparent: true, opacity: .3, depthWrite: false }), CABINS.length * NPF, { to: group }); puffs.userData.noAO = true;
  const tops = CABINS.map(([x, z, ry, sc]) => { const k = sc * 1.5, c = Math.cos(ry), sn = Math.sin(ry), lx = 1.2 * k, lz = -.4 * k; return [x + lx * c + lz * sn, G + 4.5 * k, z - lx * sn + lz * c]; });
  ups.push(t => puffs.upd((i, d) => { const cb = tops[Math.floor(i / NPF)], age = (t * .16 + (i % NPF) / NPF + Math.floor(i / NPF) * .37) % 1; d.position.set(cb[0] + age * age * 5 + Math.sin(age * 7 + i) * .5, cb[1] + age * 9, cb[2] + Math.cos(age * 5 + i) * .5); d.scale.setScalar((.3 + age * 1.15) * Math.min(1, (1 - age) * 3)); }));

  /* a sparkle on the snow: two sets of glints that take turns */
  const glint = k => { const n = 700, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = R() * TAU, rr = 8 + Math.sqrt(R()) * 58; pos[i * 3] = Math.cos(a) * rr; pos[i * 3 + 1] = G + .1; pos[i * 3 + 2] = -5 + Math.sin(a) * rr * .8; } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: dotTex(), size: .2, color: 0xeaf2ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); pts.frustumCulled = false; pts.userData.noAO = true; group.add(pts); return pts; };
  const gl = [glint(0), glint(1), glint(2)];
  ups.push(t => gl.forEach((p, k) => { p.material.opacity = .85 * Math.pow(Math.max(0, Math.sin(t * 1.1 + k * TAU / 3)), 2); }));

  return t => { for (const f of ups) f(t); };
}
