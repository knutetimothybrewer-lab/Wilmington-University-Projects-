/* The Wildcat's Journey: an auto-playing 3D film of the WU Wildcat working through the course. */
import { THREE, clamp, lerp, seg, ss, eIO, eOut, v3, follow, path, useRenderer, MIRROR } from './kit.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Wildcat, furView } from './cat.js';
import { buildScenes } from './sets/index.js';

const $ = id => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const WIPE = 3.0, WIPE_IN = 1 / 6;              /* seconds a wipe covers the cut, and the share of that spent sliding in (and out): the card in between holds 2 s, time to read what the week teaches */
const PACE = 1.3;                               /* a scene with no clock of its own plays this much slower than it was first timed */

async function fonts() {
  if (!document.fonts || !document.fonts.load) return;
  const all = Promise.all([document.fonts.load("400 40px Anton"), document.fonts.load("700 20px 'Atkinson Hyperlegible'"), document.fonts.load("400 20px 'Atkinson Hyperlegible'")]);
  await Promise.race([all, new Promise(r => setTimeout(r, 2500))]).catch(() => {});
}

function skyDome() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: v3(0, 1, 0) }, sunCol: { value: new THREE.Color(0) }, stars: { value: 0 }, time: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 d; uniform vec3 top, hor, bot, sunDir, sunCol; uniform float stars, time;
      float h(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){ vec3 n = normalize(d); float y = n.y;
        vec3 c = y > 0.0 ? mix(hor, top, pow(y, .55)) : mix(hor, bot, pow(-y, .45));
        float s = max(dot(n, normalize(sunDir)), 0.0);
        c += sunCol * (pow(s, 600.0) * 6.0 + pow(s, 40.0) * .55 + pow(s, 6.0) * .18);
        if (stars > 0.0 && y > 0.0) { vec3 g = floor(n * 190.0); float r = h(g); float tw = .6 + .4 * sin(time * 3.0 + r * 60.0);
          vec3 f = fract(n * 190.0) - .5; float pt = smoothstep(.2, .0, length(f));
          c += vec3(1.0, .95, .85) * step(.9972, r) * pt * tw * stars * 2.4 * smoothstep(0.0, .25, y); }
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(480, 32, 20), m);
  s.frustumCulled = false; s.renderOrder = -10;
  return s;
}

/* depth of field: things nearer or farther than the subject go soft, like a film lens */
const DofShader = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, cameraNear: { value: .1 }, cameraFar: { value: 900 }, focus: { value: 8 }, amount: { value: .5 }, maxBlur: { value: 6 }, radScale: { value: .6 }, px: { value: new THREE.Vector2(1 / 1280, 1 / 720) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `#include <packing>
    uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform float cameraNear, cameraFar, focus, amount, maxBlur, radScale; uniform vec2 px; varying vec2 vUv;
    float dist(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, cameraNear, cameraFar); }
    float coc(float d){ return clamp(abs(1.0 - focus / d) * amount, 0.0, 1.0) * maxBlur; }
    void main(){
      float dc = dist(vUv), sizeC = coc(dc);
      vec3 col = texture2D(tDiffuse, vUv).rgb; float tot = 1.0, r = 1.0;
      for (float ang = 0.0; r < maxBlur; ang += 2.39996323) {
        vec2 tc = vUv + vec2(cos(ang), sin(ang)) * px * r;
        vec3 sc = texture2D(tDiffuse, tc).rgb; float sd = dist(tc), sz = coc(sd);
        if (sd > dc) sz = clamp(sz, 0.0, sizeC * 2.0);
        float m = smoothstep(r - .5, r + .5, sz);
        col += mix(col / tot, sc, m); tot += 1.0; r += radScale / r;
      }
      gl_FragColor = vec4(col / tot, 1.0); }`,
};
/* the final grade, done on the finished picture: a little more colour and contrast, warm lights, cool shadows, soft dark corners */
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, vig: { value: .2 }, sat: { value: 1.1 }, con: { value: .16 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, sat, con; varying vec2 vUv;
    void main(){ vec3 c = clamp(texture2D(tDiffuse, vUv).rgb, 0.0, 1.0);
      float l = dot(c, vec3(.2126, .7152, .0722));
      c = mix(vec3(l), c, sat);
      c = mix(c, c * c * (3.0 - 2.0 * c), con);
      c *= mix(vec3(1.0), vec3(1.035, 1.0, .955), smoothstep(.35, 1.0, l));
      c += vec3(-.006, .0, .014) * (1.0 - smoothstep(0.0, .4, l));
      vec2 q = (vUv - .5) * vec2(1.0, .86);
      c *= 1.0 - vig * smoothstep(.34, .78, length(q));
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }`,
};

async function boot() {
  const stage = $('stage'), canvas = $('gl');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false }); }
  catch (e) { document.body.classList.add('nogl'); $('load').hidden = true; return; }
  await fonts();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.localClippingEnabled = true;         /* a set may cut an opening in one of its own shapes (the car's engine bay in Week 4) */
  renderer.shadowMap.autoUpdate = false;        /* the shadows are drawn once a frame (draw() asks for them), not once for each pass that draws the set */
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(35, 16 / 9, .1, 900);
  const sky = skyDome(); scene.add(sky);
  scene.fog = new THREE.Fog(0xffffff, 50, 400);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 3); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .03; key.shadow.radius = 5;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xffffff, 1); scene.add(rim, rim.target);

  useRenderer(renderer);                         /* the sets draw their surface textures with it as they are built */
  const cat = new Wildcat({ quality: Q.get('fur') || 'film', build: 'athlete' });   /* the same Wildcat as on the homepage banner: sweater cut at the waist, outside his legs */
  const scenes = buildScenes({ cat, scene });
  /* each scene has a clock: keys of [seconds on screen, seconds of its own story], so the parts with words to read can run slower */
  let T0 = 0; scenes.forEach(s => { s.clock = s.clock || [[0, 0], [s.dur * PACE, s.dur]]; s.lead = s.clock.lead || 0; s.len = s.lead + s.clock[s.clock.length - 1][0]; s.start = T0; T0 += s.len; s.group.visible = false; scene.add(s.group); });
  const TOTAL = T0;
  let active = null;

  /* post: MSAA render, soft contact shadows, bloom for the glowing things, depth of field, tone mapping, grade */
  const size = new THREE.Vector2(16, 9);
  const rt = new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(16, 9) });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  /* a safety net: one pixel that is not a number (or absurdly bright) would be smeared over the whole frame by the glow and focus passes */
  composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); if (!(c.r + c.g + c.b < 240.0)) c.rgb = vec3(0.0); gl_FragColor = c; }' }));
  const gtao = new GTAOPass(scene, camera, 16, 9);
  gtao.updateGtaoMaterial({ radius: .5, distanceExponent: 1.2, thickness: 1.2, scale: 1.15, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, radiusExponent: 1.2, rings: 2, samples: 12 });
  gtao.blendIntensity = .9;
  /* the shadows are worked out at half size (they are soft anyway) and multiplied onto the picture in place */
  gtao.output = GTAOPass.OUTPUT.Off; gtao.needsSwap = false;
  const aoBlend = new Pass(); aoBlend.needsSwap = false; aoBlend.quad = new FullScreenQuad(gtao.blendMaterial);
  aoBlend.render = (r, wb, rb) => { gtao.blendMaterial.uniforms.intensity.value = gtao.blendIntensity; gtao.blendMaterial.uniforms.tDiffuse.value = gtao.pdRenderTarget.texture; const ac = r.autoClear; r.autoClear = false; r.setRenderTarget(rb); aoBlend.quad.render(r); r.autoClear = ac; };
  /* see-through glows must not cast contact shadows */
  const hid = [];
  gtao._overrideVisibility = () => { (active ? active.group : scene).traverse(o => { if (o.visible && (o.isPoints || o.isLine || o.userData.fur || (o.isMesh && o.material && o.material.transparent && !o.material.depthWrite))) { o.visible = false; hid.push(o); } }); };
  gtao._restoreVisibility = () => { for (const o of hid) o.visible = true; hid.length = 0; };
  composer.addPass(gtao); composer.addPass(aoBlend);
  const bloom = new UnrealBloomPass(size.clone(), .5, .6, 1.5); composer.addPass(bloom);
  const dof = new ShaderPass(DofShader); composer.addPass(dof);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader); composer.addPass(grade);

  /* polished and wet floors: the set drawn once more, at half size, as seen from under the floor (see glossy() in kit.js) */
  const mirRT = new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const mirCam = new THREE.PerspectiveCamera(), mv = { n: v3(0, 1, 0), P: v3(), c: v3(), look: v3(), view: v3(), tgt: v3(), rot: new THREE.Matrix4(), plane: new THREE.Plane(), clip: new THREE.Vector4(), q: new THREE.Vector4(), hid: [] };
  MIRROR.tex.value = mirRT.texture;
  function mirror(y) {
    const m = mv; m.P.set(0, y, 0); m.c.setFromMatrixPosition(camera.matrixWorld); m.rot.extractRotation(camera.matrixWorld);
    m.view.subVectors(m.P, m.c); if (m.view.dot(m.n) > 0) return false;                      /* the camera is under the floor */
    m.view.reflect(m.n).negate().add(m.P);
    m.look.set(0, 0, -1).applyMatrix4(m.rot).add(m.c); m.tgt.subVectors(m.P, m.look).reflect(m.n).negate().add(m.P);
    mirCam.position.copy(m.view); mirCam.up.set(0, 1, 0).applyMatrix4(m.rot).reflect(m.n); mirCam.lookAt(m.tgt);
    mirCam.near = camera.near; mirCam.far = camera.far; mirCam.updateMatrixWorld(); mirCam.projectionMatrix.copy(camera.projectionMatrix);
    MIRROR.mat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mirCam.projectionMatrix).multiply(mirCam.matrixWorldInverse);
    /* nothing under the floor may show in it: tilt the near plane of the mirror's camera to lie in the floor */
    m.plane.setFromNormalAndCoplanarPoint(m.n, m.P).applyMatrix4(mirCam.matrixWorldInverse); m.clip.set(m.plane.normal.x, m.plane.normal.y, m.plane.normal.z, m.plane.constant);
    const e = mirCam.projectionMatrix.elements;
    m.q.set((Math.sign(m.clip.x) + e[8]) / e[0], (Math.sign(m.clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); m.clip.multiplyScalar(2 / m.clip.dot(m.q));
    e[2] = m.clip.x; e[6] = m.clip.y; e[10] = m.clip.z + 1 - .003; e[14] = m.clip.w;
    active.group.traverse(o => { if (o.visible && (o.userData.noMirror || o.userData.fur)) { o.visible = false; m.hid.push(o); } });
    cat.root.traverse(o => { if (o.visible && o.userData.fur) { o.visible = false; m.hid.push(o); } });
    const prev = renderer.getRenderTarget(); renderer.setRenderTarget(mirRT); renderer.render(scene, mirCam); renderer.setRenderTarget(prev);
    for (const o of m.hid) o.visible = true; m.hid.length = 0;
    return true;
  }

  /* quality steps: 0 and 1 have every effect; 2 and 3 drop contact shadows and depth of field; 4 is the bare film */
  const DPR = [2, 1.5, 1.25, 1, .8];
  let q = Number(Q.get('q')) || ((window.devicePixelRatio || 1) > 1.6 ? 1 : 0);
  function resize() {
    const w = stage.clientWidth || 960, h = stage.clientHeight || 540;
    const dpr = Math.min(window.devicePixelRatio || 1, DPR[q]);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr); composer.setSize(w, h); gtao.setSize(Math.ceil(w * dpr / 2), Math.ceil(h * dpr / 2)); mirRT.setSize(Math.ceil(w * dpr / 2), Math.ceil(h * dpr / 2));
    camera.aspect = w / h; camera.updateProjectionMatrix();
    furView(renderer);                            /* guard hairs are never drawn thinner than a pixel, so they need the picture's height */
    const H = h * dpr, mb = Math.max(3, H * .0085);
    dof.uniforms.px.value.set(1 / (w * dpr), 1 / H); dof.uniforms.maxBlur.value = mb; dof.uniforms.radScale.value = mb * mb / 52;
    gtao.enabled = aoBlend.enabled = dof.enabled = q < 2; key.castShadow = q < 4;
  }
  new ResizeObserver(() => { resize(); if (!playing) draw(); }).observe(stage);

  /* ---------- per-scene look ---------- */
  function applyEnv(e, f) {
    const u = sky.material.uniforms;
    u.top.value.set(e.sky[0]); u.hor.value.set(e.sky[1]); u.bot.value.set(e.sky[2]);
    u.stars.value = e.stars || 0;
    u.sunCol.value.set(e.sun ? e.sun[0] : 0); if (e.sun) u.sunDir.value.set(e.sun[1], e.sun[2], e.sun[3]);
    scene.fog.color.set(e.fog[0]); scene.fog.near = e.fog[1]; scene.fog.far = e.fog[2];
    hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); hemi.intensity = e.hemi[2];
    const c = e.center || [0, 0, 0], sz = e.shadow || 14;
    key.color.set(e.key[0]); key.intensity = e.key[1];
    key.position.set(c[0] + e.key[2] * 40, c[1] + e.key[3] * 40, c[2] + e.key[4] * 40); key.target.position.set(c[0], c[1], c[2]);
    const sc = key.shadow.camera; sc.left = -sz; sc.right = sz; sc.top = sz; sc.bottom = -sz; sc.near = 1; sc.far = 120; sc.updateProjectionMatrix();
    rim.color.set(e.rim[0]); rim.intensity = e.rim[1]; rim.position.set(c[0] + e.rim[2] * 40, c[1] + e.rim[3] * 40, c[2] + e.rim[4] * 40); rim.target.position.set(c[0], c[1], c[2]);
    scene.environmentIntensity = e.env ?? .5;
    f.exposure = e.exposure ?? 1; f.bloom = e.bloom ?? .35; f.ao = e.ao ?? .9; f.dof = e.dof ?? .5;
  }

  /* ---------- HUD ---------- */
  const hud = { lower: $('lower'), chip: $('chip'), line: $('line'), wipe: $('wipe'), wipeTx: $('wipeTx'), wipeSub: $('wipeSub'), big: $('big'), title: $('title'), end: $('end'), nodes: [...document.querySelectorAll('#track .n')], track: $('track'), fade: $('fade') };
  let lastChip = '', lastBig = '', lastWipe = -1, loops = 0;
  function setHud(t, sc, lt, f) {
    const L = sc.len;
    /* lower third */
    const a = sc.label ? ss(lt, 1.3, 2.0) * (1 - ss(lt, L - 1.75, L - 1.2)) * (f.lower ?? 1) : 0;
    hud.lower.style.opacity = a.toFixed(3);
    hud.lower.style.transform = `translateY(${((1 - a) * 1.2).toFixed(2)}cqw)`;
    const ln = f.line || sc.line || '';
    if (sc.label !== lastChip || hud.line.textContent !== ln) { hud.chip.innerHTML = sc.label || ''; hud.line.textContent = ln; lastChip = sc.label; }
    /* wipes at each cut (and the loop point): the band slides in, holds with the next scene's name, and slides away */
    let w = -1, k = 0, target = sc;
    if (lt < WIPE / 2 && sc.start > 0) { k = .5 + lt / WIPE; w = scenes.indexOf(sc); }
    else if (lt > L - WIPE / 2) { k = (lt - (L - WIPE / 2)) / WIPE; w = (scenes.indexOf(sc) + 1) % scenes.length; target = scenes[w]; }
    else if (lt < WIPE / 2 && sc.start === 0 && loops > 0) { k = .5 + lt / WIPE; w = 0; }
    if (w >= 0) {
      const x = k < .5 ? lerp(-150, 0, eOut(seg(k, 0, WIPE_IN))) : lerp(0, 150, eIO(seg(k, 1 - WIPE_IN, 1)));
      hud.wipe.style.display = 'block'; hud.wipe.style.transform = `translateX(${x.toFixed(2)}%)`; hud.covered = Math.abs(x) < 1e-6;
      if (w !== lastWipe) { hud.wipeTx.textContent = target.wipe || ''; hud.wipeSub.textContent = target.wipeSub || ''; lastWipe = w; }
    } else { hud.covered = false; if (hud.wipe.style.display !== 'none') hud.wipe.style.display = 'none'; }
    /* progress paws */
    const wk = sc.week || 0;
    hud.track.style.opacity = (sc.track === false ? 0 : ss(lt, 1.0, 1.6) * (1 - ss(lt, L - 1.45, L - 1.05))).toFixed(3);
    hud.nodes.forEach((n, i) => {
      const done = sc.allDone || i + 1 < wk || (i + 1 === wk && lt > L - 2.5), on = i + 1 === wk && !done;
      const c = 'n' + (done ? ' done' : '') + (on ? ' on' : ''); if (n.className !== c) n.className = c;
    });
    /* big centre text (countdowns and shout-outs) */
    const b = f.big || '';
    if (b !== lastBig) { hud.big.textContent = b; lastBig = b; }
    hud.big.style.opacity = b ? (f.bigA ?? 1) : 0; hud.big.style.transform = `translate(-50%,calc(-50% + ${(f.bigY || 0).toFixed(2)}cqw)) scale(${(f.bigS ?? 1).toFixed(3)})`;
    hud.title.style.opacity = (f.title || 0).toFixed(3); hud.title.style.transform = `translateY(${((1 - (f.title || 0)) * -1.5).toFixed(2)}cqw)`;
    hud.end.style.opacity = (f.end || 0).toFixed(3); hud.end.style.transform = `scale(${lerp(.92, 1, f.end || 0).toFixed(3)})`;
    hud.fade.style.opacity = (f.fade || 0).toFixed(3);
  }

  /* ---------- timeline ---------- */
  let time = Number(Q.get('t')) || 0, playing = !Q.has('t') && !reduce;
  const f = {}, dev = { cam: null, norender: false, skipCovered: false };
  const COAT1 = [1, 1, 1]; let coat = [0, 0, 0], coatSc = null;
  const tgt = v3(), hp = v3(), fw = v3();
  /* the camera follows its planned path through a soft filter, like a camera operator, and snaps only on a cut */
  const cam = { t: -1e9, raw: [0, 0, 0], rawL: [0, 0, 0], pos: [0, 0, 0], posM: [0, 0, 0], look: [0, 0, 0], lookM: [0, 0, 0], fov: [35], fovM: [35], foc: [8], focM: [8] };
  function at(t) { for (let i = scenes.length - 1; i >= 0; i--) if (t >= scenes[i].start) return scenes[i]; return scenes[0]; }
  function draw() {
    const t = ((time % TOTAL) + TOTAL) % TOTAL, sc = at(t), lt = t - sc.start;
    let cut = false;
    if (sc !== active) {
      if (active) { active.group.visible = false; active.leave && active.leave(); }
      active = sc; sc.group.visible = true; sc.group.add(cat.root); sc.enter && sc.enter(); cut = true;
    }
    for (const k in f) delete f[k];
    applyEnv(sc.env, f);
    f.pos = [0, 2, 10]; f.look = [0, 1, 0]; f.fov = 35;
    sc.update(path(Math.max(0, lt - sc.lead), sc.clock), f, t);
    if (dev.after) dev.after(f, cat);
    /* the coat is lifted or tinted for each set's lighting, so the lit fur reads as the official gold everywhere (env.coat, or f.coat for a light that changes) */
    const cg = dev.coat || f.coat || sc.env.coat || COAT1;
    if (cg[0] !== coat[0] || cg[1] !== coat[1] || cg[2] !== coat[2] || sc !== coatSc) { coat = cg.slice(); coatSc = sc; cat.coatGain(coat); if (sc.cats) sc.cats.forEach(c => c.coatGain(coat)); }
    if (dev.cam) { f.pos = dev.cam.pos; f.look = dev.cam.look; if (dev.cam.fov) f.fov = dev.cam.fov; if (dev.cam.dof !== undefined) f.dof = dev.cam.dof; }
    /* camera smoothing */
    const dt = time - cam.t, d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    if (cut || dt <= 1e-5 || dt > .13 || d3(f.pos, cam.raw) > 12 * dt || d3(f.look, cam.rawL) > 45 * dt) cut = true;
    const kc = cut ? 1 : 1 - Math.exp(-dt / .075);
    if (dt > 1e-5 || cut) {
      follow(cam.pos, cam.posM, f.pos, kc); follow(cam.look, cam.lookM, f.look, kc); follow(cam.fov, cam.fovM, [f.fov], kc);
      cam.t = time; cam.raw = f.pos.slice(); cam.rawL = f.look.slice();
    }
    /* a touch of handheld drift, and any shake the scene asks for */
    const sh = f.shake || 0, dr = f.drift ?? .011;      /* a scene that loops sets f.drift = 0 and moves the camera itself, so the loop closes exactly */
    camera.position.set(cam.pos[0] + Math.sin(t * .53 + 1) * dr + Math.sin(t * 27) * sh, cam.pos[1] + Math.sin(t * .71 + 2) * dr * .7 + Math.sin(t * 34 + 1) * sh, cam.pos[2] + Math.sin(t * .43) * dr + Math.sin(t * 41 + 2) * sh);
    tgt.set(cam.look[0] + Math.sin(t * .61 + 4) * dr, cam.look[1] + Math.sin(t * .47 + 5) * dr * .7, cam.look[2]);
    camera.up.set(Math.sin(f.rollCam || 0), Math.cos(f.rollCam || 0), 0);
    camera.lookAt(tgt);
    if (Math.abs(camera.fov - cam.fov[0]) > 1e-4) { camera.fov = cam.fov[0]; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
    sky.position.copy(camera.position); sky.material.uniforms.time.value = t;
    renderer.toneMappingExposure = f.exposure;
    bloom.strength = f.bloom; bloom.enabled = q < 4 && f.bloom > .01;
    /* how big the Wildcat is on screen decides how much fur is worth drawing */
    cat.head.getWorldPosition(hp); camera.getWorldDirection(fw);
    const hd = hp.sub(camera.position).dot(fw), ppu = hd > .3 ? renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360) * hd) : 0;
    cat.furLod(dev.fur ?? (q > 2 ? 0 : Math.max(.08, ss(ppu, 60, 150))));   /* never fully off: bare skin reads a shade darker than fur, and the change would show */
    /* focus: on the Wildcat's face unless the scene picks another distance */
    if (q < 2) {
      let fd = f.focus;
      if (!fd) { fd = hd; if (!(fd > .6)) fd = Math.max(1, d3(f.pos, f.look)); }
      follow(cam.foc, cam.focM, [fd], cut ? 1 : 1 - Math.exp(-Math.max(dt, 0) / .12));
      dof.uniforms.focus.value = cam.foc[0]; dof.uniforms.amount.value = f.dof; dof.enabled = f.dof > .01;
      dof.uniforms.cameraNear.value = camera.near; dof.uniforms.cameraFar.value = camera.far; dof.uniforms.tDepth.value = composer.readBuffer.depthTexture;
      gtao.blendIntensity = f.ao;
    }
    setHud(t, sc, lt, f);
    /* a recorder may skip the drawing while a week card hides the whole picture (dev.skipCovered). The live page always draws, so the next scene is warm when the card slides away */
    if (!dev.norender && !(dev.skipCovered && hud.covered)) {
      renderer.shadowMap.needsUpdate = true;
      MIRROR.on.value = sc.mirror && q < 3 && mirror(sc.mirror.y) ? 1 : 0;
      composer.render();
    }
  }

  /* warm-up: draw every set once so shaders are compiled before the film starts */
  resize();
  for (const s of scenes) { time = s.start + Math.min(2, s.len / 2); draw(); await new Promise(r => setTimeout(r, 0)); }
  time = Number(Q.get('t')) || 0; draw();

  let last = performance.now(), acc = 0, frames = 0, visible = true, settle = 2;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(sound && !track.paused ? .5 : .1, (now - last) / 1000)); last = now;      /* never backwards (a frame can be stamped a moment before the film was started); with the sound on, a slow device drops frames instead of slowing the film */
    if (!playing || !visible || document.hidden) { soundHold(); return; }
    const before = time; time += dt;
    if (sound) soundStep(dt);
    if (Math.floor(time / TOTAL) > Math.floor(before / TOTAL)) loops++;
    draw();
    /* step quality down if this device cannot keep the film smooth */
    acc += dt; frames++;
    if (frames >= 45) { const ms = acc / frames * 1000; if (settle > 0) settle--; else if (ms > 24 && q < 4) { q++; resize(); settle = 1; } acc = 0; frames = 0; }
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; last = performance.now(); if (!visible) soundHold(); }), { threshold: .05 }).observe(stage);

  /* ---------- sound (optional: the film is silent until a viewer turns it on) ----------
     The soundtrack is one file as long as the film. While it plays, the picture keeps step with it: small differences are
     taken up by the film's clock, a little each frame, so the music is never stretched; after a jump the soundtrack is moved instead. */
  const bSnd = $('bSnd'), track = $('snd');
  let sound = false, cued = 0, whole = false;
  const filmT = () => ((time % TOTAL) + TOTAL) % TOTAL, around = d => d > TOTAL / 2 ? d - TOTAL : d < -TOTAL / 2 ? d + TOTAL : d;
  function cue() { if (track.seeking) return; try { track.currentTime = Math.min(filmT(), (track.duration || TOTAL) - .02); } catch (e) { /* not loaded yet */ } cued = performance.now(); }
  function start() { cue(); const p = track.play(); if (p) p.catch(e => { if (e && e.name !== 'AbortError') setSound(false); }); }
  function soundStep(dt) {
    if (track.paused) { start(); return; }
    if (track.seeking || track.readyState < 3) return;
    const d = around(track.currentTime - filmT()); dev.drift = d;
    if (Math.abs(d) > .3) { if (performance.now() - cued > 1000) cue(); } else time += d * Math.min(1, dt * 2);
  }
  function soundHold() { if (track && !track.paused) track.pause(); }
  function setSound(on) {
    sound = on; bSnd.dataset.s = on ? 'on' : 'off'; bSnd.setAttribute('aria-pressed', on); bSnd.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
    document.body.classList.remove('tip');
    if (!on) soundHold(); else if (playing) start();          /* started inside the click, so the browser allows it */
  }
  /* a few simple web servers cannot hand out the middle of a file, and then the browser cannot jump around in it: fetch it whole instead */
  async function fetchWhole() {
    if (whole) return; whole = true;
    try { const r = await fetch(track.currentSrc); if (!r.ok) return; track.src = URL.createObjectURL(await r.blob()); if (sound && playing) start(); } catch (e) { /* keep what we have */ }
  }
  if (track && bSnd) {
    bSnd.onclick = () => setSound(!sound);
    track.addEventListener('loadedmetadata', () => {
      const s = track.seekable, ok = s.length && s.end(s.length - 1) >= track.duration - 1;
      if (!ok && !/^(blob|data):/.test(track.currentSrc)) fetchWhole(); else if (sound && Math.abs(around(track.currentTime - filmT())) > .3) cue();
    });
    track.addEventListener('error', () => { setSound(false); bSnd.hidden = true; });
    document.addEventListener('visibilitychange', () => { if (document.hidden) soundHold(); });
  } else if (bSnd) bSnd.hidden = true;

  /* ---------- controls (optional: the film plays by itself) ---------- */
  const bPlay = $('bPlay'), bRe = $('bRe'), bFs = $('bFs');
  function setPlay(p) { playing = p; last = performance.now(); bPlay.setAttribute('aria-label', p ? 'Pause' : 'Play'); bPlay.dataset.s = p ? 'pause' : 'play'; document.body.classList.toggle('paused', !p); if (!p) { soundHold(); draw(); } }
  bPlay.onclick = () => setPlay(!playing);
  bRe.onclick = () => { time = 0; loops = 0; cued = 0; setPlay(true); };
  bFs.onclick = () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else (stage.requestFullscreen || stage.webkitRequestFullscreen || (() => {})).call(stage); };
  if (!(stage.requestFullscreen || stage.webkitRequestFullscreen)) bFs.hidden = true;
  $('bigPlay').onclick = () => setPlay(true);
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;                       // leave the browser's own shortcuts alone (find, minimise...)
    const k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key, arrow = k === 'ArrowRight' || k === 'ArrowLeft';
    if (k === ' ' && e.target.closest && e.target.closest('button')) return; // Space on a focused button presses that button
    if (e.repeat && !arrow) return;
    if (k === ' ' || k === 'k') { e.preventDefault(); setPlay(!playing); }
    else if (k === 'ArrowRight') { time += 5; cued = 0; draw(); } else if (k === 'ArrowLeft') { time = Math.max(0, time - 5); cued = 0; draw(); }
    else if (k === 'f') bFs.onclick(); else if (k === 'm' && track && !bSnd.hidden) setSound(!sound);
  });
  if (reduce && !Q.has('t')) { time = TOTAL - 4.5; }
  setPlay(playing);
  if (Q.has('t')) document.body.classList.add('dev');
  $('load').classList.add('gone'); setTimeout(() => { $('load').hidden = true; }, 800); document.body.classList.add('ready');
  if (track && !Q.has('t')) { document.body.classList.add('tip'); setTimeout(() => document.body.classList.remove('tip'), 9000); }      /* point out the speaker button for a few seconds */

  /* for making stills and video: step the clock by hand. shot() blends a few moments inside one frame into motion blur. */
  let accC = null;
  window.__wj = {
    total: TOTAL, wipe: WIPE, scenes: scenes.map(s => ({ id: s.id, start: s.start, dur: s.len, lead: s.lead, clock: s.clock })),
    seek(t) { time = t; draw(); }, play: setPlay, sound: setSound, track, dev, cat, get cat2() { const s = scenes.find(s => s.cats); return s ? s.cats[0] : null; }, camera, pass: { gtao, dof, bloom, grade, composer, mirRT, MIRROR },
    /* numbers for checking how smooth the motion is: camera, body, head and paws at time t (no picture is drawn) */
    probe(t) { const nr = dev.norender; dev.norender = true; time = t; draw(); dev.norender = nr; const w = o => { const p = o.getWorldPosition(v3()); return [p.x, p.y, p.z]; }; const d = camera.getWorldDirection(v3());
      return { cam: [camera.position.x, camera.position.y, camera.position.z], dir: [d.x, d.y, d.z], fov: camera.fov, root: w(cat.root), head: w(cat.head), hl: w(cat.arm.L.wr), hr: w(cat.arm.R.wr), sy: cat.root.scale.y, focus: dof.uniforms.focus.value, sc: active.id }; }, get time() { return time; }, get q() { return q; }, set q(v) { q = v; resize(); }, renderer,
    shot(t, n = 1, shutter = 1 / 120) {
      if (n <= 1) { if (accC) accC.style.display = 'none'; time = t; draw(); return; }
      if (!accC) { accC = document.createElement('canvas'); accC.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; canvas.after(accC); }
      if (accC.width !== canvas.width || accC.height !== canvas.height) { accC.width = canvas.width; accC.height = canvas.height; }
      accC.style.display = 'block';
      const g = accC.getContext('2d');
      for (let i = 0; i < n; i++) { time = t + shutter * i / n; draw(); g.globalAlpha = 1 / (i + 1); g.drawImage(canvas, 0, 0); }
    },
  };
  requestAnimationFrame(tick);
}
boot().catch(e => { console.error(e); document.body.classList.add('nogl'); const l = $('load'); if (l) l.hidden = true; });
