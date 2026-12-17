/* The Wildcat model studio page: turn the model, try poses, looks and outfits, and save big pictures.
   It also puts the whole kit on window.WildcatKit, so a plain page can use the Wildcat with one script tag. */
import { THREE } from './kit.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as cat from './wildcat.js';
import { POSES, POSE_NAMES } from './poses.js';
import { makeRenderer, studio, still, aim, VIEWS, BACKDROPS } from './studio.js';
import { FUR, furView } from './fur.js';

const { Wildcat } = cat;
window.WildcatKit = { THREE, ...cat, POSES, POSE_NAMES, makeRenderer, studio, still, aim, VIEWS, BACKDROPS, FUR, furView };

const $ = s => document.querySelector(s), qs = new URLSearchParams(location.search);
const canvas = $('#gl');
if (canvas) boot();

function boot() {
  const SHOT = qs.has('shot');
  const small = Math.min(innerWidth, innerHeight) < 520;
  const S = {
    q: qs.get('q') || (small ? 'film' : 'hero'), pose: qs.get('pose') || 'mascot', view: qs.get('view') || 'threeq',
    mood: qs.has('mood') ? +qs.get('mood') : null, jaw: qs.has('jaw') ? +qs.get('jaw') : null,
    wear: (qs.get('wear') || '').split(',').filter(Boolean), bg: qs.get('bg') || 'green', spin: qs.has('spin'), t: 0, build: qs.get('build') || undefined,
  };
  const renderer = makeRenderer(canvas), { scene, key } = studio(renderer);
  const camera = new THREE.PerspectiveCamera(26, 1, .1, 60);
  const BG = { green: 0x0c4a26, light: 0xf1ede0, gold: 0xe9ae1c, night: 0x0d1830 };
  scene.background = new THREE.Color(BG[S.bg] ?? BG.green);
  const t0 = performance.now();
  let wc = new Wildcat({ quality: S.q, build: S.build }); scene.add(wc.root);
  const built = performance.now() - t0;
  const ctl = new OrbitControls(camera, canvas); ctl.enableDamping = true; ctl.minDistance = 1.2; ctl.maxDistance = 12; ctl.maxPolarAngle = Math.PI * .56;
  const setView = v => { S.view = v; aim(camera, v, camera.aspect); ctl.target.set(...VIEWS[v].at); ctl.update(); };
  const fit = () => { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); furView(renderer); };
  const poseNow = (t, o = {}) => {
    const p = { ...(POSES[S.pose] || POSES.stand)(t), t, pos: [0, 0, 0], face: 0, ...o };
    if (S.mood !== null) p.mood = S.mood; if (S.jaw !== null) p.jaw = S.jaw;
    wc.wear(S.wear, S.hat ?? 0xffffff); wc.pose(p);
  };
  fit(); setView(S.view); poseNow(0, { still: true });
  addEventListener('resize', fit);

  /* ---- hooks for making pictures from a script (see tools/render.mjs) ---- */
  window.__cat = {
    S, wc: () => wc, renderer, scene, camera, built,
    frame(o = {}) { Object.assign(S, o); if (o.view) setView(o.view); poseNow(o.t ?? S.t, { still: true }); ctl.update(); furView(renderer); renderer.render(scene, camera); },
    shot(o = {}) {
      Object.assign(S, { mood: null, jaw: null, wear: [], hat: undefined }, o);
      const w = o.width || 1920, h = o.height || 1080, cam = camera.clone(); cam.aspect = w / h;
      aim(cam, o.cam || VIEWS[S.view] || VIEWS.full, w / h); cam.updateProjectionMatrix();
      poseNow(o.t ?? .6, { still: true, ...(o.look ? { look: o.look } : {}), ...(o.extra || {}) });
      const c = still(renderer, scene, cam, { width: w, height: h, ss: o.ss || 2, cutout: true, backdrop: BACKDROPS[o.backdrop || 'none'] });
      return c.toDataURL(o.jpeg ? 'image/jpeg' : 'image/png', o.jpeg || undefined);
    },
  };
  if (SHOT) { document.body.classList.add('ready'); return; }

  /* ---- the panel ---- */
  const btns = (sel, items, cur, pick) => {
    const box = $(sel); box.innerHTML = '';
    items.forEach(([id, label]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.dataset.id = id; b.setAttribute('aria-pressed', String(cur() === id || (Array.isArray(cur()) && cur().includes(id)))); b.onclick = () => { pick(id); box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(cur() === x.dataset.id || (Array.isArray(cur()) && cur().includes(x.dataset.id))))); }; box.append(b); });
  };
  const POSE_LABEL = { mascot: 'Mascot', stand: 'Stand', wave: 'Wave', cheer: 'Cheer', thumbsUp: 'Thumbs up', hips: 'Paws on hips', present: 'Present', point: 'Point', think: 'Think', flex: 'Flex', roar: 'Roar', walk: 'Walk' };
  btns('#poses', POSE_NAMES.map(n => [n, POSE_LABEL[n] || n]), () => S.pose, id => { S.pose = id; });
  btns('#views', [['threeq', 'Three-quarter'], ['front', 'Front'], ['side', 'Side'], ['back', 'Back'], ['bust', 'Shoulders up'], ['face', 'Face'], ['low', 'Hero angle']], () => S.view, id => setView(id));
  btns('#wear', [['backpack', 'Backpack'], ['gradcap', 'Graduation cap'], ['headset', 'Headset'], ['hardhat', 'Hard hat'], ['vest', 'Safety vest'], ['headband', 'Headband'], ['cap', 'Coach cap'], ['whistle', 'Whistle']], () => S.wear, id => { S.wear = S.wear.includes(id) ? S.wear.filter(x => x !== id) : [...S.wear, id]; });
  btns('#bgs', [['green', 'Wildcat green'], ['light', 'Light'], ['gold', 'Gold'], ['night', 'Night']], () => S.bg, id => { S.bg = id; scene.background = new THREE.Color(BG[id]); });
  const mood = $('#mood'), jaw = $('#jaw'), auto = $('#auto');
  const face = () => { if (auto.checked) { S.mood = S.jaw = null; } else { S.mood = +mood.value; S.jaw = +jaw.value; } mood.disabled = jaw.disabled = auto.checked; };
  [mood, jaw, auto].forEach(x => x.addEventListener('input', face)); face();
  $('#spin').addEventListener('change', e => { ctl.autoRotate = e.target.checked; ctl.autoRotateSpeed = 2.2; });
  $('#save').addEventListener('click', () => {
    const size = +$('#size').value, bd = $('#cut').checked ? 'none' : S.bg, w = Math.round(size * camera.aspect), b = $('#save');
    b.disabled = true; b.textContent = 'Making the picture…';
    setTimeout(() => {
      const cam = camera.clone(); poseNow(S.t, { still: true });
      const c = still(renderer, scene, cam, { width: w, height: size, ss: 2, cutout: true, backdrop: BACKDROPS[bd] });
      c.toBlob(blob => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `wildcat-${S.pose}-${S.view}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); b.disabled = false; b.textContent = 'Save this picture'; });
    }, 60);
  });
  /* a slower computer gets the lighter coat automatically (or choose with ?q=hero, ?q=film, ?q=lite) */
  const stat = () => { $('#stats').textContent = `${Math.round(wc.stats.strands / 1000)}k hairs · ${(wc.stats.tris / 1e6).toFixed(1)}M triangles · ${S.q} quality`; };
  const swap = q => { scene.remove(wc.root); wc.root.traverse(x => { if (x.geometry) x.geometry.dispose(); }); S.q = q; wc = new Wildcat({ quality: q, build: S.build }); scene.add(wc.root); stat(); };
  stat(); document.body.classList.add('ready');
  let last = performance.now(), slow = 0, seen = 0;
  (function loop(now) {
    const raw = (now - last) / 1000;
    if (!qs.has('q') && S.q !== 'lite' && ++seen > 20 && seen < 400) { slow = raw > .055 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24) { swap(S.q === 'hero' ? 'film' : 'lite'); slow = 0; seen = 0; } }
    const dt = Math.min(.05, raw); last = now; S.t += dt;
    poseNow(S.t); ctl.update(); renderer.render(scene, camera);
    requestAnimationFrame(loop);
  })(last);
}
