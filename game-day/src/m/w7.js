/* Week 7, CAPSTONE: "The summit". He comes up the last of the ridge at sunrise with the WU flag on his shoulder, lifts it, and drives
   it into a crack in the summit rock on the downbeat; roars with a fist up; lets go; and points straight at you on the big brass
   chord ("Click here to see your journey"), holding it to the end of the loop.
   The pole's path is set first (carried on his shoulder, raised upright beside his head, thrust down, then standing in the rock)
   and the left paw is placed exactly on it at one fixed point of the pole the whole time, so the flag never jumps or slides.
   Shots: a drone sweeping in over the sea of cloud, low and close on the plant, low and wide as he lets go, then the point. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, v3, mat, glow, mesh, sph, cyl, plane, grp, rng, key } from '../kit.js';
import { lockArm, lockBlend, torsoPoint, torsoDir, footW, monoRamp } from './rig.js';
import { burst, hr } from '../fx.js';
import { flagTex, GOLD } from './common.js';
import { walk, STRIDE } from '../../../wildcat-3d/src/wildcat.js';

const S = .6, GP = 1.0;                 /* the paw holds the pole 1 m up from its foot */
const SUN = [.25, .12, 1], WIND = new THREE.Vector3(-1, 0, .15).normalize();
const PLANT = 1.825, LET_GO = 2.8, POINT = 3.65;

/* value noise and fbm for the rock */
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v) * 2 - 1; };
const fbm = (x, y, o = 5) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * vn(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 3.7; a *= .5; } return s; };
/* the mountain: a nearly flat summit cap, the ridge he climbs coming up from +Z, steep rock falling away everywhere else */
function H(x, z) {
  const r = Math.hypot(x, z);
  let h = -.03 * r * r - Math.pow(Math.max(0, r - 1.25), 1.55) * 1.15;
  if (z > 0) { const al = z, sx = x - .12 * Math.sin(z * .7), w = .9 + al * .1; h = Math.max(h, -.2 * al - .012 * al * al - Math.pow(Math.max(0, Math.abs(sx) - .3) / w, 2) * 3 * (1 + al * .25)); }
  h += fbm(x * .55, z * .55, 4) * .35 * clamp((r - .9) / 2) + fbm(x * 2.6, z * 2.6, 3) * .03 + fbm(x * 9, z * 9, 2) * .006;
  return Math.max(h, -70);
}
function terrain(size, n, inner, mat0) {
  const geo = new THREE.PlaneGeometry(size, size, n, n); geo.rotateX(-PI / 2);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z); let y = H(x, z);
    if (inner && r < inner) y -= .08 * (1 - r / inner) + .02;            /* tucked under the fine summit mesh */
    P.setY(i, y);
    const k = .5 + fbm(x * .3 + 9, z * .3, 3) * .5, snow = ss(-y, 6, 9) * ss(fbm(x * .08, z * .08, 3), -.1, .3) * .9;
    c.setRGB(lerp(.33, .45, k), lerp(.3, .4, k), lerp(.28, .36, k)).lerp(new THREE.Color(.93, .95, 1), snow);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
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
  const near = terrain(10, 220, 0, rockFine); near.receiveShadow = true; near.castShadow = true; g.add(near);
  const far = terrain(900, 260, 5.2, rockM); far.receiveShadow = true; g.add(far);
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
  const sea = mesh(new THREE.PlaneGeometry(2400, 2400, 1, 1), cloudMat(CU), { r: [-PI / 2, 0, 0], p: [0, -42, 0], to: g, recv: false }); sea.renderOrder = 1; sea.userData.noAO = true;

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
    const roar = ss(a, 1.9, 2.2) * (1 - ss(a, 2.9, 3.2)), pt = ss(a, 3.3, POINT);
    const imp = a > PLANT ? Math.exp(-(a - PLANT) * 6) : 0;
    /* body */
    let P;
    if (a < 1.15) {
      const d = Math.hypot(pos[0] - START[0], pos[2] - START[2]), amp = 1.15 * (1 - ss(a, .85, 1.15));
      P = { ...walk(d / STRIDE, amp, { fwd: .18 }), pos: wpos, face: FACE };
    } else {
      P = { bob: -.03 - .16 * drive * (1 - ss(a, PLANT + .1, PLANT + .6)) + Math.sin(t * 2.2) * .006, lean: [.06 + .2 * drive * (1 - roar) - .12 * roar, -.12 * drive * (1 - pt), 0], head: [-.05 + .3 * drive * (1 - ss(a, PLANT, PLANT + .25)) - .42 * roar, .06 * pt, 0],
        footL: footW(feetEnd(1), wpos, FACE, S, .3, .4), footR: footW(feetEnd(-1), wpos, FACE, S, .3, .4), pos: wpos, face: FACE };
    }
    cat.wear([]);
    cat.pose({ ...P, jaw: a < 1.15 ? .5 : lerp(.35 + .5 * drive, 1, roar) * (1 - pt * .55), mood: lerp(.95, .3, pt), t, look: pt > .5 ? [0, -.04] : undefined,
      armR: a < 1.15 ? P.armR : (() => { const k = ss(a, 1.9, 2.25) * (1 - ss(a, 3.05, 3.4)); return { to: [lerp(-.66, -.95, k), lerp(.9, 2.55, k), lerp(.12, .15, k)], pole: [-1, lerp(-.2, -.4, k), -.5], thumb: [lerp(.3, .6, k), lerp(.6, .2, k), .4], curl: 1 }; })() });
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
    if (a > 3.05) {
      const camP = v3(O.x + .14, O.y + H(0, 0) + 1.1, O.z - 3.1), sh = torsoPoint(cat, [-.69, .9, 0]);     /* at the lens of the last shot: at you */
      const aimP = sh.clone().add(camP.sub(sh).normalize().multiplyScalar(.84 * S)).add(v3(0, -.05, 0));
      lockBlend(cat, 'R', aimP, v3(.4, -1, .3).normalize(), v3(0, 1, 0), ss(a, 3.05, POINT), .95, 1);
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
      fx.mist.add(x, y, z, 7 + hr(i, 9) * 12, [1, .86, .74], .08 + hr(i, 10) * .08); }
    CU.cT.value = t; CU.cCam.value.copy(C.camera.position);
    return { focusAt: cat.root.position.clone().add(v3(0, .4, 0)), imp };
  }

  const at = (x, y, z) => [x, H(0, 0) + y, z];
  return {
    g, act,
    /* a beat of slow motion as the chips fly off the blow, caught up before the next cut */
    ramp: monoRamp([[0, 0], [1.7, 1.7], [PLANT, PLANT], [2.25, 2.02], [2.737, 2.737], [6.6, 6.6]]),
    look: { top: 0x1a2a55, mid: 0xc9806a, hor: 0xffbe7c, sun: SUN, sunC: 0xffb45a, sunK: 1.7, sunR: 1.7, clouds: .45, cloudC: 0xffc8a4,
      fog: [0xd9967a, .0028], exp: 1.0, env: .55,
      key: [0xffcf9c, 3.2, [-.35, .55, -1]], rim: [0xffa45e, 3.6, [.25, .3, 1]], fill: [0x7a8ccc, .85, [.9, .4, -.35]], hemi: [0xffd2b4, 0x2a2440, .5], gain: 1.02, shadow: 4 },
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
      /* low and wide from the front: he lets go of the flag and squares up to you */
      { a: 2.737, cam(du) {
        const k = ss(du, 0, .913);
        return { pos: at(lerp(1.35, 1.2, k), .38, lerp(-2.65, -2.5, k)), look: at(-.15, 1.12, 0), fov: 34, dof: .3, hand: .008 };
      } },
      /* the point, on the chord: a slow push in while the button comes up */
      { a: 3.65, cam(du) {
        const k = ss(du, 0, 2.95) * .7 + du / 2.95 * .3;
        return { pos: at(lerp(.16, .12, k), lerp(1.08, 1.12, k), lerp(-3.4, -2.8, k)), look: at(-.05, 1.16, 0), fov: 32, dof: .35, hand: .006 };
      } },
    ],
  };
}
