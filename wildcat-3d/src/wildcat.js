/* The WU Wildcat in 3D, the course's one shared mascot model. Original art in the spirit of the
   Wilmington University Wildcat: gold bobcat with tall tufted ears, a spiky cheek ruff, green eyes,
   a big grey nose, fangs, and a green knit WU sweater with ribbed collar, cuffs and hem.
   Built facing +Z with feet at y = 0. Sides: 'L' is the cat's left (+X), 'R' its right (-X).

   new Wildcat({ quality: 'hero' | 'film' | 'lite' })
     hero  close-ups and stills (finest mesh, full fur)
     film  full-body animation in a scene (default)
     lite  small on screen, or many cats at once (no guard hairs)
   Other options: sweater, sheen (colours), rib ([base, dark, light] css colours), ribHem (the same for the hem band alone),
   chest (text), chestFg, chestInk, chestSize (letter height for a word other than WU; 230 unless given). */
import { THREE, C, mat, sph, cap, cone, cyl, lathe, torus, rbox, box, grp, ctex, normalTex, v3, clamp, lerp, ss, PI, TAU, FONT_D, tube, bar, follow, bake, mesh } from './kit.js';
import { Sculpt, ell, rcone, squash, both, skin, castIn, gradient } from './sculpt.js';
import { FUR, dress, shells, strands } from './fur.js';
import { HEM, athleteTorso, athleteHips, hemGeo, waistCut, drape, restKnit } from './athlete.js';

export const CAT_S = 0.6;
const HIP_Y = .84, SHX = .69, SHY = .9, UA = .50, FA = .46, GRIP_X = .125, GRIP_Y = .2;
const Y_DOWN = new THREE.Vector3(0, -1, 0), Y_UP = new THREE.Vector3(0, 1, 0);
const _b = new THREE.Vector3(), X_AXIS = new THREE.Vector3(1, 0, 0);
const q = () => new THREE.Quaternion();
const QUALITY = { hero: { h: 1, shell: 1, strand: 1 }, film: { h: 1.3, shell: .62, strand: .5 }, lite: { h: 1.9, shell: .4, strand: 0 } };

/* coat colours, as linear rgb triples for painting */
const lin = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const K = { gold: lin(0xe29004), goldHi: lin(0xea9806), goldDk: lin(0xbc8004), deep: lin(0x965e04), cream: lin(0xefb233), creamHi: lin(0xf6c860), maw: lin(0x242122), ear: lin(0x1a130c), tip: lin(0x3a2409) };
const mixc = (out, c, t) => { out[0] += (c[0] - out[0]) * t; out[1] += (c[1] - out[1]) * t; out[2] += (c[2] - out[2]) * t; };
const setc = (out, c) => { out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; };

/* ---------- textures ---------- */
const TEX = {};
/* stockinette knit, worked out in the shader from each point's place around and along the garment (so it needs no
   seams or texture): columns of little V stitches that catch the light. n = stitches around, rows = rows per unit of length. */
function knitMat(color, sheen, n, rows) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: .9, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(sheen) });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKnit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKnit = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vKnit;
        float knitH(vec2 p) { vec2 c = fract(p); float x = c.x - .5, w = .07 + .19 * c.y;
          float a = abs(x - w), b = abs(x + w), leg = max(exp(-a * a / .011), exp(-b * b / .011));
          return leg * (.3 + .7 * pow(sin(3.14159 * c.y), .6)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 kuv = vec2(atan(vKnit.x, vKnit.z) * ${(n / TAU).toFixed(4)}, vKnit.y * ${rows.toFixed(2)});
        float kh = knitH(kuv), kFade = 1.0 - smoothstep(.14, .42, fwidth(kuv.y));
        diffuseColor.rgb *= mix(1.0, mix(.8, 1.08, kh), kFade);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 kSx = dFdx(-vViewPosition), kSy = dFdy(-vViewPosition), kR1 = cross(kSy, normal), kR2 = cross(normal, kSx);
          float kDet = dot(kSx, kR1); vec2 kd = vec2(dFdx(kh), dFdy(kh)) * (.0032 * kFade);
          normal = normalize(abs(kDet) * normal - sign(kDet) * (kd.x * kR1 + kd.y * kR2)); }`);
  };
  m.customProgramCacheKey = () => 'wcKnit' + n + '_' + rows;
  return m;
}
function ribNormal() {
  return TEX.ribN || (TEX.ribN = normalTex(64, 8, u => Math.pow(.5 + .5 * Math.cos(u * TAU * 4), .7), 5, { repeat: [1, 1] }));
}
function ribTex(c = ['#066a3b', '#034a29', '#0e8850']) {
  return ctex(64, 8, (g, w, h) => {
    g.fillStyle = c[0]; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { g.fillStyle = c[1]; g.fillRect(i * 16 + 5, 0, 6, h); g.fillStyle = c[2]; g.fillRect(i * 16 + 14, 0, 3, h); }
  }, { repeat: [1, 1] });
}
const rep = (t, u, v) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(u, v); c.needsUpdate = true; return c; };

/* the chest letters. WU is drawn as shapes (no font needed); other words use the display font. */
function chestTex(text = 'WU', fg = '#ffffff', ink = '#1d1a16', size = 230) {
  return ctex(1024, 900, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.save(); g.translate(w / 2 + 34, h / 2 + 8); g.transform(1, 0, -.22, 1, 0, 0); g.lineJoin = 'round';
    if (text === 'WU') {
      /* as on the mascot: a slanted W with the U set below and to the right of it, just touching (Knute: not overlapping too much), white with a black edge and shadow */
      const s = 3.85, sx = 5.0, ox = -89 * sx, oy = -73 * s;   /* (wider than tall: the patch is stretched round the chest) */
      const letter = (dx, dy, draw) => {
        const path = new Path2D(), P = (x, y) => [ox + (x + dx) * sx, oy + (y + dy) * s];
        draw(path, P); path.closePath();
        g.save();
        g.translate(10, 9); g.strokeStyle = ink; g.lineWidth = 34; g.stroke(path); g.fillStyle = ink; g.fill(path);      /* drop shadow */
        g.translate(-10, -9); g.lineWidth = 24; g.stroke(path); g.fillStyle = fg; g.fill(path);                           /* edge and face */
        /* a row of stitches just inside the edge, like sewn-on twill letters */
        g.clip(path);
        g.setLineDash([13, 9]); g.lineWidth = 2 * 13 + 24 + 7; g.strokeStyle = 'rgba(30,60,44,.4)'; g.stroke(path);
        g.setLineDash([]); g.lineWidth = 2 * 13 + 24; g.strokeStyle = fg; g.stroke(path);
        g.lineWidth = 24; g.strokeStyle = ink; g.stroke(path);
        g.restore();
      };
      letter(0, 0, (path, P) => [[0, 0], [22, 0], [30, 58], [44, 0], [62, 0], [76, 58], [84, 0], [106, 0], [90, 100], [66, 100], [53, 46], [40, 100], [16, 100]].forEach((p, i) => { const [x, y] = P(p[0], p[1]); if (i) path.lineTo(x, y); else path.moveTo(x, y); }));
      letter(96, 46, (path, P) => {
        path.moveTo(...P(0, 0)); path.lineTo(...P(23, 0)); path.lineTo(...P(23, 64));
        path.bezierCurveTo(...P(23, 84), ...P(59, 84), ...P(59, 64)); path.lineTo(...P(59, 0)); path.lineTo(...P(82, 0)); path.lineTo(...P(82, 66));
        path.bezierCurveTo(...P(82, 112), ...P(0, 112), ...P(0, 66));
      });
    } else {
      let px = size; g.font = `${px}px ${FONT_D}`;
      const mw = g.measureText(text).width; if (mw > 800) { px = Math.floor(px * 800 / mw); g.font = `${px}px ${FONT_D}`; }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = px * .2; g.strokeStyle = ink; g.strokeText(text, 8, 8);
      g.lineWidth = px * .13; g.strokeText(text, 0, 0);
      g.fillStyle = fg; g.fillText(text, 0, 0);
    }
    g.restore();
  });
}

/* eyeball texture, worked out point by point so the iris stays a true circle on the stretched eyeball: a warm white,
   a soft green iris that is lighter low down (where the light pools) and a big, gentle pupil. u = .25 faces forward.
   sx, sy = the eyeball's half width and half height, R = the iris radius, in the same units. */
function eyeTex(sx, sy, R) {
  return TEX.eye || (TEX.eye = ctex(2048, 1024, (g, w, h) => {
    const im = g.createImageData(w, h), d = im.data;
    const st = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
    const hsh = n => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
    const white = [253, 250, 244], shade = [204, 190, 176], pupil = [12, 9, 7];
    const i0 = [214, 244, 152], i1 = [84, 202, 116], i2 = [22, 132, 72], rim = [8, 56, 34];
    const c = [0, 0, 0], k = [0, 0, 0];
    const mixTo = (o, a, b, t) => { o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; o[2] = a[2] + (b[2] - a[2]) * t; };
    for (let j = 0; j < h; j++) {
      const lat = (.5 - (j + .5) / h) * PI, cl = Math.cos(lat), sl = Math.sin(lat);
      for (let i = 0; i < w; i++) {
        const lon = ((i + .5) / w - .25) * TAU, front = Math.cos(lon) * cl;
        mixTo(c, white, shade, clamp(st(.3, 1, 1 - Math.max(front, 0)) * .9 + st(.3, .95, sl) * .34));
        if (front > 0) {
          const x = sx * cl * Math.sin(lon), y = sy * sl, r = Math.hypot(x, y) / R;
          if (r < 1.06) {
            const a = Math.atan2(y, x) / TAU + .5;
            if (r < .64) mixTo(k, i0, i1, st(.5, .64, r)); else mixTo(k, i1, i2, st(.64, .92, r));
            const fib = ((hsh(Math.floor(a * 140)) - .5) * .16 + (hsh(Math.floor(a * 53) + 200) - .5) * .12 + (hsh(Math.floor(a * 17) + 400) - .5) * .07) * st(.54, .7, r) * (1 - st(.84, 1, r));
            const low = st(-.2, .85, -y / R) * .22 - st(.05, .95, y / R) * .24;
            const m = 1 + fib + low; k[0] *= m; k[1] *= m; k[2] *= m;
            mixTo(k, k, rim, st(.8, .99, r) * .82);
            mixTo(k, pupil, k, st(.49, .56, r));
            mixTo(c, k, c, st(.975, 1.045, r));
          }
        }
        const o = (j * w + i) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
  }));
}

/* ---------- the sculpted shapes (head space unless noted) ---------- */
/* cheek ruff: flat spikes of fur. Each: a point on its axis, its direction, its length and its root radius. */
const RUFF = [[.40, .45, -.02, 1, .2, -.2, .46, .16], [.44, .32, 0, 1, -.2, -.2, .58, .185], [.40, .2, .02, .8, -.6, -.12, .56, .175], [.28, .09, .06, .45, -.9, -.02, .44, .155]].map(a => {
  const l = Math.hypot(a[3], a[4], a[5]), d = [a[3] / l, a[4] / l, a[5] / l], p = [a[0], a[1], a[2]];
  return { p, d, base: p.map((v, i) => v - d[i] * a[6] * .3), tip: p.map((v, i) => v + d[i] * a[6] * .62), r: a[7] };
});
function headSculpt() {
  const S = new Sculpt();
  S.add(ell(0, .46, .02, .49, .375, .42));                                   /* cranium: broad and a little flat on top */
  S.add(both(ell(.25, .34, .12, .27, .22, .26)), .12);                       /* broad cheeks */
  S.add(ell(0, .42, .33, .19, .15, .2), .1);                                 /* the wide bridge of the nose */
  S.add(both(ell(.125, .29, .43, .19, .14, .15)), .05);                      /* big whisker pads */
  S.add(both(rcone([.03, .565, .4], [.33, .655, .245], .085, .055)), .07);   /* heavy brow, low in the middle: the mascot's scowl */
  RUFF.forEach(a => S.add(both(squash(rcone(a.base, a.tip, a.r, .016), a.p, [1, 1, .5])), .06));
  S.add(both(ell(.33, .47, .30, .075, .12, .1)), .06);                       /* cheekbone at the outer corner of each eye */
  S.add(both(ell(.18, .375, .385, .13, .045, .06)), .05);                    /* a soft lower lid */
  S.cut(both(ell(.18, .485, .47, .125, .098, .08)), .045);                   /* eye sockets */
  return S.fn();
}
function paintHead(x, y, z, nx, ny, nz, o) {
  const ax = Math.abs(x);
  setc(o, K.gold);
  mixc(o, K.goldDk, ss(z, .1, -.4) * .55 + ss(y, .62, .86) * .2);                        /* shadow gold on the crown and back */
  mixc(o, K.goldHi, ss(z, .0, .3) * .6);                                                 /* the bright official gold on the face */
  mixc(o, K.goldDk, ss(ny, -.1, -.7) * ss(y, .45, .56) * ss(z, .15, .3) * .7);           /* shade under the brow */
  const dm = Math.hypot((ax - .125) / .225, (y - .28) / .16, (z - .45) / .2), wm = 1 - ss(dm, .74, 1.08);
  mixc(o, K.cream, wm);                                                                  /* pale whisker pads */
  /* grooming: sleek on the face, long on the ruff, velvet on the muzzle, the bridge of the nose and round the eyes */
  const rz = ss(ax, .36, .52);
  let len = .7 + rz * .5 + ss(y, .2, .05) * ss(ax, .12, .3) * .2;
  const de = Math.hypot((ax - .18) / .17, (y - .485) / .145) + ss(z, .3, .1) * 2;
  len *= lerp(.08, 1, ss(de, .85, 1.5));
  len *= lerp(.22, 1, 1 - wm);
  len *= lerp(.35, 1, clamp(ss(ax, .07, .2) + ss(y, .58, .68) + ss(z, .36, .2)));
  o[3] = len;
  /* hair flows away from the nose, then down and back; on the ruff it sweeps out along the nearest spike */
  const fx = x, fy = y - .42, fz = z - .62, fl = Math.hypot(fx, fy, fz) || 1;
  let sx = 0, sy = 0, sz = 0, sw = 0;
  RUFF.forEach(a => {
    const bx = a.tip[0] - a.base[0], by = a.tip[1] - a.base[1], bz = a.tip[2] - a.base[2], t = clamp(((ax - a.base[0]) * bx + (y - a.base[1]) * by + (z - a.base[2]) * bz) / (bx * bx + by * by + bz * bz));
    const d = Math.hypot(ax - a.base[0] - bx * t, y - a.base[1] - by * t, z - a.base[2] - bz * t), w = Math.exp(-d * d / .012);
    sx += a.d[0] * w; sy += a.d[1] * w; sz += a.d[2] * w; sw += w;
  });
  sw = sw || 1;
  o[4] = lerp(fx / fl, Math.sign(x) * sx / sw, rz); o[5] = lerp(fy / fl - .45, sy / sw - .12, rz); o[6] = lerp(fz / fl - .3, sz / sw - .1, rz);
}
function earSculpt() {
  const S = new Sculpt();
  S.add(squash(rcone([0, -.26, 0], [0, .47, -.03], .25, .012), [0, 0, 0], [1, 1, .5]));
  S.cut(ell(0, .0, .15, .145, .3, .095), .035);
  return S.fn();
}
function paintEar(x, y, z, nx, ny, nz, o) {
  const rr = Math.hypot(x / .165, y / .33), inner = ss(nz, .1, .5) * (1 - ss(rr, .72, 1.0));
  setc(o, K.gold); mixc(o, K.goldDk, ss(nz, .2, -.6) * .5);
  mixc(o, K.ear, inner);                                                  /* black inside, as on the mascot */
  mixc(o, K.creamHi, ss(nz, .1, .5) * ss(rr, .82, 1.0) * (1 - ss(y, .12, .24)) * .6);   /* pale hair along the inner edge */
  o[3] = lerp(.8, .2, inner) * (1 + ss(y, .36, .46) * 1.1);                /* a small tuft at the tip */
  o[4] = 0; o[5] = 1; o[6] = -.15;
}
function jawSculpt() {
  const S = new Sculpt();
  S.add(ell(0, 0, 0, .235, .1, .17));
  S.add(ell(0, -.02, .1, .15, .09, .09), .06);
  S.cut(ell(0, .1, -.01, .19, .1, .125), .025);                               /* hollow, so the open mouth is a dark bowl */
  return S.fn();
}
function paintJaw(x, y, z, nx, ny, nz, o) {
  const inn = ss(ny, .15, .6) * (1 - ss(Math.hypot(x / .225, z / .16), .8, .97));
  setc(o, K.goldHi); mixc(o, K.goldDk, ss(ny, -.2, -.9) * .5); mixc(o, K.maw, inn);
  o[3] = lerp(.45, 1, ss(z, .06, -.08)) * (1 - inn) * (1 - ss(ny, .5, .9) * .6); o[4] = 0; o[5] = -1; o[6] = -.5;
}
function noseSculpt() {
  const S = new Sculpt();
  S.add(ell(0, .418, .545, .172, .06, .08));
  S.add(ell(0, .365, .565, .085, .068, .07), .045);
  S.cut(both(ell(.06, .372, .64, .027, .02, .036)), .014);
  S.cut(ell(0, .315, .635, .01, .035, .025), .012);
  return S.fn();
}
/* a paw's palm (hand space: fingers point down -Y, the palm faces -X, the thumb is on +Z) */
function palmSculpt() {
  const S = new Sculpt();
  S.add(ell(0, -.115, 0, .116, .15, .166));
  S.add(ell(-.012, -.07, .125, .078, .09, .075), .05);
  [.118, .04, -.04, -.118].forEach(zz => S.add(ell(.03, -.2, zz, .06, .06, .05), .03));   /* knuckles */
  return S.fn();
}
function footSculpt() {
  const S = new Sculpt();
  S.add(ell(0, -.045, .12, .2, .118, .3));
  [-.115, 0, .115].forEach(dx => S.add(ell(dx, -.072, .365 - Math.abs(dx) * .35, .078, .062, .09), .035));
  S.cut(ell(0, -.24, .2, .4, .08, .5), .02);        /* a flat sole */
  return S.fn();
}

export class Wildcat {
  constructor(o = {}) {
    const Q = this.Q = QUALITY[o.quality] || QUALITY.film;
    this.furs = [];
    this.stats = { strands: 0, tris: 0 };
    /* skin under the fur: the coat colour, a touch darker, so thin spots never show bare plastic */
    const fur = this.fur = new THREE.MeshPhysicalMaterial({ color: 0xd9d9d9, vertexColors: true, roughness: .8, sheen: .6, sheenRoughness: .45, sheenColor: new THREE.Color(0xffc45a) });
    /* state for follow-through: smoothed arm targets, squash and stretch, tail and ear lag */
    const z3 = () => [0, 0, 0];
    this.dyn = { t: -1e9, pos: z3(), face: 0, h: 0, vy: 0, vyRaw: 0, sx: 0, sv: 0, tz: new Array(8).fill(0), tx: new Array(8).fill(0), ear: 0,
      lean: z3(), leanM: z3(), head: z3(), headM: z3(), look: [0, 0], lookM: [0, 0], face1: [.45, -.1], face1M: [.45, -.1],
      L: { T: z3(), Tm: z3(), P: z3(), Pm: z3(), H: z3(), Hm: z3(), c: [.9, .9], cm: [.9, .9] }, R: { T: z3(), Tm: z3(), P: z3(), Pm: z3(), H: z3(), Hm: z3(), c: [.9, .9], cm: [.9, .9] } };
    const swCol = o.sweater ?? 0x067a45, swSheen = o.sheen ?? 0x3fae78;
const knitBody = knitMat(swCol, swSheen, 92, 23), knitArm = knitMat(swCol, swSheen, 34, 23);
    const ribMap = ribTex(o.rib), ribHem = o.ribHem ? ribTex(o.ribHem) : ribMap, rib = (n, map = ribMap) => new THREE.MeshPhysicalMaterial({ map: rep(map, n / 4, 1), normalMap: rep(ribNormal(), n / 4, 1), normalScale: new THREE.Vector2(1.6, 1.6), roughness: .93, sheen: .8, sheenRoughness: .5, sheenColor: new THREE.Color(swSheen) });
    const ink = mat(C.ink, { r: .6 }), claw = mat(0xfff3d6, { r: .28, phys: { clearcoat: .6, clearcoatRoughness: .2 } }), pad = mat(0x4a332d, { r: .55 });
    this.m = { fur, ink, claw, pad };

    const root = this.root = new THREE.Group(); root.scale.setScalar(CAT_S);
    const pelvis = this.pelvis = grp({ p: [0, HIP_Y, 0], to: root });
    const torso = this.torso = grp({ to: pelvis });

    /* --- sweater body: one soft shape from hem to collar, with the shoulders blended in.
       build: 'athlete' (the banner's and the film's Wildcat, see athlete.js): a V-shaped torso in a sweater that stops at the waist like a
       shirt and rides up over a raised leg, with gold fur hips below it --- */
    const athlete = this.athlete = o.build === 'athlete', layers = [];
    const torsoF = this.torsoF = athlete ? athleteTorso() : new Sculpt().add(ell(0, .34, 0, .5, .58, .4)).add(ell(0, .76, 0, .66, .4, .47), .14).add(both(ell(.25, .76, .27, .27, .2, .2)), .12)
      .add(both(ell(.65, .92, 0, .275, .25, .265)), .14).add(ell(0, 1.02, -.02, .44, .17, .31), .12).cut((x, y, z) => y + .1).fn();
    if (athlete) {
      knitBody.side = THREE.DoubleSide; restKnit(knitBody);
      layers.push([mesh(waistCut(torsoF, .014 * Q.h), knitBody, { to: torso }), 0], [mesh(hemGeo(torsoF), rib(104, ribHem), { to: torso }), .02]);
    } else {
      mesh(skin(torsoF, [-1, -.16, -.6], [1, 1.26, .6], .014 * Q.h), knitBody, { to: torso });
      lathe([[.38, -.13], [.47, -.12], [.495, -.02], [.49, .07], [.47, .09]], rib(104, ribHem), { s: [1, 1, .8], n: 96, to: torso });
    }
    /* a thick rolled collar */
    mesh(new THREE.TorusGeometry(.3, .092, 20, 72), rib(72), { p: [0, 1.15, .0], r: [PI / 2, 0, 0], s: [1, .92, .8], to: torso });
    /* the chest letters, laid onto the curve of the sweater */
    const patch = this._patch(torsoF, [-.62, .62], athlete ? [.39, .93] : [.37, .91], .014, new THREE.MeshStandardMaterial({ map: chestTex(o.chest, o.chestFg, o.chestInk, o.chestSize), transparent: true, alphaTest: .5, roughness: .7 }));
    torso.add(patch); layers.push([patch, .014]);

    /* --- legs --- */
    this.leg = {};
    const gold = (x, y, z, nx, ny, nz, p) => { setc(p, K.gold); mixc(p, K.goldDk, ss(nz, .2, -.8) * .3); };
    const footGeo = skin(footSculpt(), [-.3, -.2, -.24], [.3, .12, .52], .012 * Q.h, (x, y, z, nx, ny, nz, p) => { setc(p, K.gold); mixc(p, K.cream, ss(z, .26, .44) * .55); p[3] = lerp(1, .5, ss(z, .2, .4)) * (1 - ss(ny, -.5, -.9)); p[4] = 0; p[5] = -.3; p[6] = 1; });
    [['L', 1], ['R', -1]].forEach(([k, s]) => {
      const hip = grp({ p: [s * .23, 0, 0], to: pelvis });
      this._coat(cap(.205, .34, fur, { p: [0, -.17, 0], to: hip }), { len: .04, paint: gold, hairs: { density: 9000, len: .06, width: .0026, lean: .7, tipUp: .15 } });
      const knee = grp({ p: [0, -.34, 0], to: hip });
      this._coat(cap(.19, .3, fur, { p: [0, -.17, 0], to: knee }), { len: .04, paint: gold, hairs: { density: 9000, len: .06, width: .0026, lean: .7, tipUp: .15 } });
      const ank = grp({ p: [0, -.34, 0], to: knee });
      this._coat(mesh(footGeo, fur, { p: [s * .03, 0, 0], to: ank }), { len: .028, hairs: { density: 10000, len: .048, width: .0026, lean: .7, tipUp: .15 } });
      [-.115, 0, .115].forEach(dx => {
        tube([[s * .03 + dx, -.075, .43 - Math.abs(dx) * .35], [s * .03 + dx, -.085, .475 - Math.abs(dx) * .35], [s * .03 + dx, -.115, .505 - Math.abs(dx) * .35]], u => .024 * (1 - u * .9), claw, { n: 8, rs: 8, to: ank });
      });
      this.leg[k] = { hip, knee, ank, s };
    });
    if (athlete) {
      /* gold fur hips below the hem, combed down like his legs; no fur where they go up inside the sweater */
      const hips = this.hips = mesh(skin(athleteHips(), [-.6, -.34, -.5], [.6, .26, .45], .014 * Q.h), fur, { to: torso });
      this._coat(hips, { len: .04, paint: (x, y, z, nx, ny, nz, p) => { gold(x, y, z, nx, ny, nz, p); p[3] = 1 - ss(y, HEM[0] - .01, HEM[0] + .05); }, hairs: { density: 9000, len: .06, width: .0026, lean: .7, tipUp: .15 } });
      this.drape = drape(this, layers);     /* pose() calls it: the hem rides up over a raised thigh instead of the thigh coming through the knit */
    }

    /* --- tail: gold with a dark tip --- */
    this.tail = [];
    let par = this.tailBase = grp({ p: [0, .02, -.3], r: [1.75, 0, 0], to: pelvis });
    for (let i = 0; i < 8; i++) {
      const j = grp({ p: [0, i ? -.15 : 0, 0], to: par }), dk = clamp((i - 5.2) / 2);
      this._coat(cap(.082 - i * .002, .15, fur, { p: [0, -.075, 0], to: j }), { len: .04, paint: (x, y, z, nx, ny, nz, p) => { setc(p, K.gold); mixc(p, K.tip, clamp(dk + (-y - .075) * 3 * (i >= 5 ? 1 : 0)) * .9); }, hairs: { density: 9000, len: .065, width: .0026, lean: .7, tipUp: .15 } });
      this.tail.push(j); par = j;
    }
    this._coat(sph(.095, fur, { p: [0, -.16, 0], to: par }, 20, 14), { len: .055, paint: (x, y, z, nx, ny, nz, p) => { setc(p, K.tip); p[3] = 1.2; }, hairs: { density: 9000, len: .09, width: .0026 } });

    /* --- arms: shoulder, elbow, wrist, paw --- */
    this.arm = {};
    const palmGeo = skin(palmSculpt(), [-.2, -.32, -.24], [.2, .08, .26], .0095 * Q.h, (x, y, z, nx, ny, nz, p) => { setc(p, K.gold); mixc(p, K.goldHi, ss(nx, .2, .9) * .3); p[3] = lerp(1, .15, ss(nx, -.55, -.9)); p[4] = 0; p[5] = -1; p[6] = 0; });
    const paw = (x, y, z, nx, ny, nz, p) => { setc(p, K.gold); mixc(p, K.goldHi, .25); mixc(p, K.deep, ss(Math.abs(nz), .55, .96) * .6); p[3] = lerp(1, .2, ss(nx, -.5, -.9)) * lerp(1, .5, ss(Math.abs(nz), .5, .9)); };
    [['L', 1], ['R', -1]].forEach(([k, s]) => {
      const sh = grp({ p: [s * SHX, SHY, 0], to: torso });
      sph(.265, knitArm, { to: sh }, 36, 24);
      cap(.225, UA, knitArm, { p: [0, -UA / 2, 0], to: sh });
      const el = grp({ p: [0, -UA, 0], to: sh });
      sph(.215, knitArm, { to: el }, 30, 20);
      cap(.212, FA - .2, knitArm, { p: [0, -(FA - .2) / 2 - .02, 0], to: el });
      cyl(.222, .2, .17, rib(48), { p: [0, -FA + .1, 0], to: el }, 48);
      const wr = grp({ p: [0, -FA, 0], to: el });
      const grip = grp({ p: [-s * GRIP_X, -GRIP_Y, 0], to: wr });
      const hand = grp({ s: [s * 1.42, 1.42, 1.42], to: wr });
      this._coat(mesh(palmGeo, fur, { to: hand }), { len: .011, cell: .009, hairs: { density: 14000, len: .013, width: .002 } });
      sph(1, pad, { p: [-.098, -.118, -.005], s: [.03, .075, .085], to: hand, cast: false }, 18, 12);
      const fingers = [], claws = [];
      [.118, .04, -.04, -.118].forEach((z, i) => {
        const len = i === 1 || i === 2 ? .075 : .062;
        const f1 = grp({ p: [-.012, -.215, z], to: hand });
        this._coat(cap(.05, len, fur, { p: [0, -len / 2 - .01, 0], to: f1 }, 6, 16), { len: .011, cell: .009, paint: paw, hairs: { density: 14000, len: .011, width: .002 } });
        const f2 = grp({ p: [0, -len - .04, 0], to: f1 });
        this._coat(cap(.046, .05, fur, { p: [0, -.035, 0], to: f2 }, 6, 16), { len: .01, cell: .009, paint: paw, hairs: { density: 14000, len: .01, width: .002 } });
        sph(1, pad, { p: [-.036, -.05, 0], s: [.018, .034, .03], to: f2, cast: false }, 12, 8);
        /* each claw hangs from a pivot at its root, so it can slide out (pose({ claws: 1 })) */
        const cr = grp({ p: [.004, -.07, 0], to: f2 }); claws.push(cr);
        tube([[0, 0, 0], [-.004, -.045, 0], [-.026, -.082, 0]], u => .023 * (1 - u * .92), claw, { n: 8, rs: 8, to: cr });
        fingers.push([f1, f2]);
      });
      const t1 = grp({ p: [-.025, -.075, .15], to: hand });
      this._coat(cap(.056, .07, fur, { p: [0, -.045, 0], to: t1 }, 6, 16), { len: .011, cell: .009, paint: paw, hairs: { density: 14000, len: .011, width: .002 } });
      const t2 = grp({ p: [0, -.105, 0], to: t1 });
      this._coat(cap(.05, .045, fur, { p: [0, -.03, 0], to: t2 }, 6, 16), { len: .01, cell: .009, paint: paw, hairs: { density: 14000, len: .013, width: .002 } });
      const tc = grp({ p: [.004, -.065, 0], to: t2 }); claws.push(tc);
      tube([[0, 0, 0], [-.004, -.04, 0], [-.024, -.075, 0]], u => .023 * (1 - u * .92), claw, { n: 8, rs: 8, to: tc });
      this.arm[k] = { sh, el, wr, hand, grip, fingers, t1, t2, s, claws };
    });
    /* thumb directions (hand space): open paw, and wrapped over the curled fingers for a fist */
    const dir = (x, y, z) => v3(x, y, z).normalize();
    this._th = {
      o1: q().setFromUnitVectors(Y_DOWN, dir(-.08, -.45, .9)), o2: q().setFromUnitVectors(Y_DOWN, dir(-.12, -.7, .7)),
      f1: q().setFromUnitVectors(Y_DOWN, dir(-.75, -.6, .25)), f2: q().setFromUnitVectors(Y_DOWN, dir(-.6, -.45, -.65)),
    };

    /* --- head --- */
    const head = this.head = grp({ p: [0, 1.17, .02], to: torso });
    this.HC = [0, .44, .05];
    const headF = this.headF = headSculpt();
    const skull = mesh(skin(headF, [-1.02, -.1, -.52], [1.02, .98, .62], .0092 * Q.h, paintHead), fur, { to: head });
    this._coat(skull, { len: .034, cell: .0085, hairs: { density: 16000, len: .054, width: .0022, clump: .05, clumpK: .6, lean: .8, tipUp: .12, segs: 4 } });
    /* ears: big and pointed, black inside, as on the mascot */
    this.ears = grp({ to: head }); this.ear = [];
    const earGeo = skin(earSculpt(), [-.32, -.52, -.2], [.32, .56, .2], .008 * Q.h, paintEar);
    [1, -1].forEach(s => {
      const e = grp({ p: [s * .33, .74, -.02], r: [-.06, 0, -s * .5], to: this.ears }); this.ear.push(e);
      this._coat(mesh(earGeo, fur, { p: [0, .0, 0], r: [0, s * .28, 0], to: e }), { len: .024, cell: .0085, hairs: { density: 15000, len: .052, width: .0022, clump: .04, lean: .7, tipUp: .15 } });
    });
    /* eyes: small, green and glossy. The eyeballs are toed in a little so both look the same way; the lids are fur-gold
       and the upper one carries the mascot's heavy dark line. Mood opens them (friendly) or narrows them (the scowl). */
    this.eye = [];
    const EX = .1, EY = .09, EZ = .07;
    const eyeM = new THREE.MeshPhysicalMaterial({ map: eyeTex(EX, EY, .056), roughness: .12, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.5 });
    const lidM = this.lidM = new THREE.MeshPhysicalMaterial({ color: 0xe0920a, roughness: .8, sheen: 1, sheenRoughness: .45, sheenColor: new THREE.Color(0xffc45a), side: THREE.DoubleSide });
    const lash = mat(0x17100a, { r: .7 }), lashLo = mat(0x8a5a1c, { r: .8 }), shine = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(1.7) });
    const ballG = new THREE.SphereGeometry(1, 56, 36), lidGU = new THREE.SphereGeometry(1.07, 40, 18, 0, TAU, 0, PI / 2), lidGL = new THREE.SphereGeometry(1.055, 40, 18, 0, TAU, PI / 2, PI / 2);
    /* the upper lid carries the mascot's heavy dark line along its edge */
    const lidPaint = (x, y, z, nx, ny, nz, p) => { setc(p, K.gold); mixc(p, K.ear, ss(y, .36, .24) * ss(y, -.02, .02) * ss(z, -.2, .2)); p[3] = .5; p[4] = 0; p[5] = -.4; p[6] = 0; };
    [1, -1].forEach(s => {
      const g = grp({ p: [s * .18, .487, .352], to: head });
      const nf = v3(s * .21, .04, 1).normalize();
      const ax = v3(0, 1, 0).cross(nf).normalize();   /* (lookAt would aim in world space, and the head is not at the origin) */
      g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax, nf.clone().cross(ax), nf)); g.rotateZ(-s * .07);
      const toe = Math.atan2(nf.x, nf.z) * .5, tip = Math.asin(nf.y) * .8;
      const E = grp({ s: [EX, EY, EZ], to: g });
      const ball = grp({ to: E }); const bm = new THREE.Mesh(ballG, eyeM); ball.add(bm);
      const lidU = grp({ to: E }), lidL = grp({ to: E }); lidU.rotation.order = 'ZXY';
      [[lidU, lidGU], [lidL, lidGL]].forEach(([l, geo]) => { const m = new THREE.Mesh(geo.clone(), lidM); m.castShadow = false; l.add(m); dress(m.geometry, lidPaint); this.furs.push(shells(m, .1, .11, Math.round(8 * Math.max(.6, Q.shell)), { root: .7 })); });
      torus(1.09, .125, lash, { r: [PI / 2, 0, 0], to: lidU, cast: false }, PI, 36);   /* a thin lash line along the front of the upper lid */
      torus(1.058, .026, lashLo, { r: [PI / 2, 0, 0], to: lidL, cast: false }, PI, 36);
      sph(.2, shine, { p: [-.25, .29, .78], to: E, cast: false }, 16, 12);
      sph(.075, shine, { p: [.27, -.27, .87], to: E, cast: false }, 10, 8);
      this.eye.push({ g, ball, lidU, lidL, s, toe, tip });
    });
    /* brows: dark strokes that sit high and arched when friendly and drop into a V for the mascot's scowl; each is a small tube whose points move with the mood, so they can lift, settle or knit */
    this.brow = [];
    const browM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: .85, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(0xe0b050), side: THREE.DoubleSide });
    const browCol = lin(0x2c1c0a);
    [1, -1].forEach(s => {
      const NS = 14, NR = 8, geo = new THREE.BufferGeometry(), n = (NS + 1) * NR, idx = [];
      for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * NR + j, b = i * NR + (j + 1) % NR; idx.push(a, a + NR, b, b, a + NR, b + NR); }
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setIndex(idx);
      dress(geo, (x, y, z, nx, ny, nz, p) => { setc(p, browCol); p[4] = p[5] = p[6] = 0; });
      const m = new THREE.Mesh(geo, browM); m.castShadow = false; m.frustumCulled = false; head.add(m);
      const sm = shells(m, .018, .0085, Math.round(8 * Math.max(.6, Q.shell)), { root: .7, comb: 0 }); sm.frustumCulled = false; this.furs.push(sm);
      this.brow.push({ m, s, NS, NR });
    });
    this._browMk = null;
    /* nose: broad, dark and a little glossy, with nostrils */
    const noseM = new THREE.MeshPhysicalMaterial({ color: C.nose, roughness: .38, clearcoat: .5, clearcoatRoughness: .3 });
    mesh(skin(noseSculpt(), [-.2, .27, .44], [.2, .5, .68], .005 * Q.h), noseM, { to: head }); this.m.nose = noseM;
    /* whisker dots and whiskers */
    const dotM = mat(0x6b4a12, { r: .7 }), whM = mat(0x33302c, { r: .45 });
    [1, -1].forEach(s => {
      [[.13, .335, .545], [.185, .325, .52], [.235, .31, .485], [.115, .29, .56], [.17, .28, .54], [.225, .265, .505], [.14, .245, .545], [.195, .235, .52]].forEach(d => {
        const o = this._hit(s * d[0], d[1], d[2]); sph(.0095, dotM, { p: [o.p.x, o.p.y, o.p.z], to: head, cast: false }, 8, 6);
      });
      [[.33, .035, .1], [.29, -.004, .04], [.25, -.045, -.02]].forEach((w, i) => {
        const h = this._hit(s * .225, w[0], .47), a = h.p.addScaledVector(h.n, -.02), L = .66 - i * .03;
        tube([[a.x, a.y, a.z], [a.x + s * L * .5, a.y + w[1] * 2 + .02, a.z - .01], [a.x + s * L, a.y + w[1] * 3.2 - .03 + w[2] * .3, a.z - .1]], u => .0048 * (1 - u * .8), whM, { n: 20, rs: 6, to: head, cast: false });
      });
    });
    /* lips: a dark cat smile under the whisker pads, and the groove under the nose */
    const lipM = mat(0x2c1a10, { r: .6 });
    [1, -1].forEach(s => {
      const pts = []; for (let i = 0; i <= 9; i++) { const a = i / 9, x = s * (.006 + .25 * a), y = .2 - .05 * Math.sin(PI * a * .9) + .095 * Math.pow(a, 2.2), f = this._front(x, y); pts.push([f.x, f.y, f.z + .002]); }
      tube(pts, u => .0085 * Math.pow(Math.sin(PI * lerp(.12, .97, u)), .6), lipM, { n: 28, rs: 8, to: head, cast: false });
    });
    tube([0, 1, 2, 3].map(i => { const f = this._front(0, lerp(.3, .205, i / 3)); return [0, f.y, f.z + .002]; }), .006, lipM, { n: 10, rs: 8, to: head, cast: false });
    /* mouth: closed, the fang tips show; open, it is the mascot's full roar with a dark mouth and four fangs. The jaw swings on a hinge. */
    const tooth = mat(0xfffdf6, { r: .22, phys: { clearcoat: .7, clearcoatRoughness: .15 } });
    this.mouth = grp({ p: [0, .215, .42], to: head });
    this.cav = sph(1, new THREE.MeshStandardMaterial({ color: 0x242122, roughness: .8, side: THREE.BackSide }), { p: [0, 0, -.03], s: [.215, .1, .145], to: this.mouth, cast: false, recv: false }, 28, 18);
    this.fangs = [1, -1].map(s => tube([[s * .135, .08, .09], [s * .139, 0, .108], [s * .128, -.14, .104]], u => .05 * (1 - u * .93), tooth, { n: 10, rs: 10, to: this.mouth, cast: false }));
    [-.066, -.022, .022, .066].forEach(x => rbox(.04, .04, .022, .009, tooth, { p: [x, -.035, .072 - Math.abs(x) * .25], to: this.mouth, cast: false }));
    this.chin = grp({ p: [0, .2, .12], to: head });
    const jawIn = grp({ p: [0, -.05, .22], to: this.chin });
    this._coat(mesh(skin(jawSculpt(), [-.26, -.14, -.2], [.26, .14, .22], .0085 * Q.h, paintJaw), fur, { to: jawIn }), { len: .024, cell: .0085, hairs: { density: 14000, len: .045, width: .0022 } });
    this.tongue = mesh(skin(new Sculpt().add(ell(0, .045, .05, .105, .034, .09)).cut(ell(0, .105, .08, .012, .04, .1), .02).fn(), [-.13, -.01, -.06], [.13, .1, .16], .006 * Q.h), mat(0x9c4452, { r: .42, phys: { clearcoat: .35, clearcoatRoughness: .4 } }), { to: jawIn, cast: false });
    /* the floor of the mouth and the throat: a dark lining that rides with the jaw, so an open mouth never shows the sweater behind it */
    this.throat = sph(1, new THREE.MeshStandardMaterial({ color: 0x1e1b1c, roughness: .85 }), { p: [0, .05, -.06], s: [.17, .075, .1], to: jawIn, cast: false, recv: false }, 24, 14);
    [1, -1].forEach(s => tube([[s * .098, .05, .112], [s * .098, .1, .122], [s * .093, .165, .116]], u => .03 * (1 - u * .92), tooth, { n: 8, rs: 8, to: jawIn, cast: false }));
    [-.033, 0, .033].forEach(x => rbox(.026, .022, .018, .007, tooth, { p: [x, .08, .128 - Math.abs(x) * .2], to: jawIn, cast: false }));
    head.scale.setScalar(1.12);

    this._acc();
    this.setCurl('L', .9); this.setCurl('R', .9);
    this.pose({});
    this.root.traverse(x => { if (x.isMesh && x.geometry.index) this.stats.tris += x.geometry.index.count / 3 * (x.geometry.instanceCount || 1); });
  }

  /* fur for a mesh: undercoat shells plus, when the quality allows, guard hairs.
     o: len (undercoat length), cell (spacing), paint (coat data for plain shapes), hairs { density, len, width, clump } */
  _coat(base, o) {
    bake(base); dress(base.geometry, o.paint);
    const Q = this.Q, n = clamp(Math.round(o.len / .0034 * Q.shell), 4, 20);
    this.furs.push(shells(base, o.len, o.cell ?? .01, n, {}));
    if (o.hairs && Q.strand > 0) {
      const sm = strands(base, { ...o.hairs, density: o.hairs.density * Q.strand, width: (o.hairs.width ?? .0026) * (Q.strand < 1 ? 1.4 : 1), seed: this.furs.length * 13 + 5 });
      this.furs.push(sm); this.stats.strands += sm.userData.strands;
    }
    return base;
  }
  /* a decal curved onto a sculpted body: phi = angle range around the body's axis (0 = front), ys = height range */
  _patch(f, phi, ys, lift, m) {
    const nu = 36, nv = 16, pos = [], nor = [], uv = [], idx = [], g = [0, 0, 0];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = lerp(phi[0], phi[1], i / nu), y = lerp(ys[0], ys[1], j / nv), d = [Math.sin(a), 0, Math.cos(a)], t = castIn(f, [0, y, 0], d, 1.4);
      gradient(f, d[0] * t, y, d[2] * t, .008, g);
      pos.push(d[0] * t + g[0] * lift, y + g[1] * lift, d[2] * t + g[2] * lift); nor.push(g[0], g[1], g[2]); uv.push(i / nu, j / nv);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const x = mesh(geo, m, { cast: false }); x.renderOrder = 1; return x;
  }
  /* how much fur to draw: k = 1 full length up close, 0 none when the Wildcat is small on screen (hairs would only flicker) */
  /* brighten, dim or tint the whole coat for a scene's lighting: a number, or [r, g, b] (1 = as sculpted).
     A dark set needs a lift for the fur to read as the official gold. */
  coatGain(k) {
    const g = FUR.gain.value; if (Array.isArray(k)) g.setRGB(k[0], k[1], k[2]); else g.setRGB(k, k, k);
    this.fur.color.set(0xd9d9d9).multiply(g); this.lidM.color.set(0xe0920a).multiply(g); return this;
  }
  furLod(k) { FUR.lod.value = k; const on = k > .02; if (this.furs[0].visible !== on) this.furs.forEach(m => { m.visible = on; }); }
  /* radius of the sweater profile at height y */
  _rad(prof, y) { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const a = prof[i - 1], b = prof[i]; return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1)); } return 0; }
  /* point and normal on the sculpted head in the direction of azimuth/elevation (degrees) from its centre */
  _on(az, el, out = 0) {
    const a = az * PI / 180, e = el * PI / 180, d = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], c = this.HC;
    const t = castIn(this.headF, c, d, 1.2), g = gradient(this.headF, c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t, .006, [0, 0, 0]);
    const n = v3(g[0], g[1], g[2]);
    return { p: v3(c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t).addScaledVector(n, out), n };
  }
  /* the point on the front of the head at a given x and y (looking straight back from in front of the face) */
  _front(x, y) { let z = .8; for (let i = 0; i < 60; i++) { const d = this.headF(x, y, z); if (d < 1e-4) break; z -= d * .8; } return v3(x, y, z); }
  /* the point on the head's surface nearest to a point just outside it */
  _hit(x, y, z) {
    const g = [0, 0, 0];
    for (let i = 0; i < 6; i++) { const d = this.headF(x, y, z); gradient(this.headF, x, y, z, .006, g); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; }
    gradient(this.headF, x, y, z, .006, g);
    return { p: v3(x, y, z), n: v3(g[0], g[1], g[2]) };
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
    /* shoulder straps that lie on the sweater. Each is a loop round the shoulder that keeps to one tilted plane, like the armhole of a waistcoat:
       out of the top of the pack, over the shoulder beside the collar, straight down the front of the chest and away under the arm, then round
       his side to the foot of the pack. From the front that is one straight band that tucks behind the arm, with no turn in it (a strap that
       ran down the chest and turned a corner there looked like braces; Knute, Dec 17 2026: "his backpack straps look off") */
    const strapM = mat(C.greenDeep, { r: .85 }), buckleM = mat(C.gold, { r: .45, m: .5 }), tf = this.torsoF, gN = [0, 0, 0];
    const LOOP = this.athlete ? [.5, 1.1, .68, .55] : [.45, 1.08, .6, .55];      /* the plane of the loop, seen from the front: it crosses the shoulder at [x, y] and passes under the arm at [x, y] */
    [1, -1].forEach(s => {
      const [xt, yt, xu, yu] = LOOP, el = Math.hypot(xt - xu, yt - yu), ex = s * (xt - xu) / el, ey = (yt - yu) / el, P0 = [s * (xt + xu) / 2, (yt + yu) / 2, -.02];
      const pts = [v3(s * .3, .8, -.52)], on = (c, d) => { const t = castIn(tf, c, d, 1.4), q = v3(c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t); pts.push(q); return q; };
      let end;
      for (let i = 0; i <= 18; i++) { const th = lerp(2.2, -1.5, i / 18); end = on(P0, [ex * Math.sin(th), ey * Math.sin(th), Math.cos(th)]); }      /* round the loop: back of the shoulder, over it, down the front, under the arm */
      const ya = end.y, pa = Math.atan2(Math.abs(end.x), end.z);
      for (let i = 1; i <= 6; i++) { const k = i / 6, ph = lerp(pa, 2.6, k), y = lerp(ya, .27, k); on([0, y, 0], [s * Math.sin(ph), 0, Math.cos(ph)]); }      /* and round his side to the foot of the pack */
      pts.push(v3(s * .3, .24, -.52));
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n = 128, rs = 10, hw = .052, ht = .024, pos = [], nor = [], idx = [], c = v3(), T = v3(), N = v3(), B = v3();
      const frame = u => { curve.getPointAt(u, c); curve.getTangentAt(u, T); gradient(tf, c.x, c.y, c.z, .01, gN);
        N.set(gN[0], gN[1], gN[2]).addScaledVector(T, -(gN[0] * T.x + gN[1] * T.y + gN[2] * T.z)).normalize(); B.crossVectors(T, N).normalize(); };
      let ub = 0;
      for (let i = 0; i <= n; i++) {
        frame(i / n); if (!ub && c.z > .1 && c.y < yt - .17) ub = i / n;      /* the slider buckle sits on the front of the shoulder */
        for (let j = 0; j < rs; j++) { const a = j / rs * TAU, cb = Math.cos(a), sn = Math.sin(a);
          pos.push(c.x + B.x * cb * hw + N.x * (sn * ht + .012), c.y + B.y * cb * hw + N.y * (sn * ht + .012), c.z + B.z * cb * hw + N.z * (sn * ht + .012));
          const nb = cb / hw, nn = sn / ht, nl = Math.hypot(nb, nn); nor.push((B.x * nb + N.x * nn) / nl, (B.y * nb + N.y * nn) / nl, (B.z * nb + N.z * nn) / nl); }
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < rs; j++) { const a = i * rs + j, b = i * rs + (j + 1) % rs, d = a + rs, e = b + rs; idx.push(a, d, b, b, d, e); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
      mesh(g, strapM, { to: bp });
      frame(ub); const bk = rbox(.132, .05, .03, .012, buckleM, { to: bp }); bk.position.copy(c).addScaledVector(N, .034); bk.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B, T, N));
    });
    /* headset (coach / flight director) */
    const hs = A.headset = grp({ to: head, vis: false });
    const dk = mat(0x23262b, { r: .45, m: .3 });
    torus(.5, .034, dk, { p: [0, .46, -.1], s: [1.04, .93, 1], to: hs }, PI, 30);
    [1, -1].forEach(s => { cyl(.135, .135, .1, dk, { p: [s * .53, .43, -.08], r: [0, 0, PI / 2], to: hs }, 20); cyl(.1, .1, .11, mat(C.gold, { r: .4, m: .4 }), { p: [s * .535, .43, -.08], r: [0, 0, PI / 2], to: hs }, 20); });
    hs.add(tube([[.55, .38, -.02], [.56, .2, .26], [.4, .13, .5], [.24, .13, .6]], .016, dk, { n: 20, rs: 6 }));
    sph(.045, dk, { p: [.22, .13, .61], to: hs }, 12, 8);
    /* hard hat (ears poke through) */
    const hh = A.hardhat = grp({ to: head, vis: false });
    const hy = this.hatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .35 });
    hh.add(new THREE.Mesh(new THREE.SphereGeometry(.5, 32, 16, 0, TAU, 0, PI / 2), hy)); hh.children[0].position.set(0, .7, .03); hh.children[0].scale.set(1.04, .62, 1.0); hh.children[0].castShadow = true;
    cyl(.56, .56, .035, hy, { p: [0, .705, .1], s: [1, 1, 1.12], to: hh }, 32);
    rbox(.1, .3, .9, .04, hy, { p: [0, .92, .03], s: [1, .5, 1], to: hh });   /* worn high enough for his brows to show under the brim */
    /* hi-vis vest, cut from the shape of the sweater itself so it sits on the chest and shoulders: open down the front (the WU shows), with armholes and a neckline that clears the collar */
    const vest = A.vest = grp({ to: torso, vis: false });
    const vOr = mat(0xff7a1a, { r: .8, side: THREE.DoubleSide }), vSt = mat(0xf4f1c8, { r: .3, e: 0xf4f1c8, ei: .25, side: THREE.DoubleSide });
    const vOpen = y => (y < .62 ? lerp(.22, .29, ss(y, .1, .4)) : lerp(.29, .4, ss(y, .62, .86)));      /* half the width of the open front at height y */
    const vKeep = (x, y, z) => { const ax = Math.abs(x), e = (ax - .8) / .3, h = (y - .92) / .44; return e * e + h * h >= 1 && (z < 0 || ax >= vOpen(y) - .004); };
    const sheet = (nu, nv, ray, m, lift, cast = true) => {
      const pos = [], nor = [], ok = [], idx = [], g3 = [0, 0, 0];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const [c, d] = ray(i / nu, j / nv), t = castIn(tf, c, d, 1.6), x = c[0] + d[0] * t, y = c[1] + d[1] * t, z = c[2] + d[2] * t;
        gradient(tf, x, y, z, .008, g3); pos.push(x + g3[0] * lift, y + g3[1] * lift, z + g3[2] * lift); nor.push(g3[0], g3[1], g3[2]); ok.push(t > 0 && vKeep(x, y, z));
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; if (ok[a] && ok[b] && ok[c] && ok[d]) idx.push(a, b, c, b, d, c); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
      return mesh(g, m, { to: vest, cast });
    };
    /* a band round the body, from one edge of the open front to the other (the angle where the front edge falls is found for each height) */
    const round = (y0, y1) => (u, v) => { const y = lerp(y0, y1, v), xo = vOpen(y); let a = .6; for (let i = 0; i < 4; i++) a = Math.asin(clamp(xo / Math.max(.05, castIn(tf, [0, y, 0], [Math.sin(a), 0, Math.cos(a)], 1.6)), 0, .99));
      const ph = lerp(a, TAU - a, u); return [[0, y, 0], [Math.sin(ph), 0, Math.cos(ph)]]; };
    const over = (s, x0, x1, a0, a1) => (u, v) => { const th = lerp(a0, a1, v); return [[s * lerp(x0, x1, u), .66, -.02], [0, Math.sin(th), Math.cos(th)]]; };   /* a strip over one shoulder */
    sheet(300, 84, round(.1, .86), vOr, .02);
    [.17, .47].forEach(y => sheet(300, 6, round(y, y + .09), vSt, .027, false));
    [1, -1].forEach(s => { sheet(14, 48, over(s, .4, .52, .26, PI - .26), vOr, .021); sheet(4, 64, over(s, .425, .49, -.28, PI + .28), vSt, .028, false); });
    /* gym headband */
    const hb = A.headband = grp({ to: head, vis: false });
    {  /* a soft band shaped to the head itself: across the forehead above the brows, lower at the back, and proud of the fur (a plain ring sank into it) */
      const hf = this.headF, NU = 120, NV = 10, pos = [], idx = [], g3 = [0, 0, 0];
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
        const ph = i / NU * TAU, v = j / NV, y = lerp(.6, .742, Math.pow(.5 + .5 * Math.cos(ph), .8)) + (v - .5) * .1, d = [Math.sin(ph), 0, Math.cos(ph)];
        const t = castIn(hf, [0, y, .02], d, 1.2), x = d[0] * t, z = .02 + d[2] * t, l = .004 + .052 * Math.pow(Math.sin(PI * v), .5);
        gradient(hf, x, y, z, .008, g3); pos.push(x + g3[0] * l, y + g3[1] * l, z + g3[2] * l);
      }
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      mesh(g, mat(0xe03a30, { r: .85, side: THREE.DoubleSide }), { to: hb });
    }
    /* coach's cap (ears poke through) and a whistle on a lanyard */
    const cp = A.cap = grp({ to: head, vis: false }), capM = mat(0x0e6b34, { r: .75 }), capG = mat(C.gold, { r: .6 });
    cp.add(new THREE.Mesh(new THREE.SphereGeometry(.5, 32, 16, 0, TAU, 0, PI / 2), capM)); cp.children[0].position.set(0, .7, .02); cp.children[0].scale.set(1.03, .56, .98); cp.children[0].castShadow = true;
    cyl(.34, .34, .035, capM, { p: [0, .717, .36], r: [.2, 0, 0], s: [1, 1, .9], to: cp }, 28);
    cyl(.35, .35, .02, capG, { p: [0, .7, .365], r: [.2, 0, 0], s: [1, 1, .9], to: cp, cast: false }, 28);
    sph(.045, capG, { p: [0, .985, .02], to: cp }, 10, 8);
    rbox(.26, .15, .03, .02, mat(0xfff8e6, { r: .8 }), { p: [0, .845, .43], r: [-.5, 0, 0], to: cp, cast: false });   /* worn high enough for his brows to show under the peak */
    const wh = A.whistle = grp({ to: torso, vis: false }), whM = mat(0xd7dbe0, { m: .85, r: .25 });
    {  /* the lanyard comes out from under the collar on each side and lies on the chest down to the whistle */
      const WY = .93, zc = castIn(tf, [0, WY, 0], [0, 0, 1], 1.2), cord = mat(0xd6312a, { r: .7 });      /* the whistle hangs above the chest letters, not on them */
      [1, -1].forEach(sd => { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10, x = sd * .2 * Math.pow(1 - u, 1.15), y = lerp(1.09, WY + .04, u); pts.push([x, y, castIn(tf, [x, y, 0], [0, 0, 1], 1.2) + .016]); }
        wh.add(tube(pts, .013, cord, { n: 24, rs: 6 })); });
      cyl(.05, .05, .07, whM, { p: [0, WY, zc + .04], r: [0, 0, PI / 2], to: wh }, 14); box(.05, .035, .11, whM, { p: [0, WY + .015, zc + .11], to: wh });
    }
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
  /* names: backpack, headset, hardhat, vest, headband, cap, whistle, gradcap. hat = hard hat colour (white or red read best on gold fur). */
  wear(names = [], hat = 0xffffff) { for (const k in this.acc) this.acc[k].visible = names.includes(k); this.hatMat.color.set(hat); return this; }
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
     p.jaw 0..1, p.mood -1 happy .. 1 determined, p.blink 0..1, p.claws 0..1 (slide the claws out), p.t seconds (blink, tail, breathing),
     p.legL/legR [swing, knee, ankle, out] or p.footL/footR [x,y,z,toe-out] for a planted foot,
     p.armL/armR { to:[x,y,z], w:true if world space, t:true if torso space (rides with the lean), pole, thumb, curl,
                   palm:true if `to` is where the centre of the palm goes (not the wrist), now:true to be there this very frame (no smoothing) },
     p.wag: how much the tail sways (1 = calm), p.tail [side, lift] radians: swing the whole tail to his left (+) or right (-), raise (+) or lower (-) it,
     p.still: true for a still picture (no automatic blink or darting eyes),
     p.loop: seconds. For a picture that loops: his breathing, sway, tail, blinks and glances then repeat exactly every p.loop seconds */
  pose(p) {
    const t = p.t || 0, R = this.root, D = this.dyn;
    /* the idle rhythms: as they are, or (p.loop) each moved to the nearest speed that fits a whole number of times into the loop */
    const LP = p.loop || 0, wl = f => (LP ? Math.max(1, Math.round(f * LP / TAU)) * TAU / LP : f), per = s => (LP ? LP / Math.max(1, Math.round(LP / s)) : s), tl = LP ? ((t % LP) + LP) % LP : t;
    /* time since the last pose: a normal step (1), the same frame again (0), or a jump such as a cut, a seek or a new scene (-1) */
    const dt = t - D.t; let step = dt > 1e-5 && dt < .13 ? 1 : (Math.abs(dt) <= 1e-5 ? 0 : -1);
    if (p.still) step = -1;
    const pos = p.pos || [R.position.x, R.position.y, R.position.z], face = p.face !== undefined ? p.face : R.rotation.y;
    if (step === 1 && Math.hypot(pos[0] - D.pos[0], pos[1] - D.pos[1], pos[2] - D.pos[2]) > .9) step = -1;
    const Kf = tau => (step === 1 ? 1 - Math.exp(-dt / tau) : step === 0 ? 0 : 1);
    R.position.set(pos[0], pos[1], pos[2]); R.rotation.y = face;
    R.rotation.x = p.pitch || 0; R.rotation.z = p.roll || 0;
    /* squash and stretch, tail and ear follow-through: all driven by how the body is moving */
    const h = pos[1] + (p.bob || 0) * CAT_S;
    if (step === 1) {
      const vyRaw = (h - D.h) / dt, vx = (pos[0] - D.pos[0]) / dt, vz = (pos[2] - D.pos[2]) / dt, cy = Math.cos(face), sy = Math.sin(face);
      let wy = face - D.face; wy = Math.atan2(Math.sin(wy), Math.cos(wy)) / dt;
      const vl = vx * cy - vz * sy, vf = vx * sy + vz * cy;
      if (D.vyRaw < -1.1 && vyRaw - D.vyRaw > .9) D.sv -= Math.min(3.5, -D.vyRaw) * 1.15;   /* landing: the fall stops short, so squash */
      D.vyRaw = vyRaw; D.vy += (vyRaw - D.vy) * Kf(.04);
      const tgt = clamp(Math.abs(D.vy) * .04, 0, .13), n = Math.max(1, Math.ceil(dt / .008)), hh = dt / n;
      for (let i = 0; i < n; i++) { D.sv += ((tgt - D.sx) * 620 - D.sv * 22) * hh; D.sx += D.sv * hh; }
      D.sx = clamp(D.sx, -.2, .16);
      let az = clamp(-vl * .12 + wy * .05, -.14, .14), ax = clamp(-D.vy * .05 - vf * .02, -.12, .12); const kt = Kf(.045);
      for (let i = 0; i < 8; i++) { D.tz[i] += (az - D.tz[i]) * kt; D.tx[i] += (ax - D.tx[i]) * kt; az = D.tz[i]; ax = D.tx[i]; }
      D.ear += (clamp(D.vy * .08, -.3, .3) - D.ear) * Kf(.07);
    } else if (step === -1) { D.sx = D.sv = D.vy = D.vyRaw = D.ear = 0; D.tz.fill(0); D.tx.fill(0); }
    D.t = t; D.h = h; D.face = face; D.pos[0] = pos[0]; D.pos[1] = pos[1]; D.pos[2] = pos[2];
    const sy1 = 1 + D.sx, sxz = 1 / Math.sqrt(sy1), S = CAT_S * (p.scale || 1);
    R.scale.set(S * sxz, S * sy1, S * sxz);
    const breath = Math.sin(t * wl(2.4)) * .006;
    this.pelvis.position.y = HIP_Y + (p.bob || 0);
    const ln = follow(D.lean, D.leanM, p.lean || [0, 0, 0], Kf(.05));
    this.torso.rotation.set(ln[0], ln[1], ln[2]);
    this.torso.scale.set(1 + breath, 1, 1 + breath * 2);
    const hd = follow(D.head, D.headM, p.head || [0, 0, 0], Kf(.05));
    this.head.rotation.set(hd[0] + Math.sin(t * wl(1.7)) * .012, hd[1], hd[2]);
    this.ear.forEach(e => { e.rotation.x = -.06 - D.ear; });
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
    const wag = p.wag ?? 1, tp = p.tail || [0, 0];
    const pack = this.acc.backpack.visible;
    this.tailBase.rotation.order = 'YXZ';      /* y swings the whole tail to one side about his upright axis */
    this.tailBase.rotation.x = (pack ? 1.25 : 1.75) + tp[1]; this.tailBase.rotation.y = tp[0];
    this.tail.forEach((j, i) => { j.rotation.x = (i ? (pack ? (i < 4 ? .02 : .5) : (i < 4 ? .12 : .34)) : 0) + D.tx[i]; j.rotation.z = Math.sin(t * wl(3.1) - i * .55) * .11 * wag * (i ? 1 : .6) + D.tz[i]; });
    /* face */
    const fc = follow(D.face1, D.face1M, [p.jaw ?? .45, p.mood ?? -.1], Kf(.055)), jaw = fc[0], mood = fc[1];
    this.cav.scale.y = lerp(.012, .24, jaw); this.cav.position.y = -lerp(0, .12, jaw); this.throat.visible = jaw > .06;
    this.tongue.visible = jaw > .2;
    /* claws: 0 as usual, 1 slid out long and sharp, ready to scratch */
    const cl = p.claws ?? 0; ['L', 'R'].forEach(k => this.arm[k].claws.forEach(c => c.scale.set(1 + cl * .25, 1 + cl * 1.1, 1 + cl * .25)));
    this.fangs.forEach(f => { f.scale.y = lerp(.5, 1, ss(jaw, .1, .7)); });   /* closed, only the fang tips show; they bare fully as the mouth opens */
    this.chin.position.y = .195 - jaw * .09; this.chin.rotation.x = jaw * .5;
    /* blink: lids sweep shut and open again; the eyes also make small darting looks so they never go glassy */
    const bp = tl % per(3.9), auto = !p.still && bp < .22 ? Math.pow(Math.sin(bp / .22 * PI), .7) : 0, bl = Math.max(p.blink || 0, auto);
    const hs = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, sc = Math.floor(tl / per(1.15));
    const l0 = p.look || [0, 0], am = p.still ? 0 : p.look ? .5 : 1;
    const lk = follow(D.look, D.lookM, [l0[0] + (hs(sc) - .5) * .26 * am, l0[1] + (hs(sc + 57) - .5) * .14 * am], Kf(.022));
    const mk = clamp(mood * .5 + .5);
    /* lids: relaxed and open; a smile lifts the lower lid, effort lowers the upper lid a little and knits the brow */
    const lidUp = lerp(-.74, -.3, mk), lidLo = mk < .5 ? lerp(.62, .8, mk * 2) : lerp(.8, .58, mk * 2 - 1);
    this.eye.forEach(e => {
      e.ball.rotation.set(e.tip - lk[1] * .22, -e.toe + lk[0] * .29, 0);
      e.lidU.rotation.set(lerp(lidUp, 1.2, bl), 0, e.s * lerp(0, .5, ss(mk, .35, 1)) * (1 - bl));
      e.lidL.rotation.x = lerp(lidLo, .42, bl);
    });
    if (this._browMk === null || Math.abs(mk - this._browMk) > .002) {
      this._browMk = mk;
      const bIn = lerp(27, 17.5, mk), bOut = lerp(28, 26.5, mk), bArch = lerp(4, 1.5, mk);
      this.brow.forEach(({ m, s, NS, NR }) => {
        const P = m.geometry.attributes.position, N = m.geometry.attributes.normal;
        const pt = u => this._on(s * lerp(lerp(6, 8, mk), lerp(52, 50, mk), u), lerp(bIn, bOut, u) + bArch * Math.sin(PI * u), .012);
        for (let i = 0; i <= NS; i++) {
          const u = i / NS, o = pt(u), T = pt(u + .03).p.sub(pt(u - .03).p).normalize(), B = _b.crossVectors(T, o.n).normalize();
          const rad = lerp(.03, .027, mk) * Math.pow(Math.sin(PI * lerp(.04, .98, Math.pow(u, lerp(.8, .62, mk)))), .8);
          for (let j = 0; j < NR; j++) {
            const th = j / NR * TAU, cx = Math.cos(th), sy = Math.sin(th), qq = i * NR + j;
            P.setXYZ(qq, o.p.x + (B.x * cx + o.n.x * sy * .62) * rad, o.p.y + (B.y * cx + o.n.y * sy * .62) * rad, o.p.z + (B.z * cx + o.n.z * sy * .62) * rad);
            N.setXYZ(qq, B.x * cx + o.n.x * sy, B.y * cx + o.n.y * sy, B.z * cx + o.n.z * sy);
          }
        }
        P.needsUpdate = N.needsUpdate = true;
      });
    }
    if (this.acc.gradcap.visible) { this.tasselDrop.rotation.z = Math.sin(t * 3) * .18 + D.tz[2] * 2; this.tasselDrop.rotation.x = Math.cos(t * 2.3) * .12 + D.tx[2] * 2; }
    /* arms: the reach targets are smoothed so a change of gesture flows instead of snapping */
    R.updateWorldMatrix(true, false); R.updateMatrixWorld(true);
    ['L', 'R'].forEach(k => {
      const a = this.arm[k], s = a.s, sp = p['arm' + k] || {}, A = D[k];
      const T = sp.to ? v3(sp.to[0], sp.to[1], sp.to[2]) : v3(s * .84, .84, .06);
      if (sp.w) this.torso.worldToLocal(T);
      else if (!sp.t) { T.y -= this.pelvis.position.y; T.applyQuaternion(this.torso.quaternion.clone().invert()); }
      const pole = sp.pole ? v3(sp.pole[0], sp.pole[1], sp.pole[2]) : v3(s * .5, -.4, -1);
      const th = sp.thumb ? v3(sp.thumb[0], sp.thumb[1], sp.thumb[2]) : v3(-s * .25, .5, 1);
      const ka = Kf(sp.w ? .02 : .042);
      follow(A.P, A.Pm, [pole.x, pole.y, pole.z], ka); follow(A.H, A.Hm, [th.x, th.y, th.z], ka);
      /* palm: `to` says where the centre of the palm goes, not the wrist. now: be there on this very frame, with no smoothing, for a paw that
         has to stay on something that moves; the filter's memory is kept in step, so the next smoothed gesture carries on at the paw's speed. */
      if (sp.palm) { const w = this.wristFor(k, [T.x, T.y, T.z], A.P, A.H); T.set(w[0], w[1], w[2]); }
      if (sp.now) { const y = [T.x, T.y, T.z], kn = Kf(.042); for (let i = 0; i < 3; i++) { if (kn > 0) A.Tm[i] = A.T[i] + (y[i] - A.T[i]) / kn; A.T[i] = y[i]; } }
      else follow(A.T, A.Tm, [T.x, T.y, T.z], ka);
      follow(A.c, A.cm, [sp.curl ?? .9, sp.tcurl ?? sp.curl ?? .9], Kf(.05));
      this._reach(k, T.set(A.T[0], A.T[1], A.T[2]), pole.set(A.P[0], A.P[1], A.P[2]), th.set(A.H[0], A.H[1], A.H[2]));
      this.setCurl(k, A.c[0], A.c[1]);
    });
    R.updateMatrixWorld(true);
    if (this.drape) this.drape();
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
      W.copy(Bv).addScaledVector(f, -GRIP_Y).addScaledVector(xx, s * GRIP_X);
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
  const arm = (s, swing) => ({ to: [s * (.84 + .03 * amp), .84 + .07 * Math.abs(swing) * amp, .06 + .62 * swing], pole: [s * .4, -.2, -1], curl: o.curl ?? .9 });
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
      const s = key === 'armL' ? 1 : -1, da = { to: [s * .84, .84, .06], pole: [s * .5, -.4, -1], thumb: [-s * .25, .5, 1], curl: .9 };
      const A = { ...da, ...(a[key] || {}) }, B = { ...da, ...(b[key] || {}) };
      if (A.w || B.w || !!A.t !== !!B.t) { o[key] = k < .5 ? A : B; continue; }
      o[key] = { to: A.to.map((v, i) => lerp(v, B.to[i], k)), pole: A.pole.map((v, i) => lerp(v, B.pole[i], k)), thumb: A.thumb.map((v, i) => lerp(v, B.thumb[i], k)), curl: lerp(A.curl, B.curl, k), tcurl: lerp(A.tcurl ?? A.curl, B.tcurl ?? B.curl, k), t: A.t };
    }
  }
  return o;
}
/* handy arm poses (cat-local, feet at 0, units before the 0.6 scale) */
export const ARM = {
  hang: s => ({ to: [s * .84, .84, .06] }),
  hip: s => ({ to: [s * .66, .9, .1], pole: [s * 1, -.1, -.8] }),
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
  if (u < g) { const qq = u / g; c = Math.sin(qq * PI); } else { const qq = (u - g) / (1 - g); a = 4 * qq * (1 - qq); }
  c *= k; a *= k;
  const leg = [.6 * c + .22 * a, 1.2 * c + .5 * a, -.6 * c, .08];
  return { y: a * (o.h ?? .3), bob: -.119 * c, legL: leg, legR: leg.slice(), crouch: c, air: a };
}
