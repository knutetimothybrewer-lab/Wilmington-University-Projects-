/* Inside the Machine: a 3D lab on how a language model works. Engine: renderer, camera, picking, HUD shell, progress. */
import { THREE, C, clamp, lerp, ss, eIO, v3, follow, LOOK, LOOKS, LOOK_KEY, SANTA, SKETCH, SET } from './kit.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Wildcat, furView } from './cat.js';
import { billboards } from './parts.js';
import { buildWorld } from './world.js';
import { $, h, esc, resetPanels, panel, chips, toggles, slider, note } from './hud.js';
import { drawCertificate } from './cert.js';
import { InkShader } from './sketch.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';

const Q = new URLSearchParams(location.search);
const SHOT = Q.has('shot');
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const SAVE = 'wu-llm-lab-v1';

async function fonts() {
  if (!document.fonts || !document.fonts.load) return;
  const all = Promise.all(["700 40px 'Space Grotesk'", "500 40px 'Space Grotesk'", "700 20px 'JetBrains Mono'", "500 20px 'JetBrains Mono'", "400 20px 'JetBrains Mono'", '400 40px Anton'].map(f => document.fonts.load(f)));
  await Promise.race([all, new Promise(r => setTimeout(r, 3000))]).catch(() => {});
}

/* depth of field: what is nearer or farther than the subject goes soft, like a camera lens */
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
/* final grade: a light sharpen, a touch more contrast and colour, and soft darker corners */
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, vig: { value: .3 }, sat: { value: 1.2 }, con: { value: .22 }, sharp: { value: .3 }, px: { value: new THREE.Vector2(1 / 1280, 1 / 720) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, sat, con, sharp; uniform vec2 px; varying vec2 vUv;
    void main(){ vec3 c = clamp(texture2D(tDiffuse, vUv).rgb, 0.0, 1.0);
      /* a light sharpen: each pixel is pushed away from the average of its four neighbours */
      vec3 n = texture2D(tDiffuse, vUv + vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv + vec2(0.0, px.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, px.y)).rgb;
      c = clamp(c + (c - clamp(n * .25, 0.0, 1.0)) * sharp, 0.0, 1.0);
      float l = dot(c, vec3(.2126, .7152, .0722));
      c = mix(vec3(l), c, sat);
      c = mix(c, c * c * (3.0 - 2.0 * c), con);
      vec2 q = (vUv - .5) * vec2(1.0, .8);
      c *= 1.0 - vig * smoothstep(.36, .82, length(q));
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }`,
};

/* the loading screen: it stays up until the 3D scene has really been drawn, so the lab never sits on a black screen.
   cover() brings it back, lighter, over a short hiccup (going full screen, a lost graphics context). */
const breathe = () => new Promise(r => setTimeout(r, 16));
const ldStep = t => { const e = $('ldStep'); if (e) e.textContent = t; };
const slowT = setTimeout(() => { const e = $('ldSlow'); if (e) e.hidden = false; }, 9000);
function cover(on, text) {
  const l = $('load'); if (!l || SHOT) return;
  if (on) { if (text) ldStep(text); $('ldSlow').hidden = true; l.hidden = false; l.classList.add('cover'); l.classList.remove('gone'); }
  else { l.classList.add('gone'); setTimeout(() => { if (l.classList.contains('gone')) l.hidden = true; }, 650); }
}
/* resolves once the browser has shown a new frame on screen (or soon anyway, when the page is off screen and frames are paused) */
const shown = () => new Promise(r => { let n = 0; const t = setTimeout(r, 700); const f = () => { if (++n >= 2) { clearTimeout(t); r(); } else requestAnimationFrame(f); }; requestAnimationFrame(f); });

async function boot() {
  const stage = $('stage'), canvas = $('gl');
  if (SHOT) document.body.classList.add('shot');
  if (Q.has('clean')) document.body.classList.add('clean');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, preserveDrawingBuffer: SHOT }); }
  catch (e) { $('nogl').hidden = false; $('load').hidden = true; return; }
  ldStep('Building the rooms'); await fonts(); await breathe();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = SKETCH ? THREE.NoToneMapping : THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.bg);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = SET.env;
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, .5, 1300);   /* far enough for each look's sky and horizon */
  const hemi = new THREE.HemisphereLight(...SET.hemi); scene.add(hemi);
  const key = new THREE.DirectionalLight(...SET.key); key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -.0005; key.shadow.normalBias = .04; key.shadow.radius = 4;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(...SET.fill); fill.position.set(40, 30, 30); scene.add(fill);

  /* ---------- progress ---------- */
  const saved = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) || {}; } catch (e) { return {}; } })();
  const prog = { done: new Set(saved.done || []), checks: saved.checks || {}, name: saved.name || '', seen: saved.seen || {} };
  const PREVIEW = Q.has('preview');   /* instructor preview: every room open in any order */
  if (SHOT && Q.has('unlock')) ['tokens', 'galaxy', 'attention', 'tower', 'training'].forEach(id => prog.done.add(id));
  prog.cert = !!saved.cert;
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify({ done: [...prog.done], checks: prog.checks, name: prog.name, seen: prog.seen, cert: prog.cert })); } catch (e) { /* private mode */ } };

  /* ---------- the world ---------- */
  let time = 0, frameDt = 1 / 60, speed = 1, mt = 0, view = 'overview', cheerT = -99;
  /* full coat with guard hairs, or the lighter undercoat-only coat when the page is asked to run light */
  const cat = new Wildcat({ quality: SKETCH || (Q.has('q') && Number(Q.get('q')) >= 2) ? 'lite' : 'film' });
  cat.coatGain(SET.coat);   /* the lab is a dark set: lift the coat so the fur reads as the official gold */
  cat.m.nose.envMapIntensity = .3;     /* and keep the bright room from washing out the dark nose */
  const picks = [];
  let toastT = 0;
  const api = {
    cat, camera, prog, reduce,
    pick(obj, o) { obj.traverse(x => { x.userData.pick = o; }); picks.push(obj); return obj; },
    unpick(obj) { const i = picks.indexOf(obj); if (i >= 0) picks.splice(i, 1); },
    toast(text, kind = '') { const t = $('toast'); t.textContent = text; t.className = 'on ' + kind; clearTimeout(toastT); toastT = setTimeout(() => { t.className = kind; }, 2600); },
    check(id, i) { const r = byId[id]; if (!r) return; const a = prog.checks[id] || (prog.checks[id] = []); if (a[i]) return; a[i] = 1; save(); paintMission(); if (r.mission.checks.every((c, k) => a[k])) api.complete(id); },
    complete(id) { if (prog.done.has(id)) return; prog.done.add(id); save(); cheerT = time; api.toast(`Room ${byId[id].code} mission complete`); paintProgress(); paintMission(); paintGuide(); if (prog.done.size === rooms.length) setTimeout(openCert, 2600); },
    status(t) { const e = $('mStatus'); const s = `<i class="dot"></i>${esc(t)}`; if (e.innerHTML !== s) e.innerHTML = s; },
    prompt(t) { $('mPrompt').textContent = t; },
    state(k, t, s) { if ($('stK').textContent !== k) $('stK').textContent = k; if ($('stT').textContent !== t) $('stT').textContent = t; if ($('stS').textContent !== s) $('stS').textContent = s; },
    goto(id) { go(id); }, get view() { return view; }, get time() { return time; },
  };
  const world = buildWorld({ scene, cat, api });
  ldStep(SANTA ? 'Waking up the elves and the Wildcat' : 'Getting the Wildcat ready'); await breathe();
  const rooms = world.rooms, byId = {}; rooms.forEach(r => { byId[r.id] = r; });
  scene.add(world.group); world.group.add(cat.root);

  /* ---------- post: soft contact shadows, bloom for glowing parts, depth of field, grade ---------- */
  const rt = new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(16, 9, SKETCH ? THREE.FloatType : undefined) });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const gtao = new GTAOPass(scene, camera, 16, 9);
  gtao.updateGtaoMaterial({ radius: .7, distanceExponent: 1.2, thickness: 1.2, scale: 1.2, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, radiusExponent: 1.2, rings: 2, samples: 12 });
  gtao.blendIntensity = 1;
  gtao.output = GTAOPass.OUTPUT.Off; gtao.needsSwap = false;
  const aoBlend = new Pass(); aoBlend.needsSwap = false; aoBlend.quad = new FullScreenQuad(gtao.blendMaterial);
  aoBlend.render = (r, wb, rb) => { gtao.blendMaterial.uniforms.intensity.value = gtao.blendIntensity; gtao.blendMaterial.uniforms.tDiffuse.value = gtao.pdRenderTarget.texture; const ac = r.autoClear; r.autoClear = false; r.setRenderTarget(rb); aoBlend.quad.render(r); r.autoClear = ac; };
  const hid = [];
  gtao._overrideVisibility = () => { scene.traverse(o => { if (o.visible && (o.isPoints || o.isLine || o.isSprite || o.userData.fur || o.userData.noAO || (o.isMesh && o.material && o.material.transparent && !o.material.depthWrite))) { o.visible = false; hid.push(o); } }); };
  gtao._restoreVisibility = () => { for (const o of hid) o.visible = true; hid.length = 0; };
  composer.addPass(gtao); composer.addPass(aoBlend);
  const bloom = new UnrealBloomPass(new THREE.Vector2(16, 9), ...SET.bloom); composer.addPass(bloom);
  const dof = new ShaderPass(DofShader); composer.addPass(dof);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader); if (!SKETCH) composer.addPass(grade);
  /* Simple Sketch: pen outlines, then a pass that smooths the stair-steps in them */
  const ink = new ShaderPass(InkShader), fxaa = new ShaderPass(FXAAShader); if (SKETCH) { composer.addPass(ink); composer.addPass(fxaa); }

  /* quality steps: 0 and 1 have every effect; 2 and 3 drop contact shadows and depth of field; 4 is bare */
  const DPR = [2, 1.5, 1.25, 1, .8];
  let q = Q.has('q') ? Number(Q.get('q')) : ((window.devicePixelRatio || 1) > 1.6 ? 1 : 0);
  let W = 960, H = 540, sized = '';
  /* most pixels drawn per frame (about a 2560 x 1440 screen): a big high-density monitor in full screen would otherwise
     ask the graphics card for 8+ million pixels with every effect on, which can stall it or make the browser drop the 3D view */
  const MAXPX = 3.7e6;
  function resize(force) {
    W = stage.clientWidth || 960; H = stage.clientHeight || 540;
    let dpr = SHOT ? (window.devicePixelRatio || 1) : Math.min(window.devicePixelRatio || 1, DPR[q]);
    if (!SHOT && W * H * dpr * dpr > MAXPX) dpr = Math.max(.5, Math.sqrt(MAXPX / (W * H)));
    const key2 = `${W}x${H}@${dpr.toFixed(3)}`;
    if (!force && key2 === sized) return false;
    sized = key2;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    composer.setPixelRatio(dpr); composer.setSize(W, H); furView(renderer); gtao.setSize(Math.ceil(W * dpr / 2), Math.ceil(H * dpr / 2));
    camera.aspect = W / H; camera.updateProjectionMatrix();
    const Hp = H * dpr, mb = Math.max(3, Hp * .0075);
    dof.uniforms.px.value.set(1 / (W * dpr), 1 / Hp); grade.uniforms.px.value.set(1 / (W * dpr), 1 / Hp); ink.uniforms.px.value.copy(grade.uniforms.px.value); ink.uniforms.wide.value = Math.max(1, Math.round(Hp / 1080)) /* whole pixels only: a half step samples unevenly and inks flat floors */; fxaa.uniforms.resolution.value.copy(grade.uniforms.px.value); dof.uniforms.maxBlur.value = mb; dof.uniforms.radScale.value = mb * mb / 52;
    gtao.enabled = aoBlend.enabled = q < 2; dof.enabled = q < 2 && !SKETCH; key.castShadow = q < 4; bloom.enabled = q < 4 && !SKETCH;
    const sm = q < 2 ? 4096 : 2048; if (key.shadow.mapSize.x !== sm) { key.shadow.mapSize.set(sm, sm); if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; } }
    $('leaders').setAttribute('viewBox', `0 0 ${W} ${H}`); renderer.shadowMap.needsUpdate = true;
    return true;
  }
  /* changing the canvas size wipes it to black, so every resize draws a fresh frame straight away, before the browser shows the page.
     Full screen and iframe resizes can report their final size a moment late, so look again shortly after. */
  let ready = false, lost = false, drawnAt = 0;
  const redraw = () => { if (!ready || lost) return; try { frame(0); } catch (e) { console.error(e); } };
  const kick = () => { if (resize()) redraw(); };
  const kickLate = () => { kick(); setTimeout(kick, 120); setTimeout(kick, 450); setTimeout(kick, 1000); };
  new ResizeObserver(kick).observe(stage);
  addEventListener('resize', kickLate);
  if (window.visualViewport) visualViewport.addEventListener('resize', kick);

  /* ---------- camera: an orbit rig that glides between views ---------- */
  const views = { overview: world.view };
  rooms.forEach(r => { views[r.id] = r.view; });
  /* Simple Sketch: a long lens from farther away and a little higher, so the drawing looks isometric */
  if (SKETCH) for (const id in views) { const v = views[id], f = 11; views[id] = { ...v, t: [v.t[0], v.t[1] + (id === 'overview' ? 0 : id === 'training' ? .9 : .45), v.t[2]], el: id === 'galaxy' ? v.el : Math.max(v.el, .44), dist: v.dist * (id === 'overview' ? 1 : 1.12) * Math.tan(v.fov * Math.PI / 360) / Math.tan(f * Math.PI / 360), fov: f }; }
  const cam = { cur: [0, 0, 0, 0, .5, 100, 30], mid: [0, 0, 0, 0, .5, 100, 30], from: null, to: null, t0: -9, dur: 1.8, uaz: 0, uel: 0, uz: 1, upx: 0, upz: 0 };
  const vArr = v => [v.t[0], v.t[1], v.t[2], v.az, v.el, v.dist, v.fov];
  function goal() {
    const v = views[view], g = vArr(v);
    if (cam.to) { const k = eIO(clamp((time - cam.t0) / cam.dur)); const a = cam.from, b = vArr(views[view]); for (let i = 0; i < 7; i++) g[i] = lerp(a[i], b[i], k); g[1] += Math.sin(k * Math.PI) * cam.lift; g[5] += Math.sin(k * Math.PI) * cam.pull; if (k >= 1) cam.to = null; }
    g[0] += cam.upx; g[2] += cam.upz;
    g[3] += cam.uaz; g[4] = clamp(g[4] + cam.uel, .06, 1.35); g[5] *= cam.uz;
    return g;
  }
  function setCam(snap) {
    const g = goal(), dt = snap ? 1 : frameDt;
    const k = snap ? 1 : 1 - Math.exp(-dt / .09);
    follow(cam.cur, cam.mid, g, k);
    const c = cam.cur, ce = Math.cos(c[4]);
    camera.position.set(c[0] + Math.sin(c[3]) * ce * c[5], c[1] + Math.sin(c[4]) * c[5], c[2] + Math.cos(c[3]) * ce * c[5]);
    camera.lookAt(c[0], c[1], c[2]);
    if (Math.abs(camera.fov - c[6]) > 1e-3) { camera.fov = c[6]; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
    /* the shadow map follows the camera's subject and tightens as you zoom in */
    const span = c[5] * Math.tan(c[6] * Math.PI / 360);
    if (SKETCH) { camera.near = c[5] * .3; camera.far = c[5] * 3; camera.updateProjectionMatrix(); }   /* a tight range keeps the outlines exact */
    const sz = SKETCH ? clamp(span * 2, 13, 46) : clamp(c[5] * .5, 13, 46);
    key.position.set(c[0] - 26, c[1] + 52, c[2] + 30); key.target.position.set(c[0], c[1], c[2]);
    const sc = key.shadow.camera; if (Math.abs(sc.right - sz) > .01) { sc.left = -sz; sc.right = sz; sc.top = sz; sc.bottom = -sz; sc.near = 5; sc.far = 160; sc.updateProjectionMatrix(); }
  }
  function go(id, o = {}) {
    if (id !== 'overview' && !unlocked(id)) { api.toast('Finish the room before it to unlock this one', 'o'); return; }
    if (id === view && !o.force) { cam.uaz = cam.uel = cam.upx = cam.upz = 0; cam.uz = 1; return; }
    const prev = view;
    cam.from = cam.cur.slice(); cam.to = id; cam.t0 = time; view = id;
    /* keep the turn short: unwind the azimuth to the nearest equivalent */
    const dA = vArr(views[id])[3] - cam.from[3]; cam.from[3] += Math.round(dA / (Math.PI * 2)) * Math.PI * 2;
    const far = Math.hypot(views[id].t[0] - cam.from[0], views[id].t[2] - cam.from[2]);
    cam.dur = o.snap || reduce ? .001 : clamp(1.3 + far * .03, 1.4, 2.8); cam.lift = 0; cam.pull = id === 'overview' || prev === 'overview' ? 0 : far * .35;
    cam.uaz = cam.uel = cam.upx = cam.upz = 0; cam.uz = 1;
    world.travel(prev, id, time, o.snap ? 0 : cam.dur);
    mountView();
  }
  const order = rooms.map(r => r.id);
  const unlocked = id => { const i = order.indexOf(id); return i <= 0 || prog.done.has(order[i - 1]) || PREVIEW; };

  /* pointer: drag to orbit, wheel or pinch to zoom, click to pick */
  const ptr = new Map(); let moved = 0, pinch = 0, hover = null;
  const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
  function hit(e) {
    const r = canvas.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(nd, camera);
    const list = picks.filter(p => { let o = p, vis = true; while (o) { if (!o.visible) { vis = false; break; } o = o.parent; } return vis && (!p.userData.pick.view || p.userData.pick.view === view); });
    const hs = ray.intersectObjects(list, true);
    for (const x of hs) { const p = x.object.userData.pick; if (p && (!p.when || p.when())) return { p, x }; }
    return null;
  }
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; canvas.classList.add('drag'); if (ptr.size === 2) { const a = [...ptr.values()]; pinch = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); } });
  canvas.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId);
    if (p) {
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (ptr.size === 1) { const lim = view === 'overview' ? 1.5 : .95; cam.uaz = clamp(cam.uaz - dx * .005, -lim, lim); cam.uel = clamp(cam.uel + dy * .004, -.3, .9); }
      else if (ptr.size === 2) { const a = [...ptr.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pinch) cam.uz = clamp(cam.uz * pinch / d, .3, 1.5); pinch = d; }
      if (hover && hover.p.drag) hover.p.drag(dx, dy);
      return;
    }
    const hh = hit(e);
    if ((hh && hh.p) !== (hover && hover.p)) { if (hover && hover.p.out) hover.p.out(); if (hh && hh.p.over) hh.p.over(hh.x); }
    hover = hh; canvas.classList.toggle('pick', !!hh);
    const tip = $('tip');
    if (hh && hh.p.tip) { const r = stage.getBoundingClientRect(); tip.hidden = false; tip.textContent = typeof hh.p.tip === 'function' ? hh.p.tip() : hh.p.tip; tip.style.transform = `translate(${e.clientX - r.left + 14}px, ${e.clientY - r.top + 14}px)`; } else tip.hidden = true;
  });
  const up = e => { const had = ptr.delete(e.pointerId); canvas.classList.remove('drag'); pinch = 0; if (had && moved < 6) { const hh = hit(e); if (hh && hh.p.on) hh.p.on(hh.x); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); canvas.classList.remove('drag'); });
  canvas.addEventListener('pointerleave', () => { $('tip').hidden = true; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); cam.uz = clamp(cam.uz * Math.exp(e.deltaY * .0011), .3, 1.5); }, { passive: false });
  canvas.addEventListener('dblclick', () => { cam.uaz = cam.uel = cam.upx = cam.upz = 0; cam.uz = 1; });

  /* ---------- HUD shell ---------- */
  const L = $('left'), R = $('right');
  let hudTick = null, gi = 0, misEl = null, stationChips = null, playing = !reduce;
  if (reduce) { $('bPlay').classList.add('paused'); $('bPlay').setAttribute('aria-label', 'Run the machines'); }
  const stops = $('stops');
  stops.append(h('span', 'fill'));
  const stopEls = [['overview', 'Whole machine']].concat(rooms.map(r => [r.id, r.name])).map(([id, name], i) => { const b = h('button', 'stp', `<i></i><span>${i ? String(i).padStart(2, '0') + ' ' : ''}${esc(name)}</span>`); b.type = 'button'; b.onclick = () => go(id); stops.append(b); return b; });
  function paintProgress() {
    $('mDone').textContent = `${rooms.filter(r => prog.done.has(r.id)).length} / ${rooms.length}`;
    stopEls.forEach((b, i) => { const id = i ? rooms[i - 1].id : 'overview'; b.className = 'stp' + (id === view ? ' on' : '') + (i && prog.done.has(id) ? ' done' : '') + (i && !unlocked(id) ? ' lock' : ''); b.setAttribute('aria-current', id === view); });
    let n = 0; while (n < rooms.length && prog.done.has(rooms[n].id)) n++; stops.querySelector('.fill').style.width = (Math.min(n + 1, rooms.length) / (rooms.length + 1) * 100).toFixed(2) + '%';
    if (stationChips) rooms.forEach((r, i) => { const d = prog.done.has(r.id), u = unlocked(r.id); stationChips.set(i, d ? 'DONE' : u ? 'READY' : 'LOCKED', d ? 'g' : u ? 'o' : '', u ? '' : 'lock'); });
    document.querySelectorAll('#picker button').forEach((b, i) => { b.disabled = !unlocked(rooms[i].id); });
    world.setProgress(prog.done, unlocked);
    const nd = rooms.filter(r => prog.done.has(r.id)).length, all = nd === rooms.length;
    $('cbN').textContent = all ? `${nd} of ${rooms.length} done` : `${nd} of ${rooms.length} rooms completed`;
    $('cbT').textContent = all ? (prog.cert ? 'Downloaded. Submit it in Canvas.' : 'Download it and submit it in Canvas.') : PREVIEW ? 'Preview mode: every room is open.' : 'Finish all five rooms to unlock it.';
    $('cbBtn').hidden = !all; $('certBar').classList.toggle('ready', all); $('certBar').classList.toggle('got', all && prog.cert);
  }
  function paintMission() {
    if (!misEl) return; const r = byId[view]; if (!r) return;
    const a = prog.checks[r.id] || [], done = prog.done.has(r.id);
    misEl.classList.toggle('done', done);
    misEl.querySelectorAll('.ck').forEach((c, i) => c.classList.toggle('ok', !!a[i] || done));
    misEl.querySelector('h4').firstChild.textContent = done ? 'Mission complete' : 'Your mission';
  }
  function paintGuide() {
    const r = byId[view], g = $('guide');
    if (!r) { g.classList.add('out'); return; }
    g.classList.remove('out');
    const done = prog.done.has(r.id), lines = done ? r.guide.concat([r.takeaway]) : r.guide;
    gi = clamp(gi, 0, lines.length - 1);
    $('gT').innerHTML = lines[gi]; $('gN').textContent = `${gi + 1} / ${lines.length}`;
    const last = gi === lines.length - 1, nx = $('gNext'), i = order.indexOf(r.id), nextRoom = rooms[i + 1];
    $('gPrev').disabled = gi === 0;
    if (!last) { nx.textContent = 'Next'; nx.disabled = false; }
    else if (!done) { nx.textContent = 'Finish the mission to go on'; nx.disabled = true; }
    else if (nextRoom) { nx.textContent = `Ride to room ${nextRoom.code}`; nx.disabled = false; }
    else { nx.textContent = prog.done.size === rooms.length ? 'Get your certificate' : 'See the whole machine'; nx.disabled = false; }
  }
  $('gPrev').onclick = () => { gi--; paintGuide(); };
  $('gNext').onclick = () => {
    const r = byId[view]; if (!r) return;
    const done = prog.done.has(r.id), n = (done ? r.guide.length + 1 : r.guide.length);
    if (gi < n - 1) { gi++; paintGuide(); return; }
    const nextRoom = rooms[order.indexOf(r.id) + 1];
    if (nextRoom) go(nextRoom.id); else if (prog.done.size === rooms.length) openCert(); else go('overview');
  };

  function mountView() {
    if (hudTick && hudTick.dispose) hudTick.dispose();
    L.innerHTML = ''; R.innerHTML = ''; resetPanels(); misEl = null; stationChips = null; hudTick = null;
    const r = byId[view];
    $('bOver').classList.toggle('on', view === 'overview');
    $('mRoom').textContent = r ? `${r.code} · ${r.name.toUpperCase()}` : '00 · OVERVIEW';
    if (!r) {
      /* overview: layers, exploded view, room picker, stations */
      const p1 = panel(L, 'Layers');
      toggles(p1, ['Rooms', 'Data line', 'Training links', 'Labels'], (i, on) => world.layer(i, on), { multi: true, on: [0, 1, 2, 3].filter(i => world.layers[i]) });
      const p2 = panel(L, 'Display');
      slider(p2, 'Exploded view', { min: 0, max: 100, value: Math.round(world.explode * 100), fmt: v => v + '%' }, v => { world.explodeTo = v / 100; });
      slider(p2, 'Machine speed', { min: 25, max: 200, step: 5, value: Math.round(speed * 100), fmt: v => (v / 100).toFixed(2) + '×' }, v => { speed = v / 100; });
      const p3 = panel(L, 'Go to room');
      const pk = h('div', '', ''); pk.id = 'picker'; p3.append(pk);
      rooms.forEach(rm => { const b = h('button', '', rm.code.replace(/^0/, '')); b.type = 'button'; b.title = rm.name; b.setAttribute('aria-label', `Room ${rm.code}: ${rm.name}`); b.onclick = () => go(rm.id); pk.append(b); });
      note(p3, 'Or click any room in the 3D view.');
      const p4 = panel(R, 'Stations');
      stationChips = chips(p4, rooms.map(rm => [rm.name, rm.sub, '']), i => go(rooms[i].id));
      const p5 = panel(R, 'How it fits together');
      note(p5, 'One prompt enters on the left and moves room to room. The tower writes the answer <b>one word at a time</b>. The <b>training vault</b> at the back set every dial long before you typed a word.');
      api.state('VIEW', 'WHOLE MACHINE', `${rooms.length} ROOMS · 1 PROMPT · LEFT TO RIGHT`);
      api.status('OVERVIEW');
    } else {
      gi = 0; prog.seen[r.id] = 1; save();
      hudTick = r.hud({ L, R, api }) || null;
      misEl = panel(R, 'Your mission', 'mis');
      misEl.append(h('p', '', r.mission.title));
      r.mission.checks.forEach(c => misEl.append(h('div', 'ck', `<i></i><span>${c}</span>`)));
    }
    paintMission(); paintGuide(); paintProgress(); setCallouts();
  }

  /* callouts: labels pinned to places in the 3D view, with leader lines */
  let cos = [];
  const coBox = $('callouts'), svg = $('leaders');
  function setCallouts() {
    coBox.innerHTML = ''; svg.innerHTML = '';
    const r = byId[view], list = r ? (r.callouts ? r.callouts() : []) : world.callouts();
    cos = list.map(c => {
      const el = h(c.go ? 'button' : 'div', 'co ' + (c.kind || '') + (c.go ? ' btn2' : ''), (c.small ? `<small>${esc(c.small)}</small>` : '') + `<span>${esc(c.text)}</span>`);
      if (c.go) { el.type = 'button'; el.onclick = () => go(c.go); }
      coBox.append(el);
      const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'), dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 3.2);
      svg.append(ln, dot);
      return { c, el, ln, dot, p: v3() };
    });
  }
  const tmp = v3();
  function placeCallouts() {
    const show = world.layers[3] || view !== 'overview';
    const k = cam.to ? 1 - ss(time - cam.t0, 0, .25) + ss(time - cam.t0, cam.dur - .3, cam.dur) : 1;
    for (const o of cos) {
      const c = o.c; const p = typeof c.p === 'function' ? c.p() : c.p;
      tmp.set(p[0], p[1], p[2]); if (c.local) c.local.localToWorld(tmp);
      tmp.project(camera);
      const x = (tmp.x * .5 + .5) * W, y = (-tmp.y * .5 + .5) * H, on = show && tmp.z < 1 && (!c.when || c.when());
      const lx = x + (c.dx || 0) * W / 100, ly = y + (c.dy || -6) * W / 100;
      o.el.style.opacity = on ? Math.min(1, k) : 0; o.ln.style.opacity = o.dot.style.opacity = on ? Math.min(1, k) * .7 : 0;
      o.el.style.transform = `translate(calc(${lx.toFixed(1)}px - 50%), calc(${ly.toFixed(1)}px - 50%))`;
      if (c.live) { const t = c.live(); if (o.el.lastChild.textContent !== t) o.el.lastChild.textContent = t; }
      o.ln.setAttribute('x1', x); o.ln.setAttribute('y1', y); o.ln.setAttribute('x2', lx); o.ln.setAttribute('y2', ly + (ly < y ? 1 : -1) * W * .011);
      o.dot.setAttribute('cx', x); o.dot.setAttribute('cy', y);
    }
  }

  /* ---------- certificate ---------- */
  function openCert() {
    if (rooms.some(r => !prog.done.has(r.id))) { api.toast('Finish all five rooms to unlock the certificate', 'o'); return; }
    const m = $('cert'); m.hidden = false; $('cName').value = prog.name; $('cMsg').textContent = '';
    const paint = () => drawCertificate($('cCan'), { name: $('cName').value.trim(), done: rooms.filter(r => prog.done.has(r.id)).length, total: rooms.length, rooms: rooms.map(r => ({ id: r.id, code: r.code, name: r.name, sub: r.sub })), doneIds: [...prog.done] });
    paint(); $('cName').oninput = () => { prog.name = $('cName').value; save(); $('cMsg').textContent = ''; paint(); };
    $('cDl').onclick = () => {
      if (!$('cName').value.trim()) { $('cMsg').textContent = 'Add your name first, so the certificate shows who earned it.'; $('cName').focus(); return; }
      paint(); const a = document.createElement('a'); a.download = 'Inside-the-Machine-certificate.png'; a.href = $('cCan').toDataURL('image/png'); document.body.append(a); a.click(); a.remove();
      prog.cert = true; save(); paintProgress(); $('cMsg').textContent = 'Saved to your downloads. Now submit it in Canvas for credit.';
    };
    $('cClose').onclick = () => { m.hidden = true; };
    setTimeout(() => $('cName').focus(), 50);
  }
  $('cbBtn').onclick = openCert;
  let switching = false;
  addEventListener('beforeunload', e => { if (!SHOT && !switching && !prog.cert && rooms.every(r => prog.done.has(r.id))) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- top bar and keys ---------- */
  $('bOver').onclick = () => go('overview');
  /* ---------- looks: the same lab in a different outfit. Picking one reloads the page; progress is kept. ---------- */
  const setLook = id => { if (id === LOOK) { $('looks').hidden = true; return; } try { localStorage.setItem(LOOK_KEY, id); } catch (e) { /* private mode: the link carries it */ } switching = true; const u = new URL(location.href); u.searchParams.set('look', id); location.replace(u.href); };
  const lookBtns = to => LOOKS.forEach(l => { const b = h('button', 'lk' + (l.id === LOOK ? ' on' : ''), `<i></i><b>${esc(l.name)}</b><small>${esc(l.id === LOOK ? 'showing now' : l.sub)}</small>`); b.type = 'button'; b.dataset.look = l.id; b.setAttribute('aria-pressed', l.id === LOOK); b.onclick = () => setLook(l.id); to.append(b); });
  lookBtns($('looks')); lookBtns($('lookRow').lastElementChild);
  $('bLook').onclick = e => { e.stopPropagation(); $('looks').hidden = !$('looks').hidden; $('bLook').setAttribute('aria-expanded', !$('looks').hidden); };
  addEventListener('pointerdown', e => { if (!$('looks').hidden && !e.target.closest('#looks, #bLook')) $('looks').hidden = true; });
  /* Simple Sketch opens with fewer panels; this button brings the rest in and puts them away again */
  if (SKETCH) { const b = h('button', 'tb', 'More details'); b.id = 'bMore'; b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { const on = document.body.classList.toggle('more'); b.textContent = on ? 'Fewer details' : 'More details'; b.setAttribute('aria-pressed', on); }; $('bLook').before(b); if (Q.has('more')) b.onclick(); }
  if (SANTA) { $('ttlTop').textContent = '3D LAB · SANTA’S WORKSHOP LOOK'; $('inTop').textContent = 'WU‑LLM · SANTA’S WORKSHOP'; }
  $('bFs').onclick = () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else (stage.requestFullscreen || stage.webkitRequestFullscreen || (() => {})).call(stage); };
  if (!(stage.requestFullscreen || stage.webkitRequestFullscreen)) $('bFs').hidden = true;
  $('bPlay').onclick = () => { playing = !playing; $('bPlay').classList.toggle('paused', !playing); $('bPlay').setAttribute('aria-label', playing ? 'Pause the machines' : 'Run the machines'); };
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (e.key === 'Escape' || e.key === '0') go('overview');
    else if (e.key >= '1' && e.key <= '5') go(rooms[Number(e.key) - 1].id);
    else if (e.key === 'ArrowLeft') cam.uaz = clamp(cam.uaz + .12, -1.5, 1.5); else if (e.key === 'ArrowRight') cam.uaz = clamp(cam.uaz - .12, -1.5, 1.5);
    else if (e.key === 'ArrowUp') cam.uel = clamp(cam.uel + .08, -.3, .9); else if (e.key === 'ArrowDown') cam.uel = clamp(cam.uel - .08, -.3, .9);
    else if (e.key === '+' || e.key === '=') cam.uz = clamp(cam.uz * .88, .3, 1.5); else if (e.key === '-') cam.uz = clamp(cam.uz / .88, .3, 1.5);
    else if (e.key === 'f') $('bFs').onclick();
  });

  /* ---------- frame loop ---------- */
  const hp = v3(), fw = v3(); let fno = 0;
  const INK = .8, rtDepth = () => composer.readBuffer.depthTexture;
  renderer.shadowMap.autoUpdate = false;
  function frame(dt, draw = true) {
    frameDt = dt; time += dt;
    const mdt = playing ? dt * speed : 0; mt += mdt;
    world.explode += (world.explodeTo - world.explode) * (1 - Math.exp(-dt / .25));
    world.update(mt, mdt, { view, time, dt, cheer: time - cheerT, moving: !!cam.to, camT: cam.to ? clamp((time - cam.t0) / cam.dur) : 1 });
    setCam(false);
    for (const b of billboards) if (b.visible) b.quaternion.copy(camera.quaternion);
    /* fur only where the Wildcat is big enough on screen to see it */
    cat.head.getWorldPosition(hp); camera.getWorldDirection(fw);
    const hd = hp.sub(camera.position).dot(fw), ppu = hd > .3 ? renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360) * hd) : 0;
    cat.furLod(q > 2 || SKETCH ? 0 : ss(ppu, 60, 150));
    if (q < 2) {
      const c = cam.cur, focus = c[5];
      dof.uniforms.focus.value = focus; dof.uniforms.amount.value = view === 'overview' && !cam.to ? .0 : .22; dof.enabled = !SKETCH && dof.uniforms.amount.value > .01;
      dof.uniforms.cameraNear.value = camera.near; dof.uniforms.cameraFar.value = camera.far; dof.uniforms.tDepth.value = composer.readBuffer.depthTexture;
    }
    if (SKETCH) { const u = ink.uniforms; u.near.value = camera.near; u.far.value = camera.far; u.tDepth.value = rtDepth(); u.gain.value = INK * renderer.domElement.height / (Math.tan(camera.fov * Math.PI / 360) * 2 * u.wide.value); }
    if (hudTick) hudTick(mt, mdt);
    placeCallouts();
    /* shadows are redrawn every frame while the camera glides, otherwise every 2nd or 3rd frame: the saving is large and the eye cannot tell */
    if (draw) { fno++; if (SHOT || cam.to || fno % (view === 'overview' ? 3 : 2) === 0) renderer.shadowMap.needsUpdate = true; composer.render(); drawnAt = performance.now(); }
  }

  resize(true); mountView();
  const start = Q.get('view');
  if (start && views[start] && (SHOT || start === 'overview' || unlocked(start))) { view = start; mountView(); }
  cam.cur = goal(); cam.mid = cam.cur.slice(); world.travel(view, view, 0, 0);
  /* warm-up so shaders are compiled before the first look: every part of the scene, hidden ones too, so that
     gliding into a room for the first time does not stall while the graphics card builds new shaders */
  ldStep(SANTA ? 'Hanging the lights' : 'Drawing the first picture'); await breathe();
  { const off = []; scene.traverse(o => { if (!o.visible) { o.visible = true; off.push(o); } });
    try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), new Promise(r => setTimeout(r, 15000))]); else renderer.compile(scene, camera); } catch (e) { /* compiled on first draw instead */ }
    for (const o of off) o.visible = false; }
  if (!SHOT) resize(true);   /* the page may have changed size while it loaded */
  ready = true;
  frame(1 / 60); await new Promise(r => setTimeout(r, 0));
  frame(1 / 60);

  let last = performance.now(), acc = 0, frames = 0, settle = 3, visible = true;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = clamp((now - last) / 1000, 0, .1); last = now;
    if (document.hidden || lost) return;
    /* off screen (scrolled away in Canvas) the lab rests, but still draws about once a second: if the browser ever
       misreports it as hidden (it can, around full screen), the view can never stay black */
    if (!visible && now - drawnAt < 1000) return;
    if (!visible) { frame(dt); return; }
    frame(dt);
    acc += dt; frames++;
    if (frames >= 40) { const ms = acc / frames * 1000; if (settle > 0) settle--; else if (ms > 26 && q < 4) { q++; resize(true); redraw(); settle = 2; } acc = 0; frames = 0; }
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting || !!document.fullscreenElement; last = performance.now(); }), { threshold: .02 }).observe(stage);
  /* entering or leaving full screen: the lab is plainly on screen, so draw at the new size now and once more as it settles */
  let fsCover = 0;
  const onFs = () => { visible = true; last = performance.now(); kickLate(); clearTimeout(fsCover); shown().then(() => { fsCover = setTimeout(() => cover(false), 120); }); };
  document.addEventListener('fullscreenchange', onFs); document.addEventListener('webkitfullscreenchange', onFs);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); kick(); redraw(); } });
  /* if the graphics card drops the 3D view (it can when a weak card is pushed hard), say so and reload it; progress is saved */
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; cover(true, 'Reloading the 3D view'); setTimeout(() => { switching = true; location.reload(); }, 2500); });

  await shown();   /* keep the loading screen up until the first picture is really on screen */
  clearTimeout(slowT);
  cover(false);
  /* the start pop-up shows on every visit, so the certificate reminder is never missed */
  { const nd = rooms.filter(r => prog.done.has(r.id)).length, all = nd === rooms.length, nextUp = rooms.find(r => !prog.done.has(r.id));
    if (nd) $('inProg').textContent = all ? 'You have finished all five rooms.' : `You have finished ${nd} of ${rooms.length} rooms so far.`;
    $('bStart').textContent = all ? (prog.cert ? 'Open the lab' : 'Get my certificate') : nd ? 'Continue the journey' : 'Start the journey';
    const canFs = !!(stage.requestFullscreen || stage.webkitRequestFullscreen) && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? true);
    const small = () => stage.clientWidth < 1180 && !document.fullscreenElement;
    const fit = () => { const sm = small(); $('fsNote').hidden = !sm; $('fsNote').firstElementChild.textContent = canFs ? 'This window is small, so the lab will open in full screen.' : 'This window is small. Open the lab in its own tab so everything is easy to read.'; $('bTab').hidden = !sm; $('bStay').hidden = !(sm && canFs); $('bFs').classList.toggle('hint', sm); };
    $('bTab').href = location.href.split('#')[0]; fit(); addEventListener('resize', fit); document.addEventListener('fullscreenchange', fit);
    if (!SHOT) { $('intro').hidden = false; setTimeout(() => $('bStart').focus(), 50); }
    const begin = fs => { if (fs && small() && canFs) { cover(true, 'Opening full screen'); fsCover = setTimeout(() => cover(false), 2500); try { const r = (stage.requestFullscreen || stage.webkitRequestFullscreen).call(stage); if (r && r.catch) r.catch(() => { cover(false); }); } catch (e) { cover(false); /* stay in the page */ } } $('intro').hidden = true; prog.seen.intro = 1; save(); if (all) { if (!prog.cert) openCert(); } else if (!(start && view === start && view !== 'overview')) go(nextUp.id); };
    $('bStart').onclick = () => begin(true); $('bStay').onclick = () => begin(false); }

  /* for stills and tests: step the clock by hand */
  window.__lab = { go, frame, rooms, world, cam, prog, api, camera, renderer, scene, get view() { return view; }, get q() { return q; }, set q(v) { q = v; resize(true); },
    still(id, secs = 6, o = {}) { if (id && id !== view) go(id, { snap: true, force: true }); Object.assign(cam, o); const n = Math.round(secs * 30); for (let i = 0; i < n; i++) frame(1 / 30, false); cam.cur = goal(); cam.mid = cam.cur.slice(); frame(1 / 30, true); },
    openCert };
  if (!SHOT) requestAnimationFrame(tick);
}
boot().catch(e => { console.error(e); clearTimeout(slowT); const l = $('load'); if (l) l.hidden = true; $('nogl').hidden = false; });
