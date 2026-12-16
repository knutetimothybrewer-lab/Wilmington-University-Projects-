/* The montage's camera look, worked out after each frame is drawn:
   1. contact shadows (GTAO) where things meet, so feet, bars and paws sit on and in things instead of floating;
   2. light shafts: bright sky or windows smeared toward the light, like light through haze;
   3. glow for the bright parts, and a lens's depth of field (what the camera is not focused on goes soft);
   4. true-colour tone mapping (Neutral), so the Wildcat's gold and green stay on brand;
   5. a film grade: a whip-pan blur for the week changes, a little colour fringing at the edges, lens flare when the sun is in
      shot, warm highlights and cool shadows, soft dark corners, fine grain, and a flash or fade on the cuts.
   make(renderer, scene, camera) returns { composer, size(w, h), frame(params), hideForAO } ; frame() takes the per-shot settings. */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

/* depth of field: a gather over a golden-angle spiral, each sample weighted by its own blur size (from the Wildcat's Journey film) */
const DofShader = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, cameraNear: { value: .1 }, cameraFar: { value: 900 }, focus: { value: 4 }, amount: { value: .5 }, maxBlur: { value: 8 }, radScale: { value: .6 }, px: { value: new THREE.Vector2(1 / 1920, 1 / 1080) } },
  vertexShader: VS,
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

/* light shafts (volumetric light scattering as a post process): the bright parts of the sky, or of a window, are smeared toward
   the light's place on screen and added back over the picture */
class ShaftPass extends Pass {
  constructor() {
    super();
    this.needsSwap = false;
    const p = { magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, type: THREE.HalfFloatType, depthBuffer: false };
    this.a = new THREE.WebGLRenderTarget(16, 9, p); this.b = new THREE.WebGLRenderTarget(16, 9, p);
    this.mask = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, thr: { value: 1 }, skyOnly: { value: 1 }, lp: { value: new THREE.Vector2(.5, .5) }, asp: { value: 16 / 9 }, rad: { value: .5 } },
      vertexShader: VS,
      fragmentShader: `uniform sampler2D tDiffuse, tDepth; uniform float thr, skyOnly, asp, rad; uniform vec2 lp; varying vec2 vUv;
        void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(.2126, .7152, .0722));
          float sky = texture2D(tDepth, vUv).x > .99999 ? 1.0 : 0.0;
          float near = 1.0 - smoothstep(0.0, rad, length((vUv - lp) * vec2(asp, 1.0)));
          float k = smoothstep(thr, thr * 2.2, l) * mix(1.0, sky, skyOnly) * (.25 + .75 * near);
          gl_FragColor = vec4(min(c, vec3(8.0)) * k, 1.0); }`,
    }));
    const blur = () => new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, lp: { value: new THREE.Vector2(.5, .5) }, len: { value: .5 }, decay: { value: .965 } },
      vertexShader: VS,
      fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 lp; uniform float len, decay; varying vec2 vUv;
        void main(){ vec2 d = (vUv - lp) * len / 40.0; vec2 uv = vUv; vec3 s = vec3(0.0); float w = 1.0, tw = 0.0;
          for (int i = 0; i < 40; i++) { s += texture2D(tDiffuse, uv).rgb * w; tw += w; w *= decay; uv -= d; }
          gl_FragColor = vec4(s / tw, 1.0); }`,
    }));
    this.blur1 = blur(); this.blur2 = blur();
    this.add = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, k: { value: 0 }, tint: { value: new THREE.Color(1, .9, .75) } },
      vertexShader: VS, fragmentShader: 'uniform sampler2D tDiffuse; uniform float k; uniform vec3 tint; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tDiffuse, vUv).rgb * tint * k, 1.0); }',
      blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true,
    }));
    this.k = 0; this.depth = null;
  }
  setSize(w, h) { this.a.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); this.b.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); }
  render(r, wb, rb) {
    if (this.k <= .001) return;
    const m = this.mask.material.uniforms; m.tDiffuse.value = rb.texture; m.tDepth.value = this.depth;
    r.setRenderTarget(this.a); this.mask.render(r);
    this.blur1.material.uniforms.tDiffuse.value = this.a.texture; r.setRenderTarget(this.b); this.blur1.render(r);
    this.blur2.material.uniforms.tDiffuse.value = this.b.texture; r.setRenderTarget(this.a); this.blur2.render(r);
    this.add.material.uniforms.tDiffuse.value = this.a.texture; this.add.material.uniforms.k.value = this.k;
    const ac = r.autoClear; r.autoClear = false; r.setRenderTarget(rb); this.add.render(r); r.autoClear = ac;
  }
}

/* the film grade, on the finished (tone-mapped) picture */
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, tDepth: { value: null }, time: { value: 0 }, asp: { value: 16 / 9 }, fade: { value: 1 }, flash: { value: 0 }, flashC: { value: new THREE.Color(1, .82, .6) },
    grain: { value: .028 }, vig: { value: .34 }, sat: { value: 1.08 }, con: { value: .14 }, ca: { value: .0016 }, warm: { value: 1 },
    sunUV: { value: new THREE.Vector2(-9, -9) }, sunK: { value: 0 }, sunC: { value: new THREE.Color(1, .75, .45) }, whip: { value: new THREE.Vector2() },
  },
  vertexShader: VS,
  fragmentShader: `uniform sampler2D tDiffuse, tDepth; uniform float time, asp, fade, flash, grain, vig, sat, con, ca, warm, sunK; uniform vec3 flashC, sunC; uniform vec2 sunUV, whip; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + time * 37.1) * 43758.5453); }
    float disc(vec2 p, float r, float soft){ return 1.0 - smoothstep(r * (1.0 - soft), r, length(p)); }
    void main(){
      vec2 uv = vUv, d = uv - .5; float r = length(d * vec2(asp, 1.0)) / length(vec2(asp, 1.0) * .5);
      vec3 c;
      float wl = length(whip);
      if (wl > .0005) { c = vec3(0.0); for (int i = 0; i < 32; i++) { float k = float(i) / 31.0 - .5; c += texture2D(tDiffuse, uv + whip * k).rgb; } c /= 32.0; }
      else { vec2 off = d * ca * r; c = vec3(texture2D(tDiffuse, uv + off).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - off).b); }
      /* lens flare: a soft glare and a thin horizontal streak round the sun, and a few faint ghosts mirrored through the centre */
      if (sunK > .001) {
        float vis = 0.0;
        for (int i = 0; i < 9; i++) { vec2 o = vec2(float(i % 3) - 1.0, float(i / 3) - 1.0) * .006; vec2 q = clamp(sunUV + o, .001, .999); vis += texture2D(tDepth, q).x > .99999 ? 1.0 : 0.0; }
        vis /= 9.0;
        vec2 inb = step(vec2(-.08), sunUV) * step(sunUV, vec2(1.08));
        float k = sunK * vis * inb.x * inb.y;
        if (k > .001) {
          vec2 sp = (uv - sunUV) * vec2(asp, 1.0); float sd = length(sp);
          vec3 f = sunC * (exp(-sd * 9.0) * .55 + exp(-sd * 2.6) * .16);
          f += sunC * vec3(.85, .9, 1.0) * exp(-abs(sp.y) * 260.0) * exp(-abs(sp.x) * 2.2) * .5;
          vec2 axis = vec2(.5) - sunUV;
          f += vec3(1.0, .7, .35) * disc((uv - (sunUV + axis * .55)) * vec2(asp, 1.0), .035, .6) * .05;
          f += vec3(.4, .9, .7) * disc((uv - (sunUV + axis * 1.25)) * vec2(asp, 1.0), .06, .5) * .035;
          f += vec3(.7, .5, 1.0) * disc((uv - (sunUV + axis * 1.6)) * vec2(asp, 1.0), .12, .8) * .03;
          f += vec3(1.0, .85, .5) * (1.0 - smoothstep(.0, .02, abs(length((uv - (sunUV + axis * 1.95)) * vec2(asp, 1.0)) - .2))) * .02;
          c += f * k;
        }
      }
      /* grade: warm highlights, cool shadows, a little more colour, a soft S curve */
      float l = dot(c, vec3(.2126, .7152, .0722));
      c = mix(vec3(l), c, sat);
      c = mix(c, c * c * (3.0 - 2.0 * c), con);
      c *= mix(vec3(1.0), mix(vec3(1.0), vec3(1.04, 1.0, .94), warm), smoothstep(.4, 1.0, l));
      c += mix(vec3(0.0), vec3(-.008, .002, .016), warm) * (1.0 - smoothstep(0.0, .35, l));
      c *= mix(1.0, 1.0 - vig, smoothstep(.45, 1.35, r));
      c += flashC * flash;
      c += (h(uv * 1371.0) - .5) * grain * (.35 + .65 * smoothstep(.0, .3, l) * (1.0 - smoothstep(.6, 1.0, l)));
      gl_FragColor = vec4(clamp(c, 0.0, 1.0) * fade, 1.0); }`,
};

export function makePost(renderer, scene, camera) {
  const rt = new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(16, 9) });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  /* a safety net: one pixel that is not a number (or absurdly bright) would be smeared over the frame by the glow and focus passes */
  composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); if (!(c.r + c.g + c.b < 240.0)) c.rgb = vec3(0.0); gl_FragColor = c; }' }));
  /* contact shadows, at half size, multiplied onto the picture in place; fur and see-through things are left out of them */
  const gtao = new GTAOPass(scene, camera, 16, 9);
  gtao.updateGtaoMaterial({ radius: .35, distanceExponent: 1.3, thickness: 1.0, scale: 1.2, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, radiusExponent: 1.2, rings: 2, samples: 12 });
  gtao.output = GTAOPass.OUTPUT.Off; gtao.needsSwap = false; gtao.blendIntensity = .85;
  const aoBlend = new Pass(); aoBlend.needsSwap = false; aoBlend.quad = new FullScreenQuad(gtao.blendMaterial);
  aoBlend.render = (r, wb, rb) => { gtao.blendMaterial.uniforms.intensity.value = gtao.blendIntensity; gtao.blendMaterial.uniforms.tDiffuse.value = gtao.pdRenderTarget.texture; const ac = r.autoClear; r.autoClear = false; r.setRenderTarget(rb); aoBlend.quad.render(r); r.autoClear = ac; };
  const hid = [];
  gtao._overrideVisibility = () => { scene.traverse(o => { if (o.visible && (o.isPoints || o.isLine || o.isSprite || o.userData.fur || o.userData.noAO || (o.isMesh && o.material && o.material.transparent && !o.material.depthWrite))) { o.visible = false; hid.push(o); } }); };
  gtao._restoreVisibility = () => { for (const o of hid) o.visible = true; hid.length = 0; };
  composer.addPass(gtao); composer.addPass(aoBlend);
  const shafts = new ShaftPass(); composer.addPass(shafts);
  const bloom = new UnrealBloomPass(new THREE.Vector2(16, 9), .35, .55, 1.1); composer.addPass(bloom);
  const dof = new ShaderPass(DofShader); composer.addPass(dof);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader); composer.addPass(grade);

  const sunV = new THREE.Vector3();
  function size(w, h) {
    composer.setPixelRatio(1); composer.setSize(w, h);
    gtao.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); shafts.setSize(w, h); bloom.resolution.set(w / 2, h / 2);
    const mb = Math.max(4, h * .012);
    dof.uniforms.px.value.set(1 / w, 1 / h); dof.uniforms.maxBlur.value = mb; dof.uniforms.radScale.value = mb * mb / 60;
    grade.uniforms.asp.value = shafts.mask.material.uniforms.asp.value = w / h;
  }
  /* p: { focus, dof, ao, bloom, bloomR, shaft: [k, thr, skyOnly, rad, len], shaftTint, sun: Vector3 world position of the light (for shafts and flare), flare,
          grain, vig, sat, con, ca, warm, fade, flash, flashC, whip: [x, y], time } */
  function frame(p) {
    const depth = composer.readBuffer.depthTexture;
    dof.uniforms.tDepth.value = depth; dof.uniforms.cameraNear.value = camera.near; dof.uniforms.cameraFar.value = camera.far;
    dof.uniforms.focus.value = p.focus ?? 4; dof.uniforms.amount.value = p.dof ?? .4; dof.enabled = (p.dof ?? .4) > .005;
    gtao.blendIntensity = p.ao ?? .85; gtao.enabled = aoBlend.enabled = (p.ao ?? .85) > .01;
    bloom.strength = p.bloom ?? .35; bloom.radius = p.bloomR ?? .55; bloom.threshold = p.bloomT ?? 1.1; bloom.enabled = bloom.strength > .01;
    /* where the light is on screen */
    let sx = -9, sy = -9, front = false;
    if (p.sun) { sunV.copy(p.sun).project(camera); front = sunV.z < 1 && sunV.z > -1; sx = sunV.x * .5 + .5; sy = sunV.y * .5 + .5; }
    const sh = p.shaft || [0];
    shafts.k = front ? sh[0] : 0; shafts.depth = depth;
    const mu = shafts.mask.material.uniforms; mu.thr.value = sh[1] ?? 1; mu.skyOnly.value = sh[2] ?? 1; mu.rad.value = sh[3] ?? .6; mu.lp.value.set(sx, sy);
    shafts.blur1.material.uniforms.lp.value.set(sx, sy); shafts.blur2.material.uniforms.lp.value.set(sx, sy);
    shafts.blur1.material.uniforms.len.value = sh[4] ?? .55; shafts.blur2.material.uniforms.len.value = (sh[4] ?? .55) * .25;
    if (p.shaftTint) shafts.add.material.uniforms.tint.value.set(p.shaftTint);
    const g = grade.uniforms;
    g.tDepth.value = depth; g.sunUV.value.set(sx, sy); g.sunK.value = front ? (p.flare ?? 0) : 0; if (p.sunC) g.sunC.value.set(p.sunC);
    g.grain.value = p.grain ?? .028; g.vig.value = p.vig ?? .34; g.sat.value = p.sat ?? 1.08; g.con.value = p.con ?? .14; g.ca.value = p.ca ?? .0016; g.warm.value = p.warm ?? 1;
    g.fade.value = p.fade ?? 1; g.flash.value = p.flash ?? 0; if (p.flashC) g.flashC.value.set(p.flashC);
    g.whip.value.set(p.whip ? p.whip[0] : 0, p.whip ? p.whip[1] : 0); g.time.value = p.time ?? 0;
    composer.render();
  }
  return { composer, size, frame, pass: { gtao, shafts, bloom, dof, grade } };
}
