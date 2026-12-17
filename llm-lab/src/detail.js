/* Finishing detail shared by the looks: sparks, light beams, and the Blue Lab's surroundings
   (a circuit-board plain with travelling pulses, cooling units, text silos, a compute hall, a far skyline).
   Nothing here changes the lesson or the missions. */
import { THREE, C, CSS, mat, glow, mesh, box, rbox, cyl, sph, torus, grp, ctex, inst, instDyn, v3, clamp, PI, TAU, rng, FONT_M } from './kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M, label, pipe, vent, beacon, tickers } from './parts.js';

const SETINK = 'rgba(170,198,250,.7)';

/* ---------- weld: fuse the still parts of a prop into one mesh per material, so a detailed prop costs a few
   draw calls and not hundreds. Anything under a group listed in `keep` (moving parts) is left alone. ---------- */
export function weld(root, keep = []) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), rel = new THREE.Matrix4(), sets = new Map(), skip = new Set();
  keep.forEach(k => k.traverse(x => skip.add(x)));
  root.traverse(x => {
    if (!x.isMesh || x.isInstancedMesh || skip.has(x) || !x.visible || Array.isArray(x.material) || x.userData.pick || x.material.map || x.material.transparent) return;
    const key = x.material.uuid + (x.castShadow ? 'c' : '') + (x.receiveShadow ? 'r' : '') + (x.userData.noAO ? 'n' : '');
    if (!sets.has(key)) sets.set(key, []); sets.get(key).push(x);
  });
  sets.forEach(list => {
    if (list.length < 2) return;
    const geos = list.map(x => { let g = x.geometry.index ? x.geometry.toNonIndexed() : x.geometry.clone(); Object.keys(g.attributes).forEach(a => { if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); }); g.applyMatrix4(rel.multiplyMatrices(inv, x.matrixWorld)); return g; });
    const m = new THREE.Mesh(mergeGeometries(geos), list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; if (list[0].userData.noAO) m.userData.noAO = true;
    list.forEach(x => x.parent.remove(x)); geos.forEach(g => g.dispose()); root.add(m);
  });
  return root;
}

/* ---------- a soft round dot for point sprites ---------- */
let dotT = null;
export const dotTex = () => dotT || (dotT = ctex(64, 64, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.clearRect(0, 0, W, W); c.fillStyle = g; c.fillRect(0, 0, W, W); }));

/* ---------- sparks: a small pool of glowing points that fly, fall and fade ---------- */
export function sparkPool(n = 90, o = {}) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vel = new Float32Array(n * 3), life = new Float32Array(n), max = new Float32Array(n);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: dotTex(), size: o.size || .1, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  pts.frustumCulled = false; pts.userData.noAO = true; pts.visible = false;
  const base = new THREE.Color(o.color ?? 0xffa24a), grav = o.gravity ?? 6; let head = 0, alive = 0;
  return {
    pts,
    emit(p, count = 12, sp = 2.2, up = 1) {
      for (let c = 0; c < count; c++) { const i = head++ % n, j = i * 3, a = Math.random() * TAU, s = sp * (.35 + Math.random() * .65); pos[j] = p[0]; pos[j + 1] = p[1]; pos[j + 2] = p[2]; vel[j] = Math.cos(a) * s; vel[j + 1] = (.3 + Math.random() * .9) * sp * up; vel[j + 2] = Math.sin(a) * s; life[i] = max[i] = .3 + Math.random() * .55; }
      alive = 1; pts.visible = true;
    },
    update(dt) {
      if (!alive) return; alive = 0;
      for (let i = 0; i < n; i++) { const j = i * 3; if (life[i] > 0) { life[i] -= dt; vel[j + 1] -= grav * dt; pos[j] += vel[j] * dt; pos[j + 1] += vel[j + 1] * dt; pos[j + 2] += vel[j + 2] * dt; const k = Math.max(0, life[i] / max[i]) * 2.4; col[j] = base.r * k; col[j + 1] = base.g * k; col[j + 2] = base.b * k; alive = 1; } else { col[j] = col[j + 1] = col[j + 2] = 0; } }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; if (!alive) pts.visible = false;
    },
  };
}

/* ---------- a beam of light under a lamp: a see-through cone, bright at the lamp, fading toward the floor
   and toward its own edges so it reads as lit air and not as a solid shape ---------- */
export function lightCone(r0, r1, h, color = 0xbfdcff, k = .16, o = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(color) }, k: { value: k } },
    vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 col; uniform float k; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); float g = vY * vY * (0.4 + 0.6 * vY); gl_FragColor = vec4(col * k * f * g, 1.0); }',
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false,
  });
  const geo = new THREE.CylinderGeometry(r0, r1, h, 32, 1, true); geo.translate(0, -h / 2, 0);
  const x = mesh(geo, m, { cast: false, recv: false, ...o }); x.userData.noAO = true; return x;
}

/* ---------- motes: slow points of light drifting up through the air ---------- */
export function motes(n, boxv, o = {}) {
  const [x0, x1, y0, y1, z0, z1] = boxv, R = rng(o.seed || 77), pos = new Float32Array(n * 3), sp = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { pos[i * 3] = x0 + R() * (x1 - x0); pos[i * 3 + 1] = y0 + R() * (y1 - y0); pos[i * 3 + 2] = z0 + R() * (z1 - z0); sp[i * 2] = .12 + R() * .3; sp[i * 2 + 1] = R() * TAU; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: dotTex(), size: o.size || .11, color: o.color ?? 0x69b8ff, transparent: true, opacity: o.o ?? .6, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  pts.frustumCulled = false; pts.userData.noAO = true;
  pts.update = (t, dt) => { for (let i = 0; i < n; i++) { const j = i * 3; pos[j + 1] += sp[i * 2] * dt; pos[j] += Math.sin(t * .4 + sp[i * 2 + 1]) * .08 * dt; if (pos[j + 1] > y1) pos[j + 1] = y0; } geo.attributes.position.needsUpdate = true; };
  return pts;
}

/* ---------- the Blue Lab's surroundings ---------- */
export function labScape({ group, G }) {
  const R = rng(4107), ups = [], CX = 0, CZ = -5;

  /* sky: deep blue overhead, a band of light on the horizon, a scatter of far points */
  const sky = ctex(1024, 512, (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#03060f'); g.addColorStop(.3, '#071026'); g.addColorStop(.44, '#0b1a40'); g.addColorStop(.49, '#122d60'); g.addColorStop(.5, '#193e7e'); g.addColorStop(.506, '#0b1630'); g.addColorStop(1, '#0b1630'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { const y = Math.pow(R(), 1.3) * H * .47, s = R(); c.fillStyle = `rgba(150,195,255,${(.15 + s * .5).toFixed(2)})`; c.fillRect(R() * W, y, s > .94 ? 2 : 1.1, s > .94 ? 2 : 1.1); }
  });
  const dome = mesh(new THREE.SphereGeometry(520, 48, 24), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, depthWrite: false, fog: false }), { p: [0, G - 4, 0], to: group, cast: false, recv: false }); dome.userData.noAO = true; dome.renderOrder = -5;

  /* ---------- circuit traces fanning out from the drafting table, in bundles that jog like a real board ---------- */
  const seg = [], pads = [], paths = [], chips = [], NB = 46, R0 = 49.5;
  for (let b = 0; b < NB; b++) {
    const a = (b + R() * .7) / NB * TAU, n = 2 + Math.floor(R() * 4), len1 = 6 + R() * 26, jog = (R() < .5 ? -1 : 1) * (2.5 + R() * 7), len2 = 14 + R() * 60, ca = Math.cos(a), sa = Math.sin(a);
    const pt = (r, o) => [CX + ca * r - sa * o, CZ + sa * r + ca * o];
    const chip = R() > .62; let far = 0;
    for (let k = 0; k < n; k++) {
      const off = (k - (n - 1) / 2) * .75, r1 = R0 + len1 - off * Math.sign(jog) * .414, r2 = r1 + Math.abs(jog), r3 = r2 + len2 - (chip ? 0 : k * (1 + R() * 2));
      const P = [pt(R0, off), pt(r1, off), pt(r2, off + jog), pt(r3, off + jog)];
      for (let i = 0; i < 3; i++) seg.push(P[i][0], 0, P[i][1], P[i + 1][0], 0, P[i + 1][1]);
      pads.push(P[0], P[3]); far = Math.max(far, r3);
      const L = [0]; for (let i = 0; i < 3; i++) L.push(L[i] + Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])); paths.push({ P, L });
    }
    if (chip) chips.push([...pt(far + 1.9, jog), -a, 3.2, Math.max(3, n * .75 + 1.6)]);
  }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
  const tr = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x2f4c92, transparent: true, opacity: .95 })); tr.position.y = G + .025; tr.userData.noAO = true; group.add(tr);
  const pg = new THREE.CircleGeometry(.3, 14); pg.rotateX(-PI / 2);
  const pm = inst(pg, new THREE.MeshBasicMaterial({ color: 0x3a5aa6 }), pads.length, (i, d) => { d.position.set(pads[i][0], G + .03, pads[i][1]); }, { to: group, cast: false, recv: false }); pm.userData.noAO = true;
  /* chips at the far end of some bundles, each with a lamp */
  const cb = new THREE.BoxGeometry(1, 1, 1);
  inst(cb, M.dark, chips.length, (i, d) => { const [x, z, ry, w, l] = chips[i]; d.position.set(x, G + .2, z); d.rotation.y = ry; d.scale.set(w, .4, l); }, { to: group, cast: false });
  inst(cb, M.panel, chips.length, (i, d) => { const [x, z, ry, w, l] = chips[i]; d.position.set(x, G + .42, z); d.rotation.y = ry; d.scale.set(w - .5, .06, l - .5); }, { to: group, cast: false });
  const lampM = new THREE.MeshBasicMaterial(), lamps = inst(new THREE.SphereGeometry(.14, 10, 8), lampM, chips.length, (i, d) => { const [x, z] = chips[i]; d.position.set(x, G + .5, z); return C.cyan; }, { to: group, cast: false, recv: false }); lamps.userData.noAO = true;
  const lc = new THREE.Color();
  if (chips.length) tickers.push(t => { for (let i = 0; i < chips.length; i++) lamps.setColorAt(i, lc.set(i % 3 ? C.cyan : C.orange).multiplyScalar(.5 + 1.6 * Math.pow(.5 + .5 * Math.sin(t * 2.2 + i * 1.9), 3))); lamps.instanceColor.needsUpdate = true; });
  /* pulses of light that run along the traces: orange toward the machine, cyan away from it */
  const NPU = 26, run = [0, 1].map(k => { const im = instDyn(new THREE.BoxGeometry(1.1, .05, .14), glow(k ? C.cyan : C.orange, k ? 1.5 : 1.9), NPU, { to: group }); im.userData.noAO = true; return { im, list: Array.from({ length: NPU }, () => ({ p: paths[Math.floor(R() * paths.length)], sp: 9 + R() * 9, ph: R() * 40, gap: 6 + R() * 30 })) }; });
  ups.push(t => run.forEach((r, k) => r.im.upd((i, d) => {
    const q = r.list[i], tot = q.p.L[3], s0 = (t * q.sp + q.ph) % (tot + q.gap); if (s0 > tot) { d.scale.setScalar(.001); return; }
    const s = k ? s0 : tot - s0; let j = 0; while (j < 2 && s > q.p.L[j + 1]) j++;
    const A = q.p.P[j], B = q.p.P[j + 1], f = (s - q.p.L[j]) / (q.p.L[j + 1] - q.p.L[j]);
    d.position.set(A[0] + (B[0] - A[0]) * f, G + .06, A[1] + (B[1] - A[1]) * f); d.rotation.y = -Math.atan2(B[1] - A[1], B[0] - A[0]);
  })));

  /* ---------- cooling units behind the Token Factory: three fans that never stop ---------- */
  const fans = [];
  const cool = grp({ p: [-27, G, -20.5], to: group });
  rbox(13, .24, 5, .06, M.panel, { p: [0, .12, 0], to: cool });
  [-4, 0, 4].forEach((x, i) => {
    const u = grp({ p: [x, .24, 0], to: cool });
    cyl(1.5, 1.7, 2.1, M.shell, { p: [0, 1.05, 0], to: u }, 32); cyl(1.72, 1.72, .14, M.dark, { p: [0, .07, 0], to: u }, 32);
    torus(1.53, .07, M.orange, { p: [0, 2.1, 0], r: [PI / 2, 0, 0], to: u }); cyl(1.36, 1.36, .5, M.black, { p: [0, 1.9, 0], to: u }, 28);
    const fan = grp({ p: [0, 2.2, 0], to: u }); for (let k = 0; k < 5; k++) { const bl = grp({ r: [0, k / 5 * TAU, 0], to: fan }); box(1.15, .03, .36, M.steel, { p: [.7, 0, 0], r: [.32, 0, 0], to: bl, cast: false }); } cyl(.22, .22, .14, M.orange, { to: fan }, 16);
    fans.push([fan, 5 + i * 1.3]);
    [.5, .95, 1.4].forEach(r => torus(r, .018, M.dark, { p: [0, 2.36, 0], r: [PI / 2, 0, 0], to: u, cast: false })); [0, PI / 2].forEach(a => box(2.9, .03, .04, M.dark, { p: [0, 2.36, 0], r: [0, a, 0], to: u, cast: false }));
    vent(.9, .5, { p: [0, .9, 1.63], to: u }); beacon({ p: [x + 1.9, .24, 1.9], to: cool, m: i === 1 ? M.glowB : M.glowO });
    const lb = label(`COOLING 0${i + 1}`, { h: .17, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); lb.position.set(0, 1.5, 1.66); u.add(lb);
  });
  cool.add(pipe([[-5.6, .55, -1.9], [5.9, .55, -1.9], [9.5, .55, -1.2], [13.5, 1.5, .8], [17.6, 2.4, 2.6]], .16, M.mid, { n: 60 }));
  [-4, 0, 4].forEach(x => cool.add(pipe([[x, .55, -1.9], [x, .55, -1.5]], .13, M.mid, { flanges: false })));
  fans.forEach(([f]) => weld(f)); weld(cool, fans.map(f => f[0]));
  ups.push((t) => fans.forEach(([f, sp]) => { f.rotation.y = t * sp; }));

  /* ---------- text silos behind the Prediction Tower: the reading the model learned from ---------- */
  const silo = grp({ p: [23.5, G, -21.5], to: group }), levels = [];
  rbox(11.5, .24, 4.6, .06, M.panel, { p: [0, .12, 0], to: silo });
  [-3.6, 0, 3.6].forEach((x, i) => {
    const u = grp({ p: [x, .24, 0], to: silo }), hh = 4.6 + (i === 1 ? .8 : 0);
    cyl(1.35, 1.35, hh, M.shell, { p: [0, hh / 2, 0], to: u }, 32); sph(1.35, M.shell, { p: [0, hh, 0], s: [1, .42, 1], to: u }, 32, 14);
    [.5, hh * .5, hh - .2].forEach(y => torus(1.37, .05, M.grey, { p: [0, y, 0], r: [PI / 2, 0, 0], to: u }));
    torus(1.37, .07, M.orange, { p: [0, 1.1, 0], r: [PI / 2, 0, 0], to: u }); cyl(.2, .2, .5, M.dark, { p: [0, hh + .7, 0], to: u }, 12);
    /* a sight glass that shows how full it is */
    box(.2, hh - 1.6, .06, M.black, { p: [0, hh / 2 + .2, 1.36], to: u, cast: false });
    const lv = box(.12, 1, .04, i === 1 ? M.glowOs : M.glowB, { p: [0, 1.1, 1.4], to: u, cast: false }); lv.userData.noAO = true; levels.push([lv, hh - 1.9, .45 + i * .2]);
    /* ladder */
    [-.16, .16].forEach(k => box(.03, hh - .4, .03, M.steel, { p: [.75 + k, hh / 2, 1.16], to: u, cast: false })); for (let y = .5; y < hh - .2; y += .34) box(.32, .025, .025, M.steel, { p: [.75, y, 1.16], to: u, cast: false });
    const lb = label(`TEXT SILO 0${i + 1}`, { h: .2, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); lb.position.set(-.6, 1.75, 1.27); lb.rotation.y = -.45; u.add(lb);
  });
  silo.add(pipe([[-5.4, .6, 1.6], [-8.5, .6, 1.6], [-11.5, 1.6, 2.6], [-14.8, 2.4, 3.6]], .16, M.mid, { n: 50 }));
  silo.add(pipe([[-3.6, .6, 1.2], [3.6, .6, 1.2]], .11, M.orange, { flanges: false, n: 20 }));
  weld(silo, levels.map(l => l[0]));
  ups.push(t => levels.forEach(([lv, hh, k], i) => { const f = clamp(k + Math.sin(t * .35 + i * 2) * .12, .1, 1) * hh; lv.scale.y = f; lv.position.y = 1.0 + f / 2; }));

  /* ---------- the compute hall out front: rows of racks with blinking lamps ---------- */
  const hall = grp({ p: [-9.5, G, 31.5], r: [0, .12, 0], to: group }), RK = [];
  rbox(13.4, .2, 6.2, .06, M.panel, { p: [0, .1, 0], to: hall }); box(13, .03, .05, M.glowOs, { p: [0, .16, 3.12], to: hall, cast: false });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) RK.push([-5.6 + i * 1.4, r ? 1.3 : -1.5]);
  inst(new THREE.BoxGeometry(1.1, 2.2, 1.2), M.dark, RK.length, (i, d) => { d.position.set(RK[i][0], 1.3, RK[i][1]); }, { to: hall });
  inst(new THREE.BoxGeometry(1.14, .08, 1.24), M.shell, RK.length, (i, d) => { d.position.set(RK[i][0], 2.44, RK[i][1]); }, { to: hall, cast: false });
  inst(new THREE.BoxGeometry(.96, 1.9, .02), M.black, RK.length, (i, d) => { d.position.set(RK[i][0], 1.3, RK[i][1] + .61); }, { to: hall, cast: false });
  const NL = RK.length * 10, rl = inst(new THREE.BoxGeometry(.3, .045, .02), new THREE.MeshBasicMaterial(), NL, (i, d) => { const k = Math.floor(i / 10), j = i % 10; d.position.set(RK[k][0] + (j % 2 ? .2 : -.2), .55 + Math.floor(j / 2) * .36, RK[k][1] + .625); return C.cyan; }, { to: hall, cast: false, recv: false }); rl.userData.noAO = true;
  const RC = [C.cyan, C.mint, C.cyan, C.orange, C.blue];
  tickers.push(t => { for (let i = 0; i < NL; i++) { const on = Math.sin(t * (2 + (i * 13 % 7)) + i * 3.3) > -.35; rl.setColorAt(i, lc.set(on ? RC[(i * 7) % RC.length] : 0x14264f).multiplyScalar(on ? 1.5 : 1)); } rl.instanceColor.needsUpdate = true; });
  const hl = label('COMPUTE HALL', { h: .5, font: FONT_M, weight: 700, color: SETINK, px: 96 }); hl.rotation.x = -PI / 2; hl.position.set(-3.6, .02, 3.9); hall.add(hl);

  /* ---------- cable trays on the ground from the compute hall to every room, with pulses of work running along them ---------- */
  const trays = [], tp = [];
  [-21.75, -7.25, 7.25, 21.75].forEach((x, i) => { const hx = -12.5 + i * 2, zc = i ? 15.5 + i * 1.5 : 17, P = [[hx, 28.3], [hx, zc], [x, zc], [x, 6.3]]; const L = [0]; for (let k = 0; k < 3; k++) { L.push(L[k] + Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1])); trays.push([P[k], P[k + 1]]); } tp.push({ P, L }); });
  inst(cb, M.panel, trays.length, (i, d) => { const [A, B] = trays[i], dx = B[0] - A[0], dz = B[1] - A[1]; d.position.set((A[0] + B[0]) / 2, G + .04, (A[1] + B[1]) / 2); d.scale.set(Math.abs(dx) + .42, .08, Math.abs(dz) + .42); }, { to: group, cast: false });
  const tl = []; trays.forEach(([A, B]) => tl.push(A[0], 0, A[1], B[0], 0, B[1]));
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tl, 3));
  const tln = new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: 0x3f66c0 })); tln.position.y = G + .085; tln.userData.noAO = true; group.add(tln);
  const NTP = 16, tpk = instDyn(new THREE.BoxGeometry(.7, .05, .16), glow(C.cyan, 1.7), NTP, { to: group }); tpk.userData.noAO = true;
  ups.push(t => tpk.upd((i, d) => { const q = tp[i % 4], tot = q.L[3], s = (t * 7 + i * 9.7) % (tot + 4); if (s > tot) { d.scale.setScalar(.001); return; } let j = 0; while (j < 2 && s > q.L[j + 1]) j++; const A = q.P[j], B = q.P[j + 1], f = (s - q.L[j]) / (q.L[j + 1] - q.L[j]); d.position.set(A[0] + (B[0] - A[0]) * f, G + .1, A[1] + (B[1] - A[1]) * f); d.rotation.y = -Math.atan2(B[1] - A[1], B[0] - A[0]); }));

  /* ---------- a far skyline of server towers: quiet silhouettes against the horizon, a few lit floors ---------- */
  const NT = 130, tw = []; for (let i = 0; i < NT; i++) { const a = i / NT * TAU + R() * .04, rr = 230 + R() * 130, h = 7 + Math.pow(R(), 2.2) * 38, w = 5 + R() * 9; tw.push([Math.cos(a) * rr, Math.sin(a) * rr, w, h, w * (.6 + R() * .6), R() * PI, rr]); }
  const far = new THREE.Color(0x0c1a3c), near = new THREE.Color(0x0f2148), tc = new THREE.Color();
  inst(cb, new THREE.MeshBasicMaterial(), NT, (i, d) => { const [x, z, w, h, dp, ry, rr] = tw[i]; d.position.set(x, G + h / 2, z); d.scale.set(w, h, dp); d.rotation.y = ry; return tc.copy(near).lerp(far, (rr - 230) / 130).getHex(); }, { to: group, cast: false, recv: false });
  const wins = []; tw.forEach(([x, z, w, h, dp, ry]) => { const n = Math.floor(R() * 4); for (let k = 0; k < n; k++) wins.push([x, G + h * (.2 + R() * .75), z, w * 1.01, dp * 1.01, ry, R() > .85 ? 0x7a3418 : 0x1b4488]); });
  inst(cb, new THREE.MeshBasicMaterial(), wins.length, (i, d) => { const [x, y, z, w, dp, ry, c] = wins[i]; d.position.set(x, y, z); d.scale.set(w, .22, dp); d.rotation.y = ry; return c; }, { to: group, cast: false, recv: false });

  /* ---------- service drones that fly slow laps round the outside of the machine, never over the rooms ---------- */
  const rotorM = mat(0x9fc4ff, { r: .3, o: .28 });
  const drones = [0, 1, 2].map(i => {
    const d = grp({ to: group }); rbox(.52, .16, .52, .05, M.shell, { to: d }); rbox(.3, .1, .3, .04, M.dark, { p: [0, -.11, 0], to: d });
    [PI / 4, -PI / 4].forEach(a => box(1.36, .04, .08, M.dark, { r: [0, a, 0], to: d }));
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { cyl(.05, .05, .1, M.orange, { p: [a * .48, .05, b * .48], to: d }, 8); const r = cyl(.3, .3, .012, rotorM, { p: [a * .48, .11, b * .48], to: d, cast: false }, 20); r.userData.noAO = true; });
    const l = sph(.07, i % 2 ? M.glowB : M.glowO, { p: [0, -.18, 0], to: d, cast: false }, 10, 8); l.userData.noAO = true; d.position.set(0, 0, 0); return weld(d);
  });
  ups.push(t => drones.forEach((d, i) => { const a = t * (.11 + i * .02) + i * 2.1, rx = 41 - i * 2.5, rz = 31 - i * 2.5; d.position.set(Math.cos(a) * rx, 6.4 + i * 1.1 + Math.sin(t * 1.3 + i) * .25, -5 + Math.sin(a) * rz); d.rotation.set(0, -a, .1); }));

  /* ---------- motes of light rising through the air above the machine ---------- */
  const air = motes(520, [-38, 38, G, 13, -24, 9], { seed: 9, size: .1, o: .5 }); group.add(air);

  return { update(t, dt) { for (const f of ups) f(t, dt); air.update(t, dt); } };
}
