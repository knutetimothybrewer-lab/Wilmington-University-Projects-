/* The training montage: the course homepage banner. A 30-second silent loop in the spirit of the classic gritty training
   montage, cut like a film trailer: the WU Wildcat (the shared 3D model) trains one discipline per course week, each week
   covered by two or three camera angles, with a speed ramp that freezes the peak of each effort, a gold stamp as each week
   is done, his teammates and coach cheering him on and a small AI coach drone showing his progress. Between the weeks he
   studies late by lamplight. It ends on a mountain summit at sunrise: he plants the WU flag, Week 1 plays beside Week 7 in a
   split screen, he turns and points at the viewer ("Click here to see your journey") and the camera pulls back over the
   cliffs and the trail of training spots below (the banner page then dims the picture and brings the button to the middle).
   Each scene is its own module in src/m/ (its set, its action and its shots); only the scene on screen is drawn.
   ?t=SECONDS opens paused; window.__gd.seek(t) draws any moment and __gd.shot(t, n) blends n moments into one frame of motion blur. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, eOut, path, v3, fitText, FONT_V, FONT_D, softDot } from './kit.js';
import { useRenderer } from './detail.js';
import { makePost } from './post.js';
import { Sprites } from './fx.js';
import { GOLD } from './m/common.js';
import { Wildcat } from '../../wildcat-3d/src/wildcat.js';
import { furView } from '../../wildcat-3d/src/fur.js';
import { Sculpt, ell, both, skin, castIn } from '../../wildcat-3d/src/sculpt.js';
import { week1 } from './m/w1.js';
import { week2 } from './m/w2.js';
import { week3 } from './m/w3.js';
import { week4 } from './m/w4.js';
import { week5 } from './m/w5.js';
import { week6 } from './m/w6.js';
import { week7 } from './m/w7.js';
import { study } from './m/study.js';
import { makeBuddy } from './m/buddy.js';
import { drape, restKnit, seamNormals } from './m/drape.js';

/* an athlete's build for the training montage: broad chest and delts, flared lats, a narrow waist, bigger arms and legs.
   The sweater stops at his waist like a shirt, finished with a ribbed band there; below it his gold fur hips carry on into his
   legs. Only this banner's Wildcat changes; the shared model is untouched. Torso space: his hips pivot at y = 0. */
const WAIST = .12, HEM = [.07, .25];   /* the knit ends at WAIST, inside the ribbed band that runs from HEM[0] up to HEM[1] */
function athleteTorso() {
  return new Sculpt().add(ell(0, .3, 0, .4, .52, .35))
    .add(ell(0, .22, -.01, .45, .28, .37), .12)          /* the sweater falls fairly straight from his lats to the hem, like a shirt */
    .add(ell(0, .78, .01, .72, .38, .46), .14)
    .add(both(ell(.26, .8, .29, .3, .19, .19)), .09)
    .add(both(ell(.47, .6, -.06, .22, .32, .28)), .14)
    .add(both(ell(.68, .94, 0, .3, .27, .28)), .12)
    .add(ell(0, 1.03, -.04, .47, .18, .32), .12).fn();
}
/* his hips under the hem: pelvis and glutes, flush with the hem's edge and narrowing as they go up inside the sweater */
function athleteHips() {
  return new Sculpt().add(ell(0, -.08, -.04, .48, .22, .3))
    .add(both(ell(.18, -.1, -.13, .25, .24, .22)), .1)
    .add(ell(0, .02, .06, .36, .14, .24), .08).fn();       /* lower belly, so the hem does not hang over a hollow */
}
/* the ribbed band: a lathe (so the rib pattern and the seam at the back stay as they were), each point then pushed out to
   just outside the knit at its height (below the knit's edge, at the edge's width). Profile: how far outside the knit, bottom to top. */
function hemGeo(F) {
  const prof = [[-.012, HEM[0] + .004], [.004, HEM[0]], [.014, HEM[0] + .012], [.019, HEM[0] + .04], [.02, HEM[0] + .08], [.019, HEM[0] + .12], [.015, HEM[1] - .03], [.008, HEM[1] - .008], [-.004, HEM[1]], [-.016, HEM[1] + .004]];
  const segs = 128, g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(1 + p[0], p[1])), segs, PI, TAU), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = Math.max(P.getY(i), WAIST + .02), z = P.getZ(i), r = Math.hypot(x, z), a = Math.atan2(x, z);
    const rr = castIn(F, [0, y, 0], [Math.sin(a), 0, Math.cos(a)], 1.2) + (r - 1);
    P.setXYZ(i, Math.sin(a) * rr, P.getY(i), Math.cos(a) * rr);
  }
  g.computeVertexNormals(); seamNormals(g, [segs, prof.length]);
  g.userData.seam = [segs, prof.length];
  return g;
}
function makeAthlete(cat) {
  const F = athleteTorso(), layers = [];
  cat.torso.children.slice().forEach(o => {
    if (!o.isMesh) return;
    const key = o.material.customProgramCacheKey ? o.material.customProgramCacheKey() : '';
    if (key.startsWith('wcKnit92') && o.geometry.type === 'BufferGeometry') {
      /* cut off at the waist and left open there like a real sweater; the inside shows if you look up under the hem */
      const g = skin((x, y, z) => Math.max(F(x, y, z), WAIST - y), [-1.1, WAIST - .05, -.6], [1.1, 1.3, .6], .014 * cat.Q.h), I = g.index.array, Pp = g.attributes.position.array, keep = [];
      for (let k = 0; k < I.length; k += 3) {
        const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3;
        const ux = Pp[b] - Pp[a], uy = Pp[b + 1] - Pp[a + 1], uz = Pp[b + 2] - Pp[a + 2], vx = Pp[c] - Pp[a], vy = Pp[c + 1] - Pp[a + 1], vz = Pp[c + 2] - Pp[a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1;
        if ((Pp[a + 1] + Pp[b + 1] + Pp[c + 1]) / 3 < WAIST + .03 && ny / nl < -.55) continue;
        keep.push(I[k], I[k + 1], I[k + 2]);
      }
      g.setIndex(keep);
      o.geometry = g; o.material.side = THREE.DoubleSide; restKnit(o.material); layers.push([o, 0]);
    }
    else if (o.geometry.type === 'LatheGeometry') { o.geometry = hemGeo(F); o.scale.set(1, 1, 1); layers.push([o, .02]); }
    else if (o.material.map && o.material.alphaTest === .5) { o.geometry = cat._patch(F, [-.62, .62], [.39, .93], .014, o.material).geometry; layers.push([o, .014]); }
  });
  /* gold fur hips below the hem, combed down like his legs; no fur where they go up inside the sweater */
  const gold = new THREE.Color(0xe29004), dark = new THREE.Color(0xbc8004);
  const hips = new THREE.Mesh(skin(athleteHips(), [-.6, -.34, -.5], [.6, .26, .45], .014 * cat.Q.h), cat.fur);
  hips.castShadow = hips.receiveShadow = true; cat.torso.add(hips);
  cat._coat(hips, { len: .04, paint: (x, y, z, nx, ny, nz, p) => {
    const k = ss(nz, .2, -.8) * .3;
    p[0] = lerp(gold.r, dark.r, k); p[1] = lerp(gold.g, dark.g, k); p[2] = lerp(gold.b, dark.b, k); p[3] = 1 - ss(y, HEM[0] - .01, HEM[0] + .05);
  }, hairs: { density: 9000, len: .06, width: .0026, lean: .7, tipUp: .15 } });
  cat.hips = hips;
  cat.torsoSDF = F;
  cat.drape = drape(cat, layers);
  return cat;
}

/* the knit fades out where its stitches get too small to draw; the shared shader only measures the rows, so at the sides of
   the body (where the columns crowd together) it shimmered in stripes. Here it measures both (montage copies only) */
function fixKnit(cat) {
  cat.root.traverse(o => {
    const m = o.material; if (!m || !m.customProgramCacheKey || m.userData.knitFixed) return;
    const key = m.customProgramCacheKey(); if (!key.startsWith('wcKnit')) return;
    const ob = m.onBeforeCompile; m.userData.knitFixed = true;
    m.onBeforeCompile = (sh, r) => { ob(sh, r); sh.fragmentShader = sh.fragmentShader.replace('fwidth(kuv.y)', 'max(fwidth(kuv.y), fwidth(kuv.x) * 1.25)'); };
    m.customProgramCacheKey = () => key + 'aa'; m.needsUpdate = true;
  });
  return cat;
}

const Q = new URLSearchParams(location.search);
/* the scenes: [start, length] in seconds. n = course week (0 = the night-study interlude, no caption) */
const SCENES = [
  { n: 1, a: 0.0, d: 3.1, title: 'HOW LLMs WORK', line: 'Build the base', b: week1 },
  { n: 2, a: 3.1, d: 3.3, title: 'STRONG PROMPTS', line: 'Technique beats force', b: week2 },
  { n: 3, a: 6.4, d: 2.5, title: 'BUILDING MATERIALS', line: 'Rep by rep', b: week3, sp: [430, 200] },
  { n: 0, a: 8.9, d: 2.1, title: '', line: '', b: study },
  { n: 4, a: 11.0, d: 2.7, title: 'EVERY LEARNER', line: 'Adapt to the water', b: week4 },
  { n: 5, a: 13.7, d: 2.6, title: 'FEEDBACK & GRADING', line: 'Listen to the coach', b: week5 },
  { n: 6, a: 16.3, d: 3.6, title: 'AI-SMART ASSIGNMENTS', line: 'The tools help. You pull your weight.', b: week6 , sp: [1560, 850] },
  { n: 7, a: 19.9, d: 10.1, title: 'CAPSTONE', line: 'Ready.', b: week7, stamp: 4.62, sp: [1490, 300] },
];
const WEEKS = SCENES;
export const LOOP = 30.0;
const POINT_AT = 25.3;   /* he points at the viewer (index.html grows the button from here) */
const LAST = SCENES.length - 1;

async function fonts() {
  const list = [['Graduate', 'fonts/graduate-latin-400-normal.woff2'], ['Anton', 'fonts/anton-latin-400-normal.woff2']];
  await Promise.all(list.map(async ([n, u]) => { try { const f = await new FontFace(n, `url(${u})`).load(); document.fonts.add(f); } catch (e) { console.warn('font', n, e); } }));
}

/* the sky: a gradient with a sun (disc, halo and glow) and soft drifting clouds lit from the sun's side */
function skyMat() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Color() }, sunK: { value: 0 }, sunR: { value: 1 }, clouds: { value: 0 }, cloudC: { value: new THREE.Color(1, 1, 1) }, time: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, mid, hor, sun, sunC, cloudC; uniform float sunK, sunR, clouds, time; varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0.0, a = .5; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
      void main(){ vec3 d = normalize(vP); float y = d.y;
        vec3 c = mix(hor, mid, smoothstep(-.03, .16, y)); c = mix(c, top, smoothstep(.16, .75, y));
        c = mix(c, hor * .55, smoothstep(.0, -.25, y));
        float s = max(dot(d, normalize(sun)), 0.0);
        c += sunC * (smoothstep(.99985 - .0001 * sunR, .99995, s) * 14.0 + pow(s, 900.0) * 3.0 + pow(s, 48.0) * .45 + pow(s, 5.0) * .2) * sunK;
        if (clouds > 0.0 && y > -.02) {
          vec2 q = d.xz / max(y + .14, .06) * 1.3 + vec2(time * .012, 0.0);
          float k = fbm(q), k2 = fbm(q * 2.7 + 3.0);
          float cl = smoothstep(.48, .78, k * .75 + k2 * .3) * smoothstep(-.02, .14, y) * clouds;
          vec3 lit = mix(cloudC * .55, cloudC * 1.15 + sunC * .35 * pow(s, 3.0), smoothstep(.4, .9, k2));
          c = mix(c, lit, cl * .85);
          c += sunC * cl * pow(s, 12.0) * .8 * sunK;          /* silver lining toward the sun */
        }
        gl_FragColor = vec4(c, 1.0); }`,
  });
}

/* ---------- build ---------- */
async function build() {
  await fonts();
  const canvas = document.getElementById('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  useRenderer(renderer);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 16 / 9, .05, 1400);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), skyMat()); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  /* lights, re-aimed for each set */
  const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, .4); scene.add(hemi);
  const keyL = new THREE.DirectionalLight(0xffffff, 3); keyL.castShadow = true; keyL.shadow.mapSize.set(4096, 4096);
  Object.assign(keyL.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 80 }); keyL.shadow.bias = -.0003; keyL.shadow.normalBias = .02; keyL.shadow.radius = 3;
  scene.add(keyL, keyL.target);
  const rim = new THREE.DirectionalLight(0xffffff, 2); scene.add(rim, rim.target);
  const fill = new THREE.DirectionalLight(0xffffff, .5); scene.add(fill, fill.target);
  const pts = [0, 1, 2].map(() => { const p = new THREE.PointLight(0xffffff, 0, 30, 1.6); scene.add(p); return p; });

  /* the Wildcat, and a coach for Week 5 */
  const cat = fixKnit(makeAthlete(new Wildcat({ quality: Q.get('q') || 'hero' }))); scene.add(cat.root);
  const coach = fixKnit(new Wildcat({ quality: 'film', sweater: 0x5c6068, sheen: 0x8a8e96, rib: ['#0b6b3a', '#064a28', '#1a8a52'], chest: 'COACH', chestFg: '#0b6b3a', chestInk: '#f6c425' }));
  coach.wear(['cap', 'whistle']); coach.root.visible = false; scene.add(coach.root);
  /* his teammates: three more Wildcats in practice sweaters with numbers (lighter detail: they stay behind him) */
  const GRN = ['#0b6b3a', '#064a28', '#1a8a52'], GLD = ['#e8a90c', '#b17d05', '#ffd24a'];
  const mates = [
    { chest: '12', sweater: 0x8d939b, sheen: 0xc2c8d0, rib: GRN, chestFg: '#0b6b3a', chestInk: '#f6c425' },
    { chest: '24', sweater: 0x2f343b, sheen: 0x5d646d, rib: GLD, chestFg: '#ffc425', chestInk: '#0b3a22' },
    { chest: '33', sweater: 0xe4e0d6, sheen: 0xffffff, rib: GRN, chestFg: '#0b6b3a', chestInk: '#d9a51c' },
  ].map(o => { const m = fixKnit(new Wildcat({ quality: 'lite', ...o })); m.root.visible = false; scene.add(m.root); return m; });
  const crew = [coach, ...mates];

  /* particles shared by every set */
  const fx = { dust: new Sprites(700, 'wisp', { soft: 1.2 }), mist: new Sprites(900, 'soft', { soft: 1.4 }), drops: new Sprites(1600, 'drop'), chips: new Sprites(400, 'chip'), glints: new Sprites(300, 'soft', { add: true, soft: 2.5 }) };
  Object.values(fx).forEach(s => scene.add(s.mesh));

  const C = { THREE, scene, camera, renderer, cat, coach, mates, crew, fx, sky, dot: softDot(128, 1.8), LOOP, POINT_AT, SCENES, WEEKS, props: [], extras: [] };
  C.set = (O) => { const g = new THREE.Group(); g.position.copy(O); g.visible = false; scene.add(g); return g; };
  C.prop = (o) => { C.props.push(o); o.visible = false; scene.add(o); return o; };
  C.extra = (o) => { C.extras.push(o); o.visible = false; return o; };        /* parts hung on a crew member for one scene */
  C.buddy = makeBuddy(C);
  const weeks = SCENES.map((S, i) => S.b(C, v3(i * 400, 0, 0), S));

  const post = makePost(renderer, scene, camera);

  /* the week caption, drawn into the frame (bottom left, a stencil plate) */
  const capC = document.createElement('canvas'); capC.width = 1920; capC.height = 1080; const cg = capC.getContext('2d');
  const capT = new THREE.CanvasTexture(capC); capT.colorSpace = THREE.SRGBColorSpace;
  const hud = new THREE.Scene(), hudCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  hud.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: capT, transparent: true, depthTest: false, toneMapped: false })));
  let capKey = '';
  /* the gold stamp as each week is done: it slams down a beat before the cut (Week 7's says READY) */
  const STAMPS = SCENES.filter(S => S.n > 0).map(S => ({ n: S.n, at: S.a + (S.stamp ?? S.d - .52), hold: S.n === 7 ? .66 : .52 }));
  function stampAt(t) {
    for (const s of STAMPS) { const x = t - s.at; if (x >= -.11 && x < s.hold) return { n: s.n, x, hit: x >= 0 ? Math.pow(1 - clamp(x / .16), 2) : 0 }; }
    return null;
  }
  const stampArt = {};
  function stampImg(n) {
    if (stampArt[n]) return stampArt[n];
    const c = document.createElement('canvas'), two = n === 7; c.width = 820; c.height = two ? 420 : 280; const g = c.getContext('2d'), W = c.width, H = c.height;
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.strokeStyle = GOLD; g.fillStyle = GOLD; g.lineJoin = 'round';
    g.lineWidth = 16; rr(14, 14, W - 28, H - 28, 26); g.stroke();
    g.lineWidth = 5; rr(38, 38, W - 76, H - 76, 14); g.stroke();
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `150px ${FONT_V}`;
    const label = `WEEK ${n}`, tw = g.measureText(label).width, cw = 120, x0 = (W - tw - cw - 34) / 2, y0 = two ? 150 : H / 2 + 6;
    g.fillText(label, x0, y0);
    g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); const cx = x0 + tw + 34; g.moveTo(cx, y0 - 2); g.lineTo(cx + 40, y0 + 42); g.lineTo(cx + cw, y0 - 58); g.stroke();
    if (two) { g.font = `140px ${FONT_D}`; g.textAlign = 'center'; g.fillText('READY', W / 2, 300); }
    /* worn ink: specks and scuffs knocked out of the print */
    g.globalCompositeOperation = 'destination-out';
    let sd = n * 977; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 900; i++) { g.globalAlpha = .25 + R() * .75; g.beginPath(); g.arc(R() * W, R() * H, .6 + R() * R() * 5, 0, TAU); g.fill(); }
    for (let i = 0; i < 14; i++) { g.globalAlpha = .35; g.lineWidth = 2 + R() * 3; g.beginPath(); const x = R() * W, y = R() * H; g.moveTo(x, y); g.lineTo(x + 60 + R() * 120, y + (R() - .5) * 20); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    return (stampArt[n] = c);
  }
  function caption(t) {
    const w = SCENES.find(w => t >= w.a && t < w.a + w.d), st = stampAt(t);
    const u = w ? t - w.a : 0, inK = w && w.n ? eOut(seg(u, .14, .5)) : 0;
    const outK = !w ? 0 : w.n === 7 ? 1 - ss(u, 2.75, 3.05) : 1 - ss(u, w.d - .62, w.d - .45);
    const k = inK * outK, ck = (w ? w.n + ':' + k.toFixed(3) : '') + (st ? ':s' + st.x.toFixed(3) : '');
    if (ck === capKey) return; capKey = ck;
    cg.clearRect(0, 0, 1920, 1080); capT.needsUpdate = true;
    if (w && w.n && k > 0) {
      const x = 96, y = 760, sl = 1 - inK;
      cg.save(); cg.globalAlpha = k;
      /* the plate: dark glass with a gold edge bar; it slides in and the letters follow a beat later */
      const grd = cg.createLinearGradient(x - 28, 0, x + 740, 0); grd.addColorStop(0, 'rgba(6,10,8,.72)'); grd.addColorStop(1, 'rgba(6,10,8,.0)');
      cg.fillStyle = grd; cg.fillRect(x - 28 - sl * 80, y - 96, 760, 250);
      cg.fillStyle = GOLD; cg.fillRect(x - 28 - sl * 80, y - 96, 10, 250 * (1 - sl * .6));
      cg.translate(-50 * Math.pow(sl, .7), 0);
      cg.textBaseline = 'alphabetic'; cg.textAlign = 'left';
      cg.shadowColor = 'rgba(0,0,0,.55)'; cg.shadowBlur = 18;
      cg.font = `92px ${FONT_V}`; cg.fillStyle = GOLD; cg.fillText(`WEEK ${w.n}`, x, y);
      fitText(cg, w.title, 700, 50, FONT_D); cg.fillStyle = '#ffffff'; cg.fillText(w.title, x, y + 64);
      cg.font = `italic 34px Georgia, serif`; cg.fillStyle = 'rgba(255,255,255,.85)'; cg.fillText(w.line, x, y + 118);
      cg.shadowBlur = 0;
      /* the tally: one bar lights per week done */
      for (let i = 0; i < 7; i++) { const on = i < w.n; cg.fillStyle = on ? GOLD : 'rgba(255,255,255,.22)'; cg.fillRect(x + i * 46, y - 140, 36, 10); }
      cg.restore();
    }
    if (st) {
      /* the stamp drops from above the frame, hits (a jolt and a flash in the picture), then sits a little crooked */
      const img = stampImg(st.n), fall = st.x < 0 ? Math.pow(-st.x / .11, 1.4) : 0;
      const sc = (st.x < 0 ? 1 + 1.25 * fall : 1 + .07 * Math.exp(-st.x * 22) * Math.cos(st.x * 55)) * .62;
      const sp = SCENES.find(w => w.n === st.n).sp || [1490, 210];
      cg.save(); cg.translate(sp[0], sp[1]); cg.rotate(-.13 + fall * .1); cg.scale(sc, sc);
      cg.globalAlpha = st.x < 0 ? 1 - fall * .85 : 1;
      cg.shadowColor = 'rgba(0,0,0,.6)'; cg.shadowBlur = 26; cg.shadowOffsetY = 10;
      cg.drawImage(img, -img.width / 2, -img.height / 2);
      cg.restore();
    }
  }

  function size(w, h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); post.size(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); furView(renderer); }

  let curEnv = null;
  function applyLook(L, O) {
    const u = sky.material.uniforms;
    u.top.value.set(L.top); u.mid.value.set(L.mid); u.hor.value.set(L.hor);
    u.sun.value.set(...(L.sun || [0, -1, 0])).normalize(); u.sunC.value.set(L.sunC || 0xffd9a0); u.sunK.value = L.sunK || 0; u.sunR.value = L.sunR || 1;
    u.clouds.value = L.clouds || 0; u.cloudC.value.set(L.cloudC || 0xffffff);
    scene.fog = new THREE.FogExp2(L.fog[0], L.fog[1]);
    renderer.toneMappingExposure = L.exp ?? 1;
    const aim = (l, a) => { l.color.set(a[0]); l.intensity = a[1]; l.userData.dir = v3(...a[2]).normalize(); l.position.copy(O).addScaledVector(l.userData.dir, 30); l.target.position.copy(O).setY(1); };
    aim(keyL, L.key); aim(rim, L.rim); aim(fill, L.fill);
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
    pts.forEach((p, i) => { const q = L.pts && L.pts[i]; p.intensity = q ? q[1] : 0; p.distance = q && q[3] ? q[3] : 30; if (q) { p.color.set(q[0]); p.position.set(O.x + q[2][0], O.y + q[2][1], O.z + q[2][2]); } });
    const sc = keyL.shadow.camera, sz = L.shadow || 4; sc.left = -sz; sc.right = sz; sc.top = sz; sc.bottom = -sz; sc.updateProjectionMatrix();
    cat.coatGain(L.gain || 1);
    scene.environmentIntensity = L.env ?? .35;
  }

  /* each set's own reflections: the set photographed all round from where the Wildcat stands, then blurred for rough surfaces */
  const pm = new THREE.PMREMGenerator(renderer);
  weeks.forEach((wk, i) => {
    weeks.forEach((o, j) => { o.g.visible = i === j; });
    C.props.forEach(p => { p.visible = false; }); cat.root.visible = false;
    applyLook(wk.look, wk.g.position); sky.position.copy(wk.g.position); renderer.shadowMap.needsUpdate = true;
    const at = wk.envAt || [0, 1.6, 0];
    wk.env = pm.fromScene(scene, .02, .1, 900, { size: 256, position: v3(wk.g.position.x + at[0], at[1], wk.g.position.z + at[2]) }).texture;
    wk.g.visible = false;
  });
  pm.dispose(); cat.root.visible = true; scene.fog = null;

  /* ---------- the timeline ---------- */
  const shotOf = (wk, u) => { let i = 0; while (i + 1 < wk.shots.length && wk.shots[i + 1].a <= u) i++; return i; };
  /* the span of the shot playing at time t (absolute seconds), so motion blur never mixes two shots */
  function span(t) {
    t = ((t % LOOP) + LOOP) % LOOP; const wi = Math.max(0, SCENES.findIndex(w => t >= w.a && t < w.a + w.d)), W = SCENES[wi], wk = weeks[wi], i = shotOf(wk, t - W.a);
    return [W.a + wk.shots[i].a, W.a + (i + 1 < wk.shots.length ? wk.shots[i + 1].a : W.d)];
  }
  let cur = -1;
  const hp = v3(), fw = v3(), tgt = v3(), side = v3(), up = v3(0, 1, 0);
  /* pose everything for time t (no drawing). Returns what the camera and the post need */
  function probe(t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    const wi = Math.max(0, SCENES.findIndex(w => t >= w.a && t < w.a + w.d)), W = SCENES[wi], wk = weeks[wi], O = wk.g.position, u = t - W.a;
    if (wi !== cur) { if (cur >= 0 && weeks[cur].leave) weeks[cur].leave(); weeks.forEach((o, j) => { o.g.visible = j === wi; }); applyLook(wk.look, O); scene.environment = wk.env; if (wk.enter) wk.enter(); cur = wi; }
    C.props.forEach(p => { p.visible = false; }); crew.forEach(m => { m.root.visible = false; }); C.extras.forEach(o => { o.visible = false; });
    Object.values(fx).forEach(s => s.begin());
    const au = typeof wk.ramp === 'function' ? wk.ramp(u) : wk.ramp ? path(u, wk.ramp) : u;
    const info = wk.act(au, t, u) || {};
    Object.values(fx).forEach(s => s.end());
    const si = shotOf(wk, u), S = wk.shots[si], c = S.cam(u - S.a, au, info, u);
    return { t, wi, W, wk, O, u, au, si, S, c, info };
  }
  function seek(t, grainT = t, opt = {}) {
    const r = probe(t), { wi, W, wk, O, u, c } = r;
    cat.drape();
    t = r.t;
    /* the camera: the shot's own move, a touch of hand-held drift, and any shake the action asks for */
    const st0 = opt.quiet ? null : stampAt(t), hh = c.hand ?? .006, sh = ((c.shake || 0) + (st0 ? st0.hit * .5 : 0)) * .02;
    const n1 = (a, b) => Math.sin(t * a + b) * .6 + Math.sin(t * a * 2.13 + b * 1.7) * .4;
    camera.position.set(O.x + c.pos[0] + n1(1.3, 1) * hh + n1(31, 2) * sh, O.y + c.pos[1] + n1(1.7, 4) * hh * .7 + n1(37, 5) * sh, O.z + c.pos[2] + n1(1.1, 7) * hh + n1(29, 8) * sh);
    tgt.set(O.x + c.look[0] + n1(.9, 3) * hh * 1.5, O.y + c.look[1] + n1(1.2, 6) * hh * 1.5, O.z + c.look[2]);
    /* whip pans between the weeks: the last tenth of a second of a week throws the camera sideways and the first of the next one lands */
    let whip = 0; const dir = wi % 2 ? -1 : 1;
    if (wi < LAST && W.d - u < .1) whip = ss(.1 - (W.d - u), 0, .1);
    if (wi > 0 && u < .12) whip = -(1 - ss(u, 0, .12));
    if (whip !== 0) {
      fw.subVectors(tgt, camera.position); const L = fw.length(); fw.normalize(); side.crossVectors(fw, up).normalize();
      const a = Math.sign(whip) * whip * whip * .55 * dir;
      tgt.copy(camera.position).addScaledVector(fw, L * Math.cos(a)).addScaledVector(side, L * Math.sin(a));
    }
    if (c.up) camera.up.set(c.up[0], c.up[1], c.up[2]); else camera.up.set(Math.sin(c.roll || 0), Math.cos(c.roll || 0), 0);
    camera.lookAt(tgt);
    if (camera.fov !== c.fov) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
    sky.position.copy(camera.position); sky.material.uniforms.time.value = t;
    /* the key light's shadow follows the action */
    const cp = r.info.focusAt || cat.root.position;
    [keyL, rim, fill].forEach(l => { l.target.position.set(cp.x, cp.y + .8, cp.z); l.position.copy(l.target.position).addScaledVector(l.userData.dir, 30); });
    renderer.shadowMap.needsUpdate = true;
    /* fur: full length up close, none when the Wildcat is small on screen (hairs would only flicker) */
    cat.head.getWorldPosition(hp); camera.getWorldDirection(fw);
    const hd = hp.clone().sub(camera.position).dot(fw), ppu = hd > .2 ? 1080 / (2 * Math.tan(camera.fov * PI / 360) * hd) : 0;
    cat.furLod(ss(ppu, 60, 150) * (wk.fur ?? 1));
    /* cuts: a warm flash on each new week, a fade up from black at the start of the loop and down to black at its end */
    const fade = opt.quiet ? 1 : (wi === 0 ? ss(u, 0, .35) : 1) * (wi === LAST ? 1 - ss(t, LOOP - .45, LOOP) : 1);
    const st = stampAt(t), flash = opt.quiet ? 0 : Math.max(wi > 0 ? .3 * Math.pow(1 - seg(u, 0, .11), 2) : 0, st ? st.hit * .1 : 0);
    const P = { ...wk.post, ...(c.post || {}) };
    post.frame({ ...P, focus: c.focus ?? Math.max(.3, hd), dof: c.dof ?? P.dof, sun: wk.sunAt ? v3(...wk.sunAt).add(camera.position) : wk.lightAt ? v3(...wk.lightAt).add(O) : null, fade, flash: Math.max(flash, P.flash || 0), whip: [whip * dir * .07, 0], time: grainT % 7.3 });
    if (!opt.quiet) { caption(t); renderer.autoClear = false; renderer.setRenderTarget(null); renderer.render(hud, hudCam); renderer.autoClear = true; }
    return r;
  }
  /* one finished frame at time t. A split screen (the scene's info.split = { t: the other moment, k: 0..1 how far the divider
     has come in }) puts the middle of the other moment on the left and the middle of this one on the right */
  let splitC = null, mainC = null;
  function frame1(t, grainT = t) {
    const r = seek(t, grainT), sp = r.info.split;
    if (!sp || sp.k <= .001) return canvas;
    const W = canvas.width, H = canvas.height, px = W / 1920;
    if (!splitC) { splitC = document.createElement('canvas'); mainC = document.createElement('canvas'); }
    if (splitC.width !== W || splitC.height !== H) { splitC.width = mainC.width = W; splitC.height = mainC.height = H; }
    mainC.getContext('2d').drawImage(canvas, 0, 0);
    seek(sp.t, grainT, { quiet: true });
    const g = splitC.getContext('2d'), X = Math.round(W / 2 * clamp(sp.k));
    g.drawImage(canvas, (W - X) / 2, 0, Math.max(1, X), H, 0, 0, Math.max(1, X), H);
    g.drawImage(mainC, X / 2, 0, W - X, H, X, 0, W - X, H);
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(X - 4 * px, 0, 14 * px, H);
    g.fillStyle = GOLD; g.fillRect(X - 1 * px, 0, 7 * px, H);
    /* the labels: where he started, and where he is now */
    const la = clamp((sp.k - .6) / .3) * (sp.out ?? 1);
    if (la > 0) {
      g.save(); g.globalAlpha = la; g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 16 * px;
      g.font = `${Math.round(64 * px)}px ${FONT_V}`; g.fillStyle = GOLD;
      g.fillText('WEEK 1', 60 * px, H - 70 * px); g.fillText('WEEK 7', X + 60 * px, H - 70 * px);
      g.restore();
    }
    return splitC;
  }
  /* one frame with motion blur: n moments across a 180-degree shutter (1/120 s at 60 frames a second), blended */
  let accC = null;
  function shot(t, n = 1, shutter = 1 / 120) {
    if (n <= 1) return frame1(t);
    if (!accC) { accC = document.createElement('canvas'); }
    if (accC.width !== canvas.width || accC.height !== canvas.height) { accC.width = canvas.width; accC.height = canvas.height; }
    const g = accC.getContext('2d'), [a, b] = span(t);
    for (let i = 0; i < n; i++) { const tt = clamp(t + shutter * ((i + .5) / n - .5), a, b - 1e-4), src = frame1(tt, t); g.globalAlpha = 1 / (i + 1); g.drawImage(src, 0, 0); }
    g.globalAlpha = 1;
    return accC;
  }

  /* clearance check for testing: the smallest gap (metres) between the vertices of some objects and the Wildcat's head and sweater,
     measured with the model's own distance functions (negative = inside). Pass who: coach to test against the coach */
  function gap(objs, who = cat) {
    who.root.updateMatrixWorld(true);
    const hI = who.head.matrixWorld.clone().invert(), tI = who.torso.matrixWorld.clone().invert(), sc = who.root.getWorldScale(v3()).x;
    const TF = who.torsoSDF || who.torsoF, w = v3(), a = v3();
    let best = { d: 1e9 }, mh = 1e9, mt = 1e9;
    objs.forEach(o => o.updateWorldMatrix(true, true));
    objs.forEach(o => o.traverse(m => {
      if (!m.isMesh || m.isInstancedMesh || !m.geometry.attributes.position) return;
      let vis = true; for (let q = m; q; q = q.parent) if (!q.visible) { vis = false; break; } if (!vis) return;
      const P = m.geometry.attributes.position, st = Math.max(1, Math.floor(P.count / 4000));
      for (let i = 0; i < P.count; i += st) {
        w.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld);
        a.copy(w).applyMatrix4(hI); const dh = who.headF(a.x, a.y, a.z) * sc;
        a.copy(w).applyMatrix4(tI); const dt = TF(a.x, a.y, a.z) * sc;
        const d = Math.min(dh, dt); mh = Math.min(mh, dh); mt = Math.min(mt, dt);
        if (d < best.d) best = { d: +d.toFixed(4), part: dh < dt ? 'head' : 'torso', at: w.toArray().map(x => +x.toFixed(3)) };
      }
    }));
    best.head = +mh.toFixed(4); best.torso = +mt.toFixed(4);
    return best;
  }

  size(+(Q.get('w') || 1920), +(Q.get('h') || 1080));
  window.__gd = { seek, probe, shot, span, size, gap, coach, C, LOOP, WEEKS: SCENES, SCENES, POINT_AT, ready: true, renderer, scene, camera, cat, post, weeks, fx };
  const t0 = Q.has('t') ? +Q.get('t') : null;
  if (t0 !== null) { for (let k = Math.max(0, t0 - 1.5); k < t0; k += 1 / 30) probe(k); seek(t0); }
  else if (!Q.has('rec')) { const start = performance.now(); (function loop() { seek((performance.now() - start) / 1000); requestAnimationFrame(loop); })(); }
}
build().catch(e => { console.error(e); document.body.dataset.error = String(e && e.stack || e); });
