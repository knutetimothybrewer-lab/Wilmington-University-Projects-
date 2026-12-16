/* The training montage: the course homepage banner. A silent ~21-second loop in the spirit of the classic gritty
   training montage: the WU Wildcat (the shared 3D model) trains one discipline per course week, each cut a little
   faster, and finishes on a mountain summit at sunrise, pointing at the viewer: "Click here to see your journey".
   Each set is its own group; only the one on screen is drawn. ?t=SECONDS opens paused; window.__gd.seek(t) draws any moment. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, eOut, eIO, rng, hash, v3, key, path, mat, glow, mesh, box, rbox, cyl, sph, cap, plane, torus, grp, bar, ctex, fitText, softDot, FONT_V, FONT_D } from './kit.js';
import { Wildcat, walk, stand, mix, ARM, STRIDE } from '../../wildcat-3d/src/wildcat.js';
import { POSES } from '../../wildcat-3d/src/poses.js';
import { furView } from '../../wildcat-3d/src/fur.js';
import { Sculpt, ell, both, skin } from '../../wildcat-3d/src/sculpt.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* an athlete's build for the training montage: broad chest and delts, flared lats, a narrow waist, bigger arms and legs.
   Only this banner's Wildcat changes; the shared model is untouched. */
function athleteTorso() {
  return new Sculpt().add(ell(0, .3, 0, .4, .52, .35))
    .add(ell(0, .78, .01, .72, .38, .46), .14)
    .add(both(ell(.26, .8, .29, .3, .19, .19)), .09)
    .add(both(ell(.47, .6, -.06, .22, .32, .28)), .14)
    .add(both(ell(.68, .94, 0, .3, .27, .28)), .12)
    .add(ell(0, 1.03, -.04, .47, .18, .32), .12)
    .cut((x, y, z) => y + .1).fn();
}
function makeAthlete(cat) {
  const F = athleteTorso();
  cat.torso.children.forEach(o => {
    if (!o.isMesh) return;
    const key = o.material.customProgramCacheKey ? o.material.customProgramCacheKey() : '';
    if (key.startsWith('wcKnit92') && o.geometry.type === 'BufferGeometry') o.geometry = skin(F, [-1.1, -.16, -.6], [1.1, 1.3, .6], .014 * cat.Q.h);
    else if (o.geometry.type === 'LatheGeometry') o.scale.set(.82, 1, .72);
    else if (o.material.map && o.material.alphaTest === .5) o.geometry = cat._patch(F, [-.62, .62], [.39, .93], .014, o.material).geometry;
  });
  ['L', 'R'].forEach(k => {
    const a = cat.arm[k];
    if (a.sh.children[0]) a.sh.children[0].scale.setScalar(1.12);              /* round delts */
    if (a.sh.children[1]) a.sh.children[1].scale.set(1.16, 1, 1.16);           /* biceps and triceps */
    const L = cat.leg[k];
    if (L.hip.children[0]) L.hip.children[0].scale.set(1.12, 1, 1.12);         /* quads */
    if (L.knee.children[0]) L.knee.children[0].scale.set(1.08, 1, 1.12);       /* calves */
  });
  return cat;
}

const Q = new URLSearchParams(location.search);
const GREEN = '#028752', GOLD = '#ffc425', INK = '#0b0f0c';
/* each week: [start, length]; the cuts get quicker as the training builds, then the summit holds */
const WEEKS = [
  { n: 1, a: 0.0, d: 2.9, title: 'HOW LLMs WORK', line: 'Build the base' },
  { n: 2, a: 2.9, d: 2.6, title: 'STRONG PROMPTS', line: 'Technique beats force' },
  { n: 3, a: 5.5, d: 2.5, title: 'BUILDING MATERIALS', line: 'Rep by rep' },
  { n: 4, a: 8.0, d: 2.3, title: 'EVERY LEARNER', line: 'Adapt to the water' },
  { n: 5, a: 10.3, d: 2.2, title: 'FEEDBACK & GRADING', line: 'Listen to the coach' },
  { n: 6, a: 12.5, d: 2.2, title: 'AI-SMART ASSIGNMENTS', line: 'The tools help. You climb.' },
  { n: 7, a: 14.7, d: 6.6, title: 'CAPSTONE', line: 'The summit' },
];
export const LOOP = 21.3;
const POINT_AT = 18.35;   /* he turns and points at the viewer (index.html grows the button from here) */

async function fonts() {
  const list = [['Graduate', 'fonts/graduate-latin-400-normal.woff2'], ['Anton', 'fonts/anton-latin-400-normal.woff2']];
  await Promise.all(list.map(async ([n, u]) => { try { const f = await new FontFace(n, `url(${u})`).load(); document.fonts.add(f); } catch (e) { console.warn('font', n, e); } }));
}

/* ---------- shared bits ---------- */
function skyMat(o) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(o.top) }, mid: { value: new THREE.Color(o.mid) }, hor: { value: new THREE.Color(o.hor) }, sun: { value: new THREE.Vector3(...o.sun).normalize() }, sunC: { value: new THREE.Color(o.sunC || 0xffd9a0) }, sunK: { value: o.sunK ?? 1 }, clouds: { value: o.clouds ?? 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 top, mid, hor, sun, sunC; uniform float sunK, clouds; varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ float y = vP.y; vec3 c = mix(hor, mid, smoothstep(-.02, .18, y)); c = mix(c, top, smoothstep(.18, .7, y));
        float d = max(dot(vP, sun), 0.); c += sunC * (pow(d, 900.) * 6. + pow(d, 24.) * .55 + pow(d, 4.) * .18) * sunK;
        if (clouds > 0.) { vec2 q = vP.xz / max(y + .12, .05) * 1.4; float k = n(q) * .6 + n(q * 2.3) * .3 + n(q * 5.1) * .1;
          float cl = smoothstep(.5, .78, k) * smoothstep(-.02, .12, y) * clouds; c = mix(c, mix(hor * 1.25, sunC * .9, pow(d, 3.)) , cl * .8); }
        gl_FragColor = vec4(c, 1.); }` });
}
function noiseTex(size, fn, o = {}) { return ctex(size, size, (g, w) => { const im = g.createImageData(w, w), d = im.data, R = rng(o.seed || 1); for (let i = 0; i < w * w; i++) { const v = fn(i % w, Math.floor(i / w), R); d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); }, o); }
function textTex(lines, w, h, o = {}) {
  return ctex(w, h, (g) => {
    g.fillStyle = o.bg || GREEN; g.fillRect(0, 0, w, h);
    if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = h * .07; g.strokeRect(h * .06, h * .06, w - h * .12, h - h * .12); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => { const px = fitText(g, l, w * .86, h * (lines.length > 1 ? .36 : .56), o.font || FONT_V); g.fillStyle = o.fg || GOLD; g.fillText(l, w / 2, h * (lines.length > 1 ? (.33 + i * .38) : .54)); });
  });
}

/* ---------- build ---------- */
async function build() {
  await fonts();
  const canvas = document.getElementById('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .22; pm.dispose();
  const camera = new THREE.PerspectiveCamera(36, 16 / 9, .05, 900);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), skyMat({ top: 0, mid: 0, hor: 0, sun: [0, 1, 0] })); scene.add(sky);

  /* lights, re-aimed for each set */
  const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, .4); scene.add(hemi);
  const keyL = new THREE.DirectionalLight(0xffffff, 3); keyL.castShadow = true; keyL.shadow.mapSize.set(4096, 4096);
  Object.assign(keyL.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 60 }); keyL.shadow.bias = -.0004; keyL.shadow.normalBias = .02;
  scene.add(keyL, keyL.target);
  const rim = new THREE.DirectionalLight(0xffffff, 2); scene.add(rim, rim.target);
  const fill = new THREE.DirectionalLight(0xffffff, .5); scene.add(fill, fill.target);
  const pts = [0, 1, 2].map(() => { const p = new THREE.PointLight(0xffffff, 0, 30, 1.6); scene.add(p); return p; });

  /* the Wildcat, and a coach for Week 5 */
  const cat = makeAthlete(new Wildcat({ quality: Q.get('q') || 'hero' })); scene.add(cat.root);
  const coach = new Wildcat({ quality: 'film', sweater: 0x5c6068, sheen: 0x8a8e96, rib: ['#0b6b3a', '#064a28', '#1a8a52'], chest: 'COACH', chestFg: '#0b6b3a', chestInk: '#f6c425' });
  coach.wear(['cap', 'whistle']); scene.add(coach.root);

  const SETS = [];
  const set = (o) => { const g = grp({ p: o.at, to: scene }); g.visible = false; SETS.push({ g, ...o }); return g; };
  const dot = softDot(128, 1.8);

  /* ===== Week 1: sprints on a track at dawn ===== */
  const s1 = set({ at: [0, 0, 0] });
  {
    const trackT = ctex(2048, 512, (g, w, h) => {
      g.fillStyle = '#9b3b2a'; g.fillRect(0, 0, w, h);
      const R = rng(4); for (let i = 0; i < 30000; i++) { const v = R(); g.fillStyle = `rgba(${v < .5 ? '40,10,5' : '230,150,120'},${(R() * .12).toFixed(3)})`; g.fillRect(R() * w, R() * h, 2, 2); }
      g.fillStyle = '#f1ece2'; for (let l = 0; l <= 6; l++) g.fillRect(0, l * h / 6 - 3, w, 6);
      g.font = `bold 70px ${FONT_V}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(241,236,226,.9)';
      for (let l = 0; l < 6; l++) { g.save(); g.translate(w * .55, (l + .5) * h / 6); g.rotate(PI / 2); g.fillText(String(6 - l), 0, 0); g.restore(); }
    });
    trackT.wrapS = THREE.RepeatWrapping; trackT.repeat.set(6, 1);
    plane(240, 7.2, new THREE.MeshStandardMaterial({ map: trackT, roughness: .85 }), { r: [-PI / 2, 0, 0], p: [0, 0, 0], to: s1 });
    plane(240, 60, mat(0x2d5a2a, { r: 1 }), { r: [-PI / 2, 0, 0], p: [0, -.01, -33], to: s1 });
    plane(240, 60, mat(0x34603a, { r: 1 }), { r: [-PI / 2, 0, 0], p: [0, -.01, 33.5], to: s1 });
    box(240, .12, .1, mat(0xdfe3e6, { r: .4, m: .6 }), { p: [0, .9, 4.2], to: s1 });                     /* rail */
    for (let x = -120; x < 120; x += 3) box(.06, .9, .06, mat(0xbfc4c8, { m: .6, r: .4 }), { p: [x, .45, 4.2], to: s1 });
    /* old concrete bleachers and light poles on the far side, a town skyline in the haze */
    for (let r = 0; r < 8; r++) box(240, .45, .8, mat(r % 2 ? 0x8b8f93 : 0x7d8186, { r: .95 }), { p: [0, .22 + r * .45, -7 - r * .8], to: s1 });
    for (let x = -100; x <= 100; x += 25) { s1.add(bar([x, 0, -14], [x, 16, -14], .18, mat(0x6b7075, { m: .5, r: .5 }))); box(2.6, 1.2, .3, mat(0x30343a, { r: .6 }), { p: [x, 16.4, -14], to: s1 }); }
    const R = rng(8);
    for (let i = 0; i < 70; i++) { const w = 4 + R() * 9, h = 5 + R() * 22, x = -160 + i * 4.6 + R() * 3; box(w, h, 4, mat(0x6f7890, { r: 1 }), { p: [x, h / 2, -60 - R() * 30], to: s1 }); }
    [-30, -12, 8, 26].forEach(x => cyl(.9, 1.2, 14, mat(0x6f7890, { r: 1 }), { p: [x, 7, -45], to: s1 }, 10));        /* chimneys */
    s1.userData.breath = [];
    SETS[0].look = { top: 0x2a3d63, mid: 0xd08a6a, hor: 0xffc58a, sun: [-.9, .07, -.5], sunC: 0xffc070, sunK: 1.3, clouds: .5, fog: [0xd9a582, .012], exp: 1.0,
      key: [0xffb070, 3.2, [-30, 4, -16]], rim: [0xff9a50, 2.4, [-20, 6, -30]], fill: [0x7a8fc8, .8, [20, 10, 20]], hemi: [0xffd2b0, 0x3a3020, .45], gain: 1.0 };
  }

  /* ===== Week 2: jiu-jitsu on the mats ===== */
  const s2 = set({ at: [400, 0, 0] });
  {
    const matT = ctex(1024, 1024, (g, w) => { g.fillStyle = '#0d6b3d'; g.fillRect(0, 0, w, w); g.fillStyle = '#e8b818'; g.fillRect(w * .18, w * .18, w * .64, w * .64); g.fillStyle = '#0d6b3d'; g.fillRect(w * .2, w * .2, w * .6, w * .6);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, w); g.moveTo(0, i * w / 8); g.lineTo(w, i * w / 8); g.stroke(); }
      g.font = `140px ${FONT_V}`; g.textAlign = 'center'; g.fillStyle = 'rgba(255,196,37,.35)'; g.fillText('WU', w / 2, w / 2 + 50); });
    plane(14, 14, new THREE.MeshStandardMaterial({ map: matT, roughness: .55 }), { r: [-PI / 2, 0, 0], p: [0, 0, 0], to: s2 });
    plane(40, 40, mat(0x6a4a30, { r: .8 }), { r: [-PI / 2, 0, 0], p: [0, -.02, 0], to: s2 });
    const brick = ctex(1024, 512, (g, w, h) => { g.fillStyle = '#5a3326'; g.fillRect(0, 0, w, h); const R = rng(9); for (let r = 0; r < 16; r++) for (let c = 0; c < 17; c++) { const v = 70 + R() * 50; g.fillStyle = `rgb(${v + 40},${v * .5},${v * .38})`; g.fillRect(c * 64 - (r % 2) * 32 + 2, r * 32 + 2, 60, 28); } }, { repeat: [3, 2] });
    plane(28, 9, new THREE.MeshStandardMaterial({ map: brick, roughness: .9 }), { p: [0, 4.5, -6], to: s2 });
    plane(28, 9, new THREE.MeshStandardMaterial({ map: brick, roughness: .9 }), { p: [-7, 4.5, 0], r: [0, PI / 2, 0], to: s2 });
    /* tall factory windows with morning light pouring in */
    [-4.5, 0, 4.5].forEach(x => { plane(2.6, 4.2, glow(0xffe2b0, 1.6), { p: [x, 4.4, -5.97], to: s2 }); [-.65, .65].forEach(dx => box(.08, 4.2, .1, mat(0x222222), { p: [x + dx, 4.4, -5.93], to: s2 })); box(2.6, .08, .1, mat(0x222222), { p: [x, 4.4, -5.93], to: s2 }); });
    const shaftM = new THREE.MeshBasicMaterial({ color: 0xffe0a8, transparent: true, opacity: .022, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    [-4.5, 0, 4.5].forEach(x => { const s = mesh(new THREE.BoxGeometry(2.4, 4, 11), shaftM, { p: [x + 2.5, 2.6, -1], r: [-.55, .25, 0], to: s2 }); s.castShadow = false; });
    plane(6, 1.3, new THREE.MeshStandardMaterial({ map: textTex(['WILDCAT GRAPPLING'], 1024, 220, { edge: GOLD }), roughness: .7 }), { p: [-6.95, 6.6, 0], r: [0, PI / 2, 0], to: s2 });
    /* a grappling dummy: a heavy canvas figure */
    const dum = grp({ p: [0, 0, .55], s: [.68, .68, .68], to: s2 }), canvasM = mat(0x5a4b3a, { r: .95 });
    cap(.26, .7, canvasM, { p: [0, .78, 0], s: [1, 1, .75], to: dum, cast: true });
    sph(.17, canvasM, { p: [0, 1.48, 0], to: dum, cast: true });
    [-1, 1].forEach(s => { cap(.09, .5, canvasM, { p: [s * .3, .95, .05], r: [0, 0, s * .5], to: dum, cast: true }); cap(.11, .5, canvasM, { p: [s * .14, .3, 0], to: dum, cast: true }); });
    box(.53, .06, .4, mat(0x111111), { p: [0, .62, 0], to: dum });
    s2.userData.dum = dum;
    SETS[1].look = { top: 0x1b1a1a, mid: 0x2a2522, hor: 0x2a2522, sun: [0, -1, 0], sunK: 0, fog: [0x3a2e24, .03], exp: 1.05,
      key: [0xffd8a0, 3.6, [6, 9, 7]], rim: [0xffc890, 2.6, [3, 6, -8]], fill: [0x8098c0, .5, [-8, 4, 6]], hemi: [0xffe0c0, 0x2a1a10, .35], gain: 1.02 };
  }

  /* ===== Week 3: heavy squats in the weight room ===== */
  const s3 = set({ at: [800, 0, 0] });
  {
    plane(30, 30, new THREE.MeshStandardMaterial({ map: noiseTex(256, (x, y, R) => { const v = 22 + R() * 14; return [v, v, v + 2]; }, { repeat: [10, 10] }), roughness: .9 }), { r: [-PI / 2, 0, 0], to: s3 });
    plane(5, 3.4, mat(0x6b4a2a, { r: .6 }), { r: [-PI / 2, 0, 0], p: [0, .005, 0], to: s3 });          /* the lifting platform */
    const steel = mat(0x2b2e33, { m: .7, r: .35 });
    [[-1.35, -.55], [1.35, -.55], [-1.35, .65], [1.35, .65]].forEach(([x, z]) => box(.09, 2.8, .09, steel, { p: [x, 1.4, z], to: s3, cast: true }));
    [-.55, .65].forEach(z => box(2.8, .09, .09, steel, { p: [0, 2.8, z], to: s3 }));
    [-1, 1].forEach(s => box(.3, .05, .12, steel, { p: [s * 1.25, 1.25, -.5], to: s3 }));
    const wall = ctex(1024, 512, (g, w, h) => { g.fillStyle = '#2c2f33'; g.fillRect(0, 0, w, h); g.fillStyle = '#0b5a31'; g.fillRect(0, h * .55, w, h * .1); g.fillStyle = GOLD; g.fillRect(0, h * .65, w, h * .03);
      g.font = `120px ${FONT_V}`; g.textAlign = 'center'; g.fillStyle = 'rgba(255,196,37,.92)'; g.fillText('NO SHORTCUTS', w / 2, h * .38); });
    plane(20, 7, new THREE.MeshStandardMaterial({ map: wall, roughness: .85 }), { p: [0, 3.5, -4], to: s3 });
    /* plates on a tree, dumbbell rack, chalk bucket */
    const plateM = mat(0x16181b, { r: .55 }), plateG = mat(0x0b6b3a, { r: .5 });
    for (let i = 0; i < 6; i++) cyl(.22 + i * .02, .22 + i * .02, .05, i % 2 ? plateG : plateM, { p: [-3.4, .3 + i * .07, -2.8], to: s3 });
    for (let i = 0; i < 10; i++) { const y = .55 + (i % 2) * .38, x = 2 + Math.floor(i / 2) * .45; [-.13, .13].forEach(dx => cyl(.07, .07, .07, plateM, { p: [x + dx, y, -3.4], r: [0, 0, PI / 2], to: s3 }, 12)); }
    box(2.6, .05, .5, steel, { p: [2.9, .5, -3.4], to: s3 }); box(2.6, .05, .5, steel, { p: [2.9, .88, -3.4], to: s3 });
    cyl(.22, .2, .4, mat(0xd8d2c4, { r: .9 }), { p: [-1.9, .2, .9], to: s3 }, 18);
    /* hanging industrial lamps */
    [-2, 0, 2].forEach((x, i) => { s3.add(bar([x, 6, -.5], [x, 3.6, -.5], .01, mat(0x111111))); const sh = mesh(new THREE.ConeGeometry(.35, .3, 20, 1, true), mat(0x30343a, { m: .6, r: .4, side: THREE.DoubleSide }), { p: [x, 3.5, -.5], to: s3 }); sph(.1, glow(0xffd9a0, 5), { p: [x, 3.4, -.5], to: s3 }); });
    /* the bar and its plates (placed in the Wildcat's paws each frame) */
    const bb = grp({ to: scene }); bb.visible = false;
    /* a long bar that bends under the load: its vertices are re-bent each frame, and each stack of plates rides the tip */
    const barGeo = new THREE.CylinderGeometry(.017, .017, 2.5, 12, 80); barGeo.rotateZ(PI / 2);
    const barMesh = mesh(barGeo, mat(0xc9ccd1, { m: .9, r: .25 }), { to: bb, cast: true });
    barMesh.userData.base = barGeo.attributes.position.array.slice();
    const sides = [-1, 1].map(s => { const g = grp({ to: bb });
      for (let i = 0; i < 7; i++) cyl(i < 5 ? .225 : .16, i < 5 ? .225 : .16, .052, i % 2 ? plateM : plateG, { p: [s * (.74 + i * .06), 0, 0], r: [0, 0, PI / 2], to: g, cast: true }, 32);
      cyl(.045, .045, .07, mat(0xc9ccd1, { m: .9, r: .25 }), { p: [s * 1.17, 0, 0], r: [0, 0, PI / 2], to: g }, 12);
      return [s, g]; });
    bb.userData.bend = (k) => {           /* droop of the bar outside the hands, k in metres at the tip */
      const P = barGeo.attributes.position, B = barMesh.userData.base, sag = x => k * Math.pow(Math.max(0, Math.abs(x) - .3) / .95, 2);
      for (let i = 0; i < P.count; i++) P.array[i * 3 + 1] = B[i * 3 + 1] - sag(B[i * 3]);
      P.needsUpdate = true; barGeo.computeVertexNormals();
      sides.forEach(([s, g]) => { const x = s * .9, slope = 2 * k * (Math.abs(x) - .3) / (.95 * .95); g.position.set(0, -sag(x), 0); g.rotation.z = s * -Math.atan(slope) * 1; g.position.x = 0; });
    };
    s3.userData.bar = bb;
    SETS[2].look = { top: 0x111214, mid: 0x18191c, hor: 0x18191c, sun: [0, -1, 0], sunK: 0, fog: [0x1c1a18, .045], exp: 1.05,
      key: [0xffd9a0, 4, [-2.5, 6, 3.5]], rim: [0xffa860, 3, [3, 4, -4]], fill: [0x6a88c0, .5, [4, 3, 4]], hemi: [0xffd8b0, 0x101010, .25], gain: 1.02, pts: [[0xffd9a0, 6, [-2, 3.3, -.5]], [0xffd9a0, 6, [0, 3.3, -.5]], [0xffd9a0, 6, [2, 3.3, -.5]]] };
  }

  /* ===== Week 4: swimming laps ===== */
  const s4 = set({ at: [1200, 0, 0] });
  const waterT = noiseTex(256, (x, y, R) => { const a = Math.sin(x * .2 + Math.sin(y * .15) * 2) * .5 + Math.sin(y * .23 + x * .07) * .5; const v = 128 + a * 50 + (R() - .5) * 10; return [v, v, 255]; }, { repeat: [10, 10], linear: true });
  {
    const tileT = ctex(512, 512, (g, w) => { g.fillStyle = '#4fb6d8'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, w); g.moveTo(0, i * w / 8); g.lineTo(w, i * w / 8); g.stroke(); } g.fillStyle = '#0b3d6b'; g.fillRect(w * .46, 0, w * .08, w); }, { repeat: [6, 30] });
    plane(16, 60, new THREE.MeshStandardMaterial({ map: tileT, roughness: .4 }), { r: [-PI / 2, 0, 0], p: [0, -1.6, 0], to: s4 });
    const water = mesh(new THREE.PlaneGeometry(16, 60, 1, 1), new THREE.MeshPhysicalMaterial({ color: 0x2a8fb8, roughness: .05, metalness: 0, transparent: true, opacity: .72, normalMap: waterT, normalScale: new THREE.Vector2(.5, .5), clearcoat: 1, clearcoatRoughness: .05 }), { r: [-PI / 2, 0, 0], p: [0, 0, 0], to: s4, recv: false });
    s4.userData.water = water;
    /* lane ropes of floats */
    [-2.5, 2.5, -7.5, 7.5].forEach((x, k) => { const n = 120; const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 10, 6), new THREE.MeshStandardMaterial({ roughness: .4 }), n); const M = new THREE.Matrix4(), c = new THREE.Color();
      for (let i = 0; i < n; i++) { M.makeTranslation(x, .02, -30 + i * .5); m.setMatrixAt(i, M); m.setColorAt(i, c.set(i % 10 < 5 ? 0x0b8a4f : 0xffc425)); } s4.add(m); });
    /* deck, walls, bleachers and backstroke flags */
    [-1, 1].forEach(s => { box(6, .3, 60, mat(0xd9dcd8, { r: .7 }), { p: [s * 11, -.15, 0], to: s4 }); plane(60, 14, mat(0x1e3a52, { r: .9 }), { p: [s * 14, 7, 0], r: [0, -s * PI / 2, 0], to: s4 }); });
    for (let r = 0; r < 6; r++) box(.8, .4, 50, mat(r % 2 ? 0x0b6b3a : 0x0d7a44, { r: .8 }), { p: [-10 + r * -.8, .2 + r * .4, 0], to: s4 });
    for (const z of [-8, 8]) { s4.add(bar([-8, 2.2, z], [8, 2.2, z], .01, mat(0xffffff))); for (let i = 0; i < 30; i++) { const f = mesh(new THREE.ConeGeometry(.12, .3, 3), mat(i % 2 ? 0x0b8a4f : 0xffc425, { side: THREE.DoubleSide }), { p: [-7.5 + i * .52, 2.05, z], r: [PI, 0, 0], to: s4 }); } }
    plane(10, 2, new THREE.MeshStandardMaterial({ map: textTex(['WILDCAT AQUATICS'], 1024, 200, { edge: GOLD }), roughness: .7, emissive: 0x222222 }), { p: [13.95, 6, -6], r: [0, -PI / 2, 0], to: s4 });
    /* overhead light grid */
    for (let x = -8; x <= 8; x += 4) for (let z = -24; z <= 24; z += 6) plane(1.4, .5, glow(0xeaf6ff, 3), { p: [x, 9, z], r: [PI / 2, 0, 0], to: s4 });
    plane(60, 60, mat(0x182a3a, { r: 1 }), { p: [0, 9.05, 0], r: [PI / 2, 0, 0], to: s4 });
    SETS[3].look = { top: 0x182a3a, mid: 0x182a3a, hor: 0x182a3a, sun: [0, -1, 0], sunK: 0, fog: [0x1f4c66, .035], exp: 1.05,
      key: [0xeaf6ff, 3.4, [3, 9, 4]], rim: [0x9fe0ff, 2.2, [-3, 5, -6]], fill: [0x5fb0e0, .8, [-4, 2, 5]], hemi: [0xcfeeff, 0x0a3a5a, .55], gain: 1.05 };
  }

  /* ===== Week 5: pad work with the coach ===== */
  const s5 = set({ at: [1600, 0, 0] });
  {
    plane(30, 30, mat(0x3a3530, { r: .9 }), { r: [-PI / 2, 0, 0], to: s5 });
    plane(5.4, 5.4, mat(0x1f5f8a, { r: .7 }), { r: [-PI / 2, 0, 0], p: [0, .45, 0], to: s5 });
    box(5.6, .45, 5.6, mat(0x222222, { r: .8 }), { p: [0, .22, 0], to: s5 });
    [[-2.7, -2.7], [2.7, -2.7], [-2.7, 2.7], [2.7, 2.7]].forEach(([x, z], i) => cyl(.08, .08, 1.7, mat(i % 2 ? 0xd6312a : 0x1e5fa8, { r: .5 }), { p: [x, 1.3, z], to: s5 }));
    [.95, 1.35, 1.75].forEach(y => { [[-2.7, -2.7, 2.7, -2.7], [-2.7, -2.7, -2.7, 2.7], [2.7, -2.7, 2.7, 2.7]].forEach(q => s5.add(bar([q[0], y, q[1]], [q[2], y, q[3]], .025, mat(0xf2f2f2, { r: .5 })))); });
    const brick = ctex(1024, 512, (g, w, h) => { g.fillStyle = '#3a2622'; g.fillRect(0, 0, w, h); const R = rng(3); for (let r = 0; r < 16; r++) for (let c = 0; c < 17; c++) { const v = 55 + R() * 45; g.fillStyle = `rgb(${v + 35},${v * .55},${v * .45})`; g.fillRect(c * 64 - (r % 2) * 32 + 2, r * 32 + 2, 60, 28); } }, { repeat: [4, 2] });
    plane(30, 10, new THREE.MeshStandardMaterial({ map: brick, roughness: .9 }), { p: [0, 5, -7], to: s5 });
    plane(8, 1.6, new THREE.MeshStandardMaterial({ map: textTex(['WILDCAT BOXING CLUB'], 1024, 200, { bg: '#1b1b1b', edge: GOLD }), roughness: .7 }), { p: [0, 6.2, -6.95], to: s5 });
    [-5, -3.6, 4, 5.4].forEach((x, i) => { s5.add(bar([x, 7, -4], [x, 3.4, -4], .012, mat(0x222222))); cap(.32, 1.1, mat(i % 2 ? 0x7a2420 : 0x23262b, { r: .6 }), { p: [x, 2.6, -4], to: s5, cast: true }); });
    sph(.12, glow(0xffd9a0, 6), { p: [0, 4.6, 0], to: s5 });
    SETS[4].look = { top: 0x121010, mid: 0x161312, hor: 0x161312, sun: [0, -1, 0], sunK: 0, fog: [0x241a16, .04], exp: 1.05,
      key: [0xffe2b8, 4.2, [.5, 7, 2.5]], rim: [0xffa060, 3, [-3, 4, -5]], fill: [0x6a88c0, .5, [4, 3, 4]], hemi: [0xffd8b0, 0x100808, .25], gain: 1.02 };
  }

  /* ===== Week 6: the rope climb, outdoors in a timber rig ===== */
  const s6 = set({ at: [2000, 0, 0] });
  {
    plane(200, 200, new THREE.MeshStandardMaterial({ map: noiseTex(256, (x, y, R) => { const v = R(); return [60 + v * 40, 50 + v * 30, 35 + v * 20]; }, { repeat: [40, 40] }), roughness: 1 }), { r: [-PI / 2, 0, 0], to: s6 });
    const wood = mat(0x7a5432, { r: .85 });
    [-1.6, 1.6].forEach(x => box(.3, 9, .3, wood, { p: [x, 4.5, -.5], to: s6, cast: true }));
    box(3.6, .3, .3, wood, { p: [0, 9, -.5], to: s6, cast: true });
    const ropeT = ctex(64, 256, (g, w, h) => { g.fillStyle = '#c8a46a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a3a'; g.lineWidth = 6; for (let y = -w; y < h; y += 14) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + w * .7); g.stroke(); } }, { repeat: [1, 30] });
    const rope = cyl(.045, .045, 8.8, new THREE.MeshStandardMaterial({ map: ropeT, roughness: .95 }), { p: [0, 4.55, .2], to: s6, cast: true }, 12);
    s6.userData.ropeX = 0; s6.userData.ropeZ = .2;
    /* tyres, a cargo net, a wall and pine trees under a cold morning sky */
    for (let i = 0; i < 8; i++) torus(.45, .16, mat(0x1b1b1b, { r: .8 }), { p: [-6 + (i % 2) * 1.1, .16, -3 + Math.floor(i / 2) * 1.3], r: [PI / 2, 0, 0], to: s6, cast: true }, TAU, 20);
    box(5, 3, .3, wood, { p: [6, 1.5, -4], to: s6 }); plane(4.6, 1, new THREE.MeshStandardMaterial({ map: textTex(['WILDCAT PROVING GROUND'], 1024, 220, { edge: GOLD }) }), { p: [6, 2.2, -3.84], to: s6 });
    const R = rng(12);
    for (let i = 0; i < 60; i++) { const x = -60 + R() * 120, z = -14 - R() * 50, h = 6 + R() * 9; cyl(.2, .3, h * .3, mat(0x4a3420), { p: [x, h * .15, z], to: s6 }, 6); for (let k = 0; k < 3; k++) mesh(new THREE.ConeGeometry(h * (.32 - k * .08), h * .45, 8), mat(0x1f3d2a, { r: 1 }), { p: [x, h * (.4 + k * .2), z], to: s6 }); }
    SETS[5].look = { top: 0x4a6a9a, mid: 0x9ab4cc, hor: 0xe8d8c0, sun: [.6, .25, -.8], sunC: 0xffe2b0, sunK: 1, clouds: .7, fog: [0xb8c4c8, .02], exp: 1.0,
      key: [0xffe2b8, 3.4, [12, 8, -6]], rim: [0xfff0d0, 2.4, [6, 6, -12]], fill: [0x8aa8d8, .9, [-8, 6, 10]], hemi: [0xcfe0ff, 0x3a3020, .6], gain: 1.0 };
  }

  /* ===== Week 7: the summit at sunrise ===== */
  const s7 = set({ at: [2400, 0, 0] });
  {
    const rockT = noiseTex(256, (x, y, R) => { const v = 90 + R() * 60 + Math.sin(x * .3) * 10; return [v, v * .95, v * .9]; }, { repeat: [4, 4] });
    const rockM = new THREE.MeshStandardMaterial({ map: rockT, roughness: .95, flatShading: true });
    const peak = (r, h, x, z, seed, m = rockM) => { const g = new THREE.ConeGeometry(r, h, 9, 6); const p = g.attributes.position, R = rng(seed); for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = (1 - (y + h / 2) / h); p.setX(i, p.getX(i) * (1 + (R() - .5) * .35 * k)); p.setZ(i, p.getZ(i) * (1 + (R() - .5) * .35 * k)); p.setY(i, y + (R() - .5) * h * .04); } g.computeVertexNormals(); return mesh(g, m, { p: [x, h / 2 - .01, z], to: s7, cast: true }); };
    /* the summit block he stands on */
    const top = new THREE.DodecahedronGeometry(1.6, 1); const tp = top.attributes.position, RR = rng(5); for (let i = 0; i < tp.count; i++) tp.setY(i, Math.min(tp.getY(i), .2 + RR() * .08)); top.computeVertexNormals();
    mesh(top, rockM, { p: [0, -.25, 0], s: [1.3, 1, 1.2], to: s7, cast: true });
    peak(6, 14, 0, 4, 2).position.y = -7.4;
    const snowM = new THREE.MeshStandardMaterial({ color: 0xf2f4f8, roughness: .7, flatShading: true });
    const far = [[60, 70, -120, -260, 3], [90, 110, 40, -340, 4], [70, 80, 160, -280, 6], [50, 60, -220, -220, 7], [80, 90, 260, -200, 8], [120, 120, -60, -420, 9]];
    far.forEach(([r, h, x, z, s]) => { const m = peak(r, h, x, z, s, mat(0x6a6f88, { r: 1, flatShading: true })); m.position.y = h / 2 - 60; const c = peak(r * .32, h * .32, x, z, s + 20, snowM); c.position.y = h - 60 - h * .16; });
    /* a sea of cloud below */
    const cloudM = new THREE.MeshBasicMaterial({ map: dot, color: 0xffd9c0, transparent: true, opacity: .55, depthWrite: false, fog: false });
    const R = rng(21); for (let i = 0; i < 160; i++) { const sp = new THREE.Sprite(cloudM); const a = R() * TAU, d = 20 + R() * 180; sp.position.set(Math.cos(a) * d, -14 - R() * 10, Math.sin(a) * d - 40); const s = 30 + R() * 50; sp.scale.set(s, s * .35, 1); s7.add(sp); }
    /* the flag: a pole and a cloth that waves */
    const flag = grp({ to: scene }); flag.visible = false;
    cyl(.025, .025, 2.6, mat(0xb8bcc2, { m: .8, r: .3 }), { p: [0, 1.0, 0], to: flag, cast: true }, 10);
    sph(.05, mat(GOLD, { m: .6, r: .3 }), { p: [0, 2.32, 0], to: flag });
    const flagT = ctex(1024, 640, (g, w, h) => { g.fillStyle = GREEN; g.fillRect(0, 0, w, h); g.fillStyle = GOLD; g.fillRect(0, h * .84, w, h * .16); g.font = `420px ${FONT_V}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 26; g.strokeStyle = INK; g.strokeText('WU', w / 2, h * .44); g.fillStyle = '#fff'; g.fillText('WU', w / 2, h * .44); });
    const clothG = new THREE.PlaneGeometry(1.3, .8, 24, 10); clothG.translate(.65, 0, 0);
    const cloth = mesh(clothG, new THREE.MeshStandardMaterial({ map: flagT, side: THREE.DoubleSide, roughness: .8 }), { p: [0, 1.88, 0], to: flag, cast: true });
    cloth.userData.base = clothG.attributes.position.array.slice();
    s7.userData.flag = flag; s7.userData.cloth = cloth;
    SETS[6].look = { top: 0x1d2c55, mid: 0xd87a5a, hor: 0xffc070, sun: [.25, .07, -1], sunC: 0xffb050, sunK: 1.6, clouds: .35, fog: [0xd89070, .004], exp: 1.0,
      key: [0xffb060, 4.2, [8, 3, -26]], rim: [0xff9a50, 3, [3, 4, -20]], fill: [0x6a7ac8, 1.0, [-10, 8, 12]], hemi: [0xffd0b0, 0x2a2440, .5], gain: 1.02 };
  }

  /* breath in cold air (Week 1, Week 6, summit) and sweat flicks (gym weeks) */
  const puffM = new THREE.SpriteMaterial({ map: dot, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const puffs = []; for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(puffM.clone()); s.visible = false; scene.add(s); puffs.push(s); }
  const dropM = new THREE.MeshStandardMaterial({ color: 0xe8f4ff, roughness: .05, metalness: .2, transparent: true, opacity: .85 });
  const drops = []; for (let i = 0; i < 14; i++) { const d = sph(.012, dropM, { to: scene }, 8, 6); d.visible = false; drops.push(d); }
  /* chalk dust (Week 3), splash spray (Week 4) */
  const dustM = new THREE.SpriteMaterial({ map: dot, color: 0xf2efe8, transparent: true, opacity: 0, depthWrite: false });
  const dust = []; for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(dustM.clone()); s.visible = false; scene.add(s); dust.push(s); }

  /* the week caption, drawn into the frame (bottom left, a gritty stencil plate) */
  const capC = document.createElement('canvas'); capC.width = 1920; capC.height = 1080; const cg = capC.getContext('2d');
  const capT = new THREE.CanvasTexture(capC); capT.colorSpace = THREE.SRGBColorSpace;
  const hud = new THREE.Scene(), hudCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  hud.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: capT, transparent: true, depthTest: false, toneMapped: false })));
  function caption(t) {
    cg.clearRect(0, 0, 1920, 1080);
    const w = WEEKS.find(w => t >= w.a && t < w.a + w.d); if (!w) return;
    const u = t - w.a, inK = eOut(seg(u, .12, .45)), outK = w.n === 7 ? 1 - ss(t, POINT_AT - .6, POINT_AT - .1) : 1 - ss(u, w.d - .25, w.d - .02);
    const k = inK * outK; if (k <= 0) return;
    cg.save(); cg.globalAlpha = k; cg.translate(-60 * (1 - inK), 0);
    const x = 96, y = 760;
    cg.fillStyle = 'rgba(8,12,10,.62)'; cg.fillRect(x - 28, y - 96, 760, 250);
    cg.fillStyle = GOLD; cg.fillRect(x - 28, y - 96, 12, 250);
    cg.font = `italic 34px Georgia, serif`; cg.fillStyle = 'rgba(255,255,255,.82)'; cg.fillText(w.line, x, y + 118);
    cg.textBaseline = 'alphabetic'; cg.textAlign = 'left';
    cg.font = `92px ${FONT_V}`; cg.fillStyle = GOLD; cg.fillText(`WEEK ${w.n}`, x, y);
    fitText(cg, w.title, 700, 50, FONT_D); cg.fillStyle = '#ffffff'; cg.fillText(w.title, x, y + 64);
    
    /* training-tape week ticker across the top: one box lights per week done */
    cg.restore();
    cg.save(); cg.globalAlpha = Math.min(1, k * 1.2);
    for (let i = 0; i < 7; i++) { const on = i < w.n; cg.fillStyle = on ? GOLD : 'rgba(255,255,255,.22)'; cg.fillRect(x + i * 46, y - 140, 36, 10); }
    cg.restore();
  }

  /* post: bloom, then a gritty film look: warm grade, crushed blacks, vignette, gate weave, flicker and grain */
  const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(16, 16), .3, .45, 1.0); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const film = new ShaderPass({ uniforms: { tDiffuse: { value: null }, time: { value: 0 }, asp: { value: 16 / 9 }, flick: { value: 1 }, fade: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float time, asp, flick, fade; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time * 37.1) * 43758.5453); }
      void main(){ vec2 uv = vUv; vec2 d = uv - .5; float r = length(d * vec2(asp, 1.)) / length(vec2(asp, 1.) * .5);
        vec2 off = d * .003 * r * r;
        vec3 c = vec3(texture2D(tDiffuse, uv + off).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - off).b);
        float l = dot(c, vec3(.299,.587,.114));
        c = mix(vec3(l), c, .86);                                   /* a little less saturated */
        c = pow(c, vec3(1.06, 1.0, .94)) * vec3(1.04, 1.0, .92);    /* warm */
        c = (c - .03) * 1.06;                                       /* crushed blacks */
        c *= mix(1., .38, smoothstep(.4, 1.3, r));
        c *= flick;
        c += (h(uv * 1300.) - .5) * .055;
        gl_FragColor = vec4(max(c, 0.) * fade, 1.); }` });
  composer.addPass(film);

  function size(w, h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2); camera.aspect = w / h; camera.updateProjectionMatrix(); furView(renderer); }

  function applyLook(L, origin) {
    sky.material.uniforms.top.value.set(L.top); sky.material.uniforms.mid.value.set(L.mid); sky.material.uniforms.hor.value.set(L.hor);
    sky.material.uniforms.sun.value.set(...L.sun).normalize(); sky.material.uniforms.sunC.value.set(L.sunC || 0xffd9a0); sky.material.uniforms.sunK.value = L.sunK; sky.material.uniforms.clouds.value = L.clouds || 0;
    sky.position.copy(origin);
    scene.fog = new THREE.FogExp2(L.fog[0], L.fog[1]);
    renderer.toneMappingExposure = L.exp * .82;
    const aim = (l, a) => { l.color.set(a[0]); l.intensity = a[1] * .75; l.position.set(origin.x + a[2][0], a[2][1], origin.z + a[2][2]); l.target.position.copy(origin).setY(1); };
    aim(keyL, L.key); aim(rim, L.rim); aim(fill, L.fill);
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2] * .7;
    pts.forEach((p, i) => { const q = L.pts && L.pts[i]; p.intensity = q ? q[1] : 0; if (q) { p.color.set(q[0]); p.position.set(origin.x + q[2][0], q[2][1], origin.z + q[2][2]); } });
    cat.coatGain(L.gain || 1);
  }

  /* ---------- each week's action. u = seconds into the shot. Returns { cam: [pos, target], fov } in set space ---------- */
  const W = (k) => SETS[k].g.position;
  const at = (k, p) => [W(k).x + p[0], W(k).y + p[1], W(k).z + p[2]];
  function hideProps() { SETS[2].g.userData.bar.visible = false; SETS[6].g.userData.flag.visible = false; coach.root.visible = false; puffs.forEach(p => { p.visible = false; }); drops.forEach(d => { d.visible = false; }); dust.forEach(d => { d.visible = false; }); }

  const ACT = [
    /* Week 1: sprinting along the track; the camera races beside him, low */
    (u, t) => {
      const x = -6 + u * 5.2, ph = (x + 6) / (STRIDE * 3.2);
      cat.wear([]); cat.pose({ ...walk(ph, 1.6, { fwd: .34, curl: 1 }), jaw: .55, mood: 1, t, pos: at(0, [x, 0, .9]), face: PI / 2 });
      breath(u, t, cat, .9, 1);
      const cx = x + lerp(3.0, 1.1, eIO(seg(u, 0, 2.9)));
      return { cam: [at(0, [cx, .62, 3.55]), at(0, [x + .2, .95, .9])], fov: 42 };
    },
    /* Week 2: a takedown drill on the dummy */
    (u, t) => {
      const dum = SETS[1].g.userData.dum;
      const grab = ss(u, .55, .95), lift = ss(u, 1.05, 1.55), drop = ss(u, 1.45, 1.95);
      dum.rotation.set(0, 0, 0); dum.position.set(0, 0, .55);
      dum.rotation.x = -drop * 1.5; dum.position.z = .55 + drop * .25; dum.position.y = lift * .25 * (1 - drop);
      const stanceL = [.5, .9, -.4, .22], driveL = [.9, 1.5, -.6, .24];
      const base = { ...stand(t), bob: -.22 - grab * .12, lean: [.25 + grab * .35 - drop * .1, 0, 0], head: [-.25, 0, 0], legL: stanceL.map((v, i) => lerp(v, driveL[i], grab)), legR: [.15, .5, -.35, .22], jaw: .7, mood: 1 };
      const reach = s => ({ to: [s * lerp(.55, .3, grab), lerp(1.05, .9, grab) + lift * .25, lerp(.6, .9, grab)], pole: [s, -.5, -.3], thumb: [-s * .3, .5, 1], curl: lerp(.5, .9, grab) });
      cat.wear(['headband']); cat.pose({ ...base, armL: reach(1), armR: reach(-1), t, pos: at(1, [0, 0, -.25 - grab * .15]), face: 0 });
      sweat(u, t, cat, .4);
      const a = lerp(-.62, -.42, eIO(seg(u, 0, 2.6)));
      return { cam: [at(1, [Math.sin(a) * 4.0, 1.9, Math.cos(a) * 4.0 + .2]), at(1, [-.1, .85, .1])], fov: 38 };
    },
    /* Week 3: two big squats with the bar on his back */
    (u, t) => {
      const rep = .5 - .5 * Math.cos(seg(u, .15, 2.45) * TAU * 2), d = eIO(rep);
      const legs = [lerp(0, 1.35, d), lerp(0, 2.15, d), lerp(0, -.82, d), .2 + d * .05];
      cat.wear(['headband']); cat.pose({ ...stand(t), bob: -.36 * d, lean: [lerp(.05, .5, d), 0, 0], head: [lerp(.05, -.4, d), 0, 0], legL: legs, legR: legs.slice(),
        armL: { to: [.98, 1.32, -.26], t: true, pole: [.4, -1, -.2], thumb: [0, 1, .3], curl: 1 }, armR: { to: [-.98, 1.32, -.26], t: true, pole: [-.4, -1, -.2], thumb: [0, 1, .3], curl: 1 },
        jaw: lerp(.3, .9, d), mood: 1, t, pos: at(2, [0, 0, 0]), face: 0 });
      const bb = SETS[2].g.userData.bar, a = cat.gripPos('L'), b = cat.gripPos('R');
      bb.visible = true; bb.position.copy(a).add(b).multiplyScalar(.5); bb.quaternion.setFromUnitVectors(v3(1, 0, 0), a.clone().sub(b).normalize());
      bb.userData.bend(.2 + .1 * d + .04 * Math.sin(u * 9) * (1 - d));
      sweat(u, t, cat, .7); chalk(u, t, at(2, [0, 0, 0]));
      const z = lerp(4.6, 3.9, eIO(seg(u, 0, 2.5)));
      return { cam: [at(2, [-1.6, .5, z]), at(2, [0, .95 - d * .2, 0])], fov: 38 };
    },
    /* Week 4: freestyle laps, filmed from the water's surface */
    (u, t) => {
      const z = -3 + u * 1.5, w = t * 5.4;
      const arm = (s, ph) => { const c = (ph % TAU + TAU) % TAU / TAU; /* 0..1 stroke */
        if (c < .55) { const k = c / .55; return { to: [s * lerp(.35, .62, k), lerp(2.35, .55, k), lerp(.25, .45, Math.sin(k * PI))], pole: [s, .2, 1], thumb: [0, -1, .2], curl: .1 }; }
        const k = (c - .55) / .45; return { to: [s * lerp(.62, .35, k), lerp(.55, 2.35, k), lerp(-.1, -.5, Math.sin(k * PI))], pole: [s, -.2, -1], thumb: [0, 1, 0], curl: .3 }; };
      const kick = Math.sin(t * 14) * .3;
      cat.wear([]); cat.pose({ pitch: PI / 2 - .1, lean: [0, Math.sin(w) * .25, 0], head: [-1.2, Math.sin(w) * .45, 0], legL: [kick, .12, .5, .05], legR: [-kick, .12, .5, .05],
        armL: arm(1, w), armR: arm(-1, w + PI), jaw: .4, mood: .8, t, pos: at(3, [0, -.3, z]), face: 0 });
      splash(u, t, cat);
      SETS[3].g.userData.water.material.normalMap.offset.set(t * .02, -t * .05);
      return { cam: [at(3, [3.4, .95, z + 1.6]), at(3, [0, .05, z + .45])], fov: 38 };
    },
    /* Week 5: one-two combinations into the coach's pads */
    (u, t) => {
      coach.root.visible = true;
      const punches = [[.25, 'L'], [.55, 'R'], [.95, 'L'], [1.15, 'R'], [1.5, 'L'], [1.7, 'L'], [1.9, 'R']];
      const hit = k => { let v = 0; punches.forEach(([s, kk]) => { if (kk === k) v = Math.max(v, Math.sin(PI * clamp((u - s) / .2))); }); return v; };
      const fist = (s, k) => ({ to: [s * lerp(.36, .14, k), lerp(1.55, 1.68, k), lerp(.55, 1.42, k)], pole: [s, -1, -.3], thumb: [0, 1, .2], curl: 1 });
      cat.wear(['headband']); cat.pose({ ...stand(t), bob: -.05 + Math.sin(t * 9) * .02, lean: [.12, (hit('L') - hit('R')) * .3, 0], head: [-.1, 0, 0], legL: [.25, .35, -.2, .2], legR: [-.15, .25, -.1, .2],
        armL: fist(1, hit('L')), armR: fist(-1, hit('R')), jaw: .5 + (hit('L') + hit('R')) * .3, mood: 1, t, pos: at(4, [0, .45, -.5]), face: 0 });
      /* the coach catches each punch on an open paw and calls the next one */
      const padAt = (s, k) => ({ to: [s * .3, 1.62, lerp(.55, .4, k)], pole: [s, -1, -.3], thumb: [-s * .2, 1, .2], curl: .15 });
      coach.pose({ ...stand(t), lean: [-.05, 0, 0], head: [-.05, 0, 0], legL: [.1, .2, -.1, .2], legR: [-.1, .2, -.1, .2], armL: padAt(1, hit('R')), armR: padAt(-1, hit('L')), jaw: .35 + .35 * Math.abs(Math.sin(t * 6)), mood: .2, t, pos: at(4, [0, .45, .95]), face: PI });
      sweat(u, t, cat, 1);
      const a = lerp(.95, .7, eIO(seg(u, 0, 2.2)));
      return { cam: [at(4, [Math.sin(a) * 4.8, 1.5, Math.cos(a) * 1.4 + .25]), at(4, [0, 1.3, .25])], fov: 42 };
    },
    /* Week 6: up the rope, hand over hand */
    (u, t) => {
      const rx = SETS[5].g.userData.ropeX, rz = SETS[5].g.userData.ropeZ;
      const climb = u * .95, y = .1 + climb, ph = u * 5.6;
      const hand = (s, off) => { const c = ((ph + off) % TAU) / TAU, up = c < .5 ? ss(c, 0, .5) : 1 - ss(c, .5, 1); return { to: at(5, [rx + s * .02, y + (1.85 + up * .32) * .6, rz]), w: true, pole: [s, -.6, -.4], thumb: [0, 1, 0], curl: 1 }; };
      const leg = Math.sin(ph) * .2;
      cat.wear([]); cat.pose({ bob: 0, lean: [.1, 0, 0], head: [-.35, 0, 0], legL: [.9 + leg, 1.3, -.2, .08], legR: [.8 - leg, 1.4, -.2, .08], armL: hand(1, 0), armR: hand(-1, PI), jaw: .6, mood: 1, t, pos: at(5, [rx, y, rz - .4]), face: 0 });
      breath(u, t, cat, 1.2, .7);
      return { cam: [at(5, [1.9, lerp(.6, 2.6, eIO(seg(u, 0, 2.2))), 3.0]), at(5, [0, y + 1.1, 0])], fov: 40 };
    },
    /* Week 7: the last step onto the summit, the flag, then he turns and points at you */
    (u, t) => {
      const flag = SETS[6].g.userData.flag, cloth = SETS[6].g.userData.cloth;
      flag.visible = true;
      const step = ss(u, 0, 1.2), raise = ss(u, 1.3, 2.0), plant = ss(u, 2.15, 2.5), turn = ss(u, 2.9, 3.5), pt = ss(t, POINT_AT - .1, POINT_AT + .3);
      let p;
      const pos = at(6, [lerp(-.2, 0, step), lerp(-.35, 0, step), lerp(.9, 0, step)]);
      if (u < 1.2) p = { ...walk(u * 4.2, .9 * (1 - step), { fwd: .25 }), jaw: .5, mood: .9 };
      else p = { ...stand(t), jaw: .35, mood: .9 };
      /* flag pole in the left paw: up high, then driven into the rock beside him */
      const up = { to: [.62, 2.38, .25], pole: [1, -.3, -.4], thumb: [0, 1, 0], curl: 1 }, down = { to: [.78, 1.35, .45], pole: [1, -1, -.2], thumb: [0, 1, 0], curl: 1 };
      let armL = { to: [.84, .9, .2], pole: [1, -.4, -.5], thumb: [0, 1, 0], curl: 1 };
      if (u >= 1.2) armL = raise < 1 ? mix({ armL }, { armL: up }, raise).armL : mix({ armL: up }, { armL: down }, plant).armL;
      p = { ...p, armL, armR: ARM.hip(-1), head: [lerp(-.2, -.35, raise * (1 - plant)), 0, 0], jaw: lerp(.4, 1, raise * (1 - plant * .6)) };
      if (u > 2.6) { /* let go of the flag (it stays planted), turn to the camera, and point */
        const point = { ...stand(t), lean: [.06, -.08, 0], head: [.04, .05, 0], look: [0, -.05], armL: { to: [.62, 1.86, .98], pole: [.8, -1, -.3], thumb: [0, 1, .1], curl: 1 }, armR: ARM.hip(-1), jaw: .45, mood: .25, legL: [0, 0, 0, .12], legR: [0, 0, 0, .12] };
        const hips = { ...stand(t), armL: ARM.hip(1), armR: ARM.hip(-1), head: [-.12, 0, 0], jaw: .3, mood: .6, legL: [0, 0, 0, .14], legR: [0, 0, 0, .14] };
        p = mix(mix(p, hips, ss(u, 2.6, 3.0)), point, pt);
      }
      const face = lerp(-PI * .75, -PI * .08, turn) * 1;
      cat.wear([]); cat.pose({ ...p, t, pos, face });
      if (pt > 0) { const f = cat.arm.L.fingers[0]; f[0].rotation.z *= 1 - pt; f[1].rotation.z *= 1 - pt; }
      /* the flag: in his paw until planted, then standing in the rock */
      if (u < 2.5) { cat.hold('L', flag); flag.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), 0)); flag.up.set(0, 1, 0); const g = cat.gripPos('L'); flag.position.copy(g).add(v3(0, -1.0, 0)); flag.quaternion.identity(); flag.rotation.z = -.1 * (1 - plant); }
      else { flag.position.copy(v3(...at(6, [.5, -.05, -.2]))); flag.quaternion.identity(); }
      if (u >= 2.5) { /* snap stays planted where it was put */ }
      const ca = cloth.geometry.attributes.position, b = cloth.userData.base;
      for (let i = 0; i < ca.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; ca.setZ(i, Math.sin(x * 4 - t * 9 + y * 2) * .09 * x + Math.sin(x * 9 - t * 13) * .02 * x); }
      ca.needsUpdate = true; cloth.geometry.computeVertexNormals();
      breath(u, t, cat, 1.4, .8);
      /* camera: a slow crane around and up, ending framed on him with the sunrise behind */
      const k = eIO(seg(u, 0, 3.6));
      const ang = lerp(-2.4, -.45, k), dist = lerp(5.2, 3.3, k), h = lerp(.4, 1.2, k);
      return { cam: [at(6, [Math.sin(ang) * dist, h, -Math.cos(ang) * dist * -1]), at(6, [lerp(0, .25, k), lerp(1.0, 1.25, k), 0])], fov: lerp(42, 36, k) };
    },
  ];

  /* breath puffs from the mouth */
  function breath(u, t, c, every, k) {
    const head = new THREE.Vector3(); c.head.getWorldPosition(head); const fwd = v3(0, -.05, 1).applyQuaternion(c.root.quaternion);
    puffs.forEach((s, i) => { const age = ((t + i * every / puffs.length * 3) % (every * 1.8)); const live = age < 1.2;
      s.visible = live; if (!live) return; s.position.copy(head).addScaledVector(fwd, .35 + age * .5).add(v3(0, -.08 + age * .12, 0)); const sc = .12 + age * .45; s.scale.set(sc, sc, sc); s.material.opacity = .22 * k * (1 - age / 1.2) * ss(age, 0, .1); });
  }
  /* sweat drops flicked off the head */
  function sweat(u, t, c, k) {
    const head = new THREE.Vector3(); c.head.getWorldPosition(head);
    drops.forEach((d, i) => { const per = .7 + hash(i) * .5, age = (t + hash(i * 3) * per) % per; d.visible = hash(i * 7) < k;
      const a = hash(i * 11) * TAU; d.position.copy(head).add(v3(Math.cos(a) * (.25 + age * .9), .25 + age * 1.2 - age * age * 4.9, Math.sin(a) * (.25 + age * .9))); d.scale.set(1, 1.6, 1); });
  }
  function chalk(u, t, base) {
    dust.forEach((s, i) => { const age = (u + hash(i) * 2) % 2.4; s.visible = true; s.position.set(base[0] + (hash(i * 3) - .5) * 1.8, .2 + age * .5 + hash(i * 5) * 1.6, base[2] + (hash(i * 7) - .5) * 1.4);
      const sc = .3 + age * .4; s.scale.set(sc, sc, sc); s.material.opacity = .05 * (1 - age / 2.4); });
  }
  function splash(u, t, c) {
    dust.forEach((s, i) => { const k = i % 2 ? 'L' : 'R', g = c.gripPos(k); const age = (t * 2 + hash(i)) % 1; s.visible = g.y < .5; s.position.set(g.x + (hash(i * 3) - .5) * .4, .03 + Math.max(0, age * .35 - age * age * .4), g.z + (hash(i * 5) - .5) * .4);
      const sc = .06 + age * .16; s.scale.set(sc, sc, sc); s.material.opacity = .28 * (1 - age); s.material.color.set(0xeaf8ff); });
  }

  /* ---------- the moment at time t ---------- */
  let cur = -1;
  function probe(t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    const wi = WEEKS.findIndex(w => t >= w.a && t < w.a + w.d), k = wi < 0 ? 6 : wi;
    if (k !== cur) { SETS.forEach((s, i) => { s.g.visible = i === k; }); applyLook(SETS[k].look, SETS[k].g.position); cur = k; }
    hideProps();
    return ACT[k](t - WEEKS[k].a, t);
  }
  function seek(t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    const v = probe(t), wi = cur, w = WEEKS[wi], u = t - w.a;
    /* hand-held life, a touch more as the training intensifies */
    const sh = .006 + wi * .002;
    camera.position.set(v.cam[0][0] + Math.sin(t * 1.7) * sh, v.cam[0][1] + Math.sin(t * 2.3 + 1) * sh, v.cam[0][2]);
    camera.lookAt(v.cam[1][0] + Math.sin(t * 1.1) * sh * 2, v.cam[1][1] + Math.cos(t * 1.4) * sh * 2, v.cam[1][2]);
    camera.fov = v.fov; camera.updateProjectionMatrix();
    keyL.shadow.camera.position.copy(keyL.position);
    const cp = cat.root.position; keyL.target.position.set(cp.x, 1, cp.z);
    /* cuts: a quick dip and a flash of light leak on every cut, and a fade at the loop point */
    const fadeIn = ss(u, 0, .12), fadeOut = wi === 6 ? 1 - ss(t, LOOP - .45, LOOP) : 1 - ss(u, w.d - .08, w.d);
    film.uniforms.fade.value = Math.min(fadeIn, fadeOut) * (wi === 0 ? ss(t, 0, .35) : 1);
    film.uniforms.flick.value = 1 + Math.sin(t * 61) * .012 + Math.sin(t * 23) * .01;
    film.uniforms.time.value = t % 7.3; film.uniforms.asp.value = camera.aspect;
    caption(t); capT.needsUpdate = true;
    renderer.autoClear = true; composer.render();
    renderer.autoClear = false; renderer.render(hud, hudCam); renderer.autoClear = true;
  }

  size(+(Q.get('w') || 1920), +(Q.get('h') || 1080));
  window.__gd = { seek, probe, size, LOOP, WEEKS, POINT_AT, ready: true, renderer, scene, camera };
  const t0 = Q.has('t') ? +Q.get('t') : null;
  if (t0 !== null) { for (let k = Math.max(0, t0 - 1.5); k < t0; k += 1 / 30) probe(k); seek(t0); }
  else if (!Q.has('rec')) { const start = performance.now(); (function loop() { seek((performance.now() - start) / 1000); requestAnimationFrame(loop); })(); }
}
build().catch(e => { console.error(e); document.body.dataset.error = String(e && e.stack || e); });
