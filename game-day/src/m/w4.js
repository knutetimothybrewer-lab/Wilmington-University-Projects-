/* Week 4, EVERY LEARNER: "Adapt to the water". Head-up freestyle down a racing lane in a daylit natatorium.
   The stroke is a real front crawl, worked out in the torso's own frame and placed exactly (no lag): reach and enter past the
   head, catch, pull under the chest with a high elbow, push past the hip, exit, and swing forward over the water with the
   elbow high, the body rolling toward the pulling arm, a steady six-beat flutter kick. The water is see-through (you see the
   body under the surface, bent and tinted), with a moving wake, white water round the body and light dancing on the pool floor.
   Shots: head-on at water level as he swims at the lens, then straight down from above, tracking with him. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, v3, mat, glow, mesh, box, cyl, plane, grp, bar, rng, ctex } from '../kit.js';
import { lockArm, torsoPoint, torsoDir, loopKey, monoRamp } from './rig.js';
import { burst, hr } from '../fx.js';
import { textTex, GOLD } from './common.js';
import { crewAt } from './crew.js';
import { STATS } from './buddy.js';

const S = .6, T = 1.15, V = 1.45, PITCH = PI / 2 - .3;   /* one stroke cycle (each arm enters on a beat of the music), swim speed m/s */
/* the stroke, one arm, in the torso's frame (cat units; y up the spine, +z the belly side, which is down into the water). q = 0 the paw enters */
const PATH = [[0, [.66, 1.72, .32]], [.1, [.64, 1.66, .6]], [.25, [.5, 1.3, .78]], [.4, [.42, .62, .76]], [.52, [.64, .16, .42]], [.6, [.86, .2, .04]], [.72, [1.12, .66, -.34]], [.85, [1.18, 1.28, -.26]], [.94, [.88, 1.66, -.03]]];
const POLE = [[0, [.5, -.2, -.6]], [.2, [1, 0, -.5]], [.45, [1, .2, -.3]], [.6, [.7, .2, -1]], [.8, [.5, -.2, -1]]];
const THUMB = [[0, [-.6, .4, .3]], [.15, [-1, 0, 0]], [.45, [-1, .1, 0]], [.6, [-.3, .2, -.9]], [.85, [-.4, .5, -.6]]];
const CURL = [[0, .15], [.3, .2], [.55, .35], [.65, .55], [.8, .45], [.92, .2]];
const LANE = 7.5, QE = .11, QX = .6;   /* where in the cycle a paw really breaks the surface going in, and comes out */
   /* the set is slid sideways so he swims the lane beside the deck, where his crew walks with him */

/* the water: a see-through physical surface whose ripples, wake and foam are worked out per pixel from the swimmer's place */
function waterMat(U) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, metalness: 0, transmission: 1, ior: 1.333, thickness: 1.4,
    attenuationColor: new THREE.Color(0x2fb3bf), attenuationDistance: 2.4, specularIntensity: 1, envMapIntensity: 1.1 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform float wT, wV; uniform vec2 wHead, wFeet, wE0, wE1; uniform float wA0, wA1;
      float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1, 0)), f.x), mix(wh(i + vec2(0, 1)), wh(i + vec2(1, 1)), f.x), f.y); }
      /* one travelling wave: adds its slope to g */
      void wave(vec2 p, vec2 d, float k, float w, float a, inout vec2 g){ g += d * a * k * cos(k * dot(d, p) - w * wT); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 wG = vec2(0.0); float wFoam = 0.0;
      {
        vec2 p = vWorldPosition.xz;
        wave(p, normalize(vec2(.3, 1.0)), 4.1, 3.9, .006, wG); wave(p, normalize(vec2(-.8, .5)), 6.3, 5.1, .004, wG); wave(p, normalize(vec2(1.0, -.2)), 9.7, 6.3, .0025, wG);
        wave(p, normalize(vec2(-.2, -1.0)), 15.0, 8.0, .0015, wG); wave(p, normalize(vec2(.7, .7)), 23.0, 10.5, .0009, wG);
        float e = .02; float n0 = wn(p * 7.0 + wT * .6), nx = wn((p + vec2(e, 0.0)) * 7.0 + wT * .6), nz = wn((p + vec2(0.0, e)) * 7.0 + wT * .6);
        wG += vec2(nx - n0, nz - n0) / e * .0016;
        /* the swimmer: d = distance to the body's line, a = how far behind the head */
        vec2 ax = wHead - wFeet; float L = length(ax); vec2 dir = ax / L, rel = p - wFeet;
        float al = clamp(dot(rel, dir), -2.5, L), cr = dot(rel, vec2(-dir.y, dir.x));
        float d = length(rel - dir * clamp(al, 0.0, L));
        float behind = L - dot(rel, dir), side = abs(cr);
        /* the wake: a fan of waves behind him inside the Kelvin angle, and broken water along its edges */
        if (behind > 0.0) {
          float edge = behind * .36 + .18, inW = 1.0 - smoothstep(edge - .12, edge + .08, side), fade = exp(-behind * .32);
          float ph = 9.0 * (behind - wT * wV * .0) + side * side * 6.0;
          wG += vec2(-dir.y, dir.x) * sign(cr) * cos(ph * 1.3 - wT * 9.0) * .05 * inW * fade * smoothstep(.0, .6, side);
          wG -= dir * sin(ph - wT * 9.0) * .045 * inW * fade;
          float rim = exp(-pow((side - edge) / .09, 2.0)) * fade * smoothstep(.3, 1.2, behind);
          wFoam += rim * smoothstep(.35, .75, wn(p * 9.0 - dir * wT * 2.0)) * .9;
        }
        /* white water hugging the body, thickest at the head and the kicking feet */
        float churn = wn(p * 13.0 + wT * 3.1) * .6 + wn(p * 31.0 - wT * 4.7) * .4;
        float near = 1.0 - smoothstep(.12, .5, d);
        wFoam += near * smoothstep(.45, .8, churn + near * .25) * .85;
        float kick = 1.0 - smoothstep(.0, 1.2, length((p - wFeet) * vec2(2.2, 1.0) + dir * .35));
        wFoam += kick * smoothstep(.4, .7, churn) * .9;
        float bow = exp(-pow(length(p - wHead - dir * .32) / .32, 2.0));
        wFoam += bow * smoothstep(.3, .6, churn) * .8;
        /* where the paws went in: a ring spreading out, and a burst of white */
        vec2 E[2]; E[0] = wE0; E[1] = wE1; float A[2]; A[0] = wA0; A[1] = wA1;
        for (int i = 0; i < 2; i++) {
          float age = A[i]; if (age < 0.0 || age > 1.6) continue;
          float r = length(p - E[i]), ring = r - age * .55;
          wG += normalize(p - E[i] + 1e-4) * cos(ring * 34.0) * exp(-ring * ring * 60.0) * .09 * exp(-age * 2.2);
          wFoam += (1.0 - smoothstep(.0, .14 + age * .35, r)) * smoothstep(.3, .6, churn) * exp(-age * 2.8) * 1.2;
        }
        wFoam = clamp(wFoam, 0.0, 1.0);
      }
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95, .98, 1.0), wFoam);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, .55, wFoam);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = normalize((viewMatrix * vec4(normalize(vec3(-wG.x, 1.0, -wG.y)), 0.0)).xyz);')
      .replace('#include <transmission_fragment>', THREE.ShaderChunk.transmission_fragment.replace('material.transmission = transmission;', 'material.transmission = transmission * (1.0 - wFoam * .92);'));
  };
  m.customProgramCacheKey = () => 'wuPoolWater1';
  return m;
}

export function week4(C, O, W) {
  const { cat, fx } = C, g = C.set(O), R = rng(41);
  g.position.x -= LANE;
  const U = { wT: { value: 0 }, wV: { value: V }, wHead: { value: new THREE.Vector2() }, wFeet: { value: new THREE.Vector2() }, wE0: { value: new THREE.Vector2() }, wE1: { value: new THREE.Vector2() }, wA0: { value: -1 }, wA1: { value: -1 } };
  /* ---- the pool: 8 lanes, 2 m deep, pale tiles with the dark lane lines, light playing on the floor ---- */
  const tileT = ctex(1024, 1024, (c, w) => {
    c.fillStyle = '#d6eef4'; c.fillRect(0, 0, w, w);
    const r = rng(2); for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { const v = r() * 14; c.fillStyle = `rgb(${200 + v},${232 + v * .5},${240 + v * .3})`; c.fillRect(x * 25.6 + 1.5, y * 25.6 + 1.5, 22.6, 22.6); }
    c.fillStyle = '#123a5c'; c.fillRect(w * .44, 0, w * .12, w);
  }, { repeat: [1, 1] });
  tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping;
  const floorM = new THREE.MeshStandardMaterial({ map: tileT, roughness: .32 });
  floorM.onBeforeCompile = sh => {
    sh.uniforms.wT = U.wT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; uniform float wT;
      float caust(vec2 uv, float time){ vec2 p = mod(uv * 6.28318, 6.28318) - 250.0; vec2 i = p; float c = 1.0, inten = .005;
        for (int n = 0; n < 4; n++) { float t = time * (1.0 - (3.5 / float(n + 1))); i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x)); c += 1.0 / length(vec2(p.x / (sin(i.x + t) / inten), p.y / (cos(i.y + t) / inten))); }
        c /= 4.0; c = 1.17 - pow(c, 1.4); return pow(abs(c), 8.0); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(.75, .95, 1.0) * (caust(vWp.xz * .42, wT * .55) * .55 + caust(vWp.xz * .9 + 3.7, wT * .8) * .25) * diffuseColor.rgb;`);
  };
  /* floor tiles laid lane by lane (one texture tile = one lane 2.5 m wide by 2.5 m) */
  const floorG = new THREE.PlaneGeometry(20, 80); floorG.rotateX(-PI / 2);
  { const uv = floorG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 8 + .5 - 0, uv.getY(i) * 32); }
  mesh(floorG, floorM, { p: [0, -2, 0], to: g });
  const wallT = mat(0xcfe6ec, { r: .35, t: 'tile', ts: .5 });
  [-1, 1].forEach(s => plane(80, 2.2, wallT, { p: [s * 10, -1, 0], r: [0, -s * PI / 2, 0], to: g }));
  plane(20, 2.2, wallT, { p: [0, -1, -40], to: g });
  const water = mesh(new THREE.PlaneGeometry(20, 80, 1, 1), waterMat(U), { r: [-PI / 2, 0, 0], to: g, recv: false });
  water.userData.noAO = true; water.renderOrder = 2;
  /* lane ropes: green and gold discs */
  { const ropes = [-8.75, -6.25, -3.75, -1.25, 1.25, 3.75, 6.25, 8.75], per = Math.floor(80 / .11), n = ropes.length * per;
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.07, .07, .085, 14).rotateX(PI / 2), new THREE.MeshStandardMaterial({ roughness: .35 }), n), M = new THREE.Matrix4(), cc = new THREE.Color();
    let k = 0; ropes.forEach(x => { for (let i = 0; i < per; i++) { const z = -40 + i * .11; M.makeTranslation(x, .005 + Math.sin(i * .7) * .004, z); im.setMatrixAt(k, M); im.setColorAt(k++, cc.set(Math.floor(i / 9) % 4 === 0 ? 0xffc425 : 0x0b8a4f)); } });
    im.castShadow = true; g.add(im); }
  /* the deck, the gutter, the far wall with the banner and windows, the backstroke flags, the bleachers, the roof */
  const deckM = mat(0xdfe3df, { r: .45, t: 'tile', ts: .6 });
  [-1, 1].forEach(s => box(8, .3, 90, deckM, { p: [s * 14, -.1, 0], to: g }));
  box(40, .3, 8, deckM, { p: [0, -.1, -44], to: g }); box(40, .3, 8, deckM, { p: [0, -.1, 44], to: g });
  [-1, 1].forEach(s => box(.3, .12, 80, mat(0x2a3f4c, { r: .4 }), { p: [s * 10, .02, 0], to: g }));
  const hall = mat(0x2a3d4c, { r: .85, t: 'block', ts: 1, c2: 0x1c2c38 });
  plane(60, 16, hall, { p: [0, 8, -48], to: g }); plane(60, 16, hall, { p: [0, 8, 48], r: [0, PI, 0], to: g });
  [-1, 1].forEach(s => plane(100, 16, hall, { p: [s * 18, 8, 0], r: [0, -s * PI / 2, 0], to: g }));
  const sky = glow(0xf2f8ff, 2.8), fr = mat(0x20262b, { r: .5, m: .6 });
  for (let z = -40; z <= 40; z += 8) { plane(6.6, 7, sky, { p: [17.97, 9, z], r: [0, -PI / 2, 0], to: g }); for (let j = -1; j <= 1; j++) box(.12, 7, .14, fr, { p: [17.9, 9, z + j * 2.2], to: g }); box(.12, .14, 6.6, fr, { p: [17.9, 9, z], to: g }); }
  for (let x = -12; x <= 12; x += 6) { plane(5, 4, sky, { p: [x, 11, -47.97], to: g }); }
  plane(16, 2.4, new THREE.MeshStandardMaterial({ map: textTex(['WILDCAT AQUATICS'], 2048, 300, { edge: GOLD, wear: 4 }), roughness: .7 }), { p: [0, 5.6, -47.9], to: g });
  plane(16, 2.4, new THREE.MeshStandardMaterial({ map: textTex(['WILDCAT AQUATICS'], 2048, 300, { edge: GOLD, wear: 4 }), roughness: .7 }), { p: [0, 5.6, 47.9], r: [0, PI, 0], to: g });
  for (const z of [-35, 35, -12, 12]) { g.add(bar([-10, 1.8, z], [10, 1.8, z], .006, mat(0xffffff))); for (let i = 0; i < 34; i++) mesh(new THREE.ConeGeometry(.13, .32, 3), mat(i % 2 ? 0x0b8a4f : 0xffc425, { side: THREE.DoubleSide, r: .6 }), { p: [-9.8 + i * .6, 1.62, z], r: [PI, 0, 0], to: g }); }
  for (let r = 0; r < 9; r++) box(.8, (r + 1) * .45, 90, mat(r % 2 ? 0x0b6b3a : 0x0d7a44, { r: .7, t: 'plastic' }), { p: [-10.6 - r * .8, (r + 1) * .225, 0], to: g });
  plane(60, 100, mat(0x1b2730, { r: 1 }), { p: [0, 16, 0], r: [PI / 2, 0, 0], to: g });
  for (let x = -15; x <= 15; x += 5) box(.3, .6, 100, mat(0x39444d, { r: .6, m: .5 }), { p: [x, 15.6, 0], to: g });
  for (let x = -12.5; x <= 12.5; x += 5) for (let z = -40; z <= 40; z += 10) plane(1.8, .6, glow(0xf4fbff, 5), { p: [x, 15.2, z], r: [PI / 2, 0, 0], to: g });
  /* a pace clock on the end wall */
  { const pc = grp({ p: [-7, 3.4, -47.85], to: g }); cyl(1.1, 1.1, .1, mat(0x111316, { r: .5 }), { r: [PI / 2, 0, 0], to: pc }, 40);
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; box(i % 5 ? .03 : .06, i % 5 ? .09 : .18, .02, glow(0xffffff, 2), { p: [Math.sin(a) * .95, Math.cos(a) * .95, .06], r: [0, 0, -a], to: pc }); }
    pc.userData.hand = box(.04, .85, .02, glow(0xff3b2f, 3), { p: [0, .38, .08], to: pc }); g.userData.pc = pc; }

  /* ---- the swimmer ---- */
  const rootZ = u => -1.6 + V * u + .05 * Math.sin(TAU * 2 * u / T - 1.2);
  const ramp = monoRamp([[0, 0], [.82, .82], [1.07, .832], [1.17, .91], [2.7, 2.58]]);
  const tmp = v3();
  /* the body alone (no arms) at action time u: pitched flat, rolling toward the pulling arm, head up and steady, six-beat kick */
  function body(u, t) {
    const pL = ((u / T) % 1 + 1) % 1, n = Math.floor(u / T);
    const face = .36 * Math.sin(TAU * (pL - .53)) + .035 * Math.sin(t * 1.7 + n);
    const kick = (o) => { const ph = TAU * (3 * u / T) + o; return [.12 + .22 * Math.sin(ph), .18 + .3 * Math.max(0, Math.sin(ph + 1.2)), .75, .06]; };
    cat.pose({ pitch: PITCH, face, bob: 0, lean: [-.3, 0, 0], head: [-.48 + .03 * Math.sin(TAU * 2 * pL), -face * .85, 0], legL: kick(0), legR: kick(PI), jaw: .55 + .25 * Math.sin(TAU * 2 * pL), mood: .9, t,
      pos: [O.x, O.y - .3 + .025 * Math.sin(TAU * 2 * pL), O.z + rootZ(u)] });
    cat.root.scale.setScalar(S);
    cat.tailBase.rotation.x = .3; cat.tail.forEach((j, i) => { j.rotation.x = .1; j.rotation.z = Math.sin(t * 6 - i * .7) * .12; });
    cat.root.updateMatrixWorld(true);
    return pL;
  }
  /* each stroke is a little different: reach, height and timing drift from stroke to stroke, so the arms never look machine-made */
  const strokeAt = (s, q, n) => {
    const P = loopKey(q, PATH), r = 1 + .05 * Math.sin(n * 2.1 + s), h = 1 + .1 * Math.sin(n * 1.3 + 2 * s);
    return [s * P[0] * r, P[1] * (1 + .03 * Math.sin(n * 3.1 - s)), P[2] < 0 ? P[2] * h : P[2]];
  };
  /* where a paw meets the water, relative to his feet (the same every stroke, so it is worked out once) */
  let OFF = null;
  const offsets = () => {
    const r = {}, pe = loopKey(QE, PATH), px = loopKey(QX, PATH);
    [['L', 1, 0], ['R', -1, T / 2]].forEach(([k, s, u]) => {
      body(u + QE * T, 0); const a = torsoPoint(cat, [s * pe[0], pe[1], pe[2]], v3()).sub(cat.root.position);
      body(u + QX * T, 0); const b = torsoPoint(cat, [s * px[0], px[1], px[2]], v3()).sub(cat.root.position);
      r[k] = { in: a, out: b };
    });
    return r;
  };
  function act(u, t, real) {
    if (!OFF) OFF = offsets();
    const slope = real === undefined ? 1 : clamp((ramp(real + .004) - ramp(real - .004)) / .008, 0, 1.5);
    cat.wear([]);
    const pL = body(u, t), pR = (pL + .5) % 1;
    /* the arms: exact, from the stroke path */
    const paws = {};
    [['L', 1, pL, 0], ['R', -1, pR, T / 2]].forEach(([k, s, q, off]) => {
      const n = Math.floor((u - off) / T), pl = loopKey(q, POLE), th = loopKey(q, THUMB);
      lockArm(cat, k, torsoPoint(cat, strokeAt(s, q, n), v3()), torsoDir(cat, [s * pl[0], pl[1], pl[2]]), torsoDir(cat, [s * th[0], th[1], th[2]]), loopKey(q, CURL) + .05 * Math.sin(t * 9 + s));
      paws[k] = cat.gripPos(k);
    });
    /* the water follows him */
    const head = cat.head.getWorldPosition(v3()), feet = cat.root.position;
    U.wT.value = t; U.wHead.value.set(head.x, head.z); U.wFeet.value.set(feet.x, feet.z);
    const st = 1 / 120 * slope;
    [0, 1].forEach(i => {   /* the latest entry of each arm: left enters at pL = 0, right half a cycle later */
      const k = i ? 'R' : 'L', off = (i ? T / 2 : 0) + QE * T, n = Math.floor((u - off) / T), te = n * T + off, age = u - te, o = OFF[k];
      U[i ? 'wE1' : 'wE0'].value.set(feet.x + o.in.x, O.z + rootZ(te) + o.in.z); U[i ? 'wA1' : 'wA0'].value = age;
      for (let j = 0; j < 2; j++) {
        const tj = te - j * T, seed = 1000 + i * 50 + (n - j) * 7, at = [O.x + o.in.x, O.y + .02, O.z + rootZ(tj) + o.in.z];
        /* the paw slaps in: a crown of drops thrown up and forward, a fine sheet of spray, white mist hanging a moment */
        burst(fx.drops, u, tj, at, 150, seed, { dir: [i ? -.15 : .15, 1, .25], spread: .4, speed: [1.0, 3.1], drag: .5, grav: 9.8, life: [.35, .75], size: [.014, .034], alpha: 1, color: [.9, .97, 1], streak: st });
        burst(fx.drops, u, tj, at, 26, seed + 3, { dir: [0, .5, 1], spread: .3, speed: [1.6, 3.2], drag: .8, grav: 9.8, life: [.2, .45], size: [.008, .016], alpha: .85, color: [.9, .98, 1], streak: st });
        burst(fx.mist, u, tj, at, 20, seed + 4, { dir: [0, 1, .1], spread: .3, speed: [.9, 1.9], drag: 2, grav: 2.5, life: [.25, .5], size: [.09, .28], alpha: 1, color: [.97, .99, 1] });
        burst(fx.mist, u, tj, at, 18, seed + 5, { dir: [0, 1, .2], spread: .55, speed: [.25, .8], drag: 3, grav: .4, life: [.35, .8], size: [.08, .3], alpha: .7, color: [.95, .98, 1], jitter: .1 });
        /* and tears out at the hip: a sheet of water thrown back off the forearm */
        const tx = tj + (QX - QE) * T, ax = [O.x + o.out.x, O.y + .03, O.z + rootZ(tx) + o.out.z];
        burst(fx.drops, u, tx, ax, 34, seed + 9, { dir: [i ? -.3 : .3, 1, -.7], spread: .35, speed: [.6, 1.9], drag: .5, grav: 9.8, life: [.25, .55], size: [.01, .022], alpha: .85, color: [.88, .97, 1], streak: st });
        burst(fx.mist, u, tx, ax, 6, seed + 11, { dir: [0, 1, -.4], spread: .7, speed: [.2, .5], drag: 3, grav: .3, life: [.3, .6], size: [.05, .16], alpha: .4, color: [.95, .98, 1] });
      }
    });
    /* water streaming off each paw as it swings forward over the water */
    [['L', pL, 1], ['R', pR, -1]].forEach(([k, q, s]) => {
      if (q < .58 || q > .97) return;
      const p = paws[k];
      for (let i = 0; i < 22; i++) { const age = ((i * .029 + u * .9) % .3), y = p.y - .5 * 9.8 * age * age - .03; if (y < 0) continue;
        fx.drops.add(p.x + (hr(i, 2) - .5) * .07, y, p.z - V * age * .2 + (hr(i, 3) - .5) * .07, .008 + hr(i, 4) * .006, [.9, .97, 1], .85, [0, -9.8 * age, 0], st); }
    });
    /* spray at the face, the kick's white water and the drops it throws */
    for (let i = 0; i < 26; i++) { const a = (u * 1.7 + hr(i, 1)) % 1, ang = (hr(i, 2) - .5) * 2.4;
      fx.mist.add(head.x + Math.sin(ang) * (.22 + a * .3), .03 + a * .14 - a * a * .2, head.z + .25 + Math.cos(ang) * .12 + a * .2, .05 + a * .14, [.95, .98, 1], .32 * (1 - a)); }
    for (let i = 0; i < 18; i++) { const a = (u * 2.3 + hr(i, 5)) % 1;
      fx.mist.add(feet.x + (hr(i, 6) - .5) * .5, .02 + a * .1, feet.z - .2 - a * .6, .06 + a * .2, [.95, .98, 1], .28 * (1 - a)); }
    for (let b = Math.floor(u / (T / 6)) - 3; b <= Math.floor(u / (T / 6)); b++) {
      const tb = b * T / 6, sd = b % 2 ? 1 : -1;
      burst(fx.drops, u, tb, [feet.x + sd * .16, O.y + .03, O.z + rootZ(tb) - .15], 7, 5000 + b * 13, { dir: [0, 1, -.4], spread: .7, speed: [.5, 1.5], drag: .5, grav: 9.8, life: [.2, .4], size: [.006, .012], alpha: .8, color: [.9, .97, 1], streak: st });
    }
    if (g.userData.pc) g.userData.pc.userData.hand.rotation.z = -TAU * ((t % 60) / 60);
    /* his crew walks the deck with him: the coach with the whistle, his three teammates; they go wild after the stamp */
    const hz = head.z, wild = u > 2.0;
    C.coach.wear(['cap', 'whistle']);
    crewAt(C.coach, [O.x + 3.35, O.y + .05, O.z + 3.0], head.toArray(), wild ? 'pump' : 'urge', t, .2);
    const [m1, m2, m3] = C.mates;
    m1.wear(['headband'], 0xffffff); crewAt(m1, [O.x + 3.25, O.y + .05, O.z + 1.4], head.toArray(), wild ? 'up' : 'clap', t, .45);
    m2.wear([]); crewAt(m2, [O.x + 3.9, O.y + .05, O.z + 2.2], head.toArray(), wild ? 'up' : 'pump', t, .1, { scale: .96 });
    m3.wear([]); crewAt(m3, [O.x + 3.3, O.y + .05, O.z + 4.6], head.toArray(), wild ? 'up' : 'urge', t, .7, { scale: .98 });
    /* the AI coach keeps pace over the lane */
    if (u > 1.25) C.buddy.show({ at: [O.x + 1.0, O.y + 1.12, hz + .9], face: head.toArray(), cam: C.camera, stat: STATS[4], k: ss(u, 1.3, 1.55), count: ss(u, 1.4, 2.1), t, side: 1, size: .95 });
    return { focusAt: head, head, hz };
  }
  const wet = { r: .8, sh: .6 };
  return {
    g, act, fur: 0, ramp,
    enter() { wet.r = cat.m.fur.roughness; wet.sh = cat.m.fur.sheen; cat.m.fur.roughness = .5; cat.m.fur.sheen = .2; cat.tailBase.visible = false; },
    leave() { cat.m.fur.roughness = wet.r; cat.m.fur.sheen = wet.sh; cat.tailBase.visible = true; },
    look: { top: 0x1b2730, mid: 0x1b2730, hor: 0x1b2730, fog: [0x3d6a80, .02], exp: 1.05, env: .9,
      key: [0xf2f7ff, 3.2, [1, .75, .25]], rim: [0xbfe6ff, 2.0, [-.4, .5, -1]], fill: [0x7fc4e8, .8, [-.5, .6, .8]], hemi: [0xd8f0ff, 0x0d3a50, .6], gain: [0.94, 1.147, 0.94], shadow: 4 },
    envAt: [LANE, 1.2, 0],
    post: { bloom: .5, bloomT: 1.05, ao: .4, dof: .35, flare: 0, grain: .026, vig: .32, sat: 1.08, con: .13 },
    shots: [
      /* head-on at water level, backing away as he swims at the lens; it freezes on the splash of his right paw, the camera still drifting in */
      { a: 0, cam(du, au, I) {
        const h = I.head, z = h.z - O.z + lerp(2.7, 2.05, ss(du, 0, 1.3));
        return { pos: [LANE + .16, .16, z], look: [LANE, .1, h.z - O.z - .4], fov: 38, focus: z - (h.z - O.z), dof: .45, hand: .008 };
      } },
      /* alongside from the next lane, low over the water: the lane rope slides by in front, his crew yells from the deck behind him */
      { a: 1.25, cam(du, au, I) {
        const z = I.hz - O.z;
        return { pos: [LANE - 2.6, .62, z + 1.6], look: [LANE + .9, .62, z - .3], fov: 33, focus: 3.1, dof: .4, hand: .006 };
      } },
    ],
  };
}
