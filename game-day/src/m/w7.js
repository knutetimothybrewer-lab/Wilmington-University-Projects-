/* Week 7, CAPSTONE: "The summit". He comes up the last of the ridge at sunrise with the WU flag on his shoulder, lifts it, and drives
   it into a crack in the summit rock (slow motion on the blow); roars with a fist up while his teammates and the coach come up the
   trail behind him; Week 1's sprint in the rain plays beside him in a split screen; the WEEK 7 stamp lands; he lets go, turns from
   the flag and points straight at you (they all do) as "Click here to see your journey" comes up; then the camera climbs back off the
   summit until the whole trail he came up is below: the pull-up rig in the pines, the boxing club, the pool hall, the old gym, the track.
   The pole's path is set first (carried on his shoulder, raised upright beside his head, thrust down, then standing in the rock)
   and the left paw is placed exactly on it at one fixed point of the pole the whole time, so the flag never jumps or slides. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, v3, mat, glow, mesh, sph, cyl, box, plane, grp, bar, rng, key } from '../kit.js';
import { lockArm, lockBlend, torsoPoint, torsoDir, footW, monoRamp } from './rig.js';
import { burst, hr } from '../fx.js';
import { flagTex, textTex, GOLD } from './common.js';
import { crewArrive, crewAt } from './crew.js';
import { STATS } from './buddy.js';
import { walk, STRIDE } from '../../../wildcat-3d/src/wildcat.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const S = .6, GP = 1.0;                 /* the paw holds the pole 1 m up from its foot */
const SUN = [.25, .12, 1], WIND = new THREE.Vector3(-1, 0, .15).normalize();
const PLANT = 1.825, LET_GO = 4.75, POINT = 5.4;

/* value noise and fbm for the rock */
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v) * 2 - 1; };
const fbm = (x, y, o = 5) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * vn(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 3.7; a *= .5; } return s; };
/* crags: ridged noise (sharp crests and gullies a few metres across, finer cracks on them) for the rock below the summit */
const rid = (x, y) => { const v = 1 - Math.abs(vn(x, y)); return v * v; };
const crag = (x, z) => { let s = 0, a = 1, f = .16; for (let i = 0; i < 4; i++) { s += a * rid(x * f + i * 7.3, z * f - i * 3.1); a *= .48; f *= 2.13; } return s; };
/* the same in 3D for the cliff walls, stretched up and down so it reads as fissures and buttresses */
const vn3 = (x, y, z) => .5 * (vn(x + y * .73, z - y * .51) + vn(z * 1.13 + y * .37 + 5.1, x * .91 - y * .83 + 2.3));
const crag3 = (x, y, z) => { let s = 0, a = 1, f = .2; for (let i = 0; i < 4; i++) { const v = 1 - Math.abs(vn3(x * f + i * 7.3, y * f * .45, z * f - i * 3.1)); s += a * v * v; a *= .5; f *= 2.1; } return s; };
/* the mountain: a nearly flat summit cap, the ridge he climbs coming up from +Z, steep rock falling away everywhere else */
const crest = z => -.2 * z - .012 * z * z;
/* flat ground cut into the ridge below the summit for the training spots he passed on the way up: [x, z, radius] */
const PADS = [[2.7, 7.2, 2.6], [-3.7, 14.2, 3.3], [4.8, 22, 4.4], [-4.9, 30, 4.6], [3.0, 42, 9.8]];
function H(x, z) {
  const r = Math.hypot(x, z);
  let h = -.03 * r * r - Math.pow(Math.max(0, r - 1.25), 1.55) * 1.15, side = 1;
  if (z > 0) { const al = z, sx = x - .12 * Math.sin(z * .7), w = 1.1 + al * .28; h = Math.max(h, crest(al) - Math.pow(Math.max(0, Math.abs(sx) - .3) / w, 2) * 3 * (1 + al * .06)); side = ss(Math.abs(sx), .5 + w * .35, 1.2 + w * .9); }
  h += fbm(x * .55, z * .55, 4) * .35 * clamp((r - .9) / 2) + fbm(x * 2.6, z * 2.6, 3) * .03 + fbm(x * 9, z * 9, 2) * .006;
  /* below the summit the slopes break up into crags and ledges (cliff bands); the meadow along the crest stays gentle */
  const rough = ss(r, 5, 11) * (.1 + .9 * side);
  if (rough > 0) {
    h += (crag(x, z) - .75) * 2.6 * rough;
    const b = 1.7, tt = h / b, tf = tt - Math.floor(tt);
    h = lerp(h, (Math.floor(tt) + ss(tf, .3, .72)) * b, .55 * rough * side);
  }
  for (const [px, pz, R] of PADS) { const d = Math.hypot(x - px, z - pz); if (d < R * 1.7) h = lerp(h, crest(pz) - .45 + fbm(x * 3, z * 3, 2) * .02, 1 - ss(d, R, R * 1.7)); }
  return Math.max(h, -70);
}
function terrain(size, n, tuck, mat0, cz = 0, walls = false) {
  const geo = new THREE.PlaneGeometry(size, size, n, n); geo.rotateX(-PI / 2); geo.translate(0, 0, cz);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i); let y = H(x, z);
    if (tuck) y -= tuck(x, z);                                              /* tucked under a finer mesh where one lies over it */
    P.setY(i, y);
    const k = .5 + fbm(x * .3 + 9, z * .3, 3) * .5, ridge = ss(z, 2.5, 6) * (1 - ss(Math.abs(x), 22, 34)) * (1 - ss(z, 60, 75));
    const snow = ss(-y, 6, 9) * ss(fbm(x * .08, z * .08, 3), -.1, .3) * .9 * (1 - ridge);
    /* the ridge he came up is alpine meadow where it is flat enough, rock where it is steep */
    const sl = Math.abs(H(x + .4, z) - H(x - .4, z)) + Math.abs(H(x, z + .4) - H(x, z - .4)), grass = ridge * (1 - ss(sl, .75, 1.35)) * (.75 + .25 * k);
    const cr = Math.hypot(x, z) > 4 ? crag(x, z) : .75, gully = ss(cr, .55, .2), crestK = ss(cr, .95, 1.35), band = .5 + .5 * Math.sin(y * 3.7 + fbm(x * .2, z * .2, 2) * 3);
    c.setRGB(lerp(.27, .45, k), lerp(.25, .39, k), lerp(.24, .35, k)).multiplyScalar(.82 + .16 * band + .16 * crestK - .3 * gully)
      .lerp(new THREE.Color(.36, .33, .29), .25 * ss(fbm(x * .9, z * .9, 2), .1, .5))                                     /* lichen and stain */
      .lerp(new THREE.Color(.93, .95, 1), snow).lerp(new THREE.Color(.27 + .08 * k, .36 + .06 * k, .17), grass);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.computeVertexNormals();
  /* a height field can't show relief on near-vertical faces, so the cliff walls are pushed in and out sideways: fissures,
     buttresses and ledges in bands (strata), darker where they are pushed in */
  if (walls) {
    const N = geo.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      const st = ss(.82 - N.getY(i), 0, .37); if (st <= 0) continue;
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), hx = N.getX(i), hz = N.getZ(i), hl = Math.hypot(hx, hz) || 1;
      const sb = y / 1.85 + .45 * vn(x * .12, z * .12), fr = sb - Math.floor(sb);
      const d = st * ((crag3(x, y, z) - .72) * 1.7 + .38 * (ss(fr, .0, .85) - .5) - .25 * ss(fr, .85, 1));
      P.setX(i, x + hx / hl * d); P.setZ(i, z + hz / hl * d);
      const sh = .66 + .5 * ss(d, -1.1, .9), moss = (1 - st) * .45 * ss(vn(x * .4, z * .4 + y * .3), -.1, .5);     /* moss and lichen on the ledges */
      col[i * 3] = lerp(col[i * 3] * sh, .22, moss); col[i * 3 + 1] = lerp(col[i * 3 + 1] * sh, .29, moss); col[i * 3 + 2] = lerp(col[i * 3 + 2] * sh, .16, moss);
    }
    geo.computeVertexNormals();
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Mesh(geo, mat0);
}
/* a far peak: a noisy cone with snow on its upper slopes */
function peak(r, h, seed, m) {
  const g = new THREE.ConeGeometry(r, h, 48, 18, true), P = g.attributes.position, col = new Float32Array(P.count * 3), R = rng(seed), c = new THREE.Color();
  const ph = R() * 10;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), k = (y + h / 2) / h;
    const ridge = 1 + .28 * Math.abs(Math.sin(a * 3 + ph)) + fbm(a * 2 + ph, k * 3, 4) * .35 * (1 - k * .5);
    P.setXYZ(i, x * ridge, y + fbm(a * 4 + ph, k * 2, 3) * h * .05, z * ridge);
    const snow = ss(k, .55, .72) * (.6 + .4 * ss(fbm(a * 6, k * 5, 3), -.2, .2));
    c.setRGB(.34, .33, .36).lerp(new THREE.Color(.95, .96, 1), snow); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, m);
}
/* the sea of cloud below: soft drifting cloud tops lit from the low sun */
function cloudMat(U) {
  return new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float cT; uniform vec3 cSun, cLit, cShade, cHaze, cCam; varying vec3 vW;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0.0, a = .5; for (int i = 0; i < 6; i++) { s += a * n(p); p = p * 2.02 + 7.3; a *= .5; } return s; }
      void main(){ vec2 p = vW.xz * .018 + vec2(cT * .006, cT * .002);
        float d = fbm(p), d2 = fbm(p + normalize(cSun.xz) * .06);
        float dens = smoothstep(.32, .62, d);
        float lit = clamp((d - d2) * 9.0 + .55, 0.0, 1.0);
        vec3 c = mix(cShade, cLit, lit);
        float dist = length(vW.xz - cCam.xz); c = mix(c, cHaze, smoothstep(120.0, 700.0, dist));
        gl_FragColor = vec4(c, dens * (1.0 - smoothstep(700.0, 1100.0, dist))); }`,
  });
}

export function week7(C, O, W) {
  const { cat, fx } = C, g = C.set(O), R = rng(71);
  /* ---- the mountain ---- */
  const rockM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
  const rockFine = mat(0xffffff, { r: .9, t: 'rock', ts: .8, tmk: .35, fresh: true }); rockFine.vertexColors = true;
  const near = terrain(10, 220, 0, rockFine, 0, true); near.receiveShadow = true; near.castShadow = true; g.add(near);
  /* the ridge below, fine enough for the trail and the training spots; the far mountain is tucked under both */
  const inBox = (x, z, x0, x1, z0, z1, m) => Math.min(ss(x - x0, 0, m), ss(x1 - x, 0, m), ss(z - z0, 0, m), ss(z1 - z, 0, m));
  const rockMid = mat(0xffffff, { r: .92, t: 'rock', ts: 1.6, tmk: .45, fresh: true }); rockMid.vertexColors = true;
  const mid = terrain(64, 320, (x, z) => .7 * inBox(x, z, -5, 5, -5, 5, .3), rockMid, 26, true); mid.receiveShadow = true; mid.castShadow = true; g.add(mid);
  const far = terrain(900, 260, (x, z) => 5.5 * inBox(x, z, -32, 32, -6, 58, 2.5), rockM, 0, true);      /* deep enough that the crags of the finer mesh never dip under it */ far.receiveShadow = true; g.add(far);
  /* ---- the trail he came up, and the places he trained along it ---- */
  const TP = [[0, 1.2], [.4, 4.2], [1.4, 7.4], [.3, 10.8], [-2.0, 14.5], [-.5, 18], [2.8, 21.8], [.7, 26], [-2.8, 30.2], [-.9, 34.8], [1.2, 38.4], [2.6, 41.2]];
  { const cv = new THREE.CatmullRomCurve3(TP.map(([x, z]) => v3(x, 0, z))), N = 520, wd = .75, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const u = i / N, p = cv.getPointAt(u), tg = cv.getTangentAt(u), sx = tg.z, sz = -tg.x, l = Math.hypot(sx, sz);
      for (const s of [-1, 1]) { const x = p.x + sx / l * s * wd / 2, z = p.z + sz / l * s * wd / 2; pos.push(x, H(x, z) + .05, z); uv.push(s * .5 + .5, u * 60); }
      if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); tg.setIndex(idx); tg.computeVertexNormals();
    mesh(tg, new THREE.MeshStandardMaterial({ color: 0xc4ab88, roughness: .95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide }), { to: g, recv: true });
    /* lanterns along it, still lit at dawn */
    for (let i = 1; i < 34; i++) { const p = cv.getPointAt(i / 34 + .012), q = cv.getTangentAt(i / 34), sd = i % 2 ? 1 : -1, x = p.x + q.z * sd * .7, z = p.z - q.x * sd * .7, y = H(x, z);
      cyl(.03, .03, .6, mat(0x2a2522, { r: .7 }), { p: [x, y + .3, z], to: g }, 6); sph(.07, glow(0xffc27a, 4), { p: [x, y + .64, z], to: g }); }
  }
  const spot = (i, ry) => { const [x, z] = PADS[i]; return grp({ p: [x, crest(z) - .45, z], r: [0, -PI / 2 + ry, 0], to: g }); };
  const brick = mat(0x6a3a2a, { r: .9, t: 'brick', ts: 1, c2: 0xa89a86 }), slate = mat(0x2d3136, { r: .75 }), lit = glow(0xffcf8a, 2.2), woodM = mat(0x6b4a2c, { r: .85, t: 'wood', ts: .6 });
  const sign = (txt, w, h, o) => new THREE.MeshStandardMaterial({ map: textTex([txt], 1024, Math.round(1024 * h / w), { edge: GOLD, wear: 5, ...o }), roughness: .8 });
  const pine = (to, x, z, h, y = 0) => { cyl(.08 + h * .01, .14 + h * .015, h * .5, mat(0x34261a, { r: 1 }), { p: [x, y + h * .25, z], to }, 6);
    for (let k = 0; k < 5; k++) mesh(new THREE.ConeGeometry(h * (.24 - k * .04), h * .3, 9), mat(k % 2 ? 0x17331f : 0x1f3d27, { r: 1 }), { p: [x, y + h * (.32 + k * .14), z], r: [0, k, 0], to }); };
  /* Week 6: the timber pull-up rig in a ring of pines */
  { const s = spot(0, .2), steel = mat(0xb8bcc2, { m: .95, r: .3 }), iron = mat(0x2a2b2d, { r: .5, m: .7 });
    [-1.3, 1.3].forEach(px => { box(.24, 3.6, .24, woodM, { p: [px, 1.8, 0], to: s, cast: true }); box(.28, .16, .28, iron, { p: [px, 2.36, 0], to: s }); s.add(bar([px, 1.3, -.9], [px, 2.9, -.05], .06, woodM, { cast: true })); });
    box(3.1, .26, .26, woodM, { p: [0, 3.5, 0], to: s, cast: true });
    s.add(bar([-1.2, 2.36, 0], [1.2, 2.36, 0], .022, steel, { cast: true, sg: 12 }));
    [-.65, .65].forEach(px => s.add(bar([px, 2.36, 0], [px, 3.4, 0], .018, iron)));
    plane(2.2, .3, sign('WILDCAT PROVING GROUND', 2.2, .3), { p: [0, 3.5, .135], to: s });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .4, d = 2.6 + (i % 3) * .7; pine(s, Math.cos(a) * d, Math.sin(a) * d, 5 + (i % 4) * 1.1, -.2); } }
  /* Week 5: the boxing club */
  { const s = spot(1, -.45);
    box(5.2, 3.4, 4.2, brick, { p: [0, 1.7, 0], to: s, cast: true }); box(5.5, .25, 4.5, slate, { p: [0, 3.5, 0], to: s, cast: true });
    plane(3.6, .7, sign('BOXING CLUB', 3.6, .7), { p: [0, 2.85, 2.11], to: s });
    [-1.55, 1.55].forEach(px => plane(1.1, .95, lit, { p: [px, 1.55, 2.11], to: s })); plane(.9, 1.8, mat(0x2b211b, { r: .7 }), { p: [0, .9, 2.11], to: s }); }
  /* Week 4: the pool hall, its glass roof glowing */
  { const s = spot(2, .35);
    box(8.5, 3.0, 6.2, mat(0xd8d2c4, { r: .8, t: 'concrete' }), { p: [0, 1.5, 0], to: s, cast: true });
    mesh(new THREE.CylinderGeometry(3.1, 3.1, 8.5, 28, 1, true, 0, PI).rotateZ(PI / 2), new THREE.MeshStandardMaterial({ color: 0x9fd8e8, emissive: 0x4aa8cc, emissiveIntensity: 1.1, roughness: .2, metalness: .1, side: THREE.DoubleSide }), { p: [0, 3.0, 0], to: s });
    for (let i = -4; i <= 4; i += 2) mesh(new THREE.TorusGeometry(3.12, .05, 6, 28, PI), mat(0x3a4046, { m: .7, r: .4 }), { p: [i, 3.0, 0], r: [0, PI / 2, 0], to: s });
    plane(7, .8, glow(0xbfefff, 1.8), { p: [0, 1.7, 3.11], to: s }); plane(3.4, .6, sign('AQUATICS', 3.4, .6), { p: [0, 2.65, 3.11], to: s }); }
  /* Weeks 2 and 3: the old brick gym */
  { const s = spot(3, -.3);
    box(7.6, 4, 5.4, brick, { p: [0, 2, 0], to: s, cast: true });
    const tri = new THREE.Shape(); tri.moveTo(-2.95, 0); tri.lineTo(2.95, 0); tri.lineTo(0, 1.6); tri.closePath();
    mesh(new THREE.ExtrudeGeometry(tri, { depth: 7.9, bevelEnabled: false }).rotateY(PI / 2).translate(-3.95, 0, 0), slate, { p: [0, 4, 0], to: s, cast: true });
    for (let i = -3; i <= 3; i++) if (i) plane(.7, 1.1, lit, { p: [i * 1.05, 2.4, 2.71], to: s });
    plane(4.2, .75, sign('WILDCAT GYM', 4.2, .75), { p: [0, 3.45, 2.71], to: s }); plane(1.2, 2, mat(0x2b211b, { r: .7 }), { p: [0, 1, 2.71], to: s }); }
  /* Week 1: the track, its floodlights still on */
  { const s = spot(4, .12);
    const stadium = (L, r) => { const sh = new THREE.Shape(); sh.moveTo(-L / 2, -r); sh.lineTo(L / 2, -r); sh.absarc(L / 2, 0, r, -PI / 2, PI / 2, false); sh.lineTo(-L / 2, r); sh.absarc(-L / 2, 0, r, PI / 2, 3 * PI / 2, false); return sh; };
    const ring = (L, r0, r1) => { const o = stadium(L, r1); o.holes.push(stadium(L, r0)); return new THREE.ShapeGeometry(o, 24).rotateX(-PI / 2); };
    mesh(ring(9, 3.2, 4.8), mat(0x9e3f2c, { r: .9 }), { p: [0, .04, 0], to: s, recv: true });
    mesh(new THREE.ShapeGeometry(stadium(9, 3.2), 24).rotateX(-PI / 2), mat(0x3f7a36, { r: .95 }), { p: [0, .035, 0], to: s, recv: true });
    for (const r of [3.6, 4.0, 4.4]) mesh(ring(9, r - .03, r + .03), mat(0xf2efe8, { r: .6 }), { p: [0, .05, 0], to: s });
    [[-7.4, -5.6], [7.4, -5.6], [-7.4, 5.6], [7.4, 5.6]].forEach(([x, z]) => { cyl(.09, .12, 7, mat(0x6d7277, { m: .7, r: .4 }), { p: [x, 3.5, z], to: s }, 8); box(1.1, .5, .2, glow(0xeef4ff, 5), { p: [x, 7.1, z], r: [0, Math.atan2(-x, -z), 0], to: s }); });
    for (let j = 0; j < 4; j++) box(8, .35, .55, mat(j % 2 ? 0x0b6b3a : 0x0d7a44, { r: .7 }), { p: [0, .2 + j * .35, 6.1 + j * .5], to: s }); }
  /* pines all down the ridge and on the ledges (a trunk and drooping whorls of ragged branches, in a few shades, merged into a
     handful of meshes), and boulders and scree on the slopes; none on the trail or the training spots */
  { const trunkM = mat(0x34261a, { r: 1, t: 'bark' }), NM = [0x14301f, 0x1a3a25, 0x22452c, 0x2c4b2f].map(c => mat(c, { r: 1, t: 'leaf', ts: 1.5, side: THREE.DoubleSide }));
    const parts = [[], [], [], []], trunks = [], rocks = [], TS = new THREE.CatmullRomCurve3(TP.map(([x, z]) => v3(x, 0, z))).getSpacedPoints(240);
    const clear = (x, z, d) => !TS.some(p => Math.hypot(p.x - x, p.z - z) < d) && !PADS.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + 1.2);
    const slope = (x, z) => Math.hypot(H(x + .5, z) - H(x - .5, z), H(x, z + .5) - H(x, z - .5));
    for (let i = 0, n = 0; i < 3200 && n < 460; i++) {
      const x = (R() * 2 - 1) * 30, z = -4 + R() * 60, sl = slope(x, z);
      if (Math.hypot(x, z) < 4.5 || !clear(x, z, 1.4) || sl > 1.5 || R() < sl * .55) continue;
      const y = H(x, z); if (y < -45) continue;
      const h = 2.6 + R() * 4.2, W = h * (.2 + R() * .06);
      trunks.push(new THREE.CylinderGeometry(.06 + h * .008, .1 + h * .014, h * .9, 6).translate(x, y + h * .43, z));
      for (let k = 0; k < 7; k++) {
        const f = k / 7, r = W * Math.pow(1 - f, .85) * (.85 + R() * .3), ht = h * (.2 - f * .07), yy = y + h * (.18 + f * .78);
        const c = new THREE.ConeGeometry(r, ht, 11, 2, true), P = c.attributes.position;
        for (let j = 0; j < P.count; j++) { if (P.getY(j) > -ht / 2 + 1e-4) continue; const q = .7 + R() * .5; P.setXYZ(j, P.getX(j) * q, P.getY(j) - R() * ht * .28, P.getZ(j) * q); }
        c.computeVertexNormals(); c.rotateY(R() * TAU); c.translate(x, yy, z);
        parts[(n + k) % 4].push(c);
      }
      n++;
    }
    mesh(mergeGeometries(trunks), trunkM, { to: g, cast: true });
    parts.forEach((p, j) => mesh(mergeGeometries(p), NM[j], { to: g, cast: true }));
    for (let i = 0; i < 1200 && rocks.length < 230; i++) {
      const x = (R() * 2 - 1) * 30, z = -5 + R() * 61; if (Math.hypot(x, z) < 3.2 || !clear(x, z, 1.0) || slope(x, z) > 1.4) continue;
      const y = H(x, z); if (y < -48) continue;
      const s0 = .22 + Math.pow(R(), 2.2) * 1.5, d = new THREE.DodecahedronGeometry(s0, 1), P = d.attributes.position, ph = R() * 9;
      for (let j = 0; j < P.count; j++) { const vx = P.getX(j), vy = P.getY(j), vz = P.getZ(j), q = 1 + vn(vx * 2.2 / s0 + ph, vz * 2.2 / s0 + vy * 1.7) * .24; P.setXYZ(j, vx * q, vy * q * .7, vz * q); }
      d.computeVertexNormals(); d.rotateY(R() * TAU); d.rotateX((R() - .5) * .5); d.translate(x, y + s0 * .22, z);
      rocks.push(d);
    }
    mesh(mergeGeometries(rocks), mat(0x7a7168, { r: .9, t: 'rock', ts: .5, tmk: .4 }), { to: g, cast: true, recv: true });
  }
  const pm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: false });
  [[180, 150, -260, 520, 3], [240, 210, 210, 640, 4], [160, 120, 470, 430, 6], [150, 130, -520, 330, 7], [260, 240, -80, 900, 9], [200, 170, 700, 820, 8], [130, 110, -760, 620, 11]]
    .forEach(([r, h, x, z, s]) => { const m = peak(r, h, s, pm); m.position.set(x, h / 2 - 95, z); g.add(m); });
  /* the crack the pole goes into, and loose stones on the summit */
  const CR = v3(-.516, 0, -.192); CR.y = H(CR.x, CR.z);
  mesh(new THREE.CircleGeometry(.07, 18), mat(0x0c0a09, { r: 1 }), { p: [CR.x, CR.y + .004, CR.z], r: [-PI / 2, 0, 0], s: [1, 2.2, 1], to: g });
  const stoneM = mat(0x6d665e, { r: .9, t: 'rock', ts: .3, tmk: .2 });
  for (let i = 0; i < 26; i++) { const a = R() * TAU, d = .6 + R() * 1.8, x = Math.cos(a) * d, z = Math.sin(a) * d - .2, s = .03 + R() * .09; const st = mesh(new THREE.DodecahedronGeometry(s, 0), stoneM, { p: [x, H(x, z) + s * .4, z], r: [R() * 3, R() * 3, R() * 3], s: [1, .6, 1.2], to: g, cast: true }); }
  /* the cloud sea */
  const CU = { cT: { value: 0 }, cSun: { value: v3(...SUN).normalize() }, cLit: { value: new THREE.Color(1.0, .86, .68) }, cShade: { value: new THREE.Color(.46, .5, .64) }, cHaze: { value: new THREE.Color(.98, .78, .6) }, cCam: { value: v3() } };
  const sea = mesh(new THREE.PlaneGeometry(2400, 2400, 1, 1), cloudMat(CU), { r: [-PI / 2, 0, 0], p: [0, -50, 0], to: g, recv: false }); sea.renderOrder = 1; sea.userData.noAO = true;
  sea.onBeforeRender = (r, sc, cam) => { CU.cCam.value.copy(cam.position); };      /* the haze is measured from the camera drawing this frame */

  /* ---- the flag: an aluminium pole with a gold finial, and the WU flag on its top ---- */
  const flag = C.prop(new THREE.Group());
  cyl(.02, .02, 2.4, mat(0xc4c9cf, { m: .9, r: .28, t: 'metal' }), { p: [0, 1.2, 0], to: flag, cast: true }, 14);
  sph(.045, mat(0xffc425, { m: .8, r: .25 }), { p: [0, 2.43, 0], to: flag, cast: true });
  cyl(.024, .024, .05, mat(0x1b1c1e, { r: .6 }), { p: [0, .03, 0], to: flag }, 12);
  const clothG = new THREE.PlaneGeometry(1.3, .8, 30, 16); clothG.translate(.65 + .022, 0, 0);
  const cloth = mesh(clothG, new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: .78 }), { p: [0, 1.96, 0], to: flag, cast: true });
  const base = clothG.attributes.position.array.slice();
  function waveCloth(t, k) {
    const P = clothG.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = base[i * 3] - .022, y = base[i * 3 + 1], u = x / 1.3, A = (.1 + .05 * Math.sin(t * .9)) * Math.pow(u, 1.15) * k;
      const z = A * Math.sin(TAU * (u * 1.3 - t * 1.55) + y * 1.6) + .025 * u * Math.sin(TAU * (u * 3.6 - t * 4.2) + y * 4) * k;
      P.setXYZ(i, base[i * 3] - A * A * 1.6 * u, y - .05 * u * u * (1.3 - k * .3) + .02 * u * Math.sin(TAU * (u - t * 1.2)), z);
    }
    P.needsUpdate = true; clothG.computeVertexNormals();
  }
  const qa = new THREE.Quaternion(), Xb = v3(), Yb = v3(), Zb = v3(), M4 = new THREE.Matrix4();
  /* put the pole: foot at B (world), pointing along D, the flag turned into the wind */
  function setPole(B, D) {
    Yb.copy(D).normalize(); Xb.copy(WIND).addScaledVector(Yb, -WIND.dot(Yb)); if (Xb.lengthSq() < 1e-4) Xb.set(1, 0, 0); Xb.normalize(); Zb.crossVectors(Xb, Yb);
    flag.quaternion.setFromRotationMatrix(M4.makeBasis(Xb, Yb, Zb)); flag.position.copy(B); flag.updateMatrixWorld(true);
  }

  /* ---- the timeline ---- */
  const START = [.14, 0, 2.45], FACE = PI;
  const walkPos = a => { const k = ss(a, 0, 1.15) * .35 + seg(a, 0, 1.15) * .65, x = lerp(START[0], 0, k), z = lerp(START[2], 0, k); return [x, H(x, z), z]; };
  /* the pole in his own frame (cat units, facing +Z): carried on the left shoulder, then raised upright beside his head */
  const G_CARRY = [.68, 1.78, .42], D_CARRY = v3(.2, .62, -.76).normalize(), G_UP = [.86, 2.4, .32];
  const toW = (r, pos, out = v3()) => out.set(-r[0] * S, r[1] * S, -r[2] * S).add(v3(O.x + pos[0], O.y + pos[1], O.z + pos[2]));   /* facing -Z: his +x is world -X */
  const dirW = d => v3(-d.x, d.y, -d.z);
  const CRW = v3(O.x + CR.x, O.y + CR.y, O.z + CR.z);
  const feetEnd = s => { const x = s * -.23 * S, z = 0; return [O.x + x, O.y + H(x, z) + .16 * S, O.z + z]; };     /* his left foot is at world -X */
  function act(a, t, u) {
    const pos = walkPos(a), wpos = [O.x + pos[0], O.y + pos[1], O.z + pos[2]];
    const raise = ss(a, 1.15, 1.6), drive = a < 1.6 ? 0 : a < PLANT ? Math.pow((a - 1.6) / (PLANT - 1.6), 1.7) : 1;
    const roar = ss(a, 1.9, 2.2) * (1 - ss(a, 3.9, 4.35)), pt = ss(a, 5.0, POINT), admire = ss(a, 3.0, 3.5) * (1 - ss(a, 4.45, 4.95));
    const imp = a > PLANT ? Math.exp(-(a - PLANT) * 6) : 0;
    /* body */
    let P;
    if (a < 1.15) {
      const d = Math.hypot(pos[0] - START[0], pos[2] - START[2]), amp = 1.15 * (1 - ss(a, .85, 1.15));
      P = { ...walk(d / STRIDE, amp, { fwd: .18 }), pos: wpos, face: FACE };
    } else {
      P = { bob: -.03 - .16 * drive * (1 - ss(a, PLANT + .1, PLANT + .6)) + Math.sin(t * 2.2) * .006, lean: [.06 + .2 * drive * (1 - roar) - .12 * roar, -.12 * drive * (1 - pt), 0], head: [-.05 + .3 * drive * (1 - ss(a, PLANT, PLANT + .25)) - .42 * roar - .1 * admire, .06 * pt + .62 * admire, .08 * admire],
        footL: footW(feetEnd(1), wpos, FACE, S, .3, .4), footR: footW(feetEnd(-1), wpos, FACE, S, .3, .4), pos: wpos, face: FACE };
    }
    cat.wear([]);
    cat.pose({ ...P, jaw: a < 1.15 ? .5 : lerp(.35 + .5 * drive, 1, roar) * (1 - pt * .55), mood: lerp(.95, .3, pt), t, look: pt > .5 ? [0, -.04] : undefined,
      armR: a < 1.15 ? P.armR : (() => { const k = ss(a, 1.9, 2.25) * (1 - ss(a, 4.35, 4.8)); return { to: [lerp(-.66, -.95, k), lerp(.9, 2.55, k), lerp(.12, .15, k)], pole: [-1, lerp(-.2, -.4, k), -.5], thumb: [lerp(.3, .6, k), lerp(.6, .2, k), .4], curl: 1 }; })() });
    cat.root.scale.setScalar(S); cat.root.updateMatrixWorld(true);
    /* the pole: carried, raised, driven down into the crack, then standing in the rock with a little shiver after the blow */
    let B, D;
    if (a < 1.15 || raise < 1) {
      const k = raise, G = [0, 1, 2].map(i => lerp(G_CARRY[i], G_UP[i], k) + (i === 2 ? Math.sin(PI * k) * .25 : 0)), Dr = D_CARRY.clone().lerp(v3(0, 1, 0), k).normalize();
      const Gw = toW(G, pos); D = dirW(Dr); B = Gw.clone().addScaledVector(D, -GP);
    } else if (a < PLANT) {
      const top = toW([G_UP[0], G_UP[1] - GP / S, G_UP[2]], pos);         /* where the foot of the pole is when it is upright in his raised paw */
      D = v3(0, 1, 0); B = top.lerp(CRW.clone().add(v3(0, -.12, 0)), drive);
    } else {
      const sh = Math.exp(-(a - PLANT) * 5) * Math.sin((a - PLANT) * 38) * .035;
      D = v3(sh, 1, sh * .4).normalize(); B = CRW.clone().add(v3(0, -.12, 0));
    }
    flag.visible = true; setPole(B, D);
    waveCloth(t, a < 1.15 ? .8 : 1);
    /* the left paw on the pole, thumb up the pole; it lets go after the roar and drops to his side */
    const Gp = B.clone().addScaledVector(D, GP), w = 1 - ss(a, LET_GO, LET_GO + .25);
    if (w > 0) lockBlend(cat, 'L', Gp, v3(-.9, -.6, .4).normalize(), D, w > .999 ? 1 : w, 1, 1);
    /* the right paw: a fist up with the roar, then it comes down and points at you on the chord, index finger out */
    if (a > 4.85) {
      const camP = v3(O.x + .14, O.y + H(0, 0) + 1.1, O.z - 3.1), sh = torsoPoint(cat, [-.69, .9, 0]);     /* at the lens of the point shot: at you */
      const aimP = sh.clone().add(camP.sub(sh).normalize().multiplyScalar(.84 * S)).add(v3(0, -.05, 0));
      lockBlend(cat, 'R', aimP, v3(.4, -1, .3).normalize(), v3(0, 1, 0), ss(a, 4.85, POINT), .95, 1);
    }
    if (pt > 0) { const f = cat.arm.R.fingers[0], c = cat.arm.R.curl; f[0].rotation.z = -c * 1.42 * (1 - pt); f[1].rotation.z = -c * 1.5 * (1 - pt); cat.arm.R.curl = NaN; }
    /* rock chips and dust off the blow; breath in the cold air; ice crystals and cloud wisps in the wind */
    burst(fx.chips, a, PLANT, [CRW.x, CRW.y + .02, CRW.z], 46, 800, { dir: [0, 1, 0], spread: 1.1, speed: [1, 3.4], drag: .7, grav: 9.8, life: [.4, .9], size: [.006, .018], alpha: 1, color: i => (hr(i, 2) < .5 ? [.42, .38, .34] : [.3, .27, .25]), streak: 1 / 120 });
    burst(fx.dust, a, PLANT, [CRW.x, CRW.y + .03, CRW.z], 40, 820, { dir: [0, .3, 0], spread: 1, speed: [.4, 1.5], drag: 3.5, grav: -.05, life: [.7, 1.6], size: [.05, .3], alpha: .3, color: [.9, .82, .72], jitter: .1 });
    const m = cat.head.localToWorld(v3(0, -.18, .62));
    for (let j = Math.floor(a / 1.1); j >= 0 && j * 1.1 > a - 1.3; j--) burst(fx.mist, a, j * 1.1 + .3, m.toArray(), 7, 840 + j * 11, { dir: [.2, .05, -1], spread: .35, speed: [.3, .7], drag: 2.4, grav: -.03, life: [.6, 1.2], size: [.05, .3], alpha: .18 + roar * .1, color: [1, .94, .9] });
    for (let i = 0; i < 120; i++) { const tt = t * (1.1 + hr(i, 1)), x = O.x + 4 - ((hr(i, 2) * 10 + tt * 1.6) % 10), y = O.y - .2 + hr(i, 3) * 3, z = O.z - 3 + hr(i, 4) * 6;
      fx.glints.add(x, y + Math.sin(tt * 2 + i) * .05, z, .004 + hr(i, 5) * .006, [1, .92, .8], .5 * Math.sin(t * 3 + i) ** 2); }
    for (let i = 0; i < 46; i++) { const x = O.x + 60 - ((hr(i, 6) * 160 + t * 3.2) % 160), y = O.y - 6 - hr(i, 7) * 18, z = O.z - 40 + hr(i, 8) * 110;
      if (Math.abs(x - O.x) < 24 && z - O.z > -4 && z - O.z < 62) continue;          /* never over the trail */
      fx.mist.add(x, y, z, 7 + hr(i, 9) * 12, [1, .86, .74], .08 + hr(i, 10) * .08); }
    CU.cT.value = t;
    /* his team comes up the trail behind him, then they all point at you with him */
    const top = [O.x, O.y + H(0, 0) + 1, O.z - 4], me = [O.x, O.y + H(0, 0) + 1.1, O.z], fin = a > POINT - .25;
    const TEAM = [[C.mates[0], [-.3, 6.4], [-1.05, .62], .6, 3.5, 'up', .1], [C.mates[1], [.9, 7.2], [.98, .66], .7, 3.65, 'pump', .4], [C.mates[2], [.1, 8.0], [.18, 1.32], .8, 3.85, 'up', .7], [C.coach, [1.3, 5.6], [1.42, -.02], .9, 3.95, 'clap', .25]];
    C.mates[0].wear(['headband'], 0xffffff); C.mates[1].wear([]); C.mates[2].wear([]); C.coach.wear(['cap', 'whistle']);
    TEAM.forEach(([m, A, B, t0, t1, kind, ph], i) => {
      const pa = [O.x + A[0], O.y + H(A[0], A[1]), O.z + A[1]], pb = [O.x + B[0], O.y + H(B[0], B[1]), O.z + B[1]];
      crewArrive(m, pa, pb, t0, t1, a < t1 + .3 ? me : top, fin && i !== 2 ? 'point' : kind, a, ph, { scale: i === 3 ? 1 : .97 });
    });
    /* the AI coach: READY */
    if (a > 4.7 && a < 7.2) C.buddy.show({ at: [O.x + 1.05, O.y + H(0, 0) + 1.85, O.z - .55], face: me, cam: C.camera, stat: STATS[7], k: ss(a, 4.75, 5.05) * (1 - ss(a, 6.8, 7.15)), count: ss(a, 4.85, 5.5), t, side: 1, size: .9 });
    /* Week 1 beside Week 7: the sprint in the rain on the left, the summit on the right */
    const sk = ss(u, 3.0, 3.35) * (1 - ss(u, 4.2, 4.5));
    return { focusAt: cat.root.position.clone().add(v3(0, .4, 0)), imp, split: sk > 0 ? { t: 1.62 + (u - 3.0) * .95, k: sk, out: 1 - ss(u, 4.05, 4.25) } : null };
  }

  const at = (x, y, z) => [x, H(0, 0) + y, z];
  return {
    g, act,
    /* a beat of slow motion as the chips fly off the blow, caught up before the next cut */
    ramp: monoRamp([[0, 0], [1.7, 1.7], [PLANT, PLANT], [2.25, 2.02], [2.737, 2.737], [10.1, 10.1]]),
    look: { top: 0x1a2a55, mid: 0xc9806a, hor: 0xffbe7c, sun: SUN, sunC: 0xffb45a, sunK: 1.7, sunR: 1.7, clouds: .45, cloudC: 0xffc8a4,
      fog: [0xd9967a, .0028], exp: 1.0, env: .55,
      key: [0xffcf9c, 3.2, [-.35, .55, -1]], rim: [0xffa45e, 3.6, [.25, .3, 1]], fill: [0x7a8ccc, .85, [.9, .4, -.35]], hemi: [0xffd2b4, 0x2a2440, .5], gain: [1.02, 1.66, 1.02], shadow: 4 },
    envAt: [0, 1.4, 0],
    sunAt: v3(...SUN).normalize().multiplyScalar(800).toArray(),
    post: { bloom: .6, bloomT: .95, ao: .8, dof: .35, flare: 1.15, sunC: 0xffb45a, shaft: [.6, .85, 1, .7, .6], shaftTint: 0xffc890, grain: .028, vig: .36, sat: 1.08, con: .14 },
    shots: [
      /* a drone sweeping in low over the sea of cloud as he comes up the last of the ridge, the sun behind him */
      { a: 0, cam(du) {
        const k = ss(du, 0, 1.368) * .6 + du / 1.368 * .4, p = walkPos(du);
        return { pos: [lerp(-17, -4.4, k), lerp(9.5, 2.3, k), lerp(-19, -5.4, k)], look: [p[0] * .5, H(0, 0) + lerp(.2, 1.0, k), p[2] * .6 + .3], fov: lerp(44, 36, k), dof: .1, hand: .02 };
      } },
      /* low and close at the crack: the pole comes down into the rock in front of the lens, his roar above */
      { a: 1.368, cam(du, au, I) {
        const k = ss(du, 0, 1.369);
        return { pos: at(lerp(-1.55, -1.42, k), .3, lerp(-1.3, -1.18, k)), look: at(-.42, lerp(.85, 1.0, k), -.05), fov: 38, dof: .45, focus: 1.25, hand: .008, shake: I.imp * 1.6, post: { flash: I.imp * .18 } };
      } },
      /* low and wide from the front: the flag up, his roar; his team comes up the trail behind him */
      { a: 2.737, cam(du) {
        const k = ss(du, 0, 1.86);
        return { pos: at(lerp(1.3, .95, k), lerp(.42, .5, k), lerp(-3.05, -2.8, k)), look: at(-.2, lerp(1.0, 1.08, k), .3), fov: 36, dof: .3, focus: 3.0, hand: .008 };
      } },
      /* he lets go, turns from the flag and points at you as the button comes up: a slow push in */
      { a: 4.6, cam(du) {
        const k = ss(du, 0, 2.0) * .75 + du / 2.0 * .25;
        return { pos: at(lerp(.2, .12, k), lerp(1.06, 1.12, k), lerp(-3.55, -2.95, k)), look: at(-.05, 1.16, 0), fov: 32, dof: .35, hand: .006 };
      } },
      /* then up and away: the camera climbs back off the summit until the whole trail he came up is below, every training spot on it */
      { a: 6.6, cam(du) {
        const e = ss(du, 0, 3.5), f = ss(du, .2, 2.8), H0 = H(0, 0);
        const P = [[.12, H0 + 1.12, -2.95], [-2.5, H0 + 3.5, -6.5], [-15, H0 + 11, -6], [-35, H0 + 16, 9]], Lk = [[-.05, H0 + 1.16, 0], [.5, H0 - 9.5, 17.5]];
        const cv = this.cv || (this.cv = new THREE.CatmullRomCurve3(P.map(p => v3(...p)), false, 'centripetal')), p = cv.getPointAt(e);
        return { pos: [p.x, p.y, p.z], look: [lerp(Lk[0][0], Lk[1][0], f), lerp(Lk[0][1], Lk[1][1], f), lerp(Lk[0][2], Lk[1][2], f)], fov: lerp(32, 43, e), dof: .05 * (1 - e), hand: .006 };
      } },
    ],
  };
}
