/* The WU Wildcat in 3D: fierce face, green WU sweater with ribbed collar, cuffs and hem,
   fur paws with four fingers, claws and a thumb on the correct side. Original art.
   Built facing +Z with feet at y = 0. Sides: 'L' is the cat's left (+X), 'R' its right (-X). */
import { THREE, C, mat, sph, cap, cone, cyl, lathe, torus, rbox, box, grp, ctex, v3, clamp, lerp, PI, TAU, FONT_D, tube, bar } from './kit.js';

export const CAT_S = 0.6;
const HIP_Y = .84, SHX = .60, SHY = .86, UA = .50, FA = .46;
const Y_DOWN = new THREE.Vector3(0, -1, 0), Y_UP = new THREE.Vector3(0, 1, 0);
const q = () => new THREE.Quaternion();

function ribTex(n) {
  return ctex(64, 8, (g, w, h) => {
    g.fillStyle = '#0d6330'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#064a22'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 6, h);
    g.fillStyle = '#12793b'; for (let x = 8; x < w; x += 16) g.fillRect(x, 0, 3, h);
  }, { repeat: [n, 1] });
}
function wuTex() {
  return ctex(512, 300, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.save(); g.translate(w / 2 + 14, h / 2 + 8); g.transform(1, 0, -.2, 1, 0, 0);
    g.font = `230px ${FONT_D}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 30; g.strokeStyle = '#1d1a16'; g.strokeText('WU', 0, 0);
    g.fillStyle = '#ffffff'; g.fillText('WU', 0, 0);
    g.restore();
  });
}

export class Wildcat {
  constructor() {
    const fur = this.fur = mat(C.gold, { r: .8 });
    const furDk = mat(C.goldDk, { r: .85 });
    const sweater = new THREE.MeshPhysicalMaterial({ color: C.green, roughness: .95, sheen: 1, sheenRoughness: .55, sheenColor: new THREE.Color(0x58c784) });
    const rib = n => new THREE.MeshStandardMaterial({ map: ribTex(n), roughness: .95 });
    const ink = mat(C.ink, { r: .6 }), claw = mat(0xfff6dc, { r: .35 });
    this.m = { fur, sweater, ink, claw };

    const root = this.root = new THREE.Group(); root.scale.setScalar(CAT_S);
    const pelvis = this.pelvis = grp({ p: [0, HIP_Y, 0], to: root });
    const torso = this.torso = grp({ to: pelvis });

    /* --- sweater body --- */
    const prof = [[0, -.10], [.40, -.10], [.47, -.05], [.50, .10], [.55, .38], [.61, .68], [.60, .88], [.50, 1.02], [.32, 1.09], [0, 1.11]];
    lathe(prof, sweater, { s: [1, 1, .78], to: torso });
    lathe([[.40, -.13], [.50, -.12], [.525, -.02], [.52, .07], [.50, .09]], rib(26), { s: [1, 1, .78], to: torso });
    cyl(.285, .32, .17, rib(16), { p: [0, 1.085, .01], s: [1, 1, .9], to: torso }, 32);
    torus(.285, .035, mat(C.green, { r: .95 }), { p: [0, 1.17, .01], r: [PI / 2, 0, 0], s: [1, .9, 1], to: torso });
    /* WU on the chest, wrapped to the curve of the sweater */
    const wuProf = []; for (let i = 0; i <= 10; i++) { const y = lerp(.20, .84, i / 10); wuProf.push([this._rad(prof, y) + .008, y]); }
    const wu = lathe(wuProf, new THREE.MeshStandardMaterial({ map: wuTex(), transparent: true, alphaTest: .35, roughness: .8 }), { n: 24, phi0: -.82, phi: 1.64, s: [1, 1, .78], to: torso, cast: false });
    wu.renderOrder = 1;

    /* --- legs --- */
    this.leg = {};
    [['L', 1], ['R', -1]].forEach(([k, s]) => {
      const hip = grp({ p: [s * .23, 0, 0], to: pelvis });
      cap(.19, .34, fur, { p: [0, -.17, 0], to: hip });
      const knee = grp({ p: [0, -.34, 0], to: hip });
      cap(.175, .3, fur, { p: [0, -.17, 0], to: knee });
      const ank = grp({ p: [0, -.34, 0], to: knee });
      sph(1, fur, { p: [s * .03, -.045, .12], s: [.2, .118, .3], to: ank });
      [-.11, 0, .11].forEach((dx, i) => {
        sph(.072, fur, { p: [s * .03 + dx, -.075, .36 - Math.abs(dx) * .35], s: [1, .8, 1.1], to: ank }, 14, 10);
        cone(.02, .06, claw, { p: [s * .03 + dx, -.09, .445 - Math.abs(dx) * .35], r: [PI / 2 + .25, 0, 0], to: ank }, 8);
      });
      this.leg[k] = { hip, knee, ank, s };
    });

    /* --- tail --- */
    this.tail = [];
    let par = this.tailBase = grp({ p: [0, .02, -.3], r: [1.75, 0, 0], to: pelvis });
    for (let i = 0; i < 8; i++) {
      const j = grp({ p: [0, i ? -.15 : 0, 0], to: par });
      cap(.082 - i * .002, .15, fur, { p: [0, -.075, 0], to: j });
      this.tail.push(j); par = j;
    }
    sph(.095, furDk, { p: [0, -.16, 0], to: par }, 16, 12);

    /* --- arms: shoulder, elbow, wrist, paw --- */
    this.arm = {};
    [['L', 1], ['R', -1]].forEach(([k, s]) => {
      const sh = grp({ p: [s * SHX, SHY, 0], to: torso });
      sph(.215, sweater, { to: sh });
      cap(.172, UA, sweater, { p: [0, -UA / 2, 0], to: sh });
      const el = grp({ p: [0, -UA, 0], to: sh });
      sph(.17, sweater, { to: el }, 18, 12);
      cap(.158, FA - .14, sweater, { p: [0, -(FA - .14) / 2, 0], to: el });
      cyl(.176, .168, .13, rib(14), { p: [0, -FA + .1, 0], to: el }, 24);
      const wr = grp({ p: [0, -FA, 0], to: el });
      const grip = grp({ p: [-s * .1, -.16, 0], to: wr });
      const hand = grp({ s: [s * 1.12, 1.12, 1.12], to: wr });
      sph(1, fur, { p: [0, -.115, 0], s: [.118, .152, .168], to: hand }, 20, 14);
      const fingers = [];
      [.118, .04, -.04, -.118].forEach((z, i) => {
        const len = i === 1 || i === 2 ? .075 : .062;
        const f1 = grp({ p: [-.012, -.215, z], to: hand });
        cap(.05, len, fur, { p: [0, -len / 2 - .01, 0], to: f1 });
        const f2 = grp({ p: [0, -len - .04, 0], to: f1 });
        cap(.046, .05, fur, { p: [0, -.035, 0], to: f2 });
        cone(.022, .07, claw, { p: [0, -.115, 0], r: [PI, 0, 0], to: f2 }, 8);
        fingers.push([f1, f2]);
      });
      const t1 = grp({ p: [-.025, -.075, .15], to: hand });
      cap(.056, .07, fur, { p: [0, -.045, 0], to: t1 });
      const t2 = grp({ p: [0, -.105, 0], to: t1 });
      cap(.05, .045, fur, { p: [0, -.03, 0], to: t2 });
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
    sph(1, fur, { p: [HC.x, HC.y, HC.z], s: [HR.x, HR.y, HR.z], to: head }, 40, 28);
    /* ears */
    this.ears = grp({ to: head });
    [1, -1].forEach(s => {
      const e = grp({ p: [s * .31, .80, .0], r: [0, 0, -s * .34], to: this.ears });
      cone(.2, .44, fur, { s: [1, 1, .6], to: e }, 24);
      cone(.125, .3, mat(0x2a1d0c, { r: .9 }), { p: [0, -.04, .055], s: [1, 1, .5], to: e }, 20);
    });
    /* cheek ruff: three spikes a side */
    [1, -1].forEach(s => {
      [[.41, .52, -.02, 1, .3, -.25, .44, .2], [.45, .37, 0, 1, -.08, -.25, .48, .21], [.4, .22, .02, .85, -.5, -.2, .44, .2], [.29, .1, .05, .55, -.85, -.1, .32, .16]].forEach(a => {
        const c = cone(a[7], a[6], fur, { p: [s * a[0], a[1], a[2]], s: [1, 1, .5], to: head }, 16);
        c.quaternion.setFromUnitVectors(Y_UP, dir(s * a[3], a[4], a[5]));
      });
    });
    /* forehead and cheek stripes */
    [-12, 0, 12].forEach(az => { this._stick(az, az ? 37 : 35, az, az ? 54 : 58, .022, furDk, .012); });
    [1, -1].forEach(s => { this._stick(s * 62, 6, s * 78, 3, .018, furDk, .01); this._stick(s * 60, -10, s * 76, -16, .018, furDk, .01); });
    /* eyes */
    this.eye = [];
    const white = mat(0xffffff, { r: .25 }), irisM = mat(0x1fae57, { r: .2, e: 0x0c5e2c, ei: .5 }), black = mat(0x050505, { r: .2 });
    [1, -1].forEach(s => {
      const o = this._on(s * 23, 9), g = grp({ p: [o.p.x, o.p.y, o.p.z], to: head });
      g.lookAt(o.p.clone().add(o.n)); g.rotateZ(-s * .2);
      const lid = grp({ to: g });
      sph(1, ink, { s: [.162, .118, .03], p: [0, 0, -.004], to: lid, cast: false }, 24, 16);
      sph(1, white, { s: [.14, .097, .04], to: lid, cast: false }, 24, 16);
      const ir = grp({ p: [0, 0, .036], to: lid });
      sph(1, irisM, { s: [.07, .07, .014], to: ir, cast: false }, 20, 12);
      sph(1, black, { s: [.036, .036, .012], p: [0, 0, .008], to: ir, cast: false }, 16, 10);
      sph(1, mat(0xffffff, { r: .1, e: 0xffffff, ei: .8 }), { s: [.016, .016, .006], p: [-.02, .022, .016], to: ir, cast: false }, 10, 8);
      this.eye.push({ g, lid, ir, s });
    });
    /* brows: thick, dark and angry; they move with the mood */
    this.brow = [];
    [1, -1].forEach(s => { const b = cap(.04, .27, ink, { to: head }); this.brow.push({ b, s }); });
    /* muzzle, nose, whiskers */
    const muz = mat(C.muzzle, { r: .8 });
    [1, -1].forEach(s => {
      sph(1, muz, { p: [s * .105, .30, .425], s: [.158, .118, .12], to: head }, 22, 16);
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
    sph(1, fur, { s: [.215, .095, .16], to: this.chin }, 20, 14);
    this.tongue = sph(1, mat(0xe0566b, { r: .5 }), { p: [0, .07, .075], s: [.1, .035, .075], to: this.chin, cast: false }, 16, 10);
    [1, -1].forEach(s => cone(.022, .06, mat(0xffffff, { r: .25 }), { p: [s * .075, .085, .12], to: this.chin, cast: false }, 8));
    head.scale.setScalar(1.2);

    this._acc();
    this.setCurl('L', .9); this.setCurl('R', .9);
    this.pose({});
  }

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

  /* Set the whole pose. Everything is optional.
     p.pos [x,y,z] world, p.face heading (radians, 0 = +Z), p.bob, p.lean [x,y,z], p.head [x,y,z], p.look [x,y],
     p.jaw 0..1, p.mood -1 happy .. 1 fierce, p.blink 0..1, p.t seconds (blink, tail, breathing),
     p.legL/legR [swing, knee, ankle, out], p.armL/armR { to:[x,y,z], w:true if world space, pole, thumb, curl } */
  pose(p) {
    const t = p.t || 0, R = this.root;
    if (p.pos) R.position.set(p.pos[0], p.pos[1], p.pos[2]);
    if (p.face !== undefined) R.rotation.y = p.face;
    R.rotation.x = p.pitch || 0; R.rotation.z = p.roll || 0;
    R.scale.setScalar(CAT_S * (p.scale || 1));
    const breath = Math.sin(t * 2.4) * .006;
    this.pelvis.position.y = HIP_Y + (p.bob || 0);
    const ln = p.lean || [0, 0, 0];
    this.torso.rotation.set(ln[0], ln[1], ln[2]);
    this.torso.scale.set(1 + breath, 1, 1 + breath * 2);
    const hd = p.head || [0, 0, 0];
    this.head.rotation.set(hd[0] + Math.sin(t * 1.7) * .012, hd[1], hd[2]);
    /* legs */
    ['L', 'R'].forEach(k => {
      const l = this.leg[k], a = p['leg' + k] || [0, 0, 0, 0];
      l.hip.rotation.set(-a[0], 0, l.s * (a[3] || 0));
      l.knee.rotation.x = a[1] || 0;
      l.ank.rotation.x = a[2] || 0;
    });
    /* tail */
    const wag = p.wag ?? 1;
    const pack = this.acc.backpack.visible;
    this.tailBase.rotation.x = pack ? 1.25 : 1.75;
    this.tail.forEach((j, i) => { j.rotation.x = i ? (pack ? (i < 4 ? .02 : .5) : (i < 4 ? .12 : .34)) : 0; j.rotation.z = Math.sin(t * 3.1 - i * .55) * .11 * wag * (i ? 1 : .6); });
    /* face */
    const jaw = p.jaw ?? .45, mood = p.mood ?? .7;
    this.cav.scale.y = lerp(.02, .135, jaw); this.cav.position.y = -lerp(0, .06, jaw);
    this.tongue.visible = jaw > .2;
    this.chin.position.y = .15 - jaw * .13;
    const auto = (t % 3.7) < .13 ? 1 : 0, bl = Math.max(p.blink || 0, auto);
    const lk = p.look || [0, 0];
    this.eye.forEach(e => { e.lid.scale.y = lerp(1, .1, bl) * lerp(1.12, .98, clamp(mood)); e.ir.position.x = lk[0] * .04; e.ir.position.y = lk[1] * .022; });
    this.brow.forEach(({ b, s }) => {
      const inn = this._on(s * 6.5, lerp(22, 12.5, clamp(mood * .5 + .5)), .028).p, out = this._on(s * 41, lerp(27, 25, clamp(mood * .5 + .5)), .02).p;
      b.position.copy(inn).add(out).multiplyScalar(.5);
      b.quaternion.setFromUnitVectors(Y_UP, out.sub(inn).normalize());
    });
    if (this.acc.gradcap.visible) { this.tasselDrop.rotation.z = Math.sin(t * 3) * .18; this.tasselDrop.rotation.x = Math.cos(t * 2.3) * .12; }
    /* arms */
    R.updateWorldMatrix(true, false); R.updateMatrixWorld(true);
    ['L', 'R'].forEach(k => {
      const a = this.arm[k], s = a.s, sp = p['arm' + k] || {};
      const T = sp.to ? v3(sp.to[0], sp.to[1], sp.to[2]) : v3(s * .76, .80, .06);
      if (sp.w) this.torso.worldToLocal(T);
      else { T.y -= this.pelvis.position.y; T.applyQuaternion(this.torso.quaternion.clone().invert()); }
      const pole = sp.pole ? v3(sp.pole[0], sp.pole[1], sp.pole[2]) : v3(s * .5, -.4, -1);
      const th = sp.thumb ? v3(sp.thumb[0], sp.thumb[1], sp.thumb[2]) : v3(-s * .25, .5, 1);
      this._reach(k, T, pole, th);
      this.setCurl(k, sp.curl ?? .9, sp.tcurl ?? sp.curl ?? .9);
    });
    R.updateMatrixWorld(true);
    return this;
  }
  /* world position of a hand's grip point (centre of the palm) */
  gripPos(k) { return this.arm[k].grip.getWorldPosition(v3()); }
}

/* ---------- pose pieces ---------- */
/* walking: ph = phase (radians), amp 0..1.5. Travel per radian of phase (world units) = STRIDE. */
export const STRIDE = .26 * CAT_S;
export function walk(ph, amp = 1, o = {}) {
  const sw = Math.sin(ph) * .56 * amp, swR = -sw;
  const kn = a => (.12 + .95 * Math.max(0, Math.cos(a - .35))) * amp;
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
  return { bob: Math.sin(t * 2.4) * .008, lean: [0, 0, 0], head: [0, 0, 0], legL: [0, 0, 0, .04], legR: [0, 0, 0, .04] };
}
/* blend two poses (numbers and arrays; arm targets too) */
export function mix(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  const o = { ...a, ...b };
  const D = { bob: 0, lean: [0, 0, 0], head: [0, 0, 0], legL: [0, 0, 0, 0], legR: [0, 0, 0, 0], jaw: .45, mood: .7, face: 0 };
  for (const key of Object.keys(o)) {
    const x = a[key] ?? D[key], y = b[key] ?? D[key];
    if (typeof x === 'number' && typeof y === 'number') o[key] = lerp(x, y, k);
    else if (Array.isArray(x) && Array.isArray(y)) o[key] = x.map((v, i) => lerp(v, y[i] ?? 0, k));
    else if (key === 'armL' || key === 'armR') {
      const s = key === 'armL' ? 1 : -1, da = { to: [s * .76, .80, .06], pole: [s * .5, -.4, -1], thumb: [-s * .25, .5, 1], curl: .9 };
      const A = { ...da, ...(a[key] || {}) }, B = { ...da, ...(b[key] || {}) };
      if (A.w || B.w) { o[key] = k < .5 ? A : B; continue; }
      o[key] = { to: A.to.map((v, i) => lerp(v, B.to[i], k)), pole: A.pole.map((v, i) => lerp(v, B.pole[i], k)), thumb: A.thumb.map((v, i) => lerp(v, B.thumb[i], k)), curl: lerp(A.curl, B.curl, k), tcurl: lerp(A.tcurl ?? A.curl, B.tcurl ?? B.curl, k) };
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
  const k = clamp((t - t0) / (t1 - t0)), d = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const sm = x => x * x * (3 - 2 * x), ramp = Math.min(sm(clamp((t - t0) / .3)), 1 - sm(clamp((t - (t1 - .3)) / .3)));
  const pos = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  return { ...walk(k * d / STRIDE / (o.stride || 1), (o.amp || 1) * ramp, o), pos, face: Math.atan2(b[0] - a[0], b[2] - a[2]) };
}
