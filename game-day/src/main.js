/* Game Day: the course homepage banner. A 12-second night-game loop: the stadium lights bang on, the WU Wildcat
   (the shared 3D model, in a game jersey) charges out of the tunnel with his teammates through a line of cheering
   fans and teachers, roars at midfield under the jumbotron, and points at the viewer.
   This page draws the scene; tools/record.cjs steps it frame by frame into the banner's video.
   ?t=SECONDS opens on one moment (paused). window.__gd.seek(t) draws any moment. */
import { THREE, PI, TAU, clamp, lerp, seg, ss, s5, eOut, eIO, win, rng, hash, v3, key, path, mat, glow, mesh, box, rbox, cyl, sph, cap, plane, torus, grp, bar, ctex, fitText, softDot, FONT_V, FONT_D } from './kit.js';
import { Person, crowd, SKIN, HAIR } from './people.js';
import { Wildcat, walk, stand, mix, ARM, STRIDE } from '../../wildcat-3d/src/wildcat.js';
import { POSES } from '../../wildcat-3d/src/poses.js';
import { furView } from '../../wildcat-3d/src/fur.js';
import { Sculpt, ell, both, skin } from '../../wildcat-3d/src/sculpt.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const LOOP = 12;
const Q = new URLSearchParams(location.search);
const GREEN = '#028752', GREEN_DK = '#015c37', GOLD = '#ffc425', GOLD_DK = '#d3a51c', INK = '#10130f';
const WEEKS = [
  ['HOW LLMs WORK', 'How large language models work'], ['STRONG PROMPTS', 'Writing strong prompts and grounding them'], ['BUILD MATERIALS', 'Building classroom materials with AI'],
  ['EVERY LEARNER', 'Adapting lessons for every learner'], ['FEEDBACK & GRADING', 'Feedback, grading and AI detectors'], ['AI-SMART TASKS', 'AI-resistant and AI-supported assignments'], ['CAPSTONE LAUNCH', 'Your capstone lesson, ready to launch'],
];

/* ---------------- timeline (seconds) ---------------- */
const T = { on: 1.55, smoke: 1.7, run: 2.35, arrive: 6.55, roar: 6.85, point: 8.75, fade: 11.45 };
const RUN_A = [0, 0, -21.5], RUN_B = [0, 0, -1.4];

async function fonts() {
  const list = [['Graduate', 'fonts/graduate-latin-400-normal.woff2'], ['Anton', 'fonts/anton-latin-400-normal.woff2']];
  await Promise.all(list.map(async ([n, u]) => { try { const f = await new FontFace(n, `url(${u})`).load(); document.fonts.add(f); } catch (e) { console.warn('font', n, e); } }));
}
function loadImg(src) { return new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }); }

/* ---------------- the jersey: smooth athletic mesh in the official green, gold and white sleeve stripes ---------------- */
function jerseyMat(col, stripes) {
  const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: .5, sheen: .45, sheenRoughness: .4, sheenColor: new THREE.Color(0x4fb884), clearcoat: .08 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vJ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvJ = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vJ;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 q = vec2(atan(vJ.x, vJ.z) * 30.0, vJ.y * 70.0); vec2 c = fract(q) - .5; float d = length(c);
          float fade = 1.0 - smoothstep(.2, .6, fwidth(q.y));
          diffuseColor.rgb *= mix(1.0, mix(.82, 1.0, smoothstep(.18, .3, d)), fade);
          ${stripes ? `float y = vJ.y;
          float gold = step(-.25, y) * step(y, -.13), wht = (step(-.29, y) * step(y, -.25)) + (step(-.13, y) * step(y, -.09));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, .56, .03), gold);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.92), wht);` : ''} }`);
  };
  m.customProgramCacheKey = () => 'gdJersey' + (stripes ? 1 : 0);
  return m;
}
function jerseyFront(num) {
  return ctex(1024, 900, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.save(); g.translate(w / 2 + 20, h / 2 + 10); g.lineJoin = 'round';
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    let px = fitText(g, 'WILDCATS', 700, 120, FONT_V);
    g.lineWidth = 22; g.strokeStyle = INK; g.strokeText('WILDCATS', 0, -250);
    g.fillStyle = GOLD; g.fillText('WILDCATS', 0, -250);
    px = fitText(g, num, 640, 560, FONT_V);
    g.lineWidth = 60; g.strokeStyle = INK; g.strokeText(num, 10, 300);
    g.lineWidth = 38; g.strokeStyle = GOLD; g.strokeText(num, 0, 290);
    g.fillStyle = '#ffffff'; g.fillText(num, 0, 290);
    g.restore();
  });
}
/* a football player's upper body under the jersey: one broad, flat, padded chest (no separate pecs) and big
   shoulder pads that square off the shoulders */
function padTorso() {
  return new Sculpt().add(ell(0, .34, 0, .52, .58, .4))
    .add(ell(0, .74, -.02, .74, .44, .43), .16)
    .add(both(ell(.5, 1.02, -.02, .4, .2, .4)), .1)
    .add(ell(0, 1.04, -.02, .5, .17, .34), .12)
    .cut((x, y, z) => y + .1).fn();
}
function dressJersey(cat, num) {
  const body = jerseyMat(0x016b3c, false), sleeve = jerseyMat(0x016b3c, true), plain = jerseyMat(0x016b3c, false);
  const F = padTorso();
  cat.root.traverse(o => {
    if (!o.isMesh) return;
    const key = o.material.customProgramCacheKey ? o.material.customProgramCacheKey() : '';
    if (key.startsWith('wcKnit92')) { o.material = body; if (o.parent === cat.torso && o.geometry.type === 'BufferGeometry') o.geometry = skin(F, [-1.1, -.16, -.6], [1.1, 1.3, .6], .014 * cat.Q.h); }
    else if (key.startsWith('wcKnit34')) o.material = o.geometry.type === 'CapsuleGeometry' && o.position.y < -.2 && o.position.y > -.3 ? sleeve : plain;
    else if (o.material.map && o.material.alphaTest === .5 && o.parent === cat.torso) {
      o.material = o.material.clone(); o.material.map = jerseyFront(num);
      o.geometry = cat._patch(F, [-.62, .62], [.4, .94], .014, o.material).geometry;
    }
  });
  /* the shoulder balls sit under the pads */
  ['L', 'R'].forEach(k => { const sh = cat.arm[k].sh; if (sh && sh.children[0]) sh.children[0].scale.setScalar(1.08); });
  return cat;
}

/* ---------------- textures ---------------- */
function fieldTex() {
  /* the field from the back of the end zone (z = -18) to the 35 (z = 24): end zone, goal line, yard lines, numbers and hashes */
  const W = 4096, H = 4096, X0 = -30, X1 = 30, Z0 = -19, Z1 = 26;
  return ctex(W, H, (g) => {
    const X = x => (x - X0) / (X1 - X0) * W, Z = z => (z - Z0) / (Z1 - Z0) * H, yd = .9144;
    for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? '#1b6a2c' : '#165c25'; g.fillRect(0, Z(-6.86 + i * 5 * yd), W, Z(5 * yd) - Z(0) + 1); }
    g.fillStyle = '#04432a'; g.fillRect(X(-24.38), Z(-16), X(24.38) - X(-24.38), Z(-6.86) - Z(-16));
    const rr = rng(3); for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(${k % 2 ? 255 : 0},${k % 2 ? 255 : 0},${k % 2 ? 255 : 0},.025)`; g.fillRect(rr() * W, rr() * H, 3, 14); }
    g.fillStyle = '#d9ddd2';
    const line = (z, w = .1) => g.fillRect(X(-24.38), Z(z - w / 2), X(24.38) - X(-24.38), Z(w) - Z(0));
    line(-16, .2); line(-6.86, .2);
    g.fillRect(X(-24.48), Z(-16), X(.2) - X(0), H); g.fillRect(X(24.28), Z(-16), X(.2) - X(0), H);
    for (let i = 1; i < 10; i++) { const z = -6.86 + i * 5 * yd; line(z); }
    for (let i = 0; i < 50; i++) { const z = -6.86 + i * yd; [-24.0, -3.1, 3.1, 24.0].forEach(x => g.fillRect(X(x - .3), Z(z - .05), X(.6) - X(0), Z(.1) - Z(0))); }
    /* yard numbers, read from the near sideline */
    g.font = `${Math.round(Z(1.8) - Z(0))}px ${FONT_V}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    [[1, '10'], [2, '20'], [3, '30'], [4, '40']].forEach(([i, n]) => { [-1, 1].forEach(s => { g.save(); g.translate(X(s * 15.5), Z(-6.86 + i * 10 * yd)); g.rotate(s * PI / 2); g.fillText(n, 0, 0); g.restore(); }); });
    /* end zone: WILDCATS in gold block letters, read from the field */
    g.save(); g.translate(X(0), Z(-11.4));
    let px = fitText(g, 'WILDCATS', X(17) - X(-17), Math.round(Z(4.2) - Z(0)), FONT_V);
    g.lineWidth = px * .09; g.strokeStyle = '#e8e2c8'; g.strokeText('WILDCATS', 0, 0); g.fillStyle = '#d9a514'; g.fillText('WILDCATS', 0, 0); g.restore();
    /* midfield-side logo circle at the 25: WU */
    g.save(); g.translate(X(0), Z(-6.86 + 15 * yd)); g.beginPath(); g.arc(0, 0, X(4.2) - X(0), 0, TAU); g.fillStyle = 'rgba(2,92,55,.9)'; g.fill(); g.lineWidth = 26; g.strokeStyle = GOLD; g.stroke();
    px = fitText(g, 'WU', X(5) - X(0), Math.round(Z(3.6) - Z(0)), FONT_V); g.fillStyle = '#fff'; g.lineWidth = px * .1; g.strokeStyle = INK; g.strokeText('WU', 0, px * .05); g.fillText('WU', 0, px * .05); g.restore();
  });
}
function bannerTex(lines, o = {}) {
  const w = o.w || 1024, h = o.h || 256;
  return ctex(w, h, (g) => {
    g.fillStyle = o.bg || GREEN; g.fillRect(0, 0, w, h);
    if (o.border !== false) { g.strokeStyle = o.edge || GOLD; g.lineWidth = h * .06; g.strokeRect(h * .05, h * .05, w - h * .1, h - h * .1); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => {
      const [text, size, col, font] = l, px = fitText(g, text, w * .86, Math.round(h * size), font || FONT_V);
      const y = lines.length === 1 ? h * .53 : h * (i === 0 ? .4 : .76);
      if (o.ink !== false) { g.lineWidth = px * .1; g.strokeStyle = o.ink || INK; g.strokeText(text, 0 + w / 2, y); }
      g.fillStyle = col || GOLD; g.fillText(text, w / 2, y);
    });
  });
}
function weekSign(n) {
  const gold = n % 2 === 1;
  return ctex(1024, 560, (g, w, h) => {
    g.fillStyle = gold ? GOLD : GREEN; g.fillRect(0, 0, w, h);
    g.strokeStyle = gold ? GREEN : GOLD; g.lineWidth = 22; g.strokeRect(14, 14, w - 28, h - 28);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    let px = fitText(g, `WEEK ${n}`, w * .84, 250, FONT_V);
    g.lineWidth = px * .09; g.strokeStyle = gold ? '#ffffff' : INK; g.strokeText(`WEEK ${n}`, w / 2, h * .4);
    g.fillStyle = gold ? GREEN : '#ffffff'; g.fillText(`WEEK ${n}`, w / 2, h * .4);
    px = fitText(g, WEEKS[n - 1][0], w * .86, 96, FONT_D);
    g.fillStyle = gold ? INK : GOLD; g.fillText(WEEKS[n - 1][0], w / 2, h * .79);
  });
}
function ribbonTex() {
  const text = '  WELCOME TO MED 7830  ★  AI LITERACY FOR EDUCATORS  ★  GO WILDCATS  ★  ';
  return ctex(4096, 128, (g, w, h) => {
    g.fillStyle = '#020804'; g.fillRect(0, 0, w, h);
    g.font = `92px ${FONT_V}`; g.textBaseline = 'middle';
    let x = 0, i = 0; while (x < w) { g.fillStyle = i % 2 ? '#ffffff' : GOLD; g.fillText(text, x, h * .54); x += g.measureText(text).width; i++; }
    g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5);
  }, { repeat: [3, 1] });
}

/* ---------------- the jumbotron: a canvas redrawn each frame ---------------- */
function jumbotron(imgs) {
  const W = 1600, H = 720, tex = ctex(W, H, () => {});
  const g = tex.userData.g;
  const grid = document.createElement('canvas'); grid.width = W; grid.height = H; const gg = grid.getContext('2d');
  gg.fillStyle = 'rgba(0,0,0,.28)'; for (let x = 0; x < W; x += 4) gg.fillRect(x, 0, 1.4, H); for (let y = 0; y < H; y += 4) gg.fillRect(0, y, W, 1.4);
  const title = (t, k) => {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#04381f'); bg.addColorStop(1, '#011a0e'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    /* a light sweep */
    const sx = ((t * .45) % 1.6 - .3) * W, sw = g.createLinearGradient(sx - 200, 0, sx + 200, 0); sw.addColorStop(0, 'rgba(255,255,255,0)'); sw.addColorStop(.5, 'rgba(255,240,180,.16)'); sw.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sw; g.fillRect(0, 0, W, H);
    g.strokeStyle = GOLD; g.lineWidth = 10; g.strokeRect(26, 26, W - 52, H - 52);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const s = .9 + .1 * eOut(k);
    g.save(); g.translate(W / 2, H * .4); g.scale(s, s);
    let px = fitText(g, 'MED 7830', W * .8, 300, FONT_V);
    g.lineWidth = px * .08; g.strokeStyle = '#000'; g.strokeText('MED 7830', 0, 0); g.fillStyle = GOLD; g.fillText('MED 7830', 0, 0); g.restore();
    px = fitText(g, 'AI LITERACY FOR EDUCATORS', W * .84, 104, FONT_V);
    g.fillStyle = '#ffffff'; g.fillText('AI LITERACY FOR EDUCATORS', W / 2, H * .76);
  };
  const draw = t => {
    g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const on = ss(t, T.on + .1, T.on + .35) * (1 - ss(t, T.fade + .15, LOOP - .1));
    if (on > 0) {
      g.globalAlpha = on;
      if (t < T.run + .2) {                                   /* lights on: the WILDCATS flash */
        const k = seg(t, T.on + .1, T.run + .2), fl = .75 + .25 * Math.sin(t * 40);
        g.fillStyle = GREEN; g.fillRect(0, 0, W, H);
        g.textAlign = 'center'; g.textBaseline = 'middle';
        const px = fitText(g, 'WILDCATS', W * .86, 330, FONT_V);
        g.save(); g.translate(W / 2, H * .5); const s = 1.25 - .25 * eOut(k * 2); g.scale(s, s);
        g.lineWidth = px * .08; g.strokeStyle = '#ffffff'; g.strokeText('WILDCATS', 0, 0); g.fillStyle = GOLD; g.globalAlpha = on * fl; g.fillText('WILDCATS', 0, 0); g.restore();
      } else if (t < T.arrive + .2) {                         /* the week montage: one clip per week */
        const u = seg(t, T.run + .2, T.arrive + .2) * 7, n = Math.min(6, Math.floor(u)), f = u - n, img = imgs[n];
        if (img) { const z = 1.04 + f * .06; g.drawImage(img, W / 2 - W * z / 2, H / 2 - H * z / 2 - 30, W * z, H * z); }
        const fl = 1 - ss(f, 0, .12); g.fillStyle = `rgba(255,255,255,${fl * .5})`; g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(2,92,55,.92)'; g.fillRect(0, H - 170, W, 170); g.fillStyle = GOLD; g.fillRect(0, H - 176, W, 8);
        g.textAlign = 'left'; g.textBaseline = 'middle';
        let px = fitText(g, `WEEK ${n + 1}`, 420, 112, FONT_V); g.fillStyle = GOLD; g.fillText(`WEEK ${n + 1}`, 48, H - 84);
        const wk = WEEKS[n][1].toUpperCase(); px = fitText(g, wk, W - 560, 70, FONT_D); g.fillStyle = '#fff'; g.fillText(wk, 520, H - 82);
      } else if (t < T.point + .35) title(t, seg(t, T.arrive + .2, T.arrive + .8));
      else {                                                  /* the call to the viewer */
        const k = seg(t, T.point + .35, T.point + .9), pulse = .5 + .5 * Math.sin(t * 6);
        g.fillStyle = GOLD; g.fillRect(0, 0, W, H);
        g.fillStyle = GREEN; g.fillRect(26, 26, W - 52, H - 52);
        g.textAlign = 'center'; g.textBaseline = 'middle';
        let px = fitText(g, 'CLICK HERE', W * .8, 210, FONT_V);
        g.save(); g.translate(W / 2, H * .33); const s = .85 + .15 * eOut(k) + pulse * .02; g.scale(s, s);
        g.lineWidth = px * .08; g.strokeStyle = INK; g.strokeText('CLICK HERE', 0, 0); g.fillStyle = '#ffffff'; g.fillText('CLICK HERE', 0, 0); g.restore();
        px = fitText(g, 'TO SEE YOUR JOURNEY', W * .84, 140, FONT_V);
        g.lineWidth = px * .08; g.strokeStyle = INK; g.strokeText('TO SEE YOUR JOURNEY', W / 2, H * .66); g.fillStyle = GOLD; g.fillText('TO SEE YOUR JOURNEY', W / 2, H * .66);
        px = fitText(g, 'MED 7830 · AI LITERACY FOR EDUCATORS', W * .7, 48, FONT_D); g.fillStyle = '#ffffff'; g.fillText('MED 7830 · AI LITERACY FOR EDUCATORS', W / 2, H * .87);
      }
      g.globalAlpha = 1; g.drawImage(grid, 0, 0);
    }
    tex.needsUpdate = true;
  };
  return { tex, draw };
}

/* ---------------- build ---------------- */
async function build() {
  await fonts();
  const canvas = document.getElementById('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .12; pm.dispose();
  scene.fog = new THREE.FogExp2(0x0a1430, .006);
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, .1, 600);

  /* sky: deep navy, lit from below by the stadium glow */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { on: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform float on; varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      void main(){ float y = vP.y; vec3 top = vec3(.004,.008,.022), hor = mix(vec3(.02,.035,.07), vec3(.09,.12,.2), on);
        vec3 c = mix(hor, top, smoothstep(-.05,.55,y));
        vec2 g = floor(vec2(atan(vP.x,vP.z)*300., y*300.)); float s = step(.9965, h(g)) * smoothstep(.15,.6,y) * (1. - on*.7);
        gl_FragColor = vec4(c + s*vec3(.8,.85,1.), 1.); }` }));
  scene.add(sky);

  const W = grp({ to: scene });
  /* the field and the track around it */
  const fieldM = new THREE.MeshStandardMaterial({ map: fieldTex(), roughness: .92 });
  const field = plane(60, 45, fieldM, { r: [-PI / 2, 0, 0], p: [0, 0, 3.5], to: W }); field.receiveShadow = true;
  plane(220, 220, mat(0x123a20, { r: 1 }), { r: [-PI / 2, 0, 0], p: [0, -.02, 0], to: W });
  plane(60, 2.6, mat(0x3a3f47, { r: .95 }), { r: [-PI / 2, 0, 0], p: [0, .005, -17.7], to: W });     /* apron in front of the north wall */

  /* ---- the north stands: wall, tunnel, rows of seats ---- */
  const north = grp({ to: W });
  const WALL_Z = -19, WALL_H = 4.6, TUN_W = 5.6, TUN_H = 3.9;
  const padM = mat(0x013a22, { r: .55 }), concrete = mat(0x4a505a, { r: .9 }), concreteDk = mat(0x2b3039, { r: .9 });
  [-1, 1].forEach(s => box(28 - TUN_W / 2, WALL_H, .6, padM, { p: [s * (14 + TUN_W / 4), WALL_H / 2, WALL_Z], to: north }));
  box(TUN_W, WALL_H - TUN_H, .6, padM, { p: [0, TUN_H + (WALL_H - TUN_H) / 2, WALL_Z], to: north });
  /* wall banners */
  [-23, -16, -9, 9, 16, 23].forEach((x, i) => plane(5.6, 1.5, new THREE.MeshStandardMaterial({ map: bannerTex([[['GO WILDCATS', 'WILDCAT PRIDE', 'HOME OF THE WILDCATS', 'LEARN · TEACH · LEAD', 'WILDCAT PRIDE', 'GO WILDCATS'][i], .5, i % 2 ? GREEN : GOLD]], { bg: i % 2 ? GOLD : GREEN, edge: i % 2 ? GREEN : GOLD, ink: i % 2 ? false : INK }), roughness: .7 }), { p: [x, 1.7, WALL_Z + .31], to: north }));
  /* tunnel header */
  const header = plane(TUN_W + 1.2, WALL_H - TUN_H + .1, new THREE.MeshStandardMaterial({ map: bannerTex([['WILDCATS', .62, GOLD]], { w: 1024, h: 140, bg: '#013a22' }), emissive: 0xffffff, emissiveIntensity: .0, roughness: .6 }), { p: [0, TUN_H + (WALL_H - TUN_H) / 2, WALL_Z + .32], to: north });
  header.material.emissiveMap = header.material.map;
  /* the tunnel itself: a lit concrete corridor */
  const tun = grp({ p: [0, 0, WALL_Z], to: north });
  const tunLen = 22;
  box(TUN_W, .1, tunLen, concreteDk, { p: [0, -.04, -tunLen / 2], to: tun });
  box(TUN_W + .4, .3, tunLen, concreteDk, { p: [0, TUN_H + .15, -tunLen / 2], to: tun });
  [-1, 1].forEach(s => box(.3, TUN_H, tunLen, mat(0x1c2126, { r: .85 }), { p: [s * (TUN_W / 2 + .15), TUN_H / 2, -tunLen / 2], to: tun }));
  const tunLights = [];
  for (let i = 0; i < 7; i++) tunLights.push(box(TUN_W * .7, .05, .5, glow(0xdff5ff, 1.8), { p: [0, TUN_H - .03, -2 - i * 3], to: tun }));
  box(TUN_W + 2, TUN_H + 1, .3, glow(0x7cf0b0, 1.4), { p: [0, TUN_H / 2, -tunLen], to: tun });        /* the bright far end */
  const tunGlow = new THREE.PointLight(0x48e090, 0, 30, 1.4); tunGlow.position.set(0, 2.6, WALL_Z - 6); scene.add(tunGlow);
  const tunSpot = new THREE.SpotLight(0xbff5d8, 0, 40, .55, .6, 1.2); tunSpot.position.set(0, 3.2, WALL_Z - 12); tunSpot.target.position.set(0, 1, WALL_Z + 10); scene.add(tunSpot, tunSpot.target);

  /* stands rows */
  /* a giant two-deck bowl: lower bowl and upper deck at the north end and along both sides (about 100,000 seats' worth) */
  const seats = [], far = [], R = rng(11), ROWS = 24, NW = 58;
  function signSpot(x) { return [-18, -12, -6, 0, 6, 12, 18].some(v => Math.abs(x - v) < .9); }
  const rowsN = (n, y0, z0, dy, dz, half, out, deck) => {
    for (let r = 0; r < n; r++) {
      const y = y0 + r * dy, z = z0 - r * dz;
      box(half * 2, dy, dz, r % 2 ? concrete : concreteDk, { p: [0, y - dy / 2, z], to: north });
      const step = deck ? .62 : .58;
      for (let x = -half + .4; x < half - .3; x += step) {
        const xx = x + (R() - .5) * .1;
        if (Math.abs((Math.abs(xx) % 14) - 7) < .45) continue;                       /* aisles */
        if (R() < .06) continue;
        if (!deck && r === 1 && Math.abs(xx) < 20 && signSpot(xx)) continue;
        out.push([xx, y, z + .1, 0]);
      }
    }
  };
  rowsN(ROWS, WALL_H, WALL_Z - .8, .58, .92, NW, seats, false);
  const lowTop = WALL_H + ROWS * .58, lowBack = WALL_Z - 1 - ROWS * .92;
  box(NW * 2, 3, 1, concreteDk, { p: [0, lowTop + 1.2, lowBack], to: north });
  /* the upper deck, behind and above the jumbotron, with a fascia and its own ribbon board */
  const UP_Y = lowTop + 9, UP_Z = lowBack - 6;
  box(NW * 2 + 20, 3.2, 1.2, mat(0x013a22, { r: .6 }), { p: [0, UP_Y - 1.6, UP_Z + .7], to: north });
  rowsN(34, UP_Y, UP_Z, .66, .95, NW + 10, far, true);
  box(NW * 2 + 24, 6, 1.5, concreteDk, { p: [0, UP_Y + 34 * .66 + 2.6, UP_Z - 34 * .95 - .5], to: north });
  /* ribbon board along the wall top */
  const ribbonT = ribbonTex();
  const ribbon = plane(NW * 2 - 2, .55, new THREE.MeshBasicMaterial({ map: ribbonT, color: new THREE.Color(1.6, 1.6, 1.6) }), { p: [0, WALL_H + .26, WALL_Z + .02], to: north });
  ribbonT.repeat.set(6, 1);
  const ribbon2T = ribbonTex(); ribbon2T.repeat.set(7, 1);
  plane(NW * 2 + 18, 1.6, new THREE.MeshBasicMaterial({ map: ribbon2T, color: new THREE.Color(1.5, 1.5, 1.5) }), { p: [0, UP_Y - 1.6, UP_Z + 1.32], to: north });
  /* side stands, east and west: a lower bowl and an upper deck that climb high above the field */
  [-1, 1].forEach(s => {
    const side = grp({ to: W });
    box(.6, 2.4, 110, padM, { p: [s * 29, 1.2, 30], to: side });
    for (let r = 0; r < 30; r++) {
      const y = 2.4 + r * .6, x = s * (29.6 + r * .9);
      box(.9, .6, 112, r % 2 ? concrete : concreteDk, { p: [x, y - .3, 32], to: side });
      for (let z = -18; z < 86; z += .58) { const zz = z + (R() - .5) * .1; if (R() < .08 || Math.abs((zz + 100) % 14 - 7) < .45) continue; (r < 14 && zz < 30 ? seats : far).push([x + s * .1, y, zz, -s * PI / 2]); }
    }
    const ux = 29.6 + 30 * .9 + 7, uy = 2.4 + 30 * .6 + 8;
    box(1.2, 3.2, 112, mat(0x013a22, { r: .6 }), { p: [s * (ux - .8), uy - 1.6, 32], to: side });
    for (let r = 0; r < 32; r++) {
      const y = uy + r * .66, x = s * (ux + r * .95);
      box(.95, .66, 116, r % 2 ? concrete : concreteDk, { p: [x, y - .33, 32], to: side });
      for (let z = -24; z < 88; z += .66) { const zz = z + (R() - .5) * .1; if (R() < .07) continue; far.push([x + s * .1, y, zz, -s * PI / 2]); }
    }
    box(2, 7, 118, concreteDk, { p: [s * (ux + 32 * .95 + 1), uy + 32 * .66 + 2.5, 32], to: side });
  });
  const farFans = crowd(far, 9, { lite: true }); scene.add(farFans.group);
  const fans = crowd(seats, 5); scene.add(fans.group);

  /* ---- week signs held up by fans in the front rows ---- */
  const signHolders = [];
  [-18, -12, -6, 0, 6, 12, 18].forEach((x, i) => {
    const sign = grp();
    const sm = new THREE.MeshStandardMaterial({ map: weekSign(i + 1), roughness: .6, emissive: 0xffffff, emissiveIntensity: 0 }); sm.emissiveMap = sm.map;
    plane(2.1, 1.15, sm, { p: [0, 0, .03], to: sign }); box(2.16, 1.2, .04, mat(0xffffff, { r: .8 }), { to: sign });
    sign.rotation.x = -.12;
    const p = new Person({ skin: SKIN[(i * 2 + 1) % SKIN.length], hair: HAIR[i % HAIR.length], hairStyle: ['short', 'long', 'curly', 'bun', 'short', 'long', 'short'][i], shirt: i % 2 ? 0xffc425 : 0x0b7a45, pants: 0x2b3140, sign, phase: i * 1.3, style: 'jump', role: i % 3 === 1 ? 'teacher' : 'fan', h: 1.02 });
    p.root.position.set(x, WALL_H + .58, WALL_Z - 1.6); north.add(p.root); p.signMat = sm; signHolders.push(p);
  });

  /* ---- the jumbotron, on top of the north stands ---- */
  const imgs = await Promise.all([1, 2, 3, 4, 5, 6, 7].map(n => loadImg(`img/week${n}.jpg`)));
  const jumbo = jumbotron(imgs);
  const JB = grp({ p: [0, -2, WALL_Z - ROWS * .92 - 3.5], s: 1.2, to: W });
  [-8, 8].forEach(x => box(.9, 22, .9, mat(0x3a3f47, { m: .6, r: .4 }), { p: [x, 11, -1], to: JB }));
  box(26.4, 12.4, .9, mat(0x14181f, { m: .4, r: .5 }), { p: [0, 21.6, -.3], to: JB });
  const screen = plane(25, 11.25, new THREE.MeshBasicMaterial({ map: jumbo.tex, toneMapped: true, color: new THREE.Color(1.5, 1.5, 1.5) }), { p: [0, 21.6, .17], to: JB });
  screen.material.fog = false;
  const crown = plane(16, 2.1, new THREE.MeshBasicMaterial({ map: bannerTex([['WILDCAT STADIUM', .6, GOLD]], { w: 1600, h: 210, bg: '#013a22' }), color: new THREE.Color(1.4, 1.4, 1.4) }), { p: [0, 28.9, .1], to: JB });
  crown.material.fog = false;
  box(16.4, 2.4, .7, mat(0x14181f, { m: .4, r: .5 }), { p: [0, 28.9, -.3], to: JB });
  /* the scoreboard strip under the screen */
  const scoreT = ctex(2048, 256, (g, w, h) => {
    g.fillStyle = '#050806'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; g.textAlign = 'center';
    const cell = (x, lab, val, col) => { g.font = `64px ${FONT_V}`; g.fillStyle = '#ffffff'; g.fillText(lab, x, h * .3); g.font = `110px ${FONT_D}`; g.fillStyle = col; g.fillText(val, x, h * .72); };
    cell(w * .14, 'HOME', 'WILDCATS', GOLD); cell(w * .38, 'WEEK', '1 – 7', '#ff4d3a'); cell(w * .62, 'COURSE', 'MED 7830', GOLD); cell(w * .86, 'TERM', 'GAME DAY', '#ff4d3a');
  });
  const score = plane(25, 3.1, new THREE.MeshBasicMaterial({ map: scoreT, color: new THREE.Color(1.3, 1.3, 1.3) }), { p: [0, 16.35, .17], to: JB }); score.material.fog = false;
  box(26.4, 3.5, .9, mat(0x14181f, { m: .4, r: .5 }), { p: [0, 16.35, -.3], to: JB });

  /* ---- light towers ---- */
  const lamps = [], beams = [], beamT = ctex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.35, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const sx = g.createLinearGradient(0, 0, w, 0); sx.addColorStop(0, 'rgba(0,0,0,1)'); sx.addColorStop(.5, 'rgba(0,0,0,0)'); sx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = sx; g.fillRect(0, 0, w, h); });
  const lampMs = [];
  [[-70, -86], [70, -86], [-100, -6], [100, -6], [-100, 44], [100, 44]].forEach(([x, z], ti) => {
    const tw = grp({ p: [x, 0, z], to: W });
    const lampM = glow(0xf4f8ff, 9, { tm: true }); lampMs.push(lampM);
    const H = 66;
    tw.add(bar([0, 0, 0], [0, H, 0], .7, mat(0x4a505a, { m: .6, r: .4 }), { sg: 10 }));
    const head = grp({ p: [0, H + 2.5, 0], to: tw }); head.lookAt(new THREE.Vector3(0, H, 0).add(new THREE.Vector3(-x, 0, -z)).add(tw.position).sub(tw.position));
    head.rotation.y = Math.atan2(-x, -z);
    box(11, 6, .6, mat(0x1d232c, { m: .5, r: .5 }), { p: [0, 0, -.35], to: head });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
      const l = mesh(new THREE.CircleGeometry(.62, 18), lampM, { p: [-4.4 + i * 1.76, -2.1 + j * 1.4, .02], to: head }); lamps.push(l);
    }
    /* a soft beam of light into the haze */
    const bm = new THREE.MeshBasicMaterial({ map: beamT, color: 0xdfe9ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const target = new THREE.Vector3(x * .15, 0, z * .2 - 2), from = new THREE.Vector3(x, H + 2.5, z), len = from.distanceTo(target);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(22, len, 24, 1, true), bm);
    cone.geometry.translate(0, -len / 2, 0); cone.geometry.rotateX(PI);
    const ug = cone.geometry.attributes.uv; for (let i = 0; i < ug.count; i++) ug.setY(i, 1 - ug.getY(i));
    cone.position.copy(from); cone.quaternion.setFromUnitVectors(v3(0, 1, 0), target.clone().sub(from).normalize()); cone.geometry.rotateX(0);
    scene.add(cone); beams.push(cone);
  });

  /* ---- lights ---- */
  const hemi = new THREE.HemisphereLight(0x8aa6d8, 0x0d2014, .2); scene.add(hemi);
  const keyL = new THREE.DirectionalLight(0xfff4e6, 0); keyL.position.set(-14, 26, 22); keyL.castShadow = true;
  keyL.shadow.mapSize.set(4096, 4096); Object.assign(keyL.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 80 }); keyL.shadow.bias = -.0004; keyL.shadow.normalBias = .02;
  scene.add(keyL, keyL.target);
  const rimA = new THREE.DirectionalLight(0xe8f0ff, 0); rimA.position.set(16, 22, -30); scene.add(rimA);
  const rimB = new THREE.DirectionalLight(0xfff0d0, 0); rimB.position.set(-18, 20, -28); scene.add(rimB);
  const fill = new THREE.DirectionalLight(0xbfd4ff, 0); fill.position.set(18, 10, 20); scene.add(fill);
  const standsLight = new THREE.DirectionalLight(0xffffff, 0); standsLight.position.set(0, 30, 30); standsLight.target.position.set(0, 8, -30); scene.add(standsLight, standsLight.target);
  const deckLight = new THREE.DirectionalLight(0xf2f5ff, 0); deckLight.position.set(0, 40, 40); deckLight.target.position.set(0, 30, -60); scene.add(deckLight, deckLight.target);
  const sideLight = new THREE.DirectionalLight(0xf2f5ff, 0); sideLight.position.set(0, 50, 0); sideLight.target.position.set(0, 0, 0); scene.add(sideLight, sideLight.target);
  const moon = new THREE.DirectionalLight(0x5a78c0, .35); moon.position.set(10, 30, -10); scene.add(moon);

  /* ---- the Wildcats ---- */
  const hero = dressJersey(new Wildcat({ quality: Q.get('q') || 'hero', rib: ['#e8a90c', '#b17d05', '#ffd24a'] }), '1');
  hero.coatGain(+(Q.get('gain') || 1.08)); scene.add(hero.root);
  const mates = [['7', -3.3, .45, -5.6], ['30', 3.2, .3, -6.2], ['78', .9, .75, -8.4]].map(([n, x, d, zEnd], i) => {
    const c = dressJersey(new Wildcat({ quality: 'lite', rib: ['#e8a90c', '#b17d05', '#ffd24a'] }), n); c.coatGain(1.08); scene.add(c.root);
    return { c, x, d, zEnd, i };
  });

  /* ---- the spirit line: fans and teachers on both sides of the path ---- */
  const line = [];
  const LOOK = [
    { role: 'teacher', cardigan: 0x0b6b3e, shirt: 0xffffff, hairStyle: 'bun', glasses: true, pants: 0x2b3140 },
    { role: 'fan', shirt: 0xffc425, hairStyle: 'short', pom: 0xffc425, pomBoth: true, pants: 0x1f2633 },
    { role: 'teacher', shirt: 0x0b7a45, hairStyle: 'short', glasses: true, pants: 0x5a4a3a, lanyard: 0xffffff },
    { role: 'fan', shirt: 0x0b7a45, hairStyle: 'long', pom: 0x0e8a4f, pants: 0x2b3140, stripe: 0xffc425 },
    { role: 'teacher', cardigan: 0xc79a2a, shirt: 0x0b7a45, hairStyle: 'curly', pants: 0x2b3140 },
    { role: 'fan', shirt: 0xffffff, hairStyle: 'short', hat: 0x0b7a45, pants: 0x23324a, stripe: 0x0b7a45 },
    { role: 'teacher', shirt: 0xffc425, cardigan: 0x30343c, hairStyle: 'long', glasses: true, pants: 0x30343c },
    { role: 'fan', shirt: 0x0b7a45, hairStyle: 'bald', pom: 0xffc425, pants: 0x1f2633 },
  ];
  for (let s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const n = (i * 2 + (s > 0 ? 1 : 0)), o = LOOK[n % LOOK.length];
    const p = new Person({ ...o, skin: SKIN[(n * 5 + 2) % SKIN.length], hair: HAIR[(n * 3) % HAIR.length], phase: n * 1.7, style: n % 5 === 3 ? 'clap' : 'cheer', h: .97 + hash(n) * .08 });
    p.root.position.set(s * (2.9 + hash(n + 9) * .4), 0, -17.6 + i * 1.3 + hash(n + 3) * .3); p.root.rotation.y = -s * (PI / 2 - .5);
    scene.add(p.root); line.push(p);
  }
  line.forEach(p => p.root.traverse(o => { if (o.isMesh) o.castShadow = true; }));

  /* ---- smoke: CO2 jets at the tunnel mouth and haze rolling out of the tunnel ---- */
  const dot = softDot(128, 1.6);
  const smokeM = new THREE.SpriteMaterial({ map: dot, color: 0xdfe8f0, transparent: true, depthWrite: false, opacity: .5 });
  const smoke = [];
  for (let i = 0; i < 260; i++) { const m = smokeM.clone(); const sp = new THREE.Sprite(m); sp.visible = false; scene.add(sp); smoke.push({ sp, i, a: hash(i * 3.1), b: hash(i * 7.7), c: hash(i * 1.9), d: hash(i * 5.3) }); }
  function smokeAt(t) {
    const lit = ss(t, T.on, T.on + .3);
    smoke.forEach(q => {
      const { sp, i, a, b, c, d } = q; let vis = false;
      if (i < 120) {                         /* jets: two columns firing straight up from cannons beside the tunnel */
        const side = i % 2 ? 1 : -1, born = T.smoke + a * 1.2, age = t - born;
        if (age > 0 && age < 3.2) {
          vis = true; const up = 11 * (1 - Math.exp(-age * 2.1)) * (.75 + b * .3);
          sp.position.set(side * (TUN_W / 2 + 1.6) + (c - .5) * .9 * (age + .3) + side * age * .3, .6 + up, WALL_Z + .9 + (d - .5) * .8 + age * .4);
          const s = .5 + age * 1.3 + b * .6; sp.scale.set(s, s, s);
          sp.material.opacity = .13 * ss(age, 0, .15) * (1 - ss(age, .8, 2.6));
        }
      } else {                                /* low haze spilling out of the tunnel and along the ground */
        const per = 7, born = (a * per), age = ((t - born) % per + per) % per;
        vis = true; const zz = WALL_Z - 5 + age * 1.4;
        sp.position.set((b - .5) * (3.5 + age * 1.8), .18 + c * .3, zz);
        const s = 1.2 + age * .45 + d * .8; sp.scale.set(s * 2.2, s * .7, s);
        sp.material.opacity = .03 * ss(age, 0, 1.2) * (1 - ss(age, per - 2, per)) * (.5 + .5 * lit);
      }
      sp.visible = vis && sp.material.opacity > .003 && !Q.has('nosmoke');
      sp.material.color.setRGB(lerp(.55, 1, lit), lerp(.85, 1, lit), lerp(.65, 1.02, lit));
    });
  }

  /* ---- confetti: green, gold and white, falling from the sky when he roars ---- */
  const NC = 3200;
  const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.07, .045), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .35, metalness: .55, color: 0xffffff }), NC);
  conf.frustumCulled = false; scene.add(conf);
  const cc = [0x0b8a4f, 0xffc425, 0xffffff, 0xffd84a, 0x08703f], C3 = new THREE.Color();
  const cinfo = [];
  for (let i = 0; i < NC; i++) { conf.setColorAt(i, C3.set(cc[i % cc.length])); cinfo.push([hash(i * 1.1), hash(i * 2.3), hash(i * 3.7), hash(i * 4.9), hash(i * 6.1)]); }
  const M4 = new THREE.Matrix4(), Qt = new THREE.Quaternion(), Pv = new THREE.Vector3(), Sv = new THREE.Vector3(), Eu = new THREE.Euler();
  function confettiAt(t) {
    for (let i = 0; i < NC; i++) {
      const [a, b, c, d, e] = cinfo[i], born = T.roar - .1 + a * .8, age = t - born;
      if (age < 0) { M4.makeScale(0, 0, 0); conf.setMatrixAt(i, M4); continue; }
      /* blasted up from cannons on both sidelines, then fluttering down */
      const side = i % 2 ? 1 : -1, burst = i % 3 !== 0;
      let x, y, z;
      if (burst) {
        const v = 9 + b * 6, ang = .9 + c * .5, vx = -side * Math.cos(ang) * v * (.35 + d * .35), vy = Math.sin(ang) * v;
        const tt = Math.min(age, 1.1), drag = 1 - Math.exp(-tt * 2.2);
        x = side * 7 + vx * drag / 2.2; y = .5 + vy * drag / 2.2 - Math.max(0, age - .6) * (.9 + e * .5); z = -6 + (d - .5) * 10 + (e - .5) * age;
      } else { x = (b - .5) * 18; y = 11 + c * 6 - age * (1 + e * .6); z = -9 + d * 13; }
      x += Math.sin(age * (3 + e * 4) + a * 20) * .25; z += Math.cos(age * (2.5 + d * 3) + b * 20) * .2;
      if (y < .02) y = .02;
      Pv.set(x, y, z); Qt.setFromEuler(Eu.set(age * (5 + a * 9) + b * 6, age * (3 + c * 7), age * (4 + d * 8)));
      Sv.setScalar(1); conf.setMatrixAt(i, M4.compose(Pv, Qt, Sv));
    }
    conf.instanceMatrix.needsUpdate = true;
  }

  /* ---- post: bloom ---- */
  const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(16, 16), .32, .35, 1.0); if (!Q.has('nobloom')) composer.addPass(bloom);
  const dof = new BokehPass(scene, camera, { focus: 6, aperture: .0035, maxblur: .006 }); if (!Q.has('nodof')) composer.addPass(dof);
  const out = new OutputPass(); composer.addPass(out);
  /* the film look: a soft vignette, a touch of lens fringing at the edges and fine grain */
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, time: { value: 0 }, asp: { value: 16 / 9 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float time, asp; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time * 37.1) * 43758.5453); }
      void main(){ vec2 d = vUv - .5; float r = length(d * vec2(asp, 1.)) / length(vec2(asp, 1.) * .5);
        vec2 off = d * .0028 * r * r;
        vec3 c = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
        c *= mix(1., .42, smoothstep(.45, 1.25, r));
        c += (h(vUv * 1000.) - .5) * .028;
        gl_FragColor = vec4(c, 1.); }` });
  composer.addPass(lens);

  function size(w, h) {
    renderer.setPixelRatio(1); renderer.setSize(w, h, false); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h; camera.updateProjectionMatrix(); furView(renderer);
  }

  /* ---------------- the moment at time t ---------------- */
  const idxF = (cat, k = 'L') => cat.arm[k].fingers;
  function heroPose(t, camPos) {
    let p, pos = RUN_A.slice(), face = 0;
    const faceCam = Math.atan2(camPos.x - RUN_B[0], camPos.z - RUN_B[2]);
    if (t < T.run) {
      /* in the tunnel: bouncing on his toes, head down, then up when the lights hit */
      const up = ss(t, T.on - .1, T.on + .5);
      p = { ...stand(t), bob: -Math.abs(Math.sin(t * 5.2)) * .05, lean: [lerp(.18, .02, up), 0, 0], head: [lerp(.32, -.08, up), 0, 0],
        armL: { to: [.8, 1.05, .45], pole: [1, -.4, -.6], thumb: [-.3, .6, .8], curl: 1 }, armR: { to: [-.8, 1.05, .45], pole: [-1, -.4, -.6], thumb: [.3, .6, .8], curl: 1 },
        jaw: lerp(.1, .55, up), mood: .9, legL: [.1, .2, -.1, .12], legR: [.1, .2, -.1, .12] };
      pos = RUN_A.slice();
    } else if (t < T.arrive + .25) {
      /* the charge: long strides, leaning in, decelerating onto his mark */
      const u = seg(t, T.run, T.arrive), d = Math.abs(RUN_B[2] - RUN_A[2]);
      const k = u < .12 ? u * u / .24 / .88 * 1 : u > .78 ? 1 - Math.pow(1 - u, 2) / (2 * .22) / .88 : (u - .06) / .88;
      const kk = clamp(k);
      pos = [lerp(RUN_A[0], RUN_B[0], kk), 0, lerp(RUN_A[2], RUN_B[2], kk)];
      const amp = 1.45 * ss(t, T.run, T.run + .35) * (1 - ss(t, T.arrive - .35, T.arrive + .1));
      p = { ...walk(kk * d / (STRIDE * 2.9), amp, { fwd: .3, curl: 1 }), jaw: .7, mood: 1 };
      face = lerp(0, faceCam, ss(t, T.arrive - .5, T.arrive + .2));
    }
    if (t >= T.arrive - .2) {
      pos = RUN_B.slice(); face = faceCam;
      /* the roar: plant, fists up, head back */
      const roar = { ...stand(t), bob: -.05, lean: [-.06, 0, 0], head: [-.26, 0, 0], armL: { to: [1.18, 2.2, .1], pole: [1, -1, .1], thumb: [-1, 0, .2], curl: 1 }, armR: { to: [-1.18, 2.2, .1], pole: [-1, -1, .1], thumb: [1, 0, .2], curl: 1 },
        jaw: 1, mood: 1, legL: [.1, .2, -.1, .2], legR: [.1, .2, -.1, .2] };
      /* then the point: right at the viewer, other paw on the hip, a confident grin */
      const point = { ...stand(t), lean: [.06, -.08, 0], head: [.04, .05, 0], look: [0, -.05],
        armL: { to: [.62, 1.86, .98], pole: [.8, -1, -.3], thumb: [0, 1, .1], curl: 1 }, armR: ARM.hip(-1), jaw: .42, mood: .25, legL: [0, 0, 0, .12], legR: [0, 0, 0, .12] };
      if (t < T.arrive + .25) p = mix(p, roar, ss(t, T.arrive - .2, T.arrive + .25));
      else p = mix(roar, point, ss(t, T.point - .25, T.point + .3));
    }
    hero.pose({ ...p, t, pos, face });
    /* index finger out for the point */
    const pk = ss(t, T.point - .1, T.point + .25);
    if (pk > 0) { const f = idxF(hero)[0]; f[0].rotation.z *= 1 - pk; f[1].rotation.z *= 1 - pk; }
  }
  function matePose(m, t) {
    const { c, x, d, zEnd, i } = m, t0 = T.run + d, t1 = T.arrive + d * .8 + .2;
    const A = [x * .4, 0, RUN_A[2] - 1.6 - i * .9], B = [x, 0, zEnd];
    let p, pos = A, face = 0;
    if (t < t0) { p = { ...stand(t + i), bob: -Math.abs(Math.sin(t * 5 + i)) * .05, armL: ARM.hang(1), armR: ARM.hang(-1), jaw: .4, mood: .6 }; }
    else if (t < t1) {
      const u = seg(t, t0, t1), k = u < .12 ? u * u / .24 / .88 : u > .8 ? 1 - Math.pow(1 - u, 2) / .4 / .88 : (u - .06) / .88, kk = clamp(k);
      pos = [lerp(A[0], B[0], kk), 0, lerp(A[2], B[2], kk)]; face = Math.atan2(B[0] - A[0], B[2] - A[2]) * (1 - ss(t, t1 - .4, t1));
      const amp = 1.4 * ss(t, t0, t0 + .3) * (1 - ss(t, t1 - .35, t1));
      p = { ...walk(kk * Math.hypot(B[0] - A[0], B[2] - A[2]) / (STRIDE * 2.9), amp, { fwd: .14 }), jaw: .7, mood: .8 };
    }
    if (t >= t1 - .2) {
      pos = B; face = Math.atan2(-B[0] * .3, 6);
      const cheer = { ...POSES.cheer(t + i * .4), jaw: .9, mood: .2 };
      p = p ? mix(p, cheer, ss(t, t1 - .2, t1 + .3)) : cheer;
    }
    c.pose({ ...p, t, pos, face });
  }

  const camKeys = [
    [0, [0.25, 1.55, -10.6]], [1.6, [0.1, 1.45, -9.6]], [2.6, [0.0, 1.3, -8.4]], [4.2, [0.35, 1.05, -4.6]], [5.6, [0.7, .9, 0.2]], [6.6, [1.2, .85, 2.4]], [8.6, [1.55, .62, 2.3]], [10.4, [1.7, .7, 1.9]], [12, [1.75, .72, 1.8]],
  ];
  const tgtKeys = [
    [0, [0, 1.6, -21]], [1.6, [0, 1.7, -21]], [2.6, [0, 1.45, -18]], [4.2, [0, 1.25, -12]], [5.6, [0, 1.3, -5]], [6.6, [-.4, 2.0, -3]], [8.6, [-1.5, 3.3, -6]], [10.4, [-1.6, 3.2, -6]], [12, [-1.6, 3.18, -6]],
  ];
  const fovKeys = [[0, 30], [2.6, 34], [6.6, 42], [8.6, 48], [12, 46]];

  let last = -1;
  function probe(t) {
    /* everything that has memory (the Wildcats' follow-through) steps here; seek() calls it, and the recorder
       calls it for the frames before a part starts */
    const cp = path(t, camKeys);
    heroPose(t, v3(cp[0], cp[1], cp[2])); mates.forEach(m => matePose(m, t));
  }
  function seek(t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    let cp = path(t, camKeys), tp = path(t, tgtKeys);
    /* the cut-away: as the lights bang on, a high wide view of the whole bowl lighting up, then back to the tunnel */
    const AER = [T.on - .12, T.run + .05], aerial = t >= AER[0] && t < AER[1];
    if (aerial) { const u = seg(t, AER[0], AER[1]); cp = [lerp(-30, -22, u), lerp(44, 38, u), lerp(52, 44, u)]; tp = [lerp(-2, 0, u), lerp(6, 7, u), lerp(-34, -32, u)]; }
    /* a little hand-held life */
    const sh = .012 * (1 + ss(t, T.on, T.on + .2) * (1 - ss(t, T.on + .6, T.on + 1.2)) * 3);
    camera.position.set(cp[0] + Math.sin(t * 1.7) * sh, cp[1] + Math.sin(t * 2.3 + 1) * sh, cp[2]);
    camera.lookAt(tp[0] + Math.sin(t * 1.1) * sh * 2, tp[1] + Math.cos(t * 1.4) * sh * 2, tp[2]);
    camera.fov = aerial ? 44 : key(t, fovKeys); camera.updateProjectionMatrix();
    probe(t);

    /* lights: out, then the bang on, then down again for the loop */
    const on = ss(t, T.on, T.on + .12) * (1 - ss(t, T.fade, LOOP)), flick = t > T.on && t < T.on + .5 ? .75 + .25 * Math.sin(t * 90) * Math.sin(t * 37) : 1;
    const L = on * flick;
    keyL.intensity = 3.4 * L; rimA.intensity = 3.2 * L; rimB.intensity = 2.4 * L; fill.intensity = .35 * L; standsLight.intensity = .55 * L; deckLight.intensity = 1.4 * L; sideLight.intensity = .9 * L;
    hemi.intensity = .08 + .12 * L; moon.intensity = .55 * (1 - L);
    /* the banks bang on one after another, around the bowl */
    lampMs.forEach((m, i) => { const k = ss(t, T.on + [0, .1, .25, .35, .5, .6][i] - .15, T.on + [0, .1, .25, .35, .5, .6][i] - .05) * (1 - ss(t, T.fade, LOOP)); m.color.setRGB(.957, .973, 1).multiplyScalar(lerp(.02, 9, k)); });
    beams.forEach(b => { b.material.opacity = .03 * L; });
    sky.material.uniforms.on.value = L;
    scene.fog.color.setRGB(lerp(.02, .06, L), lerp(.035, .08, L), lerp(.08, .14, L));
    const tg = 1 - ss(t, T.run + .6, T.run + 1.8) * .6;
    tunGlow.intensity = 9 * tg; tunSpot.intensity = 55 * (1 - ss(t, T.run + .4, T.run + 2));
    header.material.emissiveIntensity = .35 + .4 * L;
    signHolders.forEach(p => { p.signMat.emissiveIntensity = .05 + .2 * L; });
    /* the key light's shadow follows the Wildcat */
    const hp = hero.root.position; keyL.target.position.set(hp.x, 0, hp.z); keyL.position.set(hp.x - 14, 26, hp.z + 22);
    renderer.toneMappingExposure = lerp(1.15, 1.0, L) * ss(t, 0, .35) * (1 - ss(t, LOOP - .3, LOOP));

    /* people */
    const ex = .25 + .75 * ss(t, T.on, T.on + .4);
    fans.update(t, ex, 1 - ss(t, T.on, T.on + .5)); farFans.update(t, ex, 1 - ss(t, T.on, T.on + .5));
    line.forEach(p => p.pose(t, ex));
    signHolders.forEach(p => p.pose(t, ex));
    ribbonT.offset.x = t * .05;
    jumbo.draw(t);
    smokeAt(t); confettiAt(t);
    dof.uniforms.focus.value = camera.position.distanceTo(hero.root.position.clone().setY(1.4));
    dof.uniforms.aperture.value = Math.abs(camera.position.y) > 20 ? .00002 : lerp(.0016, .0022, ss(t, T.arrive, T.arrive + 1));
    lens.uniforms.time.value = t % 7.3; lens.uniforms.asp.value = camera.aspect;
    composer.render();
    last = t;
  }

  size(+(Q.get('w') || 1920), +(Q.get('h') || 1080));
  const t0 = Q.has('t') ? +Q.get('t') : null;
  window.__gd = { seek, probe, size, LOOP, T, ready: true, renderer, scene, camera };
  if (t0 !== null) { for (let k = Math.max(0, t0 - 1.5); k < t0; k += 1 / 30) probe(k); seek(t0); }
  else if (!Q.has('rec')) {
    const start = performance.now();
    (function loop() { seek((performance.now() - start) / 1000); requestAnimationFrame(loop); })();
  }
}
build().catch(e => { console.error(e); document.body.dataset.error = String(e && e.stack || e); });
