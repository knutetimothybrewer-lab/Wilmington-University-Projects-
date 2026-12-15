/* The Wildcat's Journey: an auto-playing 3D film of the WU Wildcat working through the course. */
import { THREE, clamp, lerp, seg, ss, eIO, eOut, v3 } from './kit.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Wildcat } from './cat.js';
import { buildScenes } from './sets/index.js';

const $ = id => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const WIPE = .95;            /* seconds a wipe covers the cut */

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

async function boot() {
  const stage = $('stage'), canvas = $('gl');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false }); }
  catch (e) { document.body.classList.add('nogl'); $('load').hidden = true; return; }
  await fonts();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(35, 16 / 9, .1, 900);
  const sky = skyDome(); scene.add(sky);
  scene.fog = new THREE.Fog(0xffffff, 50, 400);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 3); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .03; key.shadow.radius = 4;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xffffff, 1); scene.add(rim, rim.target);

  const cat = new Wildcat();
  const scenes = buildScenes({ cat, scene });
  let T0 = 0; scenes.forEach(s => { s.start = T0; T0 += s.dur; s.group.visible = false; scene.add(s.group); });
  const TOTAL = T0;

  /* post: MSAA render, bloom for the glowing things, tone mapping */
  const size = new THREE.Vector2(16, 9);
  const rt = new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(size.clone(), .5, .6, 1.5); composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let q = 0, dprCap = [2, 1.5, 1, .8][0];
  function resize() {
    const w = stage.clientWidth || 960, h = stage.clientHeight || 540;
    const dpr = Math.min(window.devicePixelRatio || 1, [2, 1.4, 1, .75][q]);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr); composer.setSize(w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(() => { resize(); if (!playing) draw(); }).observe(stage);

  /* ---------- per-scene look ---------- */
  const col = new THREE.Color();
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
    key.castShadow = q < 3;
    rim.color.set(e.rim[0]); rim.intensity = e.rim[1]; rim.position.set(c[0] + e.rim[2] * 40, c[1] + e.rim[3] * 40, c[2] + e.rim[4] * 40); rim.target.position.set(c[0], c[1], c[2]);
    scene.environmentIntensity = e.env ?? .5;
    f.exposure = e.exposure ?? 1; f.bloom = e.bloom ?? .35;
  }

  /* ---------- HUD ---------- */
  const hud = { lower: $('lower'), chip: $('chip'), line: $('line'), wipe: $('wipe'), wipeTx: $('wipeTx'), wipeSub: $('wipeSub'), big: $('big'), title: $('title'), end: $('end'), nodes: [...document.querySelectorAll('#track .n')], track: $('track'), fade: $('fade') };
  let lastScene = null, lastChip = '', lastBig = '', lastWipe = -1;
  function setHud(t, sc, lt, f) {
    /* lower third */
    const a = sc.label ? ss(lt, .9, 1.5) * (1 - ss(lt, sc.dur - 1.0, sc.dur - .55)) * (f.lower ?? 1) : 0;
    hud.lower.style.opacity = a.toFixed(3);
    hud.lower.style.transform = `translateY(${((1 - a) * 1.2).toFixed(2)}cqw)`;
    const ln = f.line || sc.line || '';
    if (sc.label !== lastChip || hud.line.textContent !== ln) { hud.chip.innerHTML = sc.label || ''; hud.line.textContent = ln; lastChip = sc.label; }
    /* wipes at each cut (and the loop point) */
    let w = -1, k = 0, target = sc;
    if (lt < WIPE / 2 && sc.start > 0) { k = .5 + lt / WIPE; w = scenes.indexOf(sc); }
    else if (lt > sc.dur - WIPE / 2) { k = (lt - (sc.dur - WIPE / 2)) / WIPE; w = (scenes.indexOf(sc) + 1) % scenes.length; target = scenes[w]; }
    else if (lt < WIPE / 2 && sc.start === 0 && loops > 0) { k = .5 + lt / WIPE; w = 0; }
    if (w >= 0) {
      const x = k < .5 ? lerp(-150, 0, eOut(seg(k, 0, .36))) : lerp(0, 150, eIO(seg(k, .64, 1)));
      hud.wipe.style.display = 'block'; hud.wipe.style.transform = `translateX(${x.toFixed(2)}%)`;
      if (w !== lastWipe) { hud.wipeTx.textContent = target.wipe || ''; hud.wipeSub.textContent = target.wipeSub || ''; lastWipe = w; }
    } else if (hud.wipe.style.display !== 'none') hud.wipe.style.display = 'none';
    /* progress paws */
    const wk = sc.week || 0;
    hud.track.style.opacity = (sc.track === false ? 0 : ss(lt, .6, 1.2) * (1 - ss(lt, sc.dur - .8, sc.dur - .5))).toFixed(3);
    hud.nodes.forEach((n, i) => {
      const done = sc.allDone || i + 1 < wk || (i + 1 === wk && lt > sc.dur - 1.6), on = i + 1 === wk && !done;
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
  let time = Number(Q.get('t')) || 0, playing = !Q.has('t') && !reduce, loops = 0, active = null;
  const f = {};
  const tgt = v3();
  function at(t) { for (let i = scenes.length - 1; i >= 0; i--) if (t >= scenes[i].start) return scenes[i]; return scenes[0]; }
  function draw() {
    const t = ((time % TOTAL) + TOTAL) % TOTAL, sc = at(t), lt = t - sc.start;
    if (sc !== active) {
      if (active) { active.group.visible = false; active.leave && active.leave(); }
      active = sc; sc.group.visible = true; sc.group.add(cat.root); sc.enter && sc.enter();
    }
    for (const k in f) delete f[k];
    applyEnv(sc.env, f);
    f.pos = [0, 2, 10]; f.look = [0, 1, 0]; f.fov = 35;
    sc.update(lt, f, t);
    camera.position.set(f.pos[0], f.pos[1], f.pos[2]); tgt.set(f.look[0], f.look[1], f.look[2]);
    camera.up.set(Math.sin(f.rollCam || 0), Math.cos(f.rollCam || 0), 0);
    camera.lookAt(tgt);
    if (camera.fov !== f.fov) { camera.fov = f.fov; camera.updateProjectionMatrix(); }
    sky.position.copy(camera.position); sky.material.uniforms.time.value = t;
    renderer.toneMappingExposure = f.exposure;
    bloom.strength = f.bloom; bloom.enabled = q < 2 && f.bloom > .01;
    setHud(t, sc, lt, f);
    composer.render();
  }

  /* warm-up: draw every set once so shaders are compiled before the film starts */
  resize();
  for (const s of scenes) { time = s.start + Math.min(2, s.dur / 2); draw(); await new Promise(r => setTimeout(r, 0)); }
  time = Number(Q.get('t')) || 0; draw();

  let last = performance.now(), acc = 0, frames = 0, visible = true;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (!playing || !visible || document.hidden) return;
    const before = time; time += dt;
    if (Math.floor(time / TOTAL) > Math.floor(before / TOTAL)) loops++;
    draw();
    /* step quality down if this device cannot keep up */
    acc += dt; frames++;
    if (frames >= 90) { const ms = acc / frames * 1000; if (ms > 40 && q < 3) { q++; resize(); } acc = 0; frames = 0; }
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; last = performance.now(); }), { threshold: .05 }).observe(stage);

  /* ---------- controls (optional: the film plays by itself) ---------- */
  const bPlay = $('bPlay'), bRe = $('bRe'), bFs = $('bFs');
  function setPlay(p) { playing = p; last = performance.now(); bPlay.setAttribute('aria-label', p ? 'Pause' : 'Play'); bPlay.dataset.s = p ? 'pause' : 'play'; document.body.classList.toggle('paused', !p); if (!p) draw(); }
  bPlay.onclick = () => setPlay(!playing);
  bRe.onclick = () => { time = 0; loops = 0; setPlay(true); };
  bFs.onclick = () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else (stage.requestFullscreen || stage.webkitRequestFullscreen || (() => {})).call(stage); };
  if (!(stage.requestFullscreen || stage.webkitRequestFullscreen)) bFs.hidden = true;
  $('bigPlay').onclick = () => setPlay(true);
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('button')) return;
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); setPlay(!playing); }
    else if (e.key === 'ArrowRight') { time += 5; draw(); } else if (e.key === 'ArrowLeft') { time = Math.max(0, time - 5); draw(); }
    else if (e.key === 'f') bFs.onclick();
  });
  if (reduce && !Q.has('t')) { time = scenes[scenes.length - 1].start + scenes[scenes.length - 1].dur - 3.2; }
  setPlay(playing);
  if (Q.has('t')) document.body.classList.add('dev');
  $('load').classList.add('gone'); setTimeout(() => { $('load').hidden = true; }, 800); document.body.classList.add('ready');
  window.__wj = { total: TOTAL, scenes: scenes.map(s => ({ id: s.id, start: s.start, dur: s.dur })), seek(t) { time = t; draw(); }, play: setPlay, get time() { return time; }, get q() { return q; }, renderer };
  requestAnimationFrame(tick);
}
boot().catch(e => { console.error(e); document.body.classList.add('nogl'); const l = $('load'); if (l) l.hidden = true; });
