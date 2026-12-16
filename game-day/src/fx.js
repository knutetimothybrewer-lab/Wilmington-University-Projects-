/* Particles for the training montage: chalk clouds, track grit, sweat flicks, water spray, breath in cold air, rock chips.
   Every particle is worked out from the clock alone (where it started, how fast, how long ago), so any moment can be drawn
   on its own, in any order, and two recordings of the same moment match exactly.
   Billboards: soft round sprites that face the camera; drops and chips can stretch along their own motion (a motion streak). */
import * as THREE from 'three';

const VS = `attribute vec4 iPos; attribute vec4 iCol; attribute vec4 iVel; varying vec2 vUv; varying vec4 vCol; varying float vSeed;
  void main(){
    vUv = uv; vCol = iCol; vSeed = fract(iPos.x * 13.17 + iPos.z * 7.31 + iPos.y * 3.7);
    vec4 mv = viewMatrix * vec4(iPos.xyz, 1.0);
    vec2 q = position.xy * iPos.w;
    if (iVel.w > 0.0) {                                    /* stretch along the motion, as a camera shutter would */
      vec4 mv2 = viewMatrix * vec4(iPos.xyz + iVel.xyz * iVel.w, 1.0);
      vec2 dv = mv2.xy / max(-mv2.z, .01) - mv.xy / max(-mv.z, .01); float L = length(dv) * -mv.z;
      vec2 ax = L > 1e-5 ? normalize(dv) : vec2(1.0, 0.0);
      q = ax * (position.x * (iPos.w + L)) + vec2(-ax.y, ax.x) * position.y * iPos.w;
      mv.xy += ax * L * .5;
    }
    mv.xy += q;
    gl_Position = projectionMatrix * mv;
  }`;
const FS = {
  soft: `varying vec2 vUv; varying vec4 vCol; varying float vSeed; uniform float soft;
    void main(){ float r = length(vUv - .5) * 2.0; float a = pow(max(0.0, 1.0 - r * r), soft) * vCol.a; if (a < .002) discard; gl_FragColor = vec4(vCol.rgb, a); }`,
  /* smoke and vapour: soft blobs broken up by a wispy pattern of their own */
  wisp: `varying vec2 vUv; varying vec4 vCol; varying float vSeed; uniform float soft;
    float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
    void main(){ vec2 p = vUv - .5; float r = length(p) * 2.0; float w = n(p * 5.0 + vSeed * 40.0) * .6 + n(p * 11.0 - vSeed * 17.0) * .4;
      float a = pow(max(0.0, 1.0 - r * r), soft) * smoothstep(.2, .75, w + (1.0 - r) * .45) * vCol.a; if (a < .002) discard; gl_FragColor = vec4(vCol.rgb, a); }`,
  /* a water or sweat drop: bright rim and a glint */
  drop: `varying vec2 vUv; varying vec4 vCol; varying float vSeed;
    void main(){ vec2 p = (vUv - .5) * 2.0; float r = length(p); if (r > 1.0) discard; float rim = smoothstep(.45, 1.0, r), gl = smoothstep(.35, .0, length(p - vec2(-.3, .35)));
      gl_FragColor = vec4(vCol.rgb * (.55 + rim * .6) + gl * 1.2, vCol.a * (1.0 - smoothstep(.85, 1.0, r))); }`,
  /* a chip of rock or grit: a small solid shard */
  chip: `varying vec2 vUv; varying vec4 vCol; varying float vSeed;
    void main(){ vec2 p = (vUv - .5) * 2.0; float a = atan(p.y, p.x), rr = .62 + .3 * fract(sin(floor(a * 1.3 + vSeed * 9.0) * 91.7) * 43758.5); if (length(p) > rr) discard;
      gl_FragColor = vec4(vCol.rgb * (.75 + .5 * (p.y * .5 + .5)), vCol.a); }`,
};

export class Sprites {
  /* n = most at once; kind = soft | wisp | drop | chip; o: blending ('add' or normal), soft (edge power) */
  constructor(n, kind = 'soft', o = {}) {
    const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1);
    g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv);
    this.pos = new Float32Array(n * 4); this.col = new Float32Array(n * 4); this.vel = new Float32Array(n * 4);
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(this.pos, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('iCol', new THREE.InstancedBufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('iVel', new THREE.InstancedBufferAttribute(this.vel, 4).setUsage(THREE.DynamicDrawUsage));
    g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ uniforms: { soft: { value: o.soft ?? 1.6 } }, vertexShader: VS, fragmentShader: FS[kind], transparent: true, depthWrite: false,
      blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = o.order ?? 5; this.mesh.userData.noAO = true;
    this.n = n; this.i = 0; this.g = g;
  }
  begin() { this.i = 0; }
  /* one particle: position, size (world units), colour [r, g, b] and alpha, optional velocity and streak time (seconds of motion to smear over) */
  add(x, y, z, s, c, a, v, st = 0) {
    if (this.i >= this.n || a <= .001 || s <= 0) return;
    const k = this.i++ * 4;
    this.pos[k] = x; this.pos[k + 1] = y; this.pos[k + 2] = z; this.pos[k + 3] = s;
    this.col[k] = c[0]; this.col[k + 1] = c[1]; this.col[k + 2] = c[2]; this.col[k + 3] = a;
    if (v) { this.vel[k] = v[0]; this.vel[k + 1] = v[1]; this.vel[k + 2] = v[2]; this.vel[k + 3] = st; } else this.vel[k + 3] = 0;
  }
  end() { this.g.instanceCount = this.i; ['iPos', 'iCol', 'iVel'].forEach(n => { this.g.attributes[n].needsUpdate = true; }); }
}

/* a small hash so each particle has its own fixed random numbers */
export const hr = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

/* a burst: n particles thrown out from `at` at time t0. Returns nothing; adds the live ones to `sp`.
   o: dir [x,y,z] main direction, spread (0 = all along dir, 1 = any way), speed [lo, hi], drag (per second), grav (m/s/s, down), life [lo, hi],
      size [start, end], alpha, color [r,g,b] or (i) => [r,g,b], streak (s), jitter (start box size), fadeIn (share of life), delay (max s) */
export function burst(sp, t, t0, at, n, seed, o) {
  if (t < t0) return;
  const dir = o.dir || [0, 1, 0], sprd = o.spread ?? .5, spd = o.speed || [.5, 1], life = o.life || [.6, 1.2], sz = o.size || [.02, .05], drag = o.drag ?? 2, gv = o.grav ?? 0, jit = o.jitter ?? 0;
  for (let i = 0; i < n; i++) {
    const a0 = t - t0 - (o.delay ? hr(i, seed + 9) * o.delay : 0); if (a0 < 0) continue;
    const L = life[0] + (life[1] - life[0]) * hr(i, seed + 1); if (a0 > L) continue;
    /* a random direction near dir */
    const u = hr(i, seed + 2) * 2 - 1, th = hr(i, seed + 3) * Math.PI * 2, q = Math.sqrt(1 - u * u);
    let dx = dir[0] + q * Math.cos(th) * sprd * 1.6, dy = dir[1] + u * sprd * 1.6, dz = dir[2] + q * Math.sin(th) * sprd * 1.6;
    const dl = Math.hypot(dx, dy, dz) || 1, v = (spd[0] + (spd[1] - spd[0]) * hr(i, seed + 4)) / dl; dx *= v; dy *= v; dz *= v;
    const f = drag > 0 ? (1 - Math.exp(-drag * a0)) / drag : a0, e = Math.exp(-drag * a0);
    const x = at[0] + dx * f + (hr(i, seed + 5) - .5) * jit, y = at[1] + dy * f - .5 * gv * a0 * a0 + (hr(i, seed + 6) - .5) * jit, z = at[2] + dz * f + (hr(i, seed + 7) - .5) * jit;
    const k = a0 / L, s = sz[0] + (sz[1] - sz[0]) * Math.pow(k, .6), fi = o.fadeIn ?? .08;
    const al = (o.alpha ?? 1) * Math.min(1, k / fi) * (1 - k) * (1 - k * .3) * (.7 + .3 * hr(i, seed + 8));
    const c = typeof o.color === 'function' ? o.color(i) : (o.color || [1, 1, 1]);
    sp.add(x, y, z, s * (.75 + .5 * hr(i, seed + 10)), c, al, o.streak ? [dx * e, dy * e - gv * a0, dz * e] : null, o.streak || 0);
  }
}
/* the same burst repeated every `per` seconds from t0 (for steady sources: breath, kick spray) */
export function stream(sp, t, t0, per, at, n, seed, o) {
  const life = (o.life || [.6, 1.2])[1];
  for (let j = Math.floor((t - t0) / per); j >= 0 && t0 + j * per > t - life - (o.delay || 0); j--) burst(sp, t, t0 + j * per, typeof at === 'function' ? at(j) : at, n, seed + j * 31, o);
}
