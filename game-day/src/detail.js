/* Surface detail for the training montage sets, adapted from the Wildcat's Journey film kit (wildcat-journey/src/kit.js):
   each kind of surface (rubber track, brick, concrete, wood, rock, tile, water...) is drawn once by a small shader into a
   repeating tile (tone, second-colour mask, roughness, height) and wrapped onto shapes from their own sides, so nothing needs
   unwrapping and nothing shimmers. Call useRenderer(renderer) before building, then mat(color, { t: 'brick', ... }) in kit.js. */
import * as THREE from 'three';

let RDR = null;
export const useRenderer = r => { RDR = r; };
const F = x => (+x).toFixed(5);
const BK = `precision highp float; varying vec2 vUv;
float h21(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float pn(vec2 p, vec2 per) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(mod(i, per)), h21(mod(i + vec2(1.0, 0.0), per)), f.x), mix(h21(mod(i + vec2(0.0, 1.0), per)), h21(mod(i + vec2(1.0, 1.0), per)), f.x), f.y); }
float pf(vec2 uv, vec2 f0, int oct, float seed) { float s = 0.0, a = .5, n = 0.0; vec2 f = f0; for (int i = 0; i < 6; i++) { if (i >= oct) break; s += a * pn(uv * f + seed + float(i) * 19.0, f); n += a; a *= .5; f *= 2.0; } return s / n; }
vec2 wor(vec2 p, vec2 per) { vec2 i = floor(p), f = fract(p); float d1 = 9.0, id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), c = mod(i + g, per), r = g + vec2(h21(c), h21(c + 31.7)) - f; float d = dot(r, r); if (d < d1) { d1 = d; id = h21(c + 7.3); } }
  return vec2(sqrt(d1), id); }`;
/* bricks, pavers and blocks laid in courses: nx by ny to a tile, each bw by bh metres, half a joint j wide, edges rounded over bev, tone varying by vr */
const courses = (nx, ny, bw, bh, j, bev, vr) => ({ s: [nx * bw, ny * bh], planar: 1, px: 1024, code: `
  vec2 b = uv * vec2(${nx}.0, ${ny}.0); float row = floor(b.y); b.x += mod(row, 2.0) * .5; vec2 id = mod(floor(b), vec2(${nx}.0, ${ny}.0)); vec2 q = fract(b);
  vec2 e = min(q, 1.0 - q) * vec2(${F(bw)}, ${F(bh)}); float face = smoothstep(${F(j)}, ${F(j + bev)}, min(e.x, e.y));
  float rnd = h21(id + 3.0), rn2 = h21(id + 11.0), grit = pn(uv * vec2(${nx * 46}.0, ${ny * 15}.0), vec2(${nx * 46}.0, ${ny * 15}.0)), blot = pf(uv, vec2(${nx * 2}.0, ${ny * 2}.0), 3, 4.0);
  v = mix(.5 + (grit - .5) * .2, .5 + (rnd - .5) * ${F(vr)} + (grit - .5) * .16 + (blot - .5) * .14, face);
  m = 1.0 - face; r = .5 + (rn2 - .5) * .4 * face + (1.0 - face) * .3; h = face * (.82 + (rn2 - .5) * .2 + (grit - .5) * .12);` });
/* amp: how deep the relief is, in metres. val, mask, rough, mac: how strongly the tile moves tone, second colour and shine, and how much the tone drifts over metres.
   dark: with no second colour given, the mask darkens the surface's own colour by this much */
const KIND = {
  grain: { s: 1.5, amp: .0011, val: .3, rough: .22, mac: .1, code: `
    v = .5 + (pf(uv, vec2(6.0), 4, 0.0) - .5) * .55 + (pn(uv * 200.0, vec2(200.0)) - .5) * .22; r = .5 + (pf(uv, vec2(12.0), 3, 5.0) - .5) * .8;
    h = .5 + (pf(uv, vec2(48.0), 3, 9.0) - .5) * .75 + (pn(uv * 250.0, vec2(250.0)) - .5) * .25;` },
  stucco: { s: 1.2, amp: .0045, val: .3, rough: .2, mac: .14, code: `
    float a = pf(uv, vec2(22.0), 4, 0.0), b2 = pn(uv * 150.0, vec2(150.0)); v = .5 + (pf(uv, vec2(4.0), 4, 6.0) - .5) * .5 + (a - .5) * .3; r = .5 + (a - .5) * .5; h = a * .8 + b2 * .2;` },
  brick: { ...courses(6, 12, .46, .153, .007, .009, .5), amp: .009, val: 1, mask: 1, rough: .3, mac: .12, c2: 0xcfc0aa },
  paver: { ...courses(4, 8, .6, .3, .005, .01, .34), amp: .006, val: 1, mask: .8, rough: .3, mac: .12, dark: .5 },
  block: { ...courses(3, 6, .8, .4, .006, .012, .22), amp: .006, val: 1, mask: .85, rough: .25, mac: .12, dark: .55 },
  wood: { s: [2.4, 1.2], planar: 1, px: 1024, amp: .0032, val: 1, mask: .85, rough: .3, mac: .08, dark: .3, code: `
    float a = uv.y * 8.0; float id = mod(floor(a), 8.0); float q = fract(a); float al = uv.x + h21(vec2(id, 5.0)); float jq = fract(al); float rnd = h21(vec2(id, 7.0));
    float gap = smoothstep(0.0, .022, min(q, 1.0 - q)) * smoothstep(0.0, .0016, min(jq, 1.0 - jq));
    float wob = pn(vec2(uv.x * 3.0 + floor(rnd * 16.0), id), vec2(3.0, 8.0));
    float g = pn(vec2(uv.x * 5.0 + floor(rnd * 16.0), (q + wob * .35) * 22.0 + id * 7.0), vec2(5.0, 4096.0)), g2 = pn(vec2(uv.x * 40.0, q * 90.0 + id * 13.0), vec2(40.0, 4096.0));
    v = .5 + (rnd - .5) * .34 + (g - .5) * .3 + (g2 - .5) * .1; m = 1.0 - gap; r = .5 + (g - .5) * .5; h = gap * (.75 + (g - .5) * .3 + (g2 - .5) * .1);` },
  concrete: { s: 2, amp: .0016, val: .55, rough: .3, mac: .16, code: `
    float c1 = pf(uv, vec2(3.0), 4, 0.0), c2 = pn(uv * 160.0, vec2(160.0)), p = smoothstep(.8, .95, pn(uv * 90.0 + 40.0, vec2(90.0)));
    v = .5 + (c1 - .5) * .5 + (c2 - .5) * .18 - p * .22; r = .5 + (pf(uv, vec2(5.0), 3, 7.0) - .5) * .6; h = .6 + (pf(uv, vec2(20.0), 3, 3.0) - .5) * .5 - p * .5;` },
  asphalt: { s: 2, amp: .003, val: 1, rough: .5, mac: .2, code: `
    float st = smoothstep(.58, .82, pn(uv * 170.0, vec2(170.0))), st2 = pn(uv * 240.0 + 9.0, vec2(240.0));
    v = .42 + st * .42 * st2 + (pf(uv, vec2(4.0), 3, 0.0) - .5) * .3; r = .55 - st * .35; h = pn(uv * 110.0, vec2(110.0)) * .6 + st * .4;` },
  shingle: { s: [2.4, 1.6], planar: 1, px: 1024, amp: .016, val: 1, mask: .7, rough: .3, mac: .1, dark: .25, code: `
    vec2 b = uv * 8.0; float row = mod(floor(b.y), 8.0); b.x += h21(vec2(row, 2.0)); vec2 id = vec2(mod(floor(b.x), 8.0), row); vec2 q = fract(b);
    float rnd = h21(id + 5.0), tab = smoothstep(0.0, .035, min(q.x, 1.0 - q.x)), lip = smoothstep(0.0, .06, q.y), shade = smoothstep(.7, 1.0, q.y), gr = pn(uv * vec2(320.0, 224.0), vec2(320.0, 224.0));
    v = .5 + (rnd - .5) * .4 + (gr - .5) * .25; m = max(1.0 - tab, shade * .8); r = .5 + (gr - .5) * .4; h = (1.0 - q.y) * (.7 + rnd * .3) * tab * lip + (gr - .5) * .08;` },
  siding: { s: [2.4, 1.28], planar: 1, px: 1024, amp: .014, val: 1, mask: .7, rough: .25, mac: .08, dark: .45, code: `
    float a = uv.y * 8.0; float id = mod(floor(a), 8.0); float q = fract(a); float rnd = h21(vec2(id, 9.0));
    float g = pn(vec2(uv.x * 6.0 + floor(rnd * 9.0), q * 14.0 + id * 5.0), vec2(6.0, 4096.0)), lip = smoothstep(0.0, .07, q), shade = smoothstep(.78, 1.0, q);
    v = .5 + (rnd - .5) * .12 + (g - .5) * .14; m = shade * .75; r = .5 + (g - .5) * .3; h = (1.0 - q) * lip + (g - .5) * .05;` },
  metal: { s: 1, amp: .0003, val: .6, rough: .5, mac: .06, code: `
    float s1 = pn(uv * vec2(6.0, 300.0), vec2(6.0, 300.0)), s2 = pn(uv * vec2(14.0, 120.0) + 20.0, vec2(14.0, 120.0)), sp = pf(uv, vec2(5.0), 3, 2.0);
    v = .5 + (s1 - .5) * .1 + (s2 - .5) * .08 + (sp - .5) * .12; r = .5 + (s1 - .5) * .5 + (s2 - .5) * .3 + (sp - .5) * .25; h = .5 + (s1 - .5) * .5;` },
  plastic: { s: .8, amp: .0004, val: .6, rough: .4, mac: .04, code: `
    float o1 = pf(uv, vec2(30.0), 2, 0.0), sc = max(smoothstep(.97, 1.0, pn(uv * vec2(4.0, 380.0), vec2(4.0, 380.0))), smoothstep(.97, 1.0, pn(uv * vec2(380.0, 4.0) + 70.0, vec2(380.0, 4.0))));
    v = .5 - sc * .06 + (o1 - .5) * .04; r = .5 + sc * .5 + (pf(uv, vec2(7.0), 3, 4.0) - .5) * .35; h = .5 + (o1 - .5) * .8 - sc * .3;` },
  tile: { s: 1.3, planar: 1, px: 1024, amp: .0022, val: 1, mask: 1, rough: .5, mac: .05, code: `
    vec2 b = uv * 2.0; vec2 id = mod(floor(b), 2.0); vec2 q = fract(b); float t = smoothstep(.006, .016, min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y)));
    float rnd = h21(id + 2.0), cl = pf(uv, vec2(6.0), 3, 0.0); v = mix(.24, .5 + (rnd - .5) * .08 + (cl - .5) * .1, t); m = mod(id.x + id.y, 2.0) * t;
    r = mix(.95, .5 + (rnd - .5) * .2 + (cl - .5) * .25, t); h = t * (.9 + (rnd - .5) * .1);` },
  dirt: { s: 3, amp: .02, val: .9, rough: .3, mac: .2, code: `
    float d1 = pf(uv, vec2(3.0), 5, 0.0), d2 = pf(uv, vec2(14.0), 4, 6.0), pb = smoothstep(.72, .9, pn(uv * 60.0 + 30.0, vec2(60.0)));
    v = .5 + (d1 - .5) * .6 + (d2 - .5) * .3 - pb * .12 + (pn(uv * 256.0, vec2(256.0)) - .5) * .15; r = .5 + (d2 - .5) * .4; h = d1 * .55 + d2 * .3 + pb * .15;` },
  fabric: { s: .5, amp: .0009, val: .7, rough: .2, mac: .08, code: `
    vec2 w = uv * 96.0; float wv = .5 + .5 * sin(w.x * 6.2832) * sin(w.y * 6.2832); v = .5 + (wv - .5) * .3 + (pf(uv, vec2(5.0), 3, 0.0) - .5) * .25; r = .6; h = wv;` },
  leaf: { s: 1.2, px: 1024, amp: .03, val: 1, mask: .75, rough: .3, mac: .16, dark: .3, code: `
    vec2 w = wor(uv * 11.0, vec2(11.0)); float L = 1.0 - smoothstep(.2, .66, w.x); v = .3 + L * .45 + (w.y - .5) * .3; m = 1.0 - smoothstep(0.0, .45, L); r = .5 - L * .3; h = L * (.7 + w.y * .3);` },
  bark: { s: 1, amp: .014, val: 1, mask: .6, rough: .1, mac: .1, dark: .35, code: `
    float rg = 1.0 - abs(2.0 * pn(uv * vec2(12.0, 2.0) + vec2(pn(uv * vec2(3.0, 5.0), vec2(3.0, 5.0)) * 1.2, 0.0), vec2(12.0, 2.0)) - 1.0), fine = pn(uv * vec2(90.0, 14.0), vec2(90.0, 14.0));
    v = .34 + rg * .4 + (fine - .5) * .2; m = 1.0 - smoothstep(.1, .5, rg); r = .6; h = rg * .8 + fine * .2;` },
  turf: { s: 6, amp: .004, val: .7, mask: .16, rough: .1, mac: .22, c2: 0xb8e070, code: `
    float t1 = pf(uv, vec2(4.0), 5, 0.0), t2 = pn(uv * 240.0, vec2(240.0)); v = .5 + (t1 - .5) * .5 + (t2 - .5) * .3; m = step(.5, fract(uv.x * 2.0)); h = t2;` },
  rubber: { s: 1, amp: .0012, val: .5, mask: .8, rough: .25, mac: .06, c2: 0x8f9aa6, code: `
    float fl = smoothstep(.8, .92, pn(uv * 140.0, vec2(140.0))), fl2 = smoothstep(.84, .95, pn(uv * 90.0 + 50.0, vec2(90.0)));
    v = .5 + (pf(uv, vec2(5.0), 3, 0.0) - .5) * .25 + (pn(uv * 250.0, vec2(250.0)) - .5) * .2; m = max(fl, fl2 * .7); r = .55 - fl * .2; h = .5 + (pn(uv * 200.0, vec2(200.0)) - .5) * .6;` },
  chalk: { s: [3, 2], planar: 1, amp: 0, val: .9, mask: .35, rough: .2, mac: 0, c2: 0xcfd6d0, code: `
    v = .5 + (pf(uv, vec2(3.0, 2.0), 5, 0.0) - .5) * .9; m = smoothstep(.5, .85, pf(uv, vec2(2.0, 5.0), 4, 8.0)); r = .5 + (pf(uv, vec2(6.0, 4.0), 3, 3.0) - .5) * .6;` },
  wet: { s: 4, amp: .002, val: .5, rough: 1, mac: .1, code: `
    float pd = smoothstep(.46, .58, pf(uv, vec2(3.0), 4, 0.0)), gr = pn(uv * 200.0, vec2(200.0)); v = .5 - pd * .25 + (gr - .5) * .2 * (1.0 - pd); r = .78 - pd * .6; h = (1.0 - pd) * (.5 + (pf(uv, vec2(30.0), 3, 5.0) - .5) * .8);` },
  water: { s: 5, amp: .012, val: .3, rough: .25, mac: .25, code: `
    float w1 = pf(uv, vec2(3.0, 11.0), 4, 0.0), w2 = pf(uv, vec2(8.0, 26.0), 3, 7.0); v = .5 + (w1 - .5) * .5; r = .5 + (w2 - .5) * .5; h = w1 * .65 + w2 * .35;` },
  flake: { s: .35, amp: .00025, val: .5, rough: .3, mac: 0, code: `
    float f1 = pn(uv * 256.0, vec2(256.0)), f2 = pn(uv * 180.0 + 31.0, vec2(180.0)); v = .5 + (f1 - .5) * .5 * step(.6, f2); r = .5 + (f2 - .5) * .7; h = f1;` },
  /* added for the training montage */
  wettrack: { s: 1.2, amp: .0016, val: .75, mask: .55, rough: 1, mac: .25, c2: 0x4a2018, code: `
    float g1 = pn(uv * 300.0, vec2(300.0)), g2 = pn(uv * 170.0 + 7.0, vec2(170.0)), pd = smoothstep(.5, .6, pf(uv, vec2(2.0), 4, 3.0));
    v = .5 + (g1 - .5) * .5 * (1.0 - pd) + (g2 - .5) * .3 - pd * .1; m = pd; r = .5 - pd * .42 + (g1 - .5) * .16 * (1.0 - pd); h = (1.0 - pd) * (g1 * .7 + g2 * .3);` },
  rock: { s: 2.4, amp: .03, val: .9, mask: .55, rough: .3, mac: .3, c2: 0x8f9a84, code: `
    float n1 = pf(uv, vec2(3.0), 5, 0.0), n2 = pf(uv, vec2(12.0), 4, 4.0), cr = 1.0 - smoothstep(.0, .03, abs(pf(uv, vec2(5.0), 4, 9.0) - .5)), li = smoothstep(.64, .8, pf(uv, vec2(6.0), 4, 13.0));
    vec2 w = wor(uv * 9.0, vec2(9.0)); float fac = w.y;
    v = .5 + (n1 - .5) * .7 + (n2 - .5) * .3 + (fac - .5) * .18 - cr * .4; m = li * (1.0 - cr); r = .5 + (n2 - .5) * .4 - li * .1; h = n1 * .55 + n2 * .3 + (1.0 - w.x) * .15 - cr * .6;` },
  knurl: { s: .03, amp: .00035, val: .7, rough: .5, mac: 0, code: `
    vec2 d = uv * 12.0; float a = abs(fract(d.x + d.y) - .5), b = abs(fract(d.x - d.y) - .5), k = smoothstep(.08, .26, min(a, b));
    v = .38 + k * .4; r = .5 + (1.0 - k) * .4; h = k;` },
  track: { s: 1.2, amp: .0018, val: .8, mask: .4, rough: .3, mac: .2, c2: 0xc77a5e, code: `
    float g1 = pn(uv * 300.0, vec2(300.0)), g2 = pn(uv * 170.0 + 7.0, vec2(170.0)), bl = pf(uv, vec2(4.0), 4, 2.0);
    v = .5 + (g1 - .5) * .5 + (g2 - .5) * .3 + (bl - .5) * .3; m = smoothstep(.72, .9, g2) * .7; r = .55 + (g1 - .5) * .3; h = g1 * .7 + g2 * .3;` },
  vinyl: { s: 1, amp: .0006, val: .3, rough: .25, mac: .1, code: `
    float p = pn(uv * 240.0, vec2(240.0)), w = pf(uv, vec2(5.0), 3, 3.0); v = .5 + (p - .5) * .2 + (w - .5) * .25; r = .5 + (p - .5) * .3 - (w - .5) * .3; h = p;` },
  leather: { s: .35, amp: .0007, val: .4, rough: .3, mac: .1, code: `
    vec2 w = wor(uv * 34.0, vec2(34.0)); float c = smoothstep(.05, .4, w.x); v = .5 + (w.y - .5) * .2 + (c - .5) * .25; r = .5 + (1.0 - c) * .25; h = c;` },
  bumper: { s: .6, amp: .0008, val: .5, rough: .3, mac: .08, code: `
    float p = pn(uv * 180.0, vec2(180.0)), sp = smoothstep(.8, .95, pn(uv * 90.0 + 30.0, vec2(90.0))), w = pf(uv, vec2(4.0), 3, 5.0);
    v = .5 + (p - .5) * .25 + (w - .5) * .3 + sp * .25; r = .55 + (p - .5) * .3 - sp * .2; h = p;` },
  snow: { s: 1.5, amp: .004, val: .2, rough: .3, mac: .15, code: `
    float a = pf(uv, vec2(5.0), 4, 0.0), sp = smoothstep(.93, .99, pn(uv * 400.0, vec2(400.0))); v = .5 + (a - .5) * .4 + sp * .5; r = .5 - sp * .5 + (a - .5) * .3; h = a;` },
};
let BCAM = null, MAC = null;
function bake(code, px = 512) {
  const rt = new THREE.WebGLRenderTarget(px, px, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  rt.texture.anisotropy = Math.min(8, RDR.capabilities.getMaxAnisotropy());
  const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `${BK}\nvoid main(){ vec2 uv = vUv; float v = .5, m = 0.0, r = .5, h = .5;\n${code}\n gl_FragColor = vec4(v, m, r, h); }`, depthTest: false, depthWrite: false });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), sc = new THREE.Scene(); q.frustumCulled = false; sc.add(q);
  BCAM = BCAM || new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const prev = RDR.getRenderTarget(); RDR.setRenderTarget(rt); RDR.render(sc, BCAM); RDR.setRenderTarget(prev);
  m.dispose(); q.geometry.dispose();
  return rt.texture;
}
export function detail(m, kind, o) {
  const K = KIND[kind]; if (!K || !RDR) return;
  K.tex = K.tex || bake(K.code, K.px); MAC = MAC || bake('v = pf(uv, vec2(4.0), 5, 0.0);', 256);
  const k = o.tk ?? 1, sc = o.ts ?? 1, sx = (K.s[0] || K.s) * sc, sy = (K.s[1] || K.s) * sc, local = o.tl ?? !K.planar;
  const c2 = new THREE.Color(o.c2 ?? K.c2 ?? m.color); if (o.c2 === undefined && K.c2 === undefined) c2.multiplyScalar(K.dark ?? 1);
  const amp = K.amp * k * (o.th ?? 1), val = K.val * (o.tv ?? 1), mask = (K.mask || 0) * (o.tmk ?? 1), rough = K.rough, mac = K.mac * (o.tm ?? 1);
  m.onBeforeCompile = sh => {
    sh.uniforms.tDet = { value: K.tex }; sh.uniforms.tMac = { value: MAC }; sh.uniforms.dC2 = { value: c2 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDp; varying vec3 vDn;').replace('#include <begin_vertex>', `#include <begin_vertex>\n` + (local ? `
  vec3 dSc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vDp = position;
#ifdef USE_INSTANCING
  dSc *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vDp += vec3(float(gl_InstanceID) * .37);
#endif
  vDp *= dSc; vDn = normal;` : `
  vec4 dW = vec4(position, 1.0); vec3 dNw = normal;
#ifdef USE_INSTANCING
  dW = instanceMatrix * dW; dNw = mat3(instanceMatrix) * dNw;
#endif
  vDp = (modelMatrix * dW).xyz; vDn = normalize(mat3(modelMatrix) * dNw);`));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tDet; uniform sampler2D tMac; uniform vec3 dC2; varying vec3 vDp; varying vec3 vDn;
vec3 dBump(vec3 sp, vec3 sn, vec2 dH, float fd) {
  vec3 dx = dFdx(sp), dy = dFdy(sp); float lx = dot(dx, dx), ly = dot(dy, dy); if (lx < 1e-18 || ly < 1e-18) return sn;
  vec3 sx = dx * inversesqrt(lx), sy = dy * inversesqrt(ly), r1 = cross(sy, sn), r2 = cross(sn, sx); float det = dot(sx, r1) * fd;
  /* seen edge-on the relief has no room to show and the sum below would be 0/0 (a spark that the glow pass spreads over the frame): fade it out there */
  vec3 n = abs(det) * sn - sign(det) * (dH.x * r1 + dH.y * r2) * smoothstep(.015, .16, abs(det)); float l = dot(n, n);
  return l > 1e-12 ? n * inversesqrt(l) : sn; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  vec3 dNn = normalize(vDn);
  ${K.planar ? `vec2 dHz = vec2(-dNn.z, dNn.x); float dL = length(dHz); vec3 dT = dL > .02 ? vec3(dHz.x, 0.0, dHz.y) / dL : vec3(1.0, 0.0, 0.0);
  vec4 dS = texture2D(tDet, vec2(dot(vDp, dT), dot(vDp, cross(dT, dNn)))${o.tx ? '.yx' : ''} * vec2(${F(1 / sx)}, ${F(1 / sy)}));`
    : `vec3 dQ = vDp * ${F(1 / sx)}; vec3 dWt = pow(abs(dNn), vec3(6.0)); dWt /= max(dWt.x + dWt.y + dWt.z, 1e-6);
  vec4 dS = texture2D(tDet, dQ.zy) * dWt.x + texture2D(tDet, dQ.xz) * dWt.y + texture2D(tDet, dQ.xy) * dWt.z;`}
  float dMc = texture2D(tMac, vDp.xz * .13 + vDp.y * vec2(.11, .07)).r;
  diffuseColor.rgb *= (1.0 + (dS.r - .5) * ${F(val)}) * (1.0 + (dMc - .5) * ${F(mac)});
  diffuseColor.rgb = mix(diffuseColor.rgb, dC2 * (1.0 + (dS.r - .5) * ${F(val * .5)}), clamp(dS.g * ${F(mask)}, 0.0, 1.0));
  float dHt = dS.a * ${F(amp)};`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + (dS.b - .5) * ${F(rough)}, .04, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n  normal = dBump(-vViewPosition, normal, vec2(dFdx(dHt), dFdy(dHt)), faceDirection);`);
  };
  m.customProgramCacheKey = () => ['det', kind, sx, sy, amp, val, mask, rough, mac, local, !!o.tx].join('|');
}


const pcache = new Map();
export function puff(color, o = {}) {
  const k = 'puff' + color + JSON.stringify(o);
  if (pcache.has(k)) return pcache.get(k);
  const m = new THREE.MeshLambertMaterial({ color, transparent: true, opacity: o.o ?? .6, depthWrite: false });
  if (o.e !== undefined) { m.emissive = new THREE.Color(o.e); m.emissiveIntensity = o.ei ?? 1; }
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPuff;\nvarying float vSeed;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPuff = normalize(position);\nvSeed = float(gl_InstanceID);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPuff; varying float vSeed;
float puffH(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float puffN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(puffH(i), puffH(i + vec3(1, 0, 0)), f.x), mix(puffH(i + vec3(0, 1, 0)), puffH(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(puffH(i + vec3(0, 0, 1)), puffH(i + vec3(1, 0, 1)), f.x), mix(puffH(i + vec3(0, 1, 1)), puffH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <opaque_fragment>', `{ float rim = abs(dot(normalize(normal), normalize(vViewPosition)));
  float wisp = puffN(vPuff * 2.6 + vSeed * 3.71) * .62 + puffN(vPuff * 6.3 - vSeed * 1.37) * .38;
  diffuseColor.a *= pow(rim, ${(o.soft ?? 1.7).toFixed(2)}) * smoothstep(.12, .62, wisp + rim * .42); }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => k;
  pcache.set(k, m);
  return m;
}

