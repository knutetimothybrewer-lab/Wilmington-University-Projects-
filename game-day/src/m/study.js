/* The night before: between the workouts he studies at his desk by lamplight, because training is mental too.
   A small room at night with rain on the window, the training log on the wall (three weeks ticked), the course open on a
   laptop, a mug steaming, and the AI coach drone hovering at his shoulder with his study streak.
   Shots: across the desk past the lamp to his face, then over his shoulder onto the notebook and the screen. */
import { THREE, PI, TAU, clamp, lerp, ss, v3, mat, glow, mesh, box, cyl, sph, plane, grp, bar, rbox, ctex, rng, FONT_V, FONT_D } from '../kit.js';
import { lockArm, torsoPoint } from './rig.js';
import { hr } from '../fx.js';
import { logTex, drawWU, GOLD, GREEN } from './common.js';
import { STATS } from './buddy.js';

const S = .6, DESK = .62, DZ = .7;     /* desk top height and the middle of its depth (metres) */

export function study(C, O) {
  const { cat, fx } = C, g = C.set(O), R = rng(77);
  /* ---- the room: plank floor, painted walls, a window on his left with rain running down it and the town at night beyond ---- */
  plane(8, 8, mat(0x3b2a1e, { r: .55, t: 'wood', ts: .5 }), { r: [-PI / 2, 0, 0], to: g });
  const wallM = mat(0x2c3540, { r: .92, t: 'stucco', ts: .8 });
  plane(8, 3.2, wallM, { p: [0, 1.6, -1.55], to: g });
  plane(8, 3.2, wallM, { p: [-2.0, 1.6, 0], r: [0, PI / 2, 0], to: g });
  plane(8, 3.2, wallM, { p: [0, 1.6, 3.4], r: [0, PI, 0], to: g });
  plane(8, 8, mat(0x1b2027, { r: 1 }), { p: [0, 3.0, 0], r: [PI / 2, 0, 0], to: g });
  box(8, .12, .03, mat(0x1d2228, { r: .6 }), { p: [0, .06, -1.53], to: g });
  /* left wall with the window (x = 1.7): wall pieces round the opening, frame, glass with drops, the town outside */
  const WX = 1.7, wz0 = -.1, wz1 = 1.5, wy0 = .78, wy1 = 2.25;
  plane(8, wy0, wallM, { p: [WX, wy0 / 2, .9], r: [0, -PI / 2, 0], to: g });
  plane(8, 3.2 - wy1, wallM, { p: [WX, (3.2 + wy1) / 2, .9], r: [0, -PI / 2, 0], to: g });
  plane(4, wy1 - wy0, wallM, { p: [WX, (wy0 + wy1) / 2, wz0 - 2], r: [0, -PI / 2, 0], to: g });
  plane(4, wy1 - wy0, wallM, { p: [WX, (wy0 + wy1) / 2, wz1 + 2], r: [0, -PI / 2, 0], to: g });
  const frameM = mat(0xe8e4da, { r: .5 });
  [[wy0, 1], [wy1, 1]].forEach(([y]) => box(.12, .06, wz1 - wz0 + .1, frameM, { p: [WX - .02, y, (wz0 + wz1) / 2], to: g }));
  [wz0, (wz0 + wz1) / 2, wz1].forEach(z => box(.12, wy1 - wy0, .05, frameM, { p: [WX - .02, (wy0 + wy1) / 2, z], to: g }));
  box(.3, .04, wz1 - wz0 + .3, frameM, { p: [WX - .12, wy0 - .03, (wz0 + wz1) / 2], to: g });
  const town = ctex(1024, 512, (c, w, h) => {
    const grd = c.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#05080f'); grd.addColorStop(.6, '#0e1626'); grd.addColorStop(1, '#1b2232'); c.fillStyle = grd; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const x = R() * w, bw = 30 + R() * 90, bh = 60 + R() * 220; c.fillStyle = '#070a10'; c.fillRect(x, h - bh, bw, bh); for (let k = 0; k < 14; k++) if (R() < .5) { c.fillStyle = R() < .7 ? 'rgba(255,200,120,.9)' : 'rgba(170,210,255,.85)'; c.fillRect(x + 4 + R() * (bw - 10), h - bh + 6 + R() * (bh - 12), 4, 5); } }
    for (let i = 0; i < 70; i++) { const x = R() * w, y = h * (.55 + R() * .45), r = 3 + R() * 16, cc = R() < .6 ? '255,190,110' : R() < .5 ? '140,190,255' : '255,120,90'; const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${cc},.9)`); gr.addColorStop(1, `rgba(${cc},0)`); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
  });
  plane(9, 4.5, new THREE.MeshBasicMaterial({ map: town, color: new THREE.Color(1.5, 1.5, 1.5) }), { p: [WX + 3.5, 1.4, .7], r: [0, -PI / 2, 0], to: g });
  const dropsT = ctex(512, 512, (c, w) => { c.clearRect(0, 0, w, w); for (let i = 0; i < 520; i++) { const x = R() * w, y = R() * w, r = .8 + R() * R() * 4.5; c.fillStyle = `rgba(210,225,255,${(.18 + R() * .3).toFixed(2)})`; c.beginPath(); c.ellipse(x, y, r, r * 1.2, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x - r * .3, y - r * .5, 1, 1); } }, { repeat: [2, 1.2] });
  const streakT = ctex(256, 512, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 22; i++) { const x = R() * w, y0 = R() * h, L = 40 + R() * 160; const gr = c.createLinearGradient(0, y0, 0, y0 + L); gr.addColorStop(0, 'rgba(200,220,255,0)'); gr.addColorStop(1, 'rgba(220,235,255,.45)'); c.strokeStyle = gr; c.lineWidth = 1.5 + R() * 2; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + (R() - .5) * 6, y0 + L); c.stroke(); } }, { repeat: [3, 1] });
  const glassM = new THREE.MeshBasicMaterial({ map: dropsT, transparent: true, depthWrite: false });
  plane(wz1 - wz0, wy1 - wy0, glassM, { p: [WX - .005, (wy0 + wy1) / 2, (wz0 + wz1) / 2], r: [0, -PI / 2, 0], to: g });
  const streakM = new THREE.MeshBasicMaterial({ map: streakT, transparent: true, depthWrite: false });
  plane(wz1 - wz0, wy1 - wy0, streakM, { p: [WX - .008, (wy0 + wy1) / 2, (wz0 + wz1) / 2], r: [0, -PI / 2, 0], to: g });
  /* back wall: the training log (three weeks ticked), a WU pennant, a shelf of books; a bookcase on the right wall */
  const board = grp({ p: [-.5, 1.62, -1.53], to: g });
  box(1.08, .82, .03, mat(0xb9bec4, { r: .35, m: .7 }), { to: board });
  plane(1.02, .765, new THREE.MeshStandardMaterial({ map: logTex(3), roughness: .3 }), { p: [0, 0, .017], to: board });
  const pen = ctex(1024, 400, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = GREEN; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h / 2); c.lineTo(0, h); c.closePath(); c.fill(); c.fillStyle = GOLD; c.fillRect(0, 0, 70, h); c.font = `bold 150px ${FONT_V}`; c.textBaseline = 'middle'; c.fillText('WILDCATS', 110, h / 2 + 8); }, {});
  plane(1.0, .4, new THREE.MeshStandardMaterial({ map: pen, transparent: true, alphaTest: .4, roughness: .9, side: THREE.DoubleSide }), { p: [.75, 1.95, -1.52], r: [0, 0, -.06], to: g });
  const shelfM = mat(0x4a3424, { r: .6, t: 'wood', ts: .4 });
  box(1.1, .03, .22, shelfM, { p: [.75, 1.42, -1.44], to: g });
  const bookCols = [0x7a1f1f, 0x1f4a7a, 0x2c6b3a, 0x8a6a2a, 0x3a3a46, 0x6b2c5a, 0xb08a3a];
  for (let i = 0, x = .28; i < 16; i++) { const w = .03 + R() * .03, h = .18 + R() * .08; box(w, h, .16, mat(bookCols[i % 7], { r: .7 }), { p: [x + w / 2, 1.435 + h / 2, -1.44], r: [0, 0, i === 11 ? .3 : 0], to: g }); x += w + .004; }
  const bc = grp({ p: [-1.95, 0, .3], r: [0, PI / 2, 0], to: g });
  box(1.2, 2.1, .32, shelfM, { p: [0, 1.05, 0], to: bc });
  for (let k = 0; k < 5; k++) for (let i = 0, x = -.55; i < 22 && x < .52; i++) { const w = .028 + R() * .035, h = .2 + R() * .1; box(w, h, .2, mat(bookCols[(i + k) % 7], { r: .75 }), { p: [x + w / 2, .12 + k * .4 + h / 2, .08], to: bc }); x += w + .003; }
  /* the desk: top, legs and a drawer block; the chair */
  const deskM = mat(0x6a4a30, { r: .42, t: 'wood', ts: .35 });
  box(1.9, .04, .62, deskM, { p: [.1, DESK - .02, DZ], to: g, cast: true });
  [[-.8, DZ - .27], [-.8, DZ + .27], [1.0, DZ - .27], [1.0, DZ + .27]].forEach(([x, z]) => box(.05, DESK - .04, .05, deskM, { p: [x, (DESK - .04) / 2, z], to: g, cast: true }));
  box(.42, .5, .55, deskM, { p: [.78, .3, DZ], to: g, cast: true });
  const chairM = mat(0x3d2a1c, { r: .5, t: 'wood', ts: .4 });
  box(.56, .035, .46, chairM, { p: [0, .19, -.02], to: g, cast: true });
  [[-.24, -.2], [.24, -.2], [-.24, .17], [.24, .17]].forEach(([x, z]) => box(.035, .19, .035, chairM, { p: [x, .095, z], to: g }));
  /* on the desk: the laptop with the course on its screen, the notebook, books, a mug, the lamp */
  const scr = ctex(1024, 680, (c, w, h) => {
    c.fillStyle = '#f5f6f8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#0b6b3a'; c.fillRect(0, 0, w, 96); c.fillStyle = GOLD; c.fillRect(0, 96, w, 8);
    c.fillStyle = '#ffffff'; c.font = `bold 44px ${FONT_V}`; c.textBaseline = 'middle'; c.fillText('MED 7830', 40, 50);
    c.font = `34px ${FONT_D}`; c.fillText('AI LITERACY FOR EDUCATORS', 290, 52);
    c.fillStyle = '#1b2a22'; c.font = `bold 54px ${FONT_D}`; c.fillText('WEEK 4 · EVERY LEARNER', 50, 180);
    c.fillStyle = '#5d6a63'; c.font = '30px Georgia, serif'; ['Adapting AI tools for diverse learners', 'Accommodations vs. modifications', 'Check for bias before you share'].forEach((l, i) => { c.fillText('•  ' + l, 60, 260 + i * 54); });
    c.fillStyle = '#e7ece9'; c.fillRect(50, 450, w - 100, 150); c.strokeStyle = '#0b6b3a'; c.lineWidth = 4; c.strokeRect(50, 450, w - 100, 150);
    c.fillStyle = '#26352d'; c.font = 'italic 30px Georgia, serif'; c.fillText('Prompt: Rewrite this lesson for a student who…', 76, 500);
    c.fillStyle = '#0b6b3a'; c.fillRect(76, 540, 4, 38);
  });
  const lap = grp({ p: [.34, DESK, DZ + .28], r: [0, -.28, 0], to: g });
  rbox(.4, .018, .27, .008, mat(0x8e959d, { r: .3, m: .85 }), { p: [0, .009, 0], to: lap, cast: true });
  const lid = grp({ p: [0, .018, .135], r: [-.28, 0, 0], to: lap });
  rbox(.4, .27, .012, .008, mat(0x8e959d, { r: .3, m: .85 }), { p: [0, .135, .006], to: lid, cast: true });
  plane(.37, .245, new THREE.MeshBasicMaterial({ map: scr, color: new THREE.Color(1.25, 1.25, 1.25), toneMapped: true }), { p: [0, .135, -.0005], r: [0, PI, 0], to: lid });
  const noteT = ctex(1024, 700, (c, w, h) => {
    c.fillStyle = '#fbf8ef'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(w / 2 - 3, 0, 6, h);
    c.strokeStyle = 'rgba(80,120,200,.35)'; c.lineWidth = 2; for (let y = 70; y < h; y += 42) { c.beginPath(); c.moveTo(20, y); c.lineTo(w - 20, y); c.stroke(); }
    c.strokeStyle = 'rgba(200,60,60,.4)'; c.beginPath(); c.moveTo(80, 0); c.lineTo(80, h); c.stroke(); c.beginPath(); c.moveTo(w / 2 + 70, 0); c.lineTo(w / 2 + 70, h); c.stroke();
    c.fillStyle = '#2a3550'; c.font = "italic 30px 'Segoe Print', 'Comic Sans MS', cursive";
    ['Every learner:', '- read aloud option', '- chunk the steps', '- check AI output', '  for bias!', 'try: same prompt,', '  3 tools'].forEach((l, i) => c.fillText(l, 96, 62 + i * 42));
    ['Accommodate =', '  same goal,', '  new access', 'Modify =', '  new goal'].forEach((l, i) => c.fillText(l, w / 2 + 86, 62 + i * 42));
  });
  const note = grp({ p: [-.2, DESK + .002, DZ - .12], r: [0, .1, 0], to: g });
  box(.44, .012, .3, mat(0xf4efe2, { r: .9 }), { p: [0, .006, 0], to: note, cast: true });
  plane(.43, .29, new THREE.MeshStandardMaterial({ map: noteT, roughness: .92 }), { p: [0, .0125, 0], r: [-PI / 2, 0, 0], to: note });
  [[0x7a1f1f, .05], [0x1f4a7a, .045], [0x2c6b3a, .055]].reduce((y, [c, h]) => { box(.26, h, .19, mat(c, { r: .7 }), { p: [.86, DESK + y + h / 2, DZ + .2], r: [0, .12 + y * 2, 0], to: g, cast: true }); return y + h; }, 0);
  const mugP = [.66, DESK, DZ - .1];
  cyl(.042, .038, .1, mat(0x0b6b3a, { r: .35 }), { p: [mugP[0], DESK + .05, mugP[2]], to: g, cast: true }, 28);
  cyl(.036, .036, .004, mat(0x2a1a10, { r: .15 }), { p: [mugP[0], DESK + .094, mugP[2]], to: g }, 24);
  /* the lamp: a weighted base, two arms and a shade aimed down at the notebook; the bulb is the room's main light */
  const LB = [-1.12, DESK, DZ + .14], LH = [-.86, DESK + .44, DZ - .02];
  const lampM = mat(0x1f3b2c, { r: .35, m: .6 });
  cyl(.09, .1, .03, lampM, { p: [LB[0], DESK + .015, LB[2]], to: g, cast: true }, 28);
  const elbow = [LB[0] - .06, DESK + .3, LB[2] + .05];
  g.add(bar([LB[0], DESK + .03, LB[2]], elbow, .009, lampM)); g.add(bar(elbow, LH, .009, lampM));
  const shade = grp({ p: LH, to: g }); shade.lookAt(O.x - .1, O.y + DESK, O.z + DZ - .1);
  mesh(new THREE.ConeGeometry(.1, .14, 32, 1, true), mat(0x1f3b2c, { r: .4, m: .5, side: THREE.DoubleSide }), { p: [0, 0, .05], r: [-PI / 2, 0, 0], to: shade, cast: true });
  sph(.035, glow(0xffd7a0, 12), { p: [0, 0, .07], to: shade, cast: false });
  /* the pencil in his paw */
  const pencil = C.prop(grp());
  cyl(.0065, .0065, .2, mat(0xf2b81c, { r: .55 }), { to: pencil }, 6);
  cyl(.0065, .0008, .026, mat(0xe6c9a0, { r: .7 }), { p: [0, -.113, 0], to: pencil }, 6);
  cyl(.0068, .0068, .02, mat(0xd8a0a0, { r: .8 }), { p: [0, .11, 0], to: pencil }, 6);
  const PAX = v3(-.32, .78, -.54).normalize(), _q = new THREE.Quaternion();

  /* ---- the action: he writes, glances up at the screen, writes on; a page flutters; steam rises from the mug ---- */
  const tmp = v3();
  function act(a, t) {
    const up = ss(a, .62, .8) * (1 - ss(a, 1.25, 1.45));          /* the glance up at the screen */
    const wr = Math.sin(a * 13) * .012, wr2 = Math.cos(a * 9.1) * .008;
    cat.wear([]);
    cat.pose({ bob: -.3, lean: [.3 - .06 * up, 0, 0], head: [.16 - .2 * up, .04 * Math.sin(a * 1.3), 0], look: [-.1, lerp(-.55, .05, up)],
      legL: [1.42, 1.48, .06, .12], legR: [1.42, 1.48, .06, .12], jaw: .06, mood: .3, t, pos: [O.x, O.y, O.z], face: 0 });
    cat.root.scale.setScalar(S); cat.root.updateMatrixWorld(true);
    /* right paw writes along the line (the pencil's tip on the paper, the fist round its middle); left paw holds the page down */
    const nb = note.position, line = (a * .32) % 1;
    const tip = v3(O.x + nb.x - .14 + .2 * line + wr, O.y + DESK + .016, O.z + nb.z - .03 + wr2 * .5 + Math.floor(a * .32) * .03);
    const mid = tip.clone().addScaledVector(PAX, .126 + Math.max(0, wr2) * .4);
    lockArm(cat, 'R', mid, v3(-.6, -1, -.4).normalize(), PAX, 1, .7);
    pencil.position.copy(mid); pencil.quaternion.copy(_q.setFromUnitVectors(v3(0, 1, 0), PAX)); pencil.visible = true;
    lockArm(cat, 'L', v3(O.x + nb.x + .27, O.y + DESK + .035, O.z + nb.z + .13), v3(.6, -1, -.2).normalize(), v3(-1, .1, .25).normalize(), .25, .1);
    /* steam off the mug */
    for (let i = 0; i < 18; i++) { const k = (t * .35 + hr(i, 1)) % 1; fx.mist.add(O.x + mugP[0] + Math.sin(t * 1.3 + i) * .02 * k, O.y + DESK + .1 + k * .32, O.z + mugP[2] + Math.cos(t + i * 2) * .015 * k, .025 + k * .09, [1, .96, .9], .16 * Math.sin(PI * k)); }
    /* dust motes in the lamp light */
    for (let i = 0; i < 40; i++) fx.glints.add(O.x - .5 + hr(i, 3) * .6 + Math.sin(t * .2 + i) * .03, O.y + DESK + .1 + hr(i, 4) * .5, O.z + DZ - .25 + hr(i, 5) * .4, .002 + hr(i, 6) * .003, [1, .85, .6], .4 * Math.sin(t * 1.4 + i * 2) ** 2);
    /* the rain keeps running down the glass */
    streakT.offset.y = -t * .45;
    /* the AI coach at his left shoulder: tonight's streak */
    C.buddy.show({ at: [O.x + .78, O.y + 1.36, O.z + .92], face: [O.x, O.y + 1.1, O.z + .2], cam: C.camera, stat: STATS[0], k: ss(a, .12, .42), count: ss(a, .2, 1.1), t, side: 1, size: 1.0, off: [.07, -.25] });
    return { focusAt: cat.root.position };
  }

  return {
    g, act,
    look: { top: 0x070a12, mid: 0x0b1220, hor: 0x111a2a, fog: [0x0a0e16, .02], exp: 1.05, env: .25,
      key: [0xffc98e, .55, [-.6, .9, .7]], rim: [0x8fb4ff, 1.5, [1, .35, .25]], fill: [0x9ec0ff, .35, [.1, .2, 1]], hemi: [0x2a3a5a, 0x120c08, .18], gain: [1.0, 1.62, 1.0],
      pts: [[0xffc27a, 1.5, [LH[0] + .05, LH[1] - .08, LH[2]], 3.0], [0xa8c8ff, .55, [.22, DESK + .2, DZ + .02], 1.2]], shadow: 2 },
    envAt: [0, 1.2, .9],
    lightAt: LH,
    post: { bloom: .65, bloomT: .9, ao: .9, dof: .6, flare: 0, grain: .036, vig: .48, sat: 1.0, con: .16, shaft: [0] },
    shots: [
      /* across the desk, past the glowing lamp to his face; a slow push in */
      { a: 0, cam(u) { const k = ss(u, 0, 1.1); return { pos: [lerp(-1.25, -1.12, k), lerp(1.2, 1.16, k), lerp(2.4, 2.12, k)], look: [.36, 1.06, .3], fov: 32, focus: 2.2 - .3 * k, dof: .75, hand: .004 }; } },
      /* the insert: high over the desk onto the paw writing in the notebook, his face soft above */
      { a: 1.05, cam(u) { const k = ss(u, 0, 1.05); return { pos: [lerp(-.42, -.36, k), lerp(1.36, 1.3, k), lerp(1.52, 1.42, k)], look: [-.18, DESK + .02, DZ - .14], fov: 38, focus: 1.12, dof: .6, hand: .003 }; } },
    ],
  };
}
