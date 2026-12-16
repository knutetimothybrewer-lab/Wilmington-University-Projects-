/* A small photo studio for the Wildcat: lights, soft shadows, and very large still pictures.
   Stills are cut out exactly (fur edges and the soft floor shadow included) by rendering each one on black and on white. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { furView } from './fur.js';

export function makeRenderer(canvas, o = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.keep });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}

/* lights and a floor that shows only the shadow. Returns { scene, key, fill, rims, floor }. */
export function studio(renderer, o = {}) {
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = o.env ?? .42;
  pm.dispose();
  const key = new THREE.DirectionalLight(0xfff1dc, o.key ?? 2.0); key.position.set(-2.6, 4.6, 4.4);
  key.castShadow = true; key.shadow.mapSize.set(o.shadow || 4096, o.shadow || 4096);
  Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.6, bottom: -1.2, near: .5, far: 14 });
  key.shadow.bias = -.0003; key.shadow.normalBias = .012; key.shadow.radius = 5;
  const fill = new THREE.DirectionalLight(0xcfe4ff, o.fill ?? .55); fill.position.set(3.6, 1.8, 3.2);
  const rimA = new THREE.DirectionalLight(0xfff0c8, o.rim ?? 1.8); rimA.position.set(3.2, 3.2, -4);
  const rimB = new THREE.DirectionalLight(0xd8f5e2, (o.rim ?? 1.8) * .7); rimB.position.set(-3.6, 2.4, -3.4);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.ShadowMaterial({ opacity: o.floor ?? .3 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(key, key.target, fill, rimA, rimB, floor);
  return { scene, key, fill, rims: [rimA, rimB], floor };
}

/* camera positions around a Wildcat standing at the origin (world units; the Wildcat is about 1.95 tall) */
export const VIEWS = {
  full: { at: [0, 1.0, 0], dist: 5.5, az: 0, el: 4 },
  front: { at: [0, 1.0, 0], dist: 5.5, az: 0, el: 4 },
  threeq: { at: [0, 1.0, 0], dist: 5.5, az: -32, el: 8 },
  side: { at: [0, 1.0, 0], dist: 5.5, az: -90, el: 4 },
  back: { at: [0, 1.0, 0], dist: 5.5, az: 180, el: 6 },
  bust: { at: [0, 1.38, 0], dist: 3.6, az: -18, el: 3 },
  face: { at: [0, 1.52, .1], dist: 2.5, az: -14, el: 2 },
  low: { at: [0, 1.06, 0], dist: 5.3, az: -24, el: -12 },
};
export function aim(camera, v, aspect) {
  const view = typeof v === 'string' ? VIEWS[v] || VIEWS.full : v, a = (view.az || 0) * Math.PI / 180, e = (view.el || 0) * Math.PI / 180;
  /* a tall picture needs the camera further back to keep the whole Wildcat in */
  const d = view.dist * (aspect && aspect < .7 ? .7 / aspect : 1);
  camera.position.set(view.at[0] + Math.sin(a) * Math.cos(e) * d, view.at[1] + Math.sin(e) * d, view.at[2] + Math.cos(a) * Math.cos(e) * d);
  camera.lookAt(view.at[0], view.at[1], view.at[2]);
  return camera;
}

/* Render a still. o: width, height, ss (supersampling, default 2), tile (largest piece drawn at once),
   cutout (true = transparent background with the floor shadow kept; false = draw scene.background as it is).
   Returns a canvas of width x height. */
export function still(renderer, scene, camera, o = {}) {
  const w = o.width || 1920, h = o.height || 1080, ss = o.ss || 2, W = w * ss, H = h * ss, T = o.tile || 2048, cutout = o.cutout !== false;
  const size = renderer.getSize(new THREE.Vector2()), pr = renderer.getPixelRatio(), bg = scene.background, asp = camera.aspect;
  const big = document.createElement('canvas'); big.width = W; big.height = H; const bc = big.getContext('2d');
  const tmp = document.createElement('canvas'), tc = tmp.getContext('2d', { willReadFrequently: true });
  camera.aspect = w / h; renderer.setPixelRatio(1);
  const shot = (col, tw, th) => { if (col) scene.background = col; renderer.render(scene, camera); tc.drawImage(renderer.domElement, 0, 0); return tc.getImageData(0, 0, tw, th); };
  const black = new THREE.Color(0x000000), white = new THREE.Color(0xffffff);
  for (let ty = 0; ty < H; ty += T) for (let tx = 0; tx < W; tx += T) {
    const tw = Math.min(T, W - tx), th = Math.min(T, H - ty);
    renderer.setSize(tw, th, false); tmp.width = tw; tmp.height = th;
    camera.setViewOffset(W, H, tx, ty, tw, th); camera.updateProjectionMatrix(); furView(renderer);
    if (!cutout) { bc.putImageData(shot(null, tw, th), tx, ty); continue; }
    const A = shot(black, tw, th), B = shot(white, tw, th), a = A.data, b = B.data;
    for (let i = 0; i < a.length; i += 4) {
      const al = 255 - Math.max(0, ((b[i] - a[i]) + (b[i + 1] - a[i + 1]) + (b[i + 2] - a[i + 2])) / 3);
      if (al <= 0) { a[i] = a[i + 1] = a[i + 2] = a[i + 3] = 0; continue; }
      const k = 255 / al; a[i] = Math.min(255, a[i] * k); a[i + 1] = Math.min(255, a[i + 1] * k); a[i + 2] = Math.min(255, a[i + 2] * k); a[i + 3] = al;
    }
    bc.putImageData(A, tx, ty);
  }
  camera.clearViewOffset(); camera.aspect = asp; camera.updateProjectionMatrix();
  scene.background = bg; renderer.setPixelRatio(pr); renderer.setSize(size.x, size.y, false); furView(renderer);
  const out = document.createElement('canvas'); out.width = w; out.height = h; const oc = out.getContext('2d');
  if (o.backdrop) o.backdrop(oc, w, h);
  oc.imageSmoothingEnabled = true; oc.imageSmoothingQuality = 'high'; oc.drawImage(big, 0, 0, w, h);
  return out;
}

/* ready-made 2D backdrops for stills */
export const BACKDROPS = {
  none: null,
  green: (g, w, h) => { const r = g.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .5, Math.hypot(w, h) * .62); r.addColorStop(0, '#1b8a47'); r.addColorStop(.55, '#0b5a2b'); r.addColorStop(1, '#042a14'); g.fillStyle = r; g.fillRect(0, 0, w, h); },
  light: (g, w, h) => { const r = g.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .5, Math.hypot(w, h) * .62); r.addColorStop(0, '#ffffff'); r.addColorStop(.6, '#f3efe2'); r.addColorStop(1, '#d9d3bf'); g.fillStyle = r; g.fillRect(0, 0, w, h); },
  gold: (g, w, h) => { const r = g.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .5, Math.hypot(w, h) * .62); r.addColorStop(0, '#ffe58a'); r.addColorStop(.6, '#f4bb22'); r.addColorStop(1, '#b97a08'); g.fillStyle = r; g.fillRect(0, 0, w, h); },
  night: (g, w, h) => { const r = g.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .5, Math.hypot(w, h) * .62); r.addColorStop(0, '#243a63'); r.addColorStop(.6, '#101d38'); r.addColorStop(1, '#060b18'); g.fillStyle = r; g.fillRect(0, 0, w, h); },
};
