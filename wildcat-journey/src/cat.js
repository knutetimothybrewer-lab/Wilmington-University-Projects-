/* The WU Wildcat in 3D: fierce face, green WU sweater with ribbed collar, cuffs and hem,
   fur paws with four fingers, claws and a thumb on the correct side. Original art.
   Built facing +Z with feet at y = 0. Sides: 'L' is the cat's left (+X), 'R' its right (-X). */
import { THREE, C, mat, sph, cap, cone, cyl, lathe, torus, rbox, box, grp, ctex, v3, clamp, lerp, ss, PI, TAU, FONT_D, tube, bar, follow } from './kit.js';

export const CAT_S = 0.6;
const HIP_Y = .84, SHX = .60, SHY = .86, UA = .50, FA = .46;
const Y_DOWN = new THREE.Vector3(0, -1, 0), Y_UP = new THREE.Vector3(0, 1, 0);
const _b = new THREE.Vector3(), X_AXIS = new THREE.Vector3(1, 0, 0);
const q = () => new THREE.Quaternion();

function ribTex(n, c = ['#0d6330', '#064a22', '#12793b']) {
  return ctex(64, 8, (g, w, h) => {
    g.fillStyle = c[0]; g.fillRect(0, 0, w, h);
    g.fillStyle = c[1]; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 6, h);
    g.fillStyle = c[2]; for (let x = 8; x < w; x += 16) g.fillRect(x, 0, 3, h);
  }, { repeat: [n, 1] });
}
function wuTex(text = 'WU', fg = '#ffffff', ink = '#1d1a16') {
  return ctex(512, 300, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.save(); g.translate(w / 2 + 14, h / 2 + 8); g.transform(1, 0, -.2, 1, 0, 0);
    let px = 230; g.font = `${px}px ${FONT_D}`;
    const mw = g.measureText(text).width; if (mw > 400) { px = Math.floor(px * 400 / mw); g.font = `${px}px ${FONT_D}`; }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = px * .13; g.strokeStyle = ink; g.strokeText(text, 0, 0);
    g.fillStyle = fg; g.fillText(text, 0, 0);
    g.restore();
  });
}

/* eyeball texture, worked out point by point so the iris stays a true circle on the stretched eyeball: a warm white,
   a soft green iris that is lighter low down (where the light pools) and a big, gentle pupil. u = .25 faces forward.
   sx, sy = the eyeball's half width and half height, R = the iris radius, in the same units. */
let EYE_TEX = null;
function eyeTex(sx, sy, R) {
  return EYE_TEX || (EYE_TEX = ctex(1024, 512, (g, w, h) => {
    const im = g.createImageData(w, h), d = im.data;
    const st = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
    const hsh = n => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
    const white = [253, 250, 244], shade = [208, 196, 182], pupil = [13, 9, 7];
    const i0 = [208, 242, 150], i1 = [74, 196, 110], i2 = [20, 128, 68], rim = [8, 58, 34];
    const c = [0, 0, 0], k = [0, 0, 0];
    const set = (o, a) => { o[0] = a[0]; o[1] = a[1]; o[2] = a[2]; };
    const mixTo = (o, a, b, t) => { o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; o[2] = a[2] + (b[2] - a[2]) * t; };
    for (let j = 0; j < h; j++) {
      const lat = (.5 - (j + .5) / h) * PI, cl = Math.cos(lat), sl = Math.sin(lat);
      for (let i = 0; i < w; i++) {
        const lon = ((i + .5) / w - .25) * TAU, front = Math.cos(lon) * cl;
        mixTo(c, white, shade, clamp(st(.3, 1, 1 - Math.max(front, 0)) * .9 + st(.3, .95, sl) * .3));
        if (front > 0) {
          const x = sx * cl * Math.sin(lon), y = sy * sl, r = Math.hypot(x, y) / R;
          if (r < 1.06) {
            const a = Math.atan2(y, x) / TAU + .5;
            if (r < .64) mixTo(k, i0, i1, st(.5, .64, r)); else mixTo(k, i1, i2, st(.64, .92, r));
            const fib = ((hsh(Math.floor(a * 96)) - .5) * .15 + (hsh(Math.floor(a * 41) + 200) - .5) * .11) * st(.54, .7, r) * (1 - st(.84, 1, r));
            const low = st(-.2, .85, -y / R) * .2 - st(.05, .95, y / R) * .22;
            const m = 1 + fib + low; k[0] *= m; k[1] *= m; k[2] *= m;
            mixTo(k, k, rim, st(.82, .99, r) * .8);
            mixTo(k, pupil, k, st(.5, .56, r));
            mixTo(c, k, c, st(.975, 1.045, r));
          }
        }
        const o = (j * w + i) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
  }));
}

/* ---------- plush fur ----------
   Each fur part is drawn again as a stack of thin shells standing off the surface. A shell keeps only the dots
   where a strand passes through it, and the dots shrink with height, so every strand tapers to a tip. */
const FUR = { lod: { value: 1 }, mats: new Map() };
function furMat(color, head) {
  const id = color + (head ? 'h' : '');
  if (FUR.mats.has(id)) return FUR.mats.get(id);
  const m = new THREE.MeshStandardMaterial({ color, roughness: .92, alphaToCoverage: true });
  m.onBeforeCompile = sh => {
    sh.uniforms.furLod = FUR.lod;
    if (head) Object.assign(sh.uniforms, head);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 aFur; attribute vec3 aScale; uniform float furLod; varying float vLayer; varying vec3 vCellP;
        ${head ? 'uniform vec3 fEye[2]; uniform vec3 fMuz; varying vec3 vObj;' : ''}`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position);
        vLayer = aFur.x; float fLen = aFur.y * furLod;
        ${head ? 'vObj = position; fLen *= smoothstep(.36, .62, min(distance(position, fEye[0]), distance(position, fEye[1]))) * smoothstep(.4, .7, distance(position, fMuz));' : ''}
        transformed += normalize(objectNormal / aScale) / aScale * (fLen * aFur.x);
        vCellP = position * aScale / aFur.z;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vLayer; varying vec3 vCellP;
        ${head ? 'uniform vec3 fStA[7]; uniform vec3 fStB[7]; uniform vec3 fDark; varying vec3 vObj;' : ''}
        float fh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 fq = vCellP + vec3(0.0, 1.3, 0.0) * vLayer;                 /* strands lean a little, as if combed down */
        vec3 fid = floor(fq); fq = fract(fq) - .5;
        float fr1 = fh(fid), fr2 = fh(fid + 19.7), fr3 = fh(fid + 41.3);
        fq += (vec3(fr1, fr2, fr3) - .5) * .42;
        float fhgt = vLayer / mix(.6, 1.0, fr1);
        float fd = length(fq), frad = .7 * (1.0 - fhgt * fhgt), faa = max(fwidth(fd), .0001);
        diffuseColor.a = fhgt > 1.0 ? 0.0 : smoothstep(-faa, faa, frad - fd);
        if (diffuseColor.a < .03) discard;
        ${head ? `float fsd = 9.0;
        for (int i = 0; i < 7; i++) { vec3 pa = vObj - fStA[i], ba = fStB[i] - fStA[i]; fsd = min(fsd, length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0))); }
        diffuseColor.rgb = mix(diffuseColor.rgb, fDark, smoothstep(.072, .04, fsd));` : ''}
        diffuseColor.rgb *= mix(.74, 1.07, pow(vLayer, .75)) * mix(.95, 1.06, fr2);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(normal + (vec3(fr1, fr2, fr3) - .5) * .4);`);
  };
  m.customProgramCacheKey = () => 'fur' + (head ? 'H' : '');
  FUR.mats.set(id, m);
  return m;
}

export class Wildcat {
  /* o: sweater, sheen (colours), rib ([base, dark, light] css colours), chest (text), chestFg, chestInk: a second Wildcat can dress differently */
  constructor(o = {}) {
    this.furs = [];
    /* plush fur: a soft sheen lights up the edges like a stuffed toy */
    const fur = this.fur = new THREE.MeshPhysicalMaterial({ color: C.gold, roughness: .78, sheen: 1, sheenRoughness: .45, sheenColor: new THREE.Color(0xffe7a0) });
    const furDk = new THREE.MeshPhysicalMaterial({ color: C.goldDk, roughness: .82, sheen: .8, sheenRoughness: .5, sheenColor: new THREE.Color(0xf0c458) });
    /* state for follow-through: smoothed arm targets, squash and stretch, tail and ear lag */
    const z3 = () => [0, 0, 0];
    this.dyn = { t: -1e9, pos: z3(), face: 0, h: 0, vy: 0, vyRaw: 0, sx: 0, sv: 0, tz: new Array(8).fill(0), tx: new Array(8).fill(0), ear: 0,
      lean: z3(), leanM: z3(), head: z3(), headM: z3(), look: [0, 0], lookM: [0, 0], face1: [.45, -.1], face1M: [.45, -.1],
      L: { T: z3(), Tm: z3(), P: z3(), Pm: z3(), H: z3(), Hm: z3(), c: [.9, .9], cm: [.9, .9] }, R: { T: z3(), Tm: z3(), P: z3(), Pm: z3(), H: z3(), Hm: z3(), c: [.9, .9], cm: [.9, .9] } };
    const sweater = new THREE.MeshPhysicalMaterial({ color: o.sweater ?? C.green, roughness: .95, sheen: 1, sheenRoughness: .55, sheenColor: new THREE.Color(o.sheen ?? 0x58c784) });
    const rib = n => new THREE.MeshStandardMaterial({ map: ribTex(n, o.rib), roughness: .95 });
    const ink = mat(C.ink, { r: .6 }), claw = mat(0xfff6dc, { r: .35 });
    this.m = { fur, sweater, ink, claw };

    const root = this.root = new THREE.Group(); root.scale.setScalar(CAT_S);
    const pelvis = this.pelvis = grp({ p: [0, HIP_Y, 0], to: root });
    const torso = this.torso = grp({ to: pelvis });

    /* --- sweater body --- */
    const prof = [[0, -.10], [.40, -.10], [.47, -.05], [.50, .10], [.55, .38], [.61, .68], [.60, .88], [.50, 1.02], [.32, 1.09], [0, 1.11]];
    this._furry(lathe(prof, sweater, { s: [1, 1, .78], to: torso }), .013, .011);
    lathe([[.40, -.13], [.50, -.12], [.525, -.02], [.52, .07], [.50, .09]], rib(26), { s: [1, 1, .78], to: torso });
    cyl(.285, .32, .17, rib(16), { p: [0, 1.085, .01], s: [1, 1, .9], to: torso }, 32);
    torus(.285, .035, mat(o.sweater ?? C.green, { r: .95 }), { p: [0, 1.17, .01], r: [PI / 2, 0, 0], s: [1, .9, 1], to: torso });
    /* WU on the chest, wrapped to the curve of the sweater */
    const wuProf = []; for (let i = 0; i <= 10; i++) { const y = lerp(.20, .84, i / 10); wuProf.push([this._rad(prof, y) + .016, y]); }
    const wu = lathe(wuProf, new THREE.MeshStandardMaterial({ map: wuTex(o.chest, o.chestFg, o.chestInk), transparent: true, alphaTest: .35, roughness: .8 }), { n: 24, phi0: -.82, phi: 1.64, s: [1, 1, .78], to: torso, cast: false });
    wu.renderOrder = 1;

    /* --- legs --- */
    this.leg = {};
    [['L', 1], ['R', -1]].forEach(([k, s]) => {
      const hip = grp({ p: [s * .23, 0, 0], to: pelvis });
      this._furry(cap(.19, .34, fur, { p: [0, -.17, 0], to: hip }), .034);
      const knee = grp({ p: [0, -.34, 0], to: hip });
      this._furry(cap(.175, .3, fur, { p: [0, -.17, 0], to: knee }), .034);
      const ank = grp({ p: [0, -.34, 0], to: knee });
      this._furry(sph(1, fur, { p: [s * .03, -.045, .12], s: [.2, .118, .3], to: ank }), .022);
      [-.11, 0, .11].forEach((dx, i) => {
        this._furry(sph(.072, fur, { p: [s * .03 + dx, -.075, .36 - Math.abs(dx) * .35], s: [1, .8, 1.1], to: ank }, 14, 10), .014);
        cone(.02, .06, claw, { p: [s * .03 + dx, -.09, .445 - Math.abs(dx) * .35], r: [PI / 2 + .25, 0, 0], to: ank }, 8);
      });
      this.leg[k] = { hip, knee, ank, s };
    });

    /* --- tail --- */
    this.tail = [];
    let par = this.tailBase = grp({ p: [0, .02, -.3], r: [1.75, 0, 0], to: pelvis });
    for (let i = 0; i < 8; i++) {
      const j = grp({ p: [0, i ? -.15 : 0, 0], to: par });
      this._furry(cap(.082 - i * .002, .15, fur, { p: [0, -.075, 0], to: j }), .034);
      this.tail.push(j); par = j;
    }
    this._furry(sph(.095, furDk, { p: [0, -.16, 0], to: par }, 16, 12), .05);

    /* --- arms: shoulder, elbow, wrist, paw --- */
    this.arm = {};
    [['L', 1], ['R', -1]].forEach(([k, s]) => {
      const sh = grp({ p: [s * SHX, SHY, 0], to: torso });
      this._furry(sph(.215, sweater, { to: sh }), .013, .011);
      this._furry(cap(.172, UA, sweater, { p: [0, -UA / 2, 0], to: sh }), .013, .011);
      const el = grp({ p: [0, -UA, 0], to: sh });
      this._furry(sph(.17, sweater, { to: el }, 18, 12), .013, .011);
      this._furry(cap(.158, FA - .14, sweater, { p: [0, -(FA - .14) / 2, 0], to: el }), .013, .011);
      cyl(.176, .168, .13, rib(14), { p: [0, -FA + .1, 0], to: el }, 24);
      const wr = grp({ p: [0, -FA, 0], to: el });
      const grip = grp({ p: [-s * .1, -.16, 0], to: wr });
      const hand = grp({ s: [s * 1.12, 1.12, 1.12], to: wr });
      this._furry(sph(1, fur, { p: [0, -.115, 0], s: [.118, .152, .168], to: hand }, 20, 14), .011, .01);
      const fingers = [];
      [.118, .04, -.04, -.118].forEach((z, i) => {
        const len = i === 1 || i === 2 ? .075 : .062;
        const f1 = grp({ p: [-.012, -.215, z], to: hand });
        this._furry(cap(.05, len, fur, { p: [0, -len / 2 - .01, 0], to: f1 }), .008, .01);
        const f2 = grp({ p: [0, -len - .04, 0], to: f1 });
        this._furry(cap(.046, .05, fur, { p: [0, -.035, 0], to: f2 }), .008, .01);
        cone(.022, .07, claw, { p: [0, -.115, 0], r: [PI, 0, 0], to: f2 }, 8);
        fingers.push([f1, f2]);
      });
      const t1 = grp({ p: [-.025, -.075, .15], to: hand });
      this._furry(cap(.056, .07, fur, { p: [0, -.045, 0], to: t1 }), .008, .01);
      const t2 = grp({ p: [0, -.105, 0], to: t1 });
      this._furry(cap(.05, .045, fur, { p: [0, -.03, 0], to: t2 }), .008, .01);
      cone(.022, .065, claw, { p: [0, -.105, 0], r: [PI, 0, 0], to: t2 }, 8);
      this.arm[k] = { sh, el, wr, hand, grip, fingers, t1, t2, s };
    });
    /* thumb directions (hand space): open paw, and wrapped over the curled fingers for a fist */
    const dir = (x, y, z) => v3(x, y, z).normalize();
    this._th = {
      o1: q().setFromUnitVectors(Y_DOWN, dir(-.08, -.45, .9)), o2: q().setFromUnitVectors(Y_DOWN, dir(-.12, -.7, .7)),
      f1: q().setFromUnitVectors(Y_DOWN, dir(-.75, -.6, .25)), f2: q().setFromUnitVectors(Y_DOWN, dir(-.6, -.45, -.65)),
    };

    /* --- head --- */
    const head = this.head = grp({ p: [0, 1.13, 0], to: torso });
    const HC = this.HC = v3(0, .44, .05), HR = this.HR = v3(.5, .41, .44);
    const skull = sph(1, fur, { p: [HC.x, HC.y, HC.z], s: [HR.x, HR.y, HR.z], to: head }, 40, 28);
    /* ears */
    this.ears = grp({ to: head }); this.ear = [];
    [1, -1].forEach(s => {
      const e = grp({ p: [s * .31, .80, .0], r: [0, 0, -s * .34], to: this.ears }); this.ear.push(e);
      this._furry(cone(.2, .44, fur, { s: [1, 1, .6], to: e }, 24), .02);
      cone(.125, .3, mat(0x2a1d0c, { r: .9 }), { p: [0, -.04, .055], s: [1, 1, .5], to: e }, 20);
    });
    /* cheek ruff: three spikes a side */
    [1, -1].forEach(s => {
      [[.41, .52, -.02, 1, .3, -.25, .44, .2], [.45, .37, 0, 1, -.08, -.25, .48, .21], [.4, .22, .02, .85, -.5, -.2, .44, .2], [.29, .1, .05, .55, -.85, -.1, .32, .16]].forEach(a => {
        const c = this._furry(cone(a[7], a[6], fur, { p: [s * a[0], a[1], a[2]], s: [1, 1, .5], to: head }, 16), .034);
        c.quaternion.setFromUnitVectors(Y_UP, dir(s * a[3], a[4], a[5]));
      });
    });
    /* forehead and cheek stripes */
    const marks = [];
    const stripe = (az1, el1, az2, el2, r) => { this._stick(az1, el1, az2, el2, r, furDk, .012); marks.push([this._dir(az1, el1), this._dir(az2, el2)]); };
    [-12, 0, 12].forEach(az => stripe(az, az ? 47 : 45, az, az ? 58 : 61, .022));
    [1, -1].forEach(s => { stripe(s * 62, 6, s * 78, 3, .018); stripe(s * 60, -10, s * 76, -16, .018); });
    /* the head's fur: shorter round the eyes and muzzle so the face stays clear, with the same dark marks painted into it */
    this._furry(skull, .05, .013, { fEye: { value: [this._dir(23, 10), this._dir(-23, 10)] }, fMuz: { value: v3(0, -.32, .947) }, fStA: { value: marks.map(m => m[0]) }, fStB: { value: marks.map(m => m[1]) }, fDark: { value: new THREE.Color(C.goldDk) } });
    /* eyes: big, round and glossy with a gentle look. They face a little more forward than the skull does and the
       eyeballs are toed in, so both eyes look the same way; the lids are soft fur-gold with a thin brown lash line. */
    this.eye = [];
    const EX = .142, EY = .13, EZ = .086, EAZ = 23, EEL = 10;
    const eyeM = new THREE.MeshPhysicalMaterial({ map: eyeTex(EX, EY, .093), roughness: .14, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.5 });
    const lidM = new THREE.MeshPhysicalMaterial({ color: C.gold, roughness: .8, sheen: 1, sheenRoughness: .45, sheenColor: new THREE.Color(0xffe7a0), side: THREE.DoubleSide });
    const lash = mat(0x3d2710, { r: .7 }), shine = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(1.6) });
    const ballG = new THREE.SphereGeometry(1, 40, 28), lidGU = new THREE.SphereGeometry(1.07, 34, 16, 0, TAU, 0, PI / 2), lidGL = new THREE.SphereGeometry(1.055, 34, 16, 0, TAU, PI / 2, PI / 2);
    [1, -1].forEach(s => {
      const o = this._on(s * EAZ, EEL), g = grp({ p: [o.p.x, o.p.y, o.p.z], to: head });
      const nf = o.n.clone().multiplyScalar(.6).add(v3(0, 0, .4)).normalize();
      const ax = v3(0, 1, 0).cross(nf).normalize();   /* (lookAt would aim in world space, and the head is not at the origin) */
      g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax, nf.clone().cross(ax), nf)); g.rotateZ(-s * .07);
      const toe = Math.atan2(nf.x, nf.z) * .38, tip = Math.asin(nf.y) * .8;   /* turn the eyeball part of the way back, so the two eyes look the same way */
      const E = grp({ p: [0, 0, -.04], s: [EX, EY, EZ], to: g });
      const ball = grp({ to: E }); const bm = new THREE.Mesh(ballG, eyeM); ball.add(bm);
      const lidU = grp({ to: E }), lidL = grp({ to: E }); lidU.rotation.order = 'ZXY';
      [[lidU, lidGU], [lidL, lidGL]].forEach(([l, geo]) => { const m = new THREE.Mesh(geo, lidM); l.add(m); this._furry(m, .1, .1); });
      torus(1.075, .042, lash, { r: [PI / 2, 0, 0], to: lidU, cast: false }, PI, 30);   /* a thin lash line along the front of the upper lid */
      sph(.2, shine, { p: [-.25, .29, .78], to: E, cast: false }, 14, 10);
      sph(.075, shine, { p: [.27, -.27, .87], to: E, cast: false }, 10, 6);
      this.eye.push({ g, ball, lidU, lidL, s, toe, tip });
    });
    /* brows: soft brown and gently arched; each is a small tube whose points move with the mood, so they can lift, settle or knit */
    this.brow = [];
    const browM = new THREE.MeshPhysicalMaterial({ color: 0x8a5a17, roughness: .85, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(0xe0b050), side: THREE.DoubleSide });
    [1, -1].forEach(s => {
      const NS = 12, NR = 8, geo = new THREE.BufferGeometry(), n = (NS + 1) * NR, idx = [];
      for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * NR + j, b = i * NR + (j + 1) % NR; idx.push(a, a + NR, b, b, a + NR, b + NR); }
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); geo.setIndex(idx);
      const m = new THREE.Mesh(geo, browM); m.castShadow = false; m.frustumCulled = false; head.add(m);
      this._furry(m, .016, .0085); m.children[m.children.length - 1].frustumCulled = false;
      this.brow.push({ m, s, NS, NR });
    });
    /* muzzle, nose, whiskers */
    const muz = mat(C.muzzle, { r: .8 });
    [1, -1].forEach(s => {
      this._furry(sph(1, muz, { p: [s * .105, .30, .425], s: [.158, .118, .12], to: head }, 22, 16), .009, .01);
      [[.14, .33, .52], [.20, .30, .49], [.13, .27, .525]].forEach(d => sph(.011, mat(0x6b4a12), { p: [s * d[0], d[1], d[2]], to: head, cast: false }, 8, 6));
      [.1, 0, -.11].forEach((dy, i) => {
        const a = v3(s * .215, .30 + dy * .25, .46), b = v3(s * (.66 - i * .01), .30 + dy * 1.3 + .05, .40);
        head.add(bar([a.x, a.y, a.z], [b.x, b.y, b.z], .0065, mat(0x3a2a10, { r: .5 }), { sg: 6, cast: false }));
      });
    });
    sph(1, mat(C.nose, { r: .3 }), { p: [0, .385, .525], s: [.088, .058, .055], to: head }, 20, 14);
    sph(1, mat(0xb9b9c4, { r: .2 }), { p: [-.02, .405, .57], s: [.028, .012, .01], to: head, cast: false }, 10, 8);
    /* mouth: a wide, open roar with fangs; the chin drops as the jaw opens */
    this.mouth = grp({ p: [0, .215, .42], to: head });
    this.cav = sph(1, mat(0x230c0c, { r: .6 }), { s: [.175, .1, .1], to: this.mouth, cast: false }, 20, 14);
    [1, -1].forEach(s => cone(.036, .125, mat(0xffffff, { r: .25 }), { p: [s * .112, -.01, .105], r: [PI, 0, 0], to: this.mouth, cast: false }, 10));
    this.chin = grp({ p: [0, .12, .34], to: head });
    this._furry(sph(1, fur, { s: [.215, .095, .16], to: this.chin }, 20, 14), .028);
    this.tongue = sph(1, mat(0xe0566b, { r: .5 }), { p: [0, .07, .075], s: [.1, .035, .075], to: this.chin, cast: false }, 16, 10);
    [1, -1].forEach(s => cone(.022, .06, mat(0xffffff, { r: .25 }), { p: [s * .075, .085, .12], to: this.chin, cast: false }, 8));
    head.scale.setScalar(1.2);

    this._acc();
    this.setCurl('L', .9); this.setCurl('R', .9);
    this.pose({});
  }

  /* unit direction on the skull at azimuth/elevation (degrees) */
  _dir(az, el) { const a = az * PI / 180, e = el * PI / 180; return v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); }
  /* give a fur mesh its shells. len = strand length, cell = strand spacing (both in the units of the mesh's parent) */
  _furry(base, len, cell = .013, head) {
    const n = clamp(Math.round(len / .0042), 4, 12), g0 = base.geometry, g = new THREE.InstancedBufferGeometry(), sc = base.scale;
    g.index = g0.index; g.setAttribute('position', g0.attributes.position); g.setAttribute('normal', g0.attributes.normal); g.setAttribute('uv', g0.attributes.uv);
    const a = new Float32Array(n * 3), s = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a.set([(i + 1) / n, len, cell], i * 3); s.set([sc.x, sc.y, sc.z], i * 3); }
    g.setAttribute('aFur', new THREE.InstancedBufferAttribute(a, 3)); g.setAttribute('aScale', new THREE.InstancedBufferAttribute(s, 3)); g.instanceCount = n;
    if (!g0.boundingSphere) g0.computeBoundingSphere();
    g.boundingSphere = g0.boundingSphere.clone(); g.boundingSphere.radius += len / Math.min(sc.x, sc.y, sc.z);
    const m = new THREE.Mesh(g, furMat(base.material.color.getHex(), head));
    m.castShadow = false; m.receiveShadow = true; m.userData.fur = true; base.add(m); this.furs.push(m);
    return base;
  }
  /* how much fur to draw: k = 1 full length up close, 0 none when the Wildcat is small on screen (strands would only flicker) */
  furLod(k) { FUR.lod.value = k; const on = k > .02; if (this.furs[0].visible !== on) this.furs.forEach(m => { m.visible = on; }); }
  /* radius of the sweater profile at height y */
  _rad(prof, y) { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const a = prof[i - 1], b = prof[i]; return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1)); } return 0; }
  /* point and normal on the skull at azimuth/elevation (degrees) */
  _on(az, el, out = 0) {
    const a = az * PI / 180, e = el * PI / 180, d = v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    const n = v3(d.x / this.HR.x, d.y / this.HR.y, d.z / this.HR.z).normalize();
    const p = v3(d.x * this.HR.x, d.y * this.HR.y, d.z * this.HR.z).add(this.HC).addScaledVector(n, out);
    return { p, n };
  }
  _stick(az1, el1, az2, el2, r, m, out) {
    const a = this._on(az1, el1, out).p, b = this._on(az2, el2, out).p;
    const x = bar([a.x, a.y, a.z], [b.x, b.y, b.z], r, m, { sg: 8, cast: false }); x.scale.z = .5; this.head.add(x); return x;
  }

  /* --- outfits and accessories (all hidden until asked for) --- */
  _acc() {
    const A = this.acc = {}, head = this.head, torso = this.torso;
    /* backpack */
    const bp = A.backpack = grp({ to: torso, vis: false });
    rbox(.74, .82, .36, .12, mat(0x0c6a33, { r: .85 }), { p: [0, .5, -.56], to: bp });
    rbox(.52, .34, .12, .05, mat(C.gold, { r: .7 }), { p: [0, .33, -.77], to: bp });
    rbox(.5, .08, .38, .03, mat(C.greenDeep, { r: .8 }), { p: [0, .9, -.56], to: bp });
    cyl(.035, .035, .1, mat(C.ink), { p: [0, .96, -.56], to: bp }, 10);
    [1, -1].forEach(s => torus(.36, .045, mat(C.greenDeep, { r: .85 }), { p: [s * .34, .62, -.06], r: [0, PI / 2, 0], s: [1, 1.12, 1], to: bp }, TAU, 28));
    /* headset (coach / flight director) */
    const hs = A.headset = grp({ to: head, vis: false });
    const dk = mat(0x23262b, { r: .45, m: .3 });
    torus(.5, .034, dk, { p: [0, .46, -.1], s: [1.04, .93, 1], to: hs }, PI, 30);
    [1, -1].forEach(s => { cyl(.135, .135, .1, dk, { p: [s * .53, .43, -.08], r: [0, 0, PI / 2], to: hs }, 20); cyl(.1, .1, .11, mat(C.gold, { r: .4, m: .4 }), { p: [s * .535, .43, -.08], r: [0, 0, PI / 2], to: hs }, 20); });
    hs.add(tube([[.55, .38, -.02], [.56, .2, .26], [.4, .13, .5], [.24, .13, .6]], .016, dk, { n: 20, rs: 6 }));
    sph(.045, dk, { p: [.22, .13, .61], to: hs }, 12, 8);
    /* hard hat (ears poke through) */
    const hh = A.hardhat = grp({ to: head, vis: false });
    const hy = this.hatMat = new THREE.MeshStandardMaterial({ color: 0xffc81a, roughness: .35 });
    hh.add(new THREE.Mesh(new THREE.SphereGeometry(.5, 32, 16, 0, TAU, 0, PI / 2), hy)); hh.children[0].position.set(0, .64, .03); hh.children[0].scale.set(1.04, .62, 1.0); hh.children[0].castShadow = true;
    cyl(.56, .56, .035, hy, { p: [0, .645, .1], s: [1, 1, 1.12], to: hh }, 32);
    rbox(.1, .3, .9, .04, hy, { p: [0, .86, .03], s: [1, .5, 1], to: hh });
    /* hi-vis vest */
    const vest = A.vest = grp({ to: torso, vis: false });
    const vp = [[.5, .0], [.52, .1], [.57, .38], [.63, .68], [.62, .88], [.52, 1.03]];
    lathe(vp, mat(0xff7a1a, { r: .8, side: THREE.DoubleSide }), { n: 30, phi0: .34, phi: TAU - .68, s: [1, 1, .8], to: vest });
    [.18, .5].forEach(y => lathe([[this._rad(vp, y) + .006, y], [this._rad(vp, y + .09) + .006, y + .09]], mat(0xf4f1c8, { r: .3, e: 0xf4f1c8, ei: .25, side: THREE.DoubleSide }), { n: 30, phi0: .34, phi: TAU - .68, s: [1, 1, .8], to: vest, cast: false }));
    /* gym headband */
    const hb = A.headband = grp({ to: head, vis: false });
    torus(.455, .05, mat(0xe03a30, { r: .8 }), { p: [0, .66, .04], r: [PI / 2, 0, 0], s: [1, .88, .9], to: hb });
    /* coach's cap (ears poke through) and a whistle on a lanyard */
    const cp = A.cap = grp({ to: head, vis: false }), capM = mat(0x0e6b34, { r: .75 }), capG = mat(C.gold, { r: .6 });
    cp.add(new THREE.Mesh(new THREE.SphereGeometry(.5, 32, 16, 0, TAU, 0, PI / 2), capM)); cp.children[0].position.set(0, .655, .02); cp.children[0].scale.set(1.03, .56, .98); cp.children[0].castShadow = true;
    cyl(.34, .34, .035, capM, { p: [0, .672, .36], r: [.2, 0, 0], s: [1, 1, .9], to: cp }, 28);
    cyl(.35, .35, .02, capG, { p: [0, .655, .365], r: [.2, 0, 0], s: [1, 1, .9], to: cp, cast: false }, 28);
    sph(.045, capG, { p: [0, .94, .02], to: cp }, 10, 8);
    rbox(.26, .15, .03, .02, mat(0xfff8e6, { r: .8 }), { p: [0, .8, .43], r: [-.5, 0, 0], to: cp, cast: false });
    const wh = A.whistle = grp({ to: torso, vis: false }), whM = mat(0xd7dbe0, { m: .85, r: .25 });
    torus(.33, .014, mat(0xd6312a, { r: .7 }), { p: [0, 1.0, .1], r: [PI / 2 - .5, 0, 0], s: [1, 1.25, 1], to: wh, cast: false }, TAU, 30);
    cyl(.05, .05, .07, whM, { p: [0, .76, .5], r: [0, 0, PI / 2], to: wh }, 14); box(.05, .035, .11, whM, { p: [0, .775, .57], to: wh });
    /* graduation cap */
    const gc = A.gradcap = grp({ p: [0, .86, .0], to: head, vis: false });
    cyl(.27, .3, .16, mat(C.greenDeep, { r: .7 }), { p: [0, .0, 0], to: gc }, 24);
    box(.86, .035, .86, mat(C.greenDeep, { r: .7 }), { p: [0, .1, 0], r: [0, PI / 4, 0], to: gc });
    cyl(.04, .04, .03, mat(C.gold, { r: .4, m: .5 }), { p: [0, .13, 0], to: gc }, 12);
    this.tassel = grp({ p: [0, .125, 0], to: gc });
    this.tassel.add(bar([0, 0, 0], [.4, 0, .16], .012, mat(C.gold, { r: .5 }), { sg: 6 }));
    this.tasselDrop = grp({ p: [.4, 0, .16], to: this.tassel });
    this.tasselDrop.add(bar([0, 0, 0], [0, -.26, 0], .012, mat(C.gold, { r: .5 }), { sg: 6 }));
    cyl(.035, .02, .12, mat(C.gold, { r: .5 }), { p: [0, -.31, 0], to: this.tasselDrop }, 10);
  }
  wear(names = [], hat = 0xffc81a) { for (const k in this.acc) this.acc[k].visible = names.includes(k); this.hatMat.color.set(hat); return this; }
  /* put a held prop in a paw: obj must live in an un-transformed parent. The handle runs along the thumb axis. */
  hold(k, obj) { const a = this.arm[k]; a.grip.getWorldPosition(obj.position); a.wr.getWorldQuaternion(obj.quaternion); return obj; }

  /* c: 0 open paw, 1 fist */
  setCurl(k, c, tc = c) {
    const a = this.arm[k]; if (a.curl === c && a.tc === tc) return; a.curl = c; a.tc = tc;
    a.fingers.forEach(([f1, f2], i) => { f1.rotation.z = -c * (1.42 + i * .04); f2.rotation.z = -c * 1.5; f1.rotation.x = (1 - c) * (i - 1.5) * -.1; });
    a.t1.quaternion.slerpQuaternions(this._th.o1, this._th.f1, tc);
    const w2 = q().slerpQuaternions(this._th.o2, this._th.f2, tc);
    a.t2.quaternion.copy(a.t1.quaternion).invert().multiply(w2);
  }

  /* two-bone IK for one arm. target is in torso space. */
  _reach(k, T, pole, thumb) {
    const a = this.arm[k], s = a.s, S = v3(s * SHX, SHY, 0);
    const d = T.clone().sub(S); let L = d.length(); const n = d.clone().normalize();
    L = clamp(L, .12, UA + FA - .004);
    const x = (UA * UA - FA * FA + L * L) / (2 * L), h = Math.sqrt(Math.max(0, UA * UA - x * x));
    const u = pole.clone().addScaledVector(n, -pole.dot(n)); if (u.lengthSq() < 1e-6) u.set(0, 0, -1); u.normalize();
    const E = S.clone().addScaledVector(n, x).addScaledVector(u, h), W = S.clone().addScaledVector(n, L);
    const q1 = q().setFromUnitVectors(Y_DOWN, E.clone().sub(S).normalize());
    const f = W.clone().sub(E).normalize();
    const qf = q().setFromUnitVectors(Y_DOWN, f);
    a.sh.quaternion.copy(q1);
    a.el.quaternion.copy(q1).invert().multiply(qf);
    /* paw: fingers continue the forearm; the thumb axis is turned as close as it can get to `thumb` */
    const y = f.clone().negate(), z = thumb.clone().addScaledVector(f, -thumb.dot(f));
    if (z.lengthSq() < 1e-6) z.set(0, 0, 1).addScaledVector(f, -f.z); z.normalize();
    const xx = y.clone().cross(z);
    const qh = q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, y, z));
    a.wr.quaternion.copy(qf).invert().multiply(qh);
  }

  /* plant a foot: two-bone IK from the hip to an ankle target ft = [x, y, z, toe-out, knee-out] in root space (cat units; a standing
     ankle is .16 above the floor). The knee points the way the toes do and the foot stays flat. */
  _plant(k, ft) {
    const l = this.leg[k], s = l.s, a = .34, out = ft[3] ?? .3, ko = ft[4] ?? out;
    const d = v3(ft[0] - s * .23, ft[1] - this.pelvis.position.y, ft[2]), L = clamp(d.length(), .12, a * 2 - .002), n = d.normalize();
    const u = v3(s * Math.sin(ko), 0, Math.cos(ko)); u.addScaledVector(n, -u.dot(n)).normalize();
    const hgt = Math.sqrt(Math.max(0, a * a - L * L / 4));
    const td = n.clone().multiplyScalar(L / 2).addScaledVector(u, hgt).normalize(), sd = n.clone().multiplyScalar(L / 2).addScaledVector(u, -hgt).normalize();
    const x = u.clone().cross(n).normalize(), y = td.clone().negate(), z = x.clone().cross(y);
    const qh = q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    const bend = Math.acos(clamp(td.dot(sd), -1, 1));
    l.hip.quaternion.copy(qh); l.knee.rotation.set(bend, 0, 0);
    l.ank.quaternion.copy(qh.multiply(q().setFromAxisAngle(X_AXIS, bend)).invert().multiply(q().setFromAxisAngle(Y_UP, s * out)));
  }

  /* Set the whole pose. Everything is optional.
     p.pos [x,y,z] world, p.face heading (radians, 0 = +Z), p.bob, p.lean [x,y,z], p.head [x,y,z], p.look [x,y],
     p.jaw 0..1, p.mood -1 happy .. 1 determined, p.blink 0..1, p.t seconds (blink, tail, breathing),
     p.legL/legR [swing, knee, ankle, out] or p.footL/footR [x,y,z,toe-out] for a planted foot,
     p.armL/armR { to:[x,y,z], w:true if world space, t:true if torso space (rides with the lean), pole, thumb, curl,
       palm:true if `to` is for the centre of the palm instead of the wrist, now:true to skip the smoothing for this frame } */
  pose(p) {
    const t = p.t || 0, R = this.root, D = this.dyn;
    /* time since the last pose: a normal step (1), the same frame again (0), or a jump such as a cut, a seek or a new scene (-1) */
    const dt = t - D.t; let step = dt > 1e-5 && dt < .13 ? 1 : (Math.abs(dt) <= 1e-5 ? 0 : -1);
    const pos = p.pos || [R.position.x, R.position.y, R.position.z], face = p.face !== undefined ? p.face : R.rotation.y;
    if (step === 1 && Math.hypot(pos[0] - D.pos[0], pos[1] - D.pos[1], pos[2] - D.pos[2]) > .9) step = -1;
    const K = tau => (step === 1 ? 1 - Math.exp(-dt / tau) : step === 0 ? 0 : 1);
    R.position.set(pos[0], pos[1], pos[2]); R.rotation.y = face;
    R.rotation.x = p.pitch || 0; R.rotation.z = p.roll || 0;
    /* squash and stretch, tail and ear follow-through: all driven by how the body is moving */
    const h = pos[1] + (p.bob || 0) * CAT_S;
    if (step === 1) {
      const vyRaw = (h - D.h) / dt, vx = (pos[0] - D.pos[0]) / dt, vz = (pos[2] - D.pos[2]) / dt, cy = Math.cos(face), sy = Math.sin(face);
      let wy = face - D.face; wy = Math.atan2(Math.sin(wy), Math.cos(wy)) / dt;
      const vl = vx * cy - vz * sy, vf = vx * sy + vz * cy;
      if (D.vyRaw < -1.1 && vyRaw - D.vyRaw > .9) D.sv -= Math.min(3.5, -D.vyRaw) * 1.15;   /* landing: the fall stops short, so squash */
      D.vyRaw = vyRaw; D.vy += (vyRaw - D.vy) * K(.04);
      const tgt = clamp(Math.abs(D.vy) * .04, 0, .13), n = Math.max(1, Math.ceil(dt / .008)), hh = dt / n;
      for (let i = 0; i < n; i++) { D.sv += ((tgt - D.sx) * 620 - D.sv * 22) * hh; D.sx += D.sv * hh; }
      D.sx = clamp(D.sx, -.2, .16);
      let az = clamp(-vl * .12 + wy * .05, -.14, .14), ax = clamp(-D.vy * .05 - vf * .02, -.12, .12); const kt = K(.045);
      for (let i = 0; i < 8; i++) { D.tz[i] += (az - D.tz[i]) * kt; D.tx[i] += (ax - D.tx[i]) * kt; az = D.tz[i]; ax = D.tx[i]; }
      D.ear += (clamp(D.vy * .08, -.3, .3) - D.ear) * K(.07);
    } else if (step === -1) { D.sx = D.sv = D.vy = D.vyRaw = D.ear = 0; D.tz.fill(0); D.tx.fill(0); }
    D.t = t; D.h = h; D.face = face; D.pos[0] = pos[0]; D.pos[1] = pos[1]; D.pos[2] = pos[2];
    const sy1 = 1 + D.sx, sxz = 1 / Math.sqrt(sy1), S = CAT_S * (p.scale || 1);
    R.scale.set(S * sxz, S * sy1, S * sxz);
    const breath = Math.sin(t * 2.4) * .006;
    this.pelvis.position.y = HIP_Y + (p.bob || 0);
    const ln = follow(D.lean, D.leanM, p.lean || [0, 0, 0], K(.05));
    this.torso.rotation.set(ln[0], ln[1], ln[2]);
    this.torso.scale.set(1 + breath, 1, 1 + breath * 2);
    const hd = follow(D.head, D.headM, p.head || [0, 0, 0], K(.05));
    this.head.rotation.set(hd[0] + Math.sin(t * 1.7) * .012, hd[1], hd[2]);
    this.ear.forEach(e => { e.rotation.x = -D.ear; });
    /* legs */
    ['L', 'R'].forEach(k => {
      const l = this.leg[k], ft = p['foot' + k];
      if (ft) { this._plant(k, ft); return; }
      const a = p['leg' + k] || [0, 0, 0, 0];
      l.hip.rotation.set(-a[0], 0, l.s * (a[3] || 0));
      l.knee.rotation.set(a[1] || 0, 0, 0);
      l.ank.rotation.set(a[2] || 0, 0, 0);
    });
    /* tail: a slow sway plus the lag from the body's motion, passed down joint by joint */
    const wag = p.wag ?? 1;
    const pack = this.acc.backpack.visible;
    this.tailBase.rotation.x = pack ? 1.25 : 1.75;
    this.tail.forEach((j, i) => { j.rotation.x = (i ? (pack ? (i < 4 ? .02 : .5) : (i < 4 ? .12 : .34)) : 0) + D.tx[i]; j.rotation.z = Math.sin(t * 3.1 - i * .55) * .11 * wag * (i ? 1 : .6) + D.tz[i]; });
    /* face */
    const fc = follow(D.face1, D.face1M, [p.jaw ?? .45, p.mood ?? -.1], K(.055)), jaw = fc[0], mood = fc[1];
    this.cav.scale.y = lerp(.02, .135, jaw); this.cav.position.y = -lerp(0, .06, jaw);
    this.tongue.visible = jaw > .2;
    this.chin.position.y = .15 - jaw * .13;
    /* blink: lids sweep shut and open again; the eyes also make small darting looks so they never go glassy */
    const bp = t % 3.9, auto = bp < .22 ? Math.pow(Math.sin(bp / .22 * PI), .7) : 0, bl = Math.max(p.blink || 0, auto);
    const hs = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, sc = Math.floor(t / 1.15);
    const l0 = p.look || [0, 0], am = p.look ? .5 : 1;
    const lk = follow(D.look, D.lookM, [l0[0] + (hs(sc) - .5) * .26 * am, l0[1] + (hs(sc + 57) - .5) * .14 * am], K(.022));
    const mk = clamp(mood * .5 + .5);
    /* lids: relaxed and open; a smile lifts the lower lid, effort lowers the upper lid a little and knits the brow */
    const lidUp = lerp(-.76, -.6, mk), lidLo = mk < .5 ? lerp(.64, .8, mk * 2) : lerp(.8, .66, mk * 2 - 1);
    this.eye.forEach(e => {
      e.ball.rotation.set(e.tip - lk[1] * .22, -e.toe + lk[0] * .29, 0);
      e.lidU.rotation.set(lerp(lidUp, 1.2, bl), 0, e.s * lerp(0, .15, ss(mk, .5, 1)) * (1 - bl));
      e.lidL.rotation.x = lerp(lidLo, .42, bl);
    });
    const bIn = lerp(37, 31.5, mk), bOut = lerp(34.5, 34.5, mk), bArch = lerp(4.2, 1, mk);
    this.brow.forEach(({ m, s, NS, NR }) => {
      const P = m.geometry.attributes.position, N = m.geometry.attributes.normal;
      const pt = u => this._on(s * lerp(9, 40.5, u), lerp(bIn, bOut, u) + bArch * Math.sin(PI * u), .014);
      for (let i = 0; i <= NS; i++) {
        const u = i / NS, o = pt(u), T = pt(u + .03).p.sub(pt(u - .03).p).normalize(), B = _b.crossVectors(T, o.n).normalize();
        const rad = .027 * Math.pow(Math.sin(PI * lerp(.05, .97, Math.pow(u, .8))), .55);
        for (let j = 0; j < NR; j++) {
          const th = j / NR * TAU, cx = Math.cos(th), sy = Math.sin(th), q = i * NR + j;
          P.setXYZ(q, o.p.x + (B.x * cx + o.n.x * sy * .62) * rad, o.p.y + (B.y * cx + o.n.y * sy * .62) * rad, o.p.z + (B.z * cx + o.n.z * sy * .62) * rad);
          N.setXYZ(q, B.x * cx + o.n.x * sy, B.y * cx + o.n.y * sy, B.z * cx + o.n.z * sy);
        }
      }
      P.needsUpdate = N.needsUpdate = true;
    });
    if (this.acc.gradcap.visible) { this.tasselDrop.rotation.z = Math.sin(t * 3) * .18 + D.tz[2] * 2; this.tasselDrop.rotation.x = Math.cos(t * 2.3) * .12 + D.tx[2] * 2; }
    /* arms: the reach targets are smoothed so a change of gesture flows instead of snapping */
    R.updateWorldMatrix(true, false); R.updateMatrixWorld(true);
    ['L', 'R'].forEach(k => {
      const a = this.arm[k], s = a.s, sp = p['arm' + k] || {}, A = D[k];
      const T = sp.to ? v3(sp.to[0], sp.to[1], sp.to[2]) : v3(s * .76, .80, .06);
      if (sp.w) this.torso.worldToLocal(T);
      else if (!sp.t) { T.y -= this.pelvis.position.y; T.applyQuaternion(this.torso.quaternion.clone().invert()); }
      const pole = sp.pole ? v3(sp.pole[0], sp.pole[1], sp.pole[2]) : v3(s * .5, -.4, -1);
      const th = sp.thumb ? v3(sp.thumb[0], sp.thumb[1], sp.thumb[2]) : v3(-s * .25, .5, 1);
      const ka = K(sp.w ? .02 : .042);
      follow(A.P, A.Pm, [pole.x, pole.y, pole.z], ka); follow(A.H, A.Hm, [th.x, th.y, th.z], ka);
      /* palm: `to` says where the centre of the palm goes, not the wrist. now: be there on this very frame, with no smoothing, for a paw that
         has to stay on something that moves; the filter's memory is kept in step, so the next smoothed gesture carries on at the paw's speed. */
      if (sp.palm) { const w = this.wristFor(k, [T.x, T.y, T.z], A.P, A.H); T.set(w[0], w[1], w[2]); }
      if (sp.now) { const y = [T.x, T.y, T.z], kn = K(.042); for (let i = 0; i < 3; i++) { if (kn > 0) A.Tm[i] = A.T[i] + (y[i] - A.T[i]) / kn; A.T[i] = y[i]; } }
      else follow(A.T, A.Tm, [T.x, T.y, T.z], ka);
      follow(A.c, A.cm, [sp.curl ?? .9, sp.tcurl ?? sp.curl ?? .9], K(.05));
      this._reach(k, T.set(A.T[0], A.T[1], A.T[2]), pole.set(A.P[0], A.P[1], A.P[2]), th.set(A.H[0], A.H[1], A.H[2]));
      this.setCurl(k, A.c[0], A.c[1]);
    });
    R.updateMatrixWorld(true);
    return this;
  }
  /* where the wrist must go (torso space) for the centre of the palm to land on point B, for example to grip a bar */
  wristFor(k, B, pole, thumb) {
    const s = this.arm[k].s, S = v3(s * SHX, SHY, 0), W = v3(B[0], B[1], B[2]), Bv = W.clone(), P = v3(pole[0], pole[1], pole[2]), H = v3(thumb[0], thumb[1], thumb[2]);
    for (let i = 0; i < 6; i++) {
      const d = W.clone().sub(S), L = clamp(d.length(), .12, UA + FA - .004), n = d.normalize();
      const x = (UA * UA - FA * FA + L * L) / (2 * L), h = Math.sqrt(Math.max(0, UA * UA - x * x));
      const u = P.clone().addScaledVector(n, -P.dot(n)).normalize(), E = S.clone().addScaledVector(n, x).addScaledVector(u, h);
      const f = S.clone().addScaledVector(n, L).sub(E).normalize(), z = H.clone().addScaledVector(f, -H.dot(f)).normalize(), xx = f.clone().negate().cross(z);
      W.copy(Bv).addScaledVector(f, -.16).addScaledVector(xx, s * .1);
    }
    return [W.x, W.y, W.z];
  }
  /* world position of a hand's grip point (centre of the palm) */
  gripPos(k) { return this.arm[k].grip.getWorldPosition(v3()); }
}

/* ---------- pose pieces ---------- */
/* walking: ph = phase (radians), amp 0..1.5. Travel per radian of phase (world units) = STRIDE. */
export const STRIDE = .26 * CAT_S;
export function walk(ph, amp = 1, o = {}) {
  const sw = Math.sin(ph) * .56 * amp, swR = -sw;
  const kn = a => (.12 + .95 * Math.pow(Math.max(0, Math.cos(a - .35)), 1.5)) * amp;
  const arm = (s, swing) => ({ to: [s * (.74 + .04 * amp), .84 + .07 * Math.abs(swing) * amp, .06 + .62 * swing], pole: [s * .4, -.2, -1], curl: o.curl ?? .9 });
  return {
    bob: (.035 * Math.cos(2 * ph) - .02) * amp,
    lean: [.06 * amp + (o.fwd || 0), Math.sin(ph) * -.13 * amp, Math.sin(ph) * .035 * amp],
    head: [-.03, Math.sin(ph) * .08 * amp, -Math.sin(ph) * .03 * amp],
    legL: [sw, kn(ph), sw * .25 - kn(ph) * .35, 0], legR: [swR, kn(ph + PI), swR * .25 - kn(ph + PI) * .35, 0],
    armL: arm(1, -sw), armR: arm(-1, sw),
  };
}
export function stand(t = 0) {
  return { bob: Math.sin(t * 2.4) * .008, lean: [Math.sin(t * 1.1) * .012, Math.sin(t * .8) * .02, Math.sin(t * 1.3) * .012], head: [0, 0, 0], legL: [0, 0, 0, .04], legR: [0, 0, 0, .04] };
}
/* blend two poses (numbers and arrays; arm targets too) */
export function mix(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  const o = { ...a, ...b };
  const D = { bob: 0, lean: [0, 0, 0], head: [0, 0, 0], legL: [0, 0, 0, 0], legR: [0, 0, 0, 0], jaw: .45, mood: -.1, face: 0 };
  for (const key of Object.keys(o)) {
    const x = a[key] ?? D[key], y = b[key] ?? D[key];
    if (typeof x === 'number' && typeof y === 'number') o[key] = lerp(x, y, k);
    else if (Array.isArray(x) && Array.isArray(y)) o[key] = x.map((v, i) => lerp(v, y[i] ?? 0, k));
    else if (key === 'armL' || key === 'armR') {
      const s = key === 'armL' ? 1 : -1, da = { to: [s * .76, .80, .06], pole: [s * .5, -.4, -1], thumb: [-s * .25, .5, 1], curl: .9 };
      const A = { ...da, ...(a[key] || {}) }, B = { ...da, ...(b[key] || {}) };
      if (A.w || B.w || !!A.t !== !!B.t) { o[key] = k < .5 ? A : B; continue; }
      o[key] = { to: A.to.map((v, i) => lerp(v, B.to[i], k)), pole: A.pole.map((v, i) => lerp(v, B.pole[i], k)), thumb: A.thumb.map((v, i) => lerp(v, B.thumb[i], k)), curl: lerp(A.curl, B.curl, k), tcurl: lerp(A.tcurl ?? A.curl, B.tcurl ?? B.curl, k), t: A.t };
    }
  }
  return o;
}
/* handy arm poses (cat-local, feet at 0, units before the 0.6 scale) */
export const ARM = {
  hang: s => ({ to: [s * .76, .80, .06] }),
  hip: s => ({ to: [s * .62, .92, .12], pole: [s * 1, -.1, -.8] }),
  wave: (s, t) => ({ to: [s * (1.16 + Math.sin(t * 9) * .2), 2.4 + Math.cos(t * 9) * .04, .1], pole: [s * 1, -.6, -.2], thumb: [-s, .2, 0], curl: 0 }),
  up: (s, k = 1) => ({ to: [s * (.9 + .1 * k), 2.52, .05], pole: [s * 1, -.2, -.5], thumb: [-s, 0, .2], curl: .95 }),
  cheer: (s, t) => ({ to: [s * 1.02, 2.5 + Math.sin(t * 11) * .07, .08], pole: [s * 1, -.3, -.4], thumb: [-s, 0, .2], curl: .95 }),
  point: (s, x, y, z) => ({ to: [x, y, z], pole: [s * .6, -1, -.2], thumb: [0, 1, .2], curl: .9 }),
  thumbsUp: s => ({ to: [s * .78, 1.5, .62], pole: [s * .8, -1, -.2], thumb: [0, 1, 0], curl: 1, tcurl: 0 }),
};

/* walk in a straight line from a to b between t0 and t1; returns a full pose with pos and face */
export function stroll(t, t0, t1, a, b, o = {}) {
  const u = clamp((t - t0) / (t1 - t0)), r = Math.min(.3, .42 / (t1 - t0)), d = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const k = u < r ? u * u / (2 * r) / (1 - r) : u > 1 - r ? 1 - (1 - u) * (1 - u) / (2 * r) / (1 - r) : (u - r / 2) / (1 - r);
  const sm = x => x * x * (3 - 2 * x), ramp = Math.min(sm(clamp((t - t0) / .3)), 1 - sm(clamp((t - (t1 - .3)) / .3)));
  const pos = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  return { ...walk(k * d / STRIDE / (o.stride || 1), (o.amp || 1) * ramp, o), pos, face: Math.atan2(b[0] - a[0], b[2] - a[2]) };
}

/* a joyful jump on the spot that repeats: crouch, push off, hang in the air, land. Spread the result into a pose.
   Returns y (world height to add to pos), bob, legL and legR. o: period (s), h (height), k (0..1 strength). */
export function jump(t, t0, o = {}) {
  const per = o.period || .68, k = o.k ?? 1, g = .36;
  if (t < t0 || k <= 0) return { y: 0, bob: 0, legL: [0, 0, 0, .04], legR: [0, 0, 0, .04], crouch: 0, air: 0 };
  const x = (t - t0) / per, u = x - Math.floor(x);
  let c = 0, a = 0;
  if (u < g) { const q = u / g; c = Math.sin(q * PI); } else { const q = (u - g) / (1 - g); a = 4 * q * (1 - q); }
  c *= k; a *= k;
  const leg = [.6 * c + .22 * a, 1.2 * c + .5 * a, -.6 * c, .08];
  return { y: a * (o.h ?? .3), bob: -.119 * c, legL: leg, legR: leg.slice(), crouch: c, air: a };
}
