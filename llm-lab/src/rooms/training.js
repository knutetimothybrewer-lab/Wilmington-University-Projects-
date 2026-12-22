/* Room 05, the Training Vault: where the machine's dials were set, long before your prompt. Data in, practice tests, dials turned. */
import { THREE, C, CSS, mat, glow, mesh, box, rbox, cyl, sph, cone, torus, grp, ctex, v3, clamp, lerp, ss, seg, eIO, PI, TAU, rng, inst, FONT_M, FONT_H, SKETCH, extra } from '../kit.js';
import { M, label, tag, screen, scr, scrText, robotArm, dial, consoleDesk, beacon, platform, backWall, wallSign, ring, lines, gear, vent, pipe } from '../parts.js';
import { stand } from '../cat.js';
import { sparkPool } from '../detail.js';
import { panel, big, kv, meter, spark, toggles, slider, button, note, row, chips, h, esc } from '../hud.js';

const W = 17, D = 9.5, BZ = -D / 2 + .25;
const TESTS = [
  { q: 'The cat sat on the', a: 'mat', g: ['zxq', 'the', 'floor', 'mat'] },
  { q: 'Once upon a', a: 'time', g: ['qqv', 'of', 'day', 'time'] },
  { q: 'Two plus two equals', a: 'four', g: ['wj', 'and', 'five', 'four'] },
  { q: 'The capital of France is', a: 'Paris', g: ['kp', 'the', 'London', 'Paris'] },
  { q: 'Roses are red, violets are', a: 'blue', g: ['mmx', 'a', 'red', 'blue'] },
];
export const errorAt = p => .07 + .88 * Math.exp(-4.4 * p);
const stage = p => (p < .12 ? 0 : p < .4 ? 1 : p < .72 ? 2 : 3);

export function build({ api }) {
  const group = grp(), shell = grp({ to: group }), mach = grp({ to: group });
  group.add(platform(W, D, { code: '05', name: 'Training Vault', sub: 'where the dials were set', rail: 3.6 }));
  /* the vault stands on columns behind and above the four rooms */
  const legs = grp({ to: group });
  for (let i = 0; i < 5; i++) [-1, 1].forEach(k => { const x = -W / 2 + 1.2 + i * (W - 2.4) / 4, z = k * (D / 2 - 1.1); cyl(.32, .4, 3.4, M.shell, { p: [x, -2.4, z], to: legs }, 16); cyl(.46, .46, .14, M.dark, { p: [x, -.76, z], to: legs }, 16); cyl(.5, .56, .22, M.dark, { p: [x, -4.0, z], to: legs }, 16); torus(.36, .03, M.orange, { p: [x, -1.6, z], r: [PI / 2, 0, 0], to: legs, cast: false }); });
  for (let i = 0; i < 4; i++) { const x0 = -W / 2 + 1.2 + i * (W - 2.4) / 4, x1 = x0 + (W - 2.4) / 4; [[x0, -1.1, x1, -3.6], [x1, -1.1, x0, -3.6]].forEach(a => { const d = v3(a[2] - a[0], a[3] - a[1], 0), b = cyl(.04, .04, d.length(), M.steel, { p: [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2, -(D / 2 - 1.1)], to: legs }, 6); b.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); }); }

  /* ---------- shell ---------- */
  const WH = 5.2;
  const bw = backWall(W - .3, WH, { p: [0, 0, BZ], to: shell, n: 10 });
  wallSign('05', 'Training Vault', 'where every dial was set · long before your prompt', { p: [-.2, 4.55, .14], w: 5.8, h: .95, to: bw });
  [-1, 1].forEach(k => { box(.25, WH * .6, 3.2, M.white, { p: [k * (W / 2 - .15), WH * .3, BZ + 1.7], to: shell }); box(.3, .16, 3.3, M.dark, { p: [k * (W / 2 - .15), WH * .6 + .06, BZ + 1.7], to: shell }); });

  /* ---------- the vault door: nothing written after the cutoff got in ---------- */
  const door = grp({ p: [-7.0, 2.05, BZ + .2], to: shell });
  torus(1.3, .2, M.dark, { to: door }, TAU, 48); cyl(1.22, 1.22, .22, M.shell, { r: [PI / 2, 0, 0], p: [0, 0, .05], to: door }, 48); torus(1.0, .05, M.orange, { p: [0, 0, .17], to: door, cast: false }, TAU, 48);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cyl(.07, .07, .12, M.steel, { p: [Math.cos(a) * 1.12, Math.sin(a) * 1.12, .19], r: [PI / 2, 0, 0], to: door }, 10); }
  const wheel = grp({ p: [0, 0, .32], to: door }); torus(.5, .05, M.steel, { to: wheel }, TAU, 32); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; const sp = cyl(.03, .03, .5, M.steel, { p: [Math.cos(a) * .25, Math.sin(a) * .25, 0], to: wheel }, 8); sp.rotation.z = a - PI / 2; } cyl(.12, .12, .14, M.orange, { r: [PI / 2, 0, 0], to: wheel }, 16);
  [-1, 1].forEach(k => rbox(.3, .5, .28, .05, M.dark, { p: [1.42, k * .7, .1], to: door }));
  const dl = label('KNOWLEDGE CUTOFF', { h: .2, font: FONT_M, weight: 700, color: '#fff', bg: CSS.orange, radius: .2, px: 72 }); dl.position.set(0, 1.78, .2); door.add(dl);
  const dl2 = label('LOCKED · TRAINING ENDED', { h: .13, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); dl2.position.set(0, -1.66, .15); door.add(dl2);
  const lockLamp = beacon({ p: [1.42, 1.25, .12], to: door });
  /* the cart of newer books that never made it in */
  const cart = grp({ p: [-7.1, 0, -1.7], r: [0, .25, 0], to: mach });
  rbox(1.5, .1, .9, .03, M.dark, { p: [0, .42, 0], to: cart }); [[-.6, -.33], [.6, -.33], [-.6, .33], [.6, .33]].forEach(([x, z]) => { cyl(.11, .11, .08, M.rubber, { p: [x, .11, z], r: [PI / 2, 0, 0], to: cart }, 12); box(.05, .24, .05, M.steel, { p: [x, .3, z], to: cart }); });
  cyl(.025, .025, .9, M.steel, { p: [-.75, .85, -.35], to: cart }, 6); cyl(.025, .025, .9, M.steel, { p: [-.75, .85, .35], to: cart }, 6); cyl(.025, .025, .7, M.steel, { p: [-.75, 1.3, 0], r: [PI / 2, 0, 0], to: cart }, 6);
  const br = rng(5); [[-.3, 0, 5], [.3, .05, 4], [0, -.02, 3]].forEach(([x, z, n], j) => { for (let i = 0; i < n; i++) rbox(.48, .1, .66, .02, [M.orange, M.navy, M.white, M.blue, M.grey][(i + j * 2) % 5], { p: [x + (br() - .5) * .06, .52 + i * .105, z], r: [0, (br() - .5) * .4, 0], to: cart }); });
  const ct = tag('WRITTEN AFTER THE CUTOFF · NEVER READ', { h: .17, font: FONT_M, weight: 700, color: '#fff', bg: CSS.dark, radius: .25, px: 72 }); ct.position.set(0, 1.75, 0); cart.add(ct);

  /* ---------- the library: the training data ---------- */
  const lib = grp({ p: [0, 0, BZ + .45], to: shell });
  const CASES = [-4.55, -2.25], CW = 2.1, SH = .66, NS = 6, books = [], gaps = [];
  const pal = [C.paper, C.sky, C.mid, C.navy, C.blue, C.orange, C.mint, C.paper, C.amber, C.cyan];
  const r = rng(21);
  CASES.forEach((cx, ci) => {
    rbox(CW + .16, NS * SH + .3, .5, .04, M.dark, { p: [cx, (NS * SH + .3) / 2, -.1], to: lib });
    for (let s = 0; s <= NS; s++) box(CW, .05, .46, M.shell, { p: [cx, .12 + s * SH, .02], to: lib });
    [-1, 1].forEach(k => box(.06, NS * SH + .2, .48, M.shell, { p: [cx + k * (CW / 2 + .03), (NS * SH + .2) / 2 + .04, .02], to: lib }));
    for (let s = 0; s < NS; s++) {
      /* some shelves have holes, and one bookcase has shelves that all say the same thing */
      const gap = (ci === 0 && s === 3) ? [.5, 1] : (ci === 1 && s === 1) ? [0, 1] : (ci === 0 && s === 0) ? [0, .4] : null;
      const lop = ci === 1 && s >= 3 && s <= 4;
      let x = -CW / 2 + .06;
      while (x < CW / 2 - .1) { const bwid = .1 + r() * .09, bh = .4 + r() * .16, u = (x + CW / 2) / CW; if (!(gap && u >= gap[0] - .02 && u <= gap[1])) books.push({ p: [cx + x + bwid / 2, .15 + s * SH + bh / 2, .05], s: [bwid, bh, .34], c: lop ? C.orange : pal[Math.floor(r() * pal.length)], tilt: r() < .06 ? .18 : 0 }); x += bwid + .012; }
      if (gap) gaps.push({ ci, s, x0: cx - CW / 2 + gap[0] * CW, x1: cx - CW / 2 + gap[1] * CW, y: .15 + s * SH });
    }
  });
  inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .6 }), books.length, (i, d) => { const b = books[i]; d.position.set(...b.p); d.scale.set(...b.s); d.rotation.z = b.tilt; return b.c; }, { to: lib });
  const ll = label('TRAINING DATA · A HUGE LIBRARY OF TEXT WRITTEN BY PEOPLE', { h: .14, font: FONT_M, weight: 700, color: '#fff', px: 64 }); ll.position.set(-3.4, NS * SH + .17, .16); lib.add(ll);
  /* markers for the gaps and the lopsided shelves */
  const edge = (w, hh, d, col) => { const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, hh, d)), new THREE.LineDashedMaterial({ color: col, dashSize: .09, gapSize: .06 })); l.computeLineDistances(); l.userData.noAO = true; return l; };
  const gapMarks = gaps.map((g, i) => { const w = g.x1 - g.x0 - .08, m = grp({ p: [(g.x0 + g.x1) / 2, g.y + .28, .08], to: lib }); m.add(edge(w, .54, .4, C.orange)); const fill = mesh(new THREE.BoxGeometry(w, .54, .36), new THREE.MeshBasicMaterial({ color: C.orange, transparent: true, opacity: .13, depthWrite: false }), { to: m, cast: false, recv: false }); fill.userData.noAO = true; const t = label('NO DATA', { h: .15, font: FONT_M, weight: 700, color: CSS.orange, px: 64 }); t.position.set(0, 0, .22); m.add(t);
    const hb = mesh(new THREE.BoxGeometry(w, .6, .5), new THREE.MeshBasicMaterial({ visible: false }), { to: m, cast: false, recv: false }); api.pick(hb, { view: 'training', tip: 'An empty shelf: click to see what the model does', on: () => { found('gap'); } }); return { m, fill }; });
  const lopMark = grp({ p: [CASES[1], .15 + 3 * SH + SH - .08, .08], to: lib }); lopMark.add(edge(CW - .04, SH * 2 - .12, .42, C.navy));
  { const t = tag('ONE POINT OF VIEW, OVER AND OVER', { h: .16, font: FONT_M, weight: 700, color: '#fff', bg: CSS.navy, radius: .25, px: 64 }); t.position.set(0, 0, .5); lopMark.add(t); lopMark.tag = t;
    const hb = mesh(new THREE.BoxGeometry(CW, SH * 2, .5), new THREE.MeshBasicMaterial({ visible: false }), { to: lopMark, cast: false, recv: false }); api.pick(hb, { view: 'training', tip: 'Two shelves that all say the same thing: click', on: () => found('lop') }); }
  api.pick(door, { view: 'training', tip: 'The vault door: click to try it', on: () => found('door') });
  /* the librarian: an arm that pulls books and feeds the reader */
  const libArm = robotArm({ p: [-3.3, 0, -2.3], l1: 1.9, l2: 1.7 }); mach.add(libArm.g);
  const held = rbox(.14, .5, .34, .02, M.navy, { p: [0, .45, 0], to: libArm.tool });

  /* ---------- the practice test: guess the next word, check, adjust ---------- */
  const tm = grp({ p: [.7, 0, -1.9], to: mach });
  rbox(3.4, 1.0, 1.4, .1, M.shell, { p: [0, .5, 0], to: tm }); box(3.42, .07, 1.42, M.orange, { p: [0, .82, 0], to: tm }); rbox(3.0, .3, 1.1, .06, M.dark, { p: [0, 1.15, 0], to: tm });
  [-1.3, 1.3].forEach(x => cyl(.07, .07, 1.2, M.dark, { p: [x, 1.8, -.3], to: tm }, 10));
  const test = screen(3.3, 1.85, (g, w, hh) => scr(g, w, hh), { p: [0, 3.0, -.3], px: 1100, to: tm });
  const tlb = label('PRACTICE TEST · GUESS THE NEXT WORD', { h: .13, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); tlb.position.set(0, .45, .706); tm.add(tlb);
  /* books ride a short belt into the reader */
  const beltTex = ctex(128, 64, (g, w, hh) => { g.fillStyle = '#26282d'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#3a3d44'; g.lineWidth = 5; for (let x = -32; x < w + 32; x += 32) { g.beginPath(); g.moveTo(x, hh); g.lineTo(x + 20, hh / 2); g.lineTo(x, 0); g.stroke(); } }, { repeat: [4, 1] });
  const belt = grp({ p: [-1.95, 0, -1.9], to: mach }); mesh(new THREE.BoxGeometry(1.9, .06, .8), new THREE.MeshStandardMaterial({ map: beltTex, roughness: .85 }), { p: [0, .97, 0], to: belt }); [-1, 1].forEach(k => { rbox(1.9, .14, .1, .03, M.shell, { p: [0, .98, k * .45], to: belt }); box(.1, .9, .1, M.dark, { p: [-.8, .45, k * .36], to: belt }); });
  const bbooks = [0, 1, 2].map(i => { const g = grp({ to: belt }); rbox(.5, .08, .66, .02, [M.navy, M.orange, M.blue][i], { p: [0, .04, 0], to: g }); rbox(.46, .05, .6, .01, M.white, { p: [0, .1, 0], to: g }); return g; });
  /* the error column */
  const errG = grp({ p: [2.75, 0, -1.6], to: mach }); rbox(.6, .2, .6, .05, M.dark, { p: [0, .1, 0], to: errG });
  const eg = mesh(new THREE.CylinderGeometry(.2, .2, 3.2, 24, 1, true), M.glass, { p: [0, 1.8, 0], to: errG, cast: false, recv: false }); eg.userData.noAO = true;
  const eFill = cyl(.16, .16, 1, new THREE.MeshBasicMaterial({ color: 0xff5a1f }), { p: [0, .2, 0], to: errG, cast: false }, 20); torus(.21, .025, M.steel, { p: [0, 3.4, 0], r: [PI / 2, 0, 0], to: errG }); torus(.21, .025, M.steel, { p: [0, .22, 0], r: [PI / 2, 0, 0], to: errG });
  const eTag = tag('ERROR 95%', { h: .2, font: FONT_M, weight: 700, color: '#fff', bg: CSS.orange, radius: .25, px: 72 }); eTag.position.set(0, 3.75, 0); errG.add(eTag);
  mach.add(pipe([[2.2, 1.2, -1.9], [2.6, 1.3, -2.6], [3.2, 1.6, -3.6], [3.4, 2.2, -4.2]], .09, M.orange, { n: 40 }));

  /* ---------- the dial wall: the model's parameters ---------- */
  const dw = grp({ p: [5.55, 0, BZ + .32], to: shell });
  const NC = 11, NR = 7, DS = .47, DX = c => -(NC - 1) * DS / 2 + c * DS, DY = rr => .95 + rr * DS;
  rbox(NC * DS + .5, NR * DS + .5, .26, .05, M.dark, { p: [0, .95 + (NR - 1) * DS / 2, -.02], to: dw });
  rbox(NC * DS + .3, NR * DS + .3, .1, .03, M.white, { p: [0, .95 + (NR - 1) * DS / 2, .1], to: dw });
  const ND = NC * NR, dr = rng(77), dials = [];
  /* a spark where an arm nudges a dial */
  const sparks = sparkPool(60, { color: 0xffb060, size: .1 }); dw.add(sparks.pts);
  for (let i = 0; i < ND; i++) dials.push({ a0: dr() * TAU, a1: (dr() - .5) * 4.2, ph: dr() * TAU, f: 2 + dr() * 5 });
  inst(new THREE.CylinderGeometry(.17, .185, .1, 20), M.dark, ND, (i, d) => { d.position.set(DX(i % NC), DY(Math.floor(i / NC)), .2); d.rotation.x = PI / 2; }, { to: dw });
  inst(new THREE.CylinderGeometry(.19, .19, .02, 20), M.steel, ND, (i, d) => { d.position.set(DX(i % NC), DY(Math.floor(i / NC)), .155); d.rotation.x = PI / 2; }, { to: dw, cast: false });
  const ptrs = new THREE.InstancedMesh(new THREE.BoxGeometry(.045, .2, .03), new THREE.MeshBasicMaterial({ color: 0xff7a45 }), ND); ptrs.castShadow = false; ptrs.instanceMatrix.setUsage(THREE.DynamicDrawUsage); ptrs.userData.noAO = true; dw.add(ptrs);
  const dscr = screen(NC * DS + .3, .5, (g, w, hh) => scr(g, w, hh), { p: [0, DY(NR - 1) + .68, .12], px: 1000, to: dw });
  const dArms = [robotArm({ p: [4.2, 0, -2.5], l1: 2.0, l2: 1.9 }), robotArm({ p: [6.9, 0, -2.5], l1: 2.0, l2: 1.9 })];
  dArms.forEach(a => { mach.add(a.g); cyl(.12, .12, .2, M.orange, { p: [0, .3, 0], to: a.tool }, 6); a.goal = v3(0, 2.5, 1.2); a.cur = v3(0, 2.5, 1.2); a.next = 0; });
  const desk = consoleDesk(1.8, null, { p: [-1.0, 0, 2.4], r: [0, .3, 0], to: mach });

  extra(desk, sparks.pts);

  /* ---------- state ---------- */
  let p = 0, running = false, steps = 0, ti = 0, tt = 0, showGaps = true, dirty = true, lastStage = -1, sawGap = false, sawLop = false, sawDoor = false, doorT = -9, msg = null;
  const FOUND = {
    gap: ['Empty shelf', 'Nothing was ever written here, so the model has nothing to go on. Ask anyway and it still answers: it fills the gap with likely-sounding words. That is a <b>made-up answer</b> (a confabulation).', 1],
    lop: ['Lopsided shelf', 'These shelves repeat one point of view. A model trained on them will repeat it too, and it will sound just as confident. That is where <b>bias</b> comes from.', 2],
    door: ['Vault door', 'Locked. Training stopped on the <b>cutoff date</b>. Anything written after that, like the books on this cart, is unknown to the model unless a tool looks it up.', 3],
  };
  function found(k) { const f = FOUND[k]; msg = f; if (k === 'gap') sawGap = true; if (k === 'lop') sawLop = true; if (k === 'door') { sawDoor = true; doorT = api.time; } api.check('training', f[2]); dirty = true; }
  function paintTest() {
    const T = TESTS[ti], st = stage(p), guess = T.g[st], ok = guess === T.a, phase = tt < 1.4 ? 0 : tt < 2.6 ? 1 : 2;
    test.redraw((g, w, hh) => {
      scr(g, w, hh, '#0f1626'); scrText(g, 'PRACTICE TEST', w * .03, hh * .09, hh * .065, { color: '#8fa4c9', weight: 500 }); scrText(g, `STEP ${steps.toLocaleString('en-US')}`, w * .97, hh * .09, hh * .065, { color: '#8fa4c9', weight: 500, align: 'right' });
      g.font = `700 ${hh * .135}px ${FONT_H}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(T.q + ' ____', w * .03, hh * .29);
      scrText(g, 'MODEL GUESSES', w * .03, hh * .5, hh * .06, { color: '#8fa4c9', weight: 500 });
      if (phase >= 1) { g.font = `700 ${hh * .17}px ${FONT_H}`; g.fillStyle = ok ? '#3fd98b' : '#ff8a4a'; g.fillText(guess, w * .03, hh * .66); if (phase >= 2) { g.fillText(ok ? '✓' : '✗', w * .03 + g.measureText(guess + ' ').width, hh * .66); } }
      else scrText(g, '…', w * .03, hh * .66, hh * .17, { color: '#8fa4c9' });
      scrText(g, 'THE BOOK SAYS', w * .56, hh * .5, hh * .06, { color: '#8fa4c9', weight: 500 });
      if (phase >= 2) { g.font = `700 ${hh * .17}px ${FONT_H}`; g.fillStyle = '#fff'; g.fillText(T.a, w * .56, hh * .66); }
      scrText(g, phase < 2 ? '' : ok ? 'RIGHT. LEAVE THE DIALS ALONE.' : 'WRONG. NUDGE THE DIALS A LITTLE.', w * .03, hh * .88, hh * .065, { color: ok ? '#3fd98b' : '#ff8a4a' });
    });
  }
  function paintDials() { dscr.redraw((g, w, hh) => { scr(g, w, hh, '#0f1626'); scrText(g, `DIALS (PARAMETERS): ${ND} SHOWN · BILLIONS IN A REAL MODEL`, w * .02, hh * .52, hh * (SKETCH ? .28 : .34), { color: '#fff' }); scrText(g, running ? 'TUNING' : p >= .98 ? 'SET' : 'PAUSED', w * .98, hh * .52, hh * .34, { color: '#ff8a4a', align: 'right' }); }); }
  paintTest(); paintDials();

  const o3 = new THREE.Object3D(), tmp = v3();
  const room = {
    id: 'training', code: '05', name: 'Training Vault', sub: 'where the dials were set', group, shell, mach, size: [W, 5.6, D], stop: 0, lift: 4.5, cdy: -6,
    view: { t: [-.7, 1.0, -.5], az: -.2, el: .5, dist: 27.5, fov: 30 },
    guide: [
      'Last stop: the <b>Training Vault</b>. Everything you saw in the other rooms was set up here, long before you typed your prompt.',
      'Training is simple and enormous. Show the model some text, hide the next word, and make it <b>guess</b>. Wrong? Nudge the dials a tiny bit. Repeat billions of times.',
      'Nobody typed in facts or rules. The model\'s "knowledge" is just <b>where the dials ended up</b>. So what it knows depends completely on what was in the library.',
      'Your turn. Run the training, then inspect the library for what is missing.',
    ],
    takeaway: 'Gaps, lopsided shelves and a locked door: that is where made-up answers, bias and out-of-date facts come from. <b>Check anything that matters.</b>',
    mission: { title: 'Train the model, then find its blind spots.', checks: ['Run training until the error drops below <b>15%</b>.', 'Click an <b>empty shelf</b> in the library.', 'Click the shelves that all say <b>the same thing</b>.', 'Try the <b>vault door</b>.'] },
    catPose(t) {
      const lk = Math.sin(t * .5) > 0;
      return { ...stand(t), pos: [1.3, 0, 2.6], face: -.35, head: [lk ? -.15 : 0, lk ? -.5 : .3, 0], look: [lk ? -.4 : .3, lk ? .3 : 0], mood: -.4, jaw: .55,
        armR: { to: [-1.2, 1.9 + Math.sin(t * 2) * .05, .45], pole: [-.8, -.8, -.3], thumb: [.2, .8, .6], curl: .08 }, armL: { to: [.62, .95, .16], pole: [1, -.1, -.8] } };
    },
    callouts() {
      return [
        { local: lib, p: [CASES[0] + .5, .15 + 3 * SH + .3, .3], text: 'Gaps: nothing to learn from', dy: 6, dx: -3.5, when: () => showGaps && !sawGap },
        { local: dw, p: [0, DY(NR - 1) + .3, .3], text: '', live: () => (running ? 'Dials turning…' : p > .9 ? 'Dials set. Training is over.' : 'Every dial starts out random'), dy: -5, dx: 3, kind: 'b' },
        { local: door, p: [0, .9, .4], text: 'Cutoff: locked', dy: -5.5, dx: 3.5, kind: 'k', when: () => !sawDoor },
      ];
    },
    hud({ L, R }) {
      const p1 = panel(L, 'Training run');
      const bs = big(p1, 'STEPS', 'practice questions so far', 'error');
      const sp = spark(p1, { min: 0, max: 1, v0: errorAt(p) });
      const k1 = kv(p1, ['error', 'guess quality', 'dials']);
      const p2 = panel(L, 'What the library is missing');
      const info = note(p2, 'Click an empty shelf, the lopsided shelves, or the vault door to inspect them.'); info.style.marginTop = '0';
      const p3 = panel(R, 'Train the model');
      const pv = big(p3, '% TRAINED', 'drag, or press Run', '');
      const sl = slider(p3, 'Training progress', { min: 0, max: 100, value: Math.round(p * 100), fmt: v => v + '%' }, v => { p = v / 100; steps = Math.round(p * p * 12e6); running = false; rb.textContent = 'Run training'; dirty = true; paintDials(); });
      const rw = row(p3);
      const rb = button(rw, running ? 'Pause' : 'Run training', () => { if (p >= .995) { p = 0; steps = 0; } running = !running; rb.textContent = running ? 'Pause' : 'Run training'; paintDials(); dirty = true; }, 'o');
      button(rw, 'Reset', () => { p = 0; steps = 0; running = false; rb.textContent = 'Run training'; sl.set(0); dirty = true; sp.fill(errorAt(0)); paintDials(); }, 'w');
      const p4 = panel(R, 'Display');
      toggles(p4, ['Mark the gaps'], (i, on) => { showGaps = on; }, { multi: true, on: showGaps ? [0] : [], dark: true });
      dirty = true; let acc = 0;
      return (t, dt) => {
        acc += dt; if (acc > .12) { acc = 0; sp.push(errorAt(p) + (running ? (Math.random() - .5) * .03 * (1 - p) : 0)); sp.draw(); }
        if (running) { sl.set(Math.round(p * 100)); if (p >= 1) { running = false; rb.textContent = 'Run again'; paintDials(); } dirty = true; }
        if (!dirty) return; dirty = false;
        const e = errorAt(p); bs.set(steps >= 1e6 ? (steps / 1e6).toFixed(1) + 'M' : steps >= 1e3 ? Math.round(steps / 1e3) + 'K' : steps, Math.round(e * 100) + '%');
        k1.set(0, Math.round(e * 100) + '%'); k1.set(1, ['noise', 'common words', 'close', 'right'][stage(p)]); k1.set(2, p < .02 ? 'random' : p > .95 ? 'set' : 'tuning');
        pv.set(Math.round(p * 100), e < .15 ? 'ERROR UNDER 15%' : '');
        if (msg) info.innerHTML = `<b>${msg[0]}.</b> ${msg[1]}`;
        api.state('ROOM 05 · TRAINING', running ? 'Guess, check, adjust' : p >= .98 ? 'Training finished' : p > 0 ? 'Training paused' : 'Untrained: random dials', `STEP ${steps.toLocaleString('en-US')} · ERROR ${Math.round(e * 100)}% · ${ND} OF BILLIONS OF DIALS`);
        api.status(running ? 'TRAINING' : p >= .98 ? 'TRAINED' : 'READY');
      };
    },
    update(t, dt, s) {
      /* in the overview the vault trains itself on a loop, so it is never still */
      const demo = !s.live;
      if (running || demo) { const sp2 = demo ? .05 : .085; p = demo ? (t * sp2) % 1.25 : Math.min(1, p + dt * sp2); if (demo) p = Math.min(1, p); steps = Math.round(p * p * 12e6); if (!demo && errorAt(p) < .15) api.check('training', 0); }
      const st = stage(p); tt += dt * (running || demo ? 1 : .6);
      if (tt > 3.6) { tt = 0; ti = (ti + 1) % TESTS.length; }
      const key = ti * 100 + (tt < 1.4 ? 0 : tt < 2.6 ? 1 : 2) + st * 10 + Math.floor(steps / 2e5) * 1000; if (key !== lastStage) { lastStage = key; paintTest(); }
      /* dials: random and jittery at first, settling as training goes on */
      const k = eIO(clamp(p)), busy = running || demo ? 1 : .25;
      for (let i = 0; i < ND; i++) { const d = dials[i], a = lerp(d.a0, d.a1, k) + Math.sin(t * d.f + d.ph) * (1 - p) * .9 * busy; o3.position.set(DX(i % NC) + Math.sin(a) * -.07, DY(Math.floor(i / NC)) + Math.cos(a) * .07, .27); o3.rotation.set(0, 0, a); o3.updateMatrix(); ptrs.setMatrixAt(i, o3.matrix); }
      ptrs.instanceMatrix.needsUpdate = true; sparks.update(dt);
      /* the arms hop from dial to dial */
      dArms.forEach((a, i) => { if (t > a.next) { a.next = t + (running || demo ? .7 + Math.random() * .6 : 2.5 + Math.random() * 2); const c = Math.floor(Math.random() * 5) + (i ? 6 : 0), rr = Math.floor(Math.random() * NR); if ((running || demo) && p < .98) sparks.emit([DX(c), DY(rr), .36], 7, 1.3, .6); tmp.set(dw.position.x + DX(c), DY(rr), dw.position.z + .42); a.goal.copy(tmp).sub(a.g.position); } a.cur.lerp(a.goal, Math.min(1, dt * 5)); a.reach(a.cur, false); a.tool.rotation.y = t * (running || demo ? 6 : 1); });
      /* error column */
      const e = errorAt(p); eFill.scale.y = Math.max(.02, e * 3.1); eFill.position.y = .22 + eFill.scale.y / 2; eFill.material.color.setHSL(lerp(.38, .03, clamp(e * 1.3)), .8, .5);
      const et = `ERROR ${Math.round(e * 100)}%`; if (eTag.text !== et) eTag.set(et);
      /* library arm: shelf → belt, over and over; books ride into the reader */
      const cyc = (t * (running || demo ? .5 : .2)) % 1, shelfP = tmp.set(-2.25 + Math.sin(Math.floor(t * (running || demo ? .5 : .2)) * 2.4) * .7 + 3.3, 1.2 + (Math.floor(t * .5) % 4) * SH, -1.55);
      const beltP = v3(1.0, 1.55, .4); const u = cyc < .5 ? eIO(cyc * 2) : eIO((1 - cyc) * 2);
      libArm.tx = libArm.tx || v3(); libArm.tx.lerpVectors(shelfP, beltP, u); libArm.reach(libArm.tx, false); held.visible = cyc < .5;
      beltTex.offset.x = -t * (running || demo ? .9 : .3);
      bbooks.forEach((b, i) => { const ph = (t * (running || demo ? .45 : .15) + i / 3) % 1; b.position.set(-.85 + ph * 1.9, 1.0, 0); b.visible = ph < .93; });
      /* markers */
      gapMarks.forEach((g, i) => { g.m.visible = showGaps; g.fill.material.opacity = .1 + .08 * Math.sin(t * 3 + i); });
      lopMark.visible = showGaps;
      const dk = clamp((s.time - doorT) / 1.2); wheel.rotation.z = dk < 1 ? Math.sin(dk * PI * 3) * .5 * (1 - dk) : 0; lockLamp.lamp.scale.setScalar(dk < 1 ? 1.6 : 1 + .2 * Math.sin(t * 3));
    },
  };
  return room;
}
