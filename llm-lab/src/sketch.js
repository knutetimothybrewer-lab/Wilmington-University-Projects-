/* The Simple Sketch look: a pen drawing on warm paper.
   paperGround: a patch of printed dots under the machine. InkShader: thin ink outlines and a quiet palette. */
import { THREE, mesh, ctex, PI, TAU } from './kit.js';

export function paperGround({ group, G }) {
  const dots = ctex(64, 64, (g, W) => { g.clearRect(0, 0, W, W); g.fillStyle = '#26231f'; g.beginPath(); g.arc(W / 2, W / 2, W * .17, 0, TAU); g.fill(); }, { repeat: [300, 220] });
  const fade = ctex(512, 512, (g, W) => { const r = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); r.addColorStop(0, '#5a5a5a'); r.addColorStop(.35, '#3c3c3c'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, W, W); }); fade.colorSpace = THREE.NoColorSpace;
  const m = mesh(new THREE.PlaneGeometry(150, 110), new THREE.MeshBasicMaterial({ map: dots, alphaMap: fade, transparent: true, depthWrite: false }), { p: [0, G - .02, 0], r: [-PI / 2, 0, 0], to: group, cast: false, recv: false });
  m.userData.noAO = true;
  return null;
}

/* Outlines come from the depth picture. On any flat face the depth value changes at a constant rate across the
   screen, so its second difference is zero; it jumps at an edge or a corner, and that is where a pen line goes. */
export const InkShader = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, px: { value: new THREE.Vector2(1 / 1280, 1 / 720) }, near: { value: 5 }, far: { value: 900 }, wide: { value: 1 }, gain: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform highp sampler2D tDepth; uniform vec2 px; uniform float near, far, wide, gain; varying vec2 vUv;
    float iz(vec2 o){ float d = texture2D(tDepth, vUv + o).x; return 1.0 / near - d * (1.0 / near - 1.0 / far); }   /* 1 / distance */
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      /* blues and purples rest as grey, so orange, the Wildcat's gold and green are the only colours */
      float l = dot(c, vec3(.3, .59, .11)), cool = smoothstep(.02, .14, c.b - min(c.r, c.g) - max(0.0, c.g - c.b)) ; c = mix(c, vec3(l) * vec3(1.0, .98, .95), cool);
      vec2 p = px * wide; float m = iz(vec2(0.0));
      float a = iz(vec2(p.x, 0.0)) + iz(vec2(-p.x, 0.0)) - 2.0 * m, b = iz(vec2(0.0, p.y)) + iz(vec2(0.0, -p.y)) - 2.0 * m;
      /* measured in screen pixels of slope, so lines keep the same weight at every zoom */
      float k = gain / m, out1 = max(0.0, -min(a, b)) * k, in1 = max(a, b) * k;
      /* outer edges are drawn on the nearer side only, which keeps the line thin; inside corners get a lighter line */
      float ink = max(smoothstep(.35, 1.0, out1), smoothstep(.35, .9, in1) * (1.0 - smoothstep(2.0, 5.0, in1)) * .5);
      gl_FragColor = vec4(mix(c, vec3(.15, .137, .12), ink * .8), 1.0); }`,
};
