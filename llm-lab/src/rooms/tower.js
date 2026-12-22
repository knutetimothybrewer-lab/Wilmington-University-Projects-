/* Room 04, the Prediction Tower: the prompt rises through the layers and comes out as odds for every possible next word. */
import { THREE, C, CSS, mat, glow, mesh, box, rbox, cyl, sph, cone, torus, grp, ctex, v3, clamp, lerp, ss, seg, eIO, eOut, PI, TAU, inst, instDyn, rng, FONT_M, FONT_H, PROMPT, ACCU, SKETCH, extra } from '../kit.js';
import { M, label, tag, screen, scr, scrText, dial, consoleDesk, beacon, platform, backWall, wallSign, sideScreen, ring, lines, ROOM, gear, vent, pipe, tokenBlock, piston } from '../parts.js';
import { stand } from '../cat.js';
import { sparkPool } from '../detail.js';
import { panel, big, meter, toggles, slider, button, note, row, h, esc } from '../hud.js';

/* The answer is written one word at a time. Every step has six candidate words, most likely first.
   Any pick from one step fits with any pick from the next, so every sampled sentence can be read.
   Two steps ("it", "a") are nearly certain on purpose: some next words are obvious, others are wide open. */
const STEPS = [
  { w: ['So', 'Then', 'Soon', 'Later', 'Sadly', 'Meanwhile'], p: [.46, .22, .13, .09, .07, .03] },
  { w: ['it', 'he', 'she', 'they', 'everyone', 'nobody'], p: [.8, .08, .06, .03, .02, .01] },
  { w: ['took', 'needed', 'wanted', 'found', 'had', 'invented'], p: [.46, .22, .13, .09, .07, .03] },
  { w: ['a', 'one', 'another', 'the', 'some', 'every'], p: [.86, .05, .04, .03, .01, .01] },
  { w: ['nap', 'rest', 'break', 'drink', 'snack', 'vacation'], p: [.46, .22, .13, .09, .07, .03] },
];
const NS = STEPS.length, SIX = [0, 1, 2, 3, 4, 5];
export function odds(T, base) { const l = base.map(p => Math.exp(Math.log(p) / Math.max(.05, T))); const s = l.reduce((a, b) => a + b, 0); return l.map(x => x / s); }
const tName = T => (T <= .35 ? 'FOCUSED' : T <= .9 ? 'BALANCED' : T <= 1.5 ? 'CREATIVE' : 'WILD');

const TX = -2.7, LZ = -1.2, NL = 6, L0 = 1.55, LS = .86;

export function build({ api }) {
  const group = grp(), shell = grp({ to: group }), mach = grp({ to: group });
  group.add(platform(ROOM.W, ROOM.D, { code: '04', name: 'Prediction Tower', sub: 'scores in · next word out' }));

  /* ---------- shell ---------- */
  const WH = 6.6;
  const bw = backWall(ROOM.W - .3, WH, { p: [0, 0, -ROOM.D / 2 + .25], to: shell });
  wallSign('04', 'Prediction Tower', 'every word gets odds · one is picked', { p: [3.3, 6.0, .14], w: 5.0, h: .95, to: bw });
  
  [-1, 1].forEach(k => sideScreen(5.2, 2.3, { p: [k * (ROOM.W / 2 - .12), 0, -2.6], to: shell }));
  [-1, 1].forEach(k => torus(.6, .07, M.orange, { p: [k * (ROOM.W / 2 - .12), 1.25, LZ], r: [0, PI / 2, 0], to: shell }));
  [0, 1, 2].forEach(i => vent(1.3, .5, { p: [-5.3 + i * 1.5, 5.6, .14], to: bw }));

  /* ---------- the tower ---------- */
  const tw = grp({ p: [TX, 0, LZ], to: mach });
  rbox(3.5, .5, 3.5, .1, M.dark, { p: [0, .25, 0], to: tw }); rbox(3.1, .5, 3.1, .1, M.shell, { p: [0, .72, 0], to: tw }); box(3.12, .07, 3.12, M.orange, { p: [0, .96, 0], to: tw });
  const bl = label('IN: THE PROMPT + THE ANSWER SO FAR', { h: .12, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); bl.position.set(0, .68, 1.556); tw.add(bl);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { cyl(.065, .065, 7.0, M.dark, { p: [a * 1.42, 4.3, b * 1.42], to: tw }, 10); cyl(.12, .12, .2, M.orange, { p: [a * 1.42, .9, b * 1.42], to: tw }, 12); });
  /* the lift shaft: a glass tube up the middle */
  const shaft = mesh(new THREE.CylinderGeometry(.5, .5, 6.3, 32, 1, true), M.glass, { p: [0, 4.1, 0], to: tw, cast: false, recv: false }); shaft.userData.noAO = true;
  /* layers: glass floors, each with a grid of units that light up as the prompt passes */
  const layers = [], nodeGeo = new THREE.SphereGeometry(.075, 10, 8);
  const circuit = ctex(512, 512, (g, w) => { g.fillStyle = SKETCH ? '#ffffff' : '#13295a'; g.fillRect(0, 0, w, w); if (SKETCH) return; g.strokeStyle = 'rgba(120,200,255,.55)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { const p = 36 + i * 73; g.beginPath(); g.moveTo(p, 30); g.lineTo(p, w - 30); g.moveTo(30, p); g.lineTo(w - 30, p); g.stroke(); } g.strokeStyle = 'rgba(255,90,31,.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(36, 36); g.lineTo(476, 476); g.moveTo(476, 36); g.lineTo(36, 476); g.stroke(); });
  for (let i = 0; i < NL; i++) {
    const g = grp({ p: [0, L0 + i * LS, 0], to: tw });
    const fr = new THREE.Shape(); fr.moveTo(-1.55, -1.55); fr.lineTo(1.55, -1.55); fr.lineTo(1.55, 1.55); fr.lineTo(-1.55, 1.55); fr.closePath(); const hole = new THREE.Path(); hole.absarc(0, 0, .56, 0, TAU, true); fr.holes.push(hole);
    const plate = mesh(new THREE.ExtrudeGeometry(fr, { depth: .07, bevelEnabled: false, curveSegments: 24 }), new THREE.MeshPhysicalMaterial({ map: circuit, transparent: true, opacity: .62, roughness: .15, envMapIntensity: 1.3, depthWrite: false, side: THREE.DoubleSide }), { r: [-PI / 2, 0, 0], p: [0, -.035, 0], to: g, cast: false }); plate.userData.noAO = true;
    [[0, 1.55, 3.2, .1], [0, -1.55, 3.2, .1], [1.55, 0, .1, 3.2], [-1.55, 0, .1, 3.2]].forEach(a => box(a[2], .14, a[3], M.shell, { p: [a[0], 0, a[1]], to: g }));
    box(3.2, .035, .03, M.glowOs, { p: [0, 0, 1.61], to: g, cast: false });
    torus(.56, .04, M.orange, { r: [PI / 2, 0, 0], to: g });
    const nm = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const nodes = new THREE.InstancedMesh(nodeGeo, nm, 32); nodes.castShadow = false; const d = new THREE.Object3D(); let n = 0;
    for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { if ((a === 2 || a === 3) && (b === 2 || b === 3)) continue; d.position.set(-1.1 + a * .44, .1, -1.1 + b * .44); d.updateMatrix(); nodes.setMatrixAt(n, d.matrix); nodes.setColorAt(n, new THREE.Color(SKETCH ? 0xb9b1a4 : 0x2a66c8)); n++; }
    nodes.userData.noAO = true; g.add(nodes);
    const lt = label(`LAYER ${i + 1} · ATTENTION`, { h: .15, font: FONT_M, weight: 700, color: '#fff', bg: CSS.dark, radius: .2, px: 64 }); lt.position.set(1.52 - lt.userData.w / 2, .0, 1.63); g.add(lt);
    /* every layer runs attention again: arcs between its units light up as the prompt passes */
    const arcs = grp({ to: g }), am = new THREE.MeshBasicMaterial({ color: new THREE.Color(C.orange).multiplyScalar(SKETCH ? 1 : 2.6), transparent: true, opacity: 0, depthWrite: false });
    const rr = rng(11 + i * 7), np = () => { let a, b; do { a = Math.floor(rr() * 6); b = Math.floor(rr() * 6); } while ((a === 2 || a === 3) && (b === 2 || b === 3)); return v3(-1.1 + a * .44, .12, -1.1 + b * .44); };
    for (let k = 0; k < 9; k++) { const p0 = np(), p1 = np(); if (p0.distanceTo(p1) < .6) { k--; continue; } const md = p0.clone().add(p1).multiplyScalar(.5); md.y += .22 + p0.distanceTo(p1) * .16; const tb = mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0, md, p1), 12, .017, 5), am, { to: arcs, cast: false, recv: false }); tb.userData.noAO = true; }
    arcs.visible = false;
    layers.push({ g, nodes, base: L0 + i * LS, flash: 0, arcs, am });
  }
  /* the scoring head on top, with two cooling fans */
  const head = grp({ p: [0, L0 + NL * LS + .25, 0], to: tw });
  rbox(3.4, .7, 3.4, .1, M.shell, { p: [0, .35, 0], to: head }); box(3.42, .08, 3.42, M.orange, { p: [0, .08, 0], to: head }); rbox(2.6, .2, 2.6, .06, M.dark, { p: [0, .78, 0], to: head });
  const hlb = label('SCORING HEAD · ODDS FOR EVERY WORD IN THE VOCABULARY', { h: .13, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); hlb.position.set(0, .42, 1.706); head.add(hlb);
  const fans = [-1, 1].map(k => { const f = grp({ p: [k * .7, .9, 0], to: head }); torus(.48, .05, M.dark, { r: [PI / 2, 0, 0], to: f }); const bl2 = grp({ to: f }); for (let i = 0; i < 5; i++) { const b = box(.42, .02, .16, M.steel, { p: [.22, 0, 0], r: [.35, 0, 0], to: grp({ r: [0, i / 5 * TAU, 0], to: bl2 }) }); } cyl(.1, .1, .08, M.orange, { to: bl2 }, 12); return bl2; });
  /* the capsule that carries the prompt up the tower */
  const capG = grp({ to: tw });
  const capsule = mesh(new THREE.CapsuleGeometry(.26, .34, 8, 20), M.glowO, { to: capG, cast: false }); capsule.userData.noAO = true;
  const capRing = torus(.36, .03, M.glowW, { r: [PI / 2, 0, 0], to: capG, cast: false }); capRing.userData.noAO = true;
  /* spiral cable and a service ladder */
  let cable3;
  { const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU * 3; pts.push(v3(Math.cos(a) * 1.75, .9 + i / 60 * 6.1, Math.sin(a) * 1.75)); } cable3 = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, .035, 6), M.orange, { to: tw }); }
  [-.2, .2].forEach(x => cyl(.025, .025, 6.6, M.steel, { p: [x - 1.0, 4.2, -1.66], to: tw }, 6)); for (let i = 0; i < 20; i++) cyl(.018, .018, .4, M.steel, { p: [-1.0, 1.1 + i * .32, -1.66], r: [0, 0, PI / 2], to: tw, cast: false }, 6);
  /* the pipe that carries the scores from the head across to the scoreboard */
  mach.add(pipe([[TX + 1.7, L0 + NL * LS + .6, LZ - .4], [TX + 3.0, L0 + NL * LS + .7, LZ - 1.0], [.8, 5.6, -2.9], [1.2, 4.2, -3.3], [1.2, 1.2, -3.3]], .11, M.orange, { n: 70 }));

  /* ---------- the scoreboard: one bar for each candidate word ---------- */
  const sb = grp({ p: [3.35, 0, -2.95], to: mach });
  rbox(5.9, .7, 1.2, .08, M.shell, { p: [0, .35, 0], to: sb }); box(5.92, .07, 1.22, M.orange, { p: [0, .62, 0], to: sb }); rbox(5.9, .1, 1.5, .03, M.dark, { p: [0, .05, .15], to: sb });
  const BX = i => -2.35 + i * .94, BH = 2.9;
  const barMat = SIX.map(() => mat(C.blue, { r: .4, phys: { clearcoat: .5, clearcoatRoughness: .3 } }).clone());
  const bars = SIX.map(i => {
    const g = grp({ p: [BX(i), .7, -.1], to: sb });
    rbox(.74, .06, .74, .02, M.dark, { p: [0, .03, 0], to: g });
    const b = rbox(.62, 1, .62, .04, barMat[i], { p: [0, .5, 0], to: g });
    const pc = tag('0%', { h: .26, font: FONT_M, weight: 700, color: CSS.ink, px: 80 }); g.add(pc);
    const ghost = mesh(new THREE.BoxGeometry(.66, BH, .66), new THREE.MeshBasicMaterial({ color: 0x15264a, transparent: true, opacity: .05, depthWrite: false }), { p: [0, BH / 2, 0], to: g, cast: false, recv: false }); ghost.userData.noAO = true;
    return { g, b, pc, ghost, v: .01 };
  });
  const pscr = screen(5.7, 1.0, (g, w, hh) => scr(g, w, hh), { p: [0, 4.62, -.5], px: 1140, to: sb }); [-2.6, 2.6].forEach(x => cyl(.06, .06, 3.5, M.dark, { p: [x, 2.4, -.56], to: sb }, 8));
  /* candidate word blocks on a shelf in front of the bars */
  const shelf = rbox(5.9, .12, .9, .03, M.dark, { p: [0, .84, .98], to: sb }); [-2.7, 0, 2.7].forEach(x => box(.1, .84, .1, M.dark, { p: [x, .42, 1.3], to: sb }));
  const blocks = STEPS[0].w.map((w, i) => { const b = tokenBlock(w, { color: C.paper, fg: CSS.dark, h: .46, d: .5, w: .86 }); b.front.scale.multiplyScalar(Math.min(1, .78 / b.front.userData.w)); b.top.scale.multiplyScalar(Math.min(1, .78 / b.top.userData.w)); b.home = v3(BX(i), 1.13, .98); b.position.copy(b.home); sb.add(b); api.pick(b, { view: 'tower', tip: () => `"${Wd()[i]}": ${P[i] < .005 ? 'under 1' : Math.round(P[i] * 100)}% right now` }); return b; });
  /* bridge crane with a claw: it carries the picked word to the out-feed */
  const crane = grp({ p: [3.35, 0, -2.95], to: mach }), HY = 5.55;
  [-3.15, 3.45].forEach(x => { cyl(.09, .12, HY, M.dark, { p: [x, HY / 2, -.85], to: crane }, 12); rbox(.5, .14, .5, .04, M.orange, { p: [x, .07, -.85], to: crane }); });
  box(6.9, .2, .2, M.shell, { p: [.15, HY, -.85], to: crane }); box(6.9, .035, .03, M.orange, { p: [.15, HY - .08, -.74], to: crane, cast: false });
  const bridge = grp({ p: [0, HY, 0], to: crane }); box(.2, .18, 3.5, M.dark, { p: [0, .16, .8], to: bridge }); rbox(.44, .3, .36, .05, M.orange, { p: [0, .05, -.85], to: bridge });
  { const d = v3(0, -.55, 1.6), br = cyl(.03, .03, d.length(), M.steel, { p: [0, .16 + .3, -.05], to: bridge }, 6); br.quaternion.setFromUnitVectors(v3(0, 1, 0), d.clone().normalize()); cyl(.03, .03, .62, M.steel, { p: [0, .5, -.85], to: bridge }, 6); }
  const trolley = grp({ to: bridge }); rbox(.46, .26, .46, .05, M.shell, { p: [0, -.02, 0], to: trolley });
  const cable = cyl(.018, .018, 1, M.steel, { to: trolley, cast: false }, 6);
  const claw = grp({ to: trolley }); cyl(.14, .1, .16, M.dark, { p: [0, .08, 0], to: claw }, 14); const fingers = [-1, 1].map(k => { const j = grp({ p: [k * .2, 0, 0], to: claw }); box(.05, .34, .3, M.steel, { p: [0, -.17, 0], to: j }); box(.1, .05, .3, M.orange, { p: [-k * .03, -.34, 0], to: j }); return j; }); box(.5, .06, .16, M.dark, { p: [0, .0, 0], to: claw });
  /* out-feed belt on the data line */
  const outb = grp({ p: [5.3, 0, LZ], to: mach });
  const beltTex = ctex(128, 64, (g, w, hh) => { g.fillStyle = '#26282d'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#3a3d44'; g.lineWidth = 5; for (let x = -32; x < w + 32; x += 32) { g.beginPath(); g.moveTo(x, hh); g.lineTo(x + 20, hh / 2); g.lineTo(x, 0); g.stroke(); } }, { repeat: [5, 1] });
  mesh(new THREE.BoxGeometry(2.7, .06, .82), new THREE.MeshStandardMaterial({ map: beltTex, roughness: .85 }), { p: [0, .97, 0], to: outb });
  [-1, 1].forEach(k => { rbox(2.7, .16, .1, .03, M.shell, { p: [0, .98, k * .47], to: outb }); box(.1, .9, .1, M.dark, { p: [-1.1, .45, k * .38], to: outb }); box(.1, .9, .1, M.dark, { p: [1.0, .45, k * .38], to: outb }); });
  const ol = label('ANSWER OUT ▸', { h: .13, font: FONT_M, weight: 700, color: CSS.orange, px: 64 }); ol.position.set(0, .98, .525); outb.add(ol);
  /* temperature: a big dial and a thermometer on the console */
  const desk = consoleDesk(1.9, null, { p: [1.5, 0, 2.2], r: [0, -.25, 0], to: mach });
  const thermo = grp({ p: [-.2, 0, 2.5], to: mach });
  rbox(.5, .14, .5, .04, M.dark, { p: [0, .07, 0], to: thermo }); const tg = mesh(new THREE.CylinderGeometry(.12, .12, 2.0, 20, 1, true), M.glass, { p: [0, 1.2, 0], to: thermo, cast: false, recv: false }); tg.userData.noAO = true;
  sph(.2, M.dark, { p: [0, .22, 0], to: thermo }); const merc = cyl(.08, .08, 1, new THREE.MeshBasicMaterial({ color: 0xff5a1f }), { p: [0, .25, 0], to: thermo, cast: false }, 14); torus(.13, .02, M.steel, { p: [0, 2.2, 0], r: [PI / 2, 0, 0], to: thermo });
  const tl = tag('TEMP 0.8', { h: .2, font: FONT_M, weight: 700, color: '#fff', bg: CSS.dark, radius: .25, px: 72 }); tl.position.set(0, 2.5, 0); thermo.add(tl);
  for (let i = 0; i <= 8; i++) box(i % 4 ? .08 : .14, .012, .012, M.dark, { p: [.17, .4 + i * .22, 0], to: thermo, cast: false });
  const bigDial = dial(.5, { p: [-1.5, 1.45, 2.6], to: mach }); cyl(.05, .05, 1.2, M.dark, { p: [-1.5, .6, 2.56], to: mach }, 8); rbox(.4, .1, .4, .03, M.dark, { p: [-1.5, .05, 2.56], to: mach });

  /* ---------- state ---------- */
  let T = .8, step = 0, P = odds(T, STEPS[0].p), ans = [], answers = [], total = 0, phase = 'idle', pt = 0, chosen = 0, auto = false, runAll = false, idle = 0, last = -1, lastWord = '', hot = -1, dirty = true;
  let coldAns = true, userAns = true, userPick = false, fresh = false, curLayer = 0;
  const carried = { b: null };
  const Wd = () => STEPS[Math.min(step, NS - 1)].w;
  const ansText = (a = ans) => a.map((i, k) => STEPS[k].w[i]).join(' ') + (a.length === NS ? '.' : '');
  function setBlock(b, text) { [b.front, b.top].forEach(l => { if (l.text === text) return; l.set(text); l.scale.multiplyScalar(Math.min(1, .78 / l.userData.w)); }); }
  function showStep() { P = odds(T, STEPS[Math.min(step, NS - 1)].p); blocks.forEach((b, i) => setBlock(b, Wd()[i])); dirty = true; paintPrompt(); }
  function draw() { let r = Math.random(), i = 0; for (; i < P.length - 1; i++) { r -= P[i]; if (r <= 0) break; } return i; }
  /* one word is picked and added to the answer; only words the student asked for count toward the mission */
  function record(i) {
    lastWord = STEPS[ans.length].w[i]; ans.push(i); total++; last = i; if (T > .35) coldAns = false;
    if (userPick && T >= 1.6 && i >= 3) api.check('tower', 2);
    if (ans.length === NS) { const txt = ansText(); answers.unshift(txt); if (answers.length > 3) answers.pop(); if (room.world) room.world.setAnswer(txt); if (userAns) { api.check('tower', 0); if (coldAns) api.check('tower', 1); else if (T <= .35) api.toast('Good. Now write one more whole answer at this low temperature.', 'o'); } }
    dirty = true; paintPrompt(); }
  function newAnswer() { ans = []; step = 0; coldAns = true; userAns = true; last = -1; lastWord = ''; showStep(); }
  function sample(user = true) { if (phase !== 'idle') return; if (ans.length === NS) newAnswer(); if (!user) userAns = false; userPick = user; phase = 'rise'; pt = 0; chosen = draw(); idle = 0; }
  function writeAll() { runAll = true; if (phase === 'idle') sample(true); }
  function setT(v) { T = v; P = odds(T, STEPS[Math.min(step, NS - 1)].p); dirty = true; tl.set('TEMP ' + T.toFixed(1)); }
  function paintPrompt() {
    pscr.redraw((g, w, hh) => { scr(g, w, hh, '#0f1626');
      scrText(g, 'PROMPT', w * .025, hh * .2, hh * .13, { color: '#8fa4c9', weight: 500 }); scrText(g, PROMPT, w * .16, hh * .2, hh * .17, { color: '#c9d6f2', font: FONT_H });
      g.font = `700 ${hh * .4}px ${FONT_H}`; g.textBaseline = 'middle'; g.textAlign = 'left'; let x = w * .025; const y = hh * .66;
      ans.forEach((i, k) => { const t = STEPS[k].w[i] + (k === NS - 1 ? '.' : ''); g.fillStyle = k === ans.length - 1 && ans.length < NS ? '#25d8ff' : '#fff'; g.fillText(t, x, y); x += g.measureText(t + ' ').width; });
      if (ans.length < NS) { g.fillStyle = '#5f7ab8'; g.fillText('____', x, y); } });
  }
  paintPrompt();

  /* a burst of sparks on the word that gets picked */
  const sparks = sparkPool(70, { color: 0xffc27a, size: .11 }); sb.add(sparks.pts); extra(sparks.pts, desk, bigDial, fans.map(f => f.parent), cable3, bw.children.filter(x => x.isGroup).slice(1), bars.map(b => b.ghost));
  const tmp = v3(), col = new THREE.Color(), cN = new THREE.Color(SKETCH ? 0xb9b1a4 : 0x2a66c8), cB = new THREE.Color(C.blue), cO = new THREE.Color(0xff5a1f), cW = new THREE.Color(0xffffff);
  const RISE = 2.0, SPIN = 1.3;
  const room = {
    id: 'tower', code: '04', name: 'Prediction Tower', sub: 'scores → next word', group, shell, mach, size: [ROOM.W, 8.2, ROOM.D], stop: -1.2, lift: 3.4, cdy: -3,
    view: { t: [1.0, 2.9, -1.2], az: -.3, el: .2, dist: 25, fov: 30 },
    guide: [
      'Welcome to the <b>Prediction Tower</b>. This is the heart of the machine, and it does exactly one job: guess the next word.',
      'Your prompt rides up through the <b>layers</b>. On every floor the words look at each other again, just like the Attention Web. That room was one floor, up close.',
      'At the top, every word the model knows gets a score: how likely is it to come next? Then the model <b>picks one word</b> and adds it to the answer.',
      'Now the loop. The prompt <b>plus the answer so far</b> goes back to the bottom, and the whole tower runs again for the next word. Every AI answer you have read was built this way.',
      '<b>Temperature</b> controls how adventurous each pick is. Finish the mission on the right.',
    ],
    takeaway: 'Same prompt, different answers: now you know why. The model is not looking anything up. It <b>predicts one word, adds it, and goes again</b>.',
    mission: { title: 'Write the answer one word at a time.', checks: ['Press <b>Sample next word</b> until the answer is finished.', 'Turn the temperature down to <b>0.3 or less</b> and write a whole new answer.', 'Turn it up to <b>1.6 or more</b> and keep writing until an unlikely word gets in.'] },
    explode(k) { layers.forEach((l, i) => { l.g.position.y = l.base + i * k * .5; }); head.position.y = L0 + NL * LS + .25 + NL * k * .5; },
    catPose(t) {
      const lk = Math.sin(t * .5) > 0;
      return { ...stand(t), pos: [3.9, 0, 2.7], face: -.75, head: [lk ? -.2 : 0, lk ? -.3 : .45, 0], look: [lk ? -.3 : .4, lk ? .4 : 0], mood: -.4, jaw: .55,
        armR: { to: [-1.15, 2.0 + Math.sin(t * 2) * .05, .5], pole: [-.8, -.8, -.3], thumb: [.2, .8, .6], curl: .08 }, armL: { to: [.62, .95, .16], pole: [1, -.1, -.8] } };
    },
    callouts() {
      return [
        { local: tw, p: [0, L0 + NL * LS + 1.2, 0], text: 'Top of the tower: odds for every word', dy: SKETCH ? -3.2 : .9, dx: SKETCH ? 14 : 19 },
        { local: sb, p: () => [BX(5), .9 + bars[5].v * BH, .2], text: '', live: () => `"${Wd()[5]}": ${P[5] < .005 ? 'under 1' : Math.round(P[5] * 100)}%. Unlikely, not impossible`, dy: 4.8, dx: -8, kind: 'w' },
      ];
    },
    hud({ L, R }) {
      fresh = true;   /* start a clean answer for the visitor as soon as the tower is free */
      const tail = '…because it was tired.';
      const p1 = panel(L, 'Next-word odds');
      const ctx = note(p1, ''); ctx.style.marginTop = '0';
      const ms = SIX.map(i => meter(p1, STEPS[0].w[i]));
      const p2 = panel(L, 'The answer so far');
      const tb = big(p2, `OF ${NS} WORDS`, 'one trip up = one word', 'last pick');
      const ansEl = note(p2, ''); ansEl.classList.add('ans');
      const histEl = note(p2, ''); histEl.classList.add('hist');
      const p5 = panel(L, 'Inside every layer');
      const layEl = h('div', 'lay', ''); p5.append(layEl);
      note(p5, '<b>1. Attention:</b> every word looks at the others, like Room 03. <b>2. Update:</b> each word’s numbers change. Then up one floor to do it again. Real models stack dozens of layers.').style.marginTop = '.4cqw';
      const p3 = panel(R, 'Temperature');
      const tv = big(p3, '', 'how adventurous the pick is', '');
      slider(p3, 'Low = safe · High = surprising', { min: .1, max: 2, step: .1, value: T, heat: true, fmt: v => v.toFixed(1) }, v => setT(v));
      const rw = row(p3); const sb1 = button(rw, 'Sample next word', () => sample(true), 'o'); button(rw, 'Write whole answer', writeAll, 'w');
      const p4 = panel(R, 'Display');
      toggles(p4, ['Auto-run'], (i, on) => { auto = on; }, { multi: true, on: auto ? [0] : [], dark: true });
      dirty = true;
      return () => {
        if (!dirty) return; dirty = false;
        const words = Wd(), done = ans.length === NS;
        ctx.innerHTML = `"${tail} <b>${esc(ansText())}</b>${done ? '' : ' <b>____</b>'}"`;
        ms.forEach((m, i) => { m.name(words[i]); m.set(P[i] / Math.max(...P), P[i] < .005 ? '<1%' : Math.round(P[i] * 100) + '%', i === 0); });
        tb.set(ans.length, lastWord || '—');
        ansEl.innerHTML = `<i>${tail}</i> ` + ans.map((i, k) => `<b class="${i >= 3 ? 'un' : ''}">${esc(STEPS[k].w[i])}${k === NS - 1 ? '.' : ''}</b>`).join(' ') + (done ? '' : ' <u>____</u>');
        const old = answers.slice(done ? 1 : 0, 3);
        histEl.innerHTML = old.length ? '<small>SAME PROMPT, EARLIER ANSWERS</small>' + old.map(a => `<span>${esc(a)}</span>`).join('') : '<small>' + ACCU.toUpperCase() + ' = AN UNLIKELY PICK</small>';
        layEl.innerHTML = SIX.map(i => `<i class="${phase === 'rise' && i + 1 === curLayer ? 'on' : phase === 'rise' && i + 1 < curLayer ? 'was' : ''}">${i + 1}</i>`).join('') + `<span>${phase === 'rise' && curLayer ? 'ATTENTION ON FLOOR ' + curLayer : phase === 'rise' ? 'GOING UP' : 'WAITING AT THE BOTTOM'}</span>`;
        tv.set(T.toFixed(1), tName(T));
        sb1.textContent = done && phase === 'idle' ? 'Start a new answer' : 'Sample next word';
        api.state('ROOM 04 · PREDICTION', phase === 'idle' ? (done ? 'Answer complete' : last >= 0 ? `Picked "${lastWord}"` : 'Ready to predict') : phase === 'rise' ? (curLayer ? `Layer ${curLayer}: attention again` : 'Prompt + answer so far go in') : phase === 'spin' ? 'Rolling the odds' : `Picked "${lastWord}"`, `TEMPERATURE ${T.toFixed(1)} · ${tName(T)} · WORD ${Math.min(ans.length + (phase === 'grab' || done ? 0 : 1), NS)} OF ${NS}`);
        api.status(phase === 'idle' ? (done ? 'ANSWER DONE' : 'READY') : 'PREDICTING');
      };
    },
    update(t, dt, s) {
      fans.forEach((f, i) => { f.rotation.y = t * (6 + i) * (phase === 'idle' ? .6 : 1.6); });
      beltTex.offset.x = -t * 1.2;
      merc.scale.y = lerp(.25, 1.85, (T - .1) / 1.9); merc.position.y = .25 + merc.scale.y / 2; merc.material.color.setHSL(lerp(.6, .03, clamp((T - .1) / 1.9)), .85, .52);
      bigDial.set((T - .1) / 1.9);
      /* phases of one prediction */
      pt += dt * (runAll ? 2.3 : 1.3); const prev = phase;
      if (phase === 'idle') {
        idle += dt;
        if (fresh) { fresh = false; runAll = false; newAnswer(); }
        else if (s.live ? (auto && idle > (ans.length === NS ? 3.2 : 1.2)) : idle > (ans.length === NS ? 4 : 2.2)) sample(false);
      }
      else if (phase === 'rise' && pt > RISE) { phase = 'spin'; pt = 0; }
      else if (phase === 'spin' && pt > SPIN) { phase = 'grab'; pt = 0; hot = chosen; record(chosen); carried.b = blocks[chosen]; sparks.emit([carried.b.home.x, carried.b.home.y + .3, carried.b.home.z], 22, 1.9); }
      else if (phase === 'grab' && pt > 4.2) {
        phase = 'idle'; pt = 0; idle = 0; hot = -1; carried.b.position.copy(carried.b.home); carried.b.scale.setScalar(1); carried.b = null;
        /* the loop: the next step's candidates come up, and the tower is ready to run again */
        step = ans.length; if (step < NS) showStep(); dirty = true; paintPrompt();
        if (runAll) { if (ans.length < NS && !fresh) sample(true); else runAll = false; }
      }
      if (prev !== phase) { dirty = true; if (phase !== 'idle') paintPrompt(); }
      sparks.update(dt);
      /* capsule and layer flashes */
      const top = L0 + NL * LS + .3;
      const cy = phase === 'rise' ? lerp(.9, top, eIO(clamp(pt / RISE))) : phase === 'idle' ? .9 + Math.sin(t * 2) * .03 : top;
      const cl = phase === 'rise' ? clamp(Math.floor((cy - L0) / LS + 1.5), 0, NL) : 0; if (cl !== curLayer) { curLayer = cl; dirty = true; }
      capG.position.y = cy; capG.visible = phase === 'idle' || phase === 'rise'; capRing.rotation.z = t * 3; capsule.scale.setScalar(1 + Math.sin(t * 8) * .05);
      layers.forEach((l, i) => {
        const d = Math.abs(cy - l.g.position.y), f = phase === 'rise' ? clamp(1 - d / .6) : 0; l.flash = Math.max(l.flash - dt * 1.6, f);
        for (let n = 0; n < 32; n++) { const tw2 = .5 + .5 * Math.sin(t * 3 + n * 1.7 + i); col.copy(cN).lerp(cO, clamp(l.flash * (.5 + tw2) + (tw2 > .93 ? .5 : 0))); if (l.flash > .1) col.multiplyScalar(1 + l.flash * .8); l.nodes.setColorAt(n, col); }
        l.nodes.instanceColor.needsUpdate = true;
        l.arcs.visible = l.flash > .03; l.am.opacity = clamp(l.flash * 1.15);
      });
      /* bars ease to the current odds; during the roll a highlight hops between them */
      const mxP = Math.max(...P);
      let roll = -1; if (phase === 'spin') { const k = pt / SPIN; roll = k > .82 ? chosen : Math.floor(k * 22 + Math.sin(k * 9)) % 6; if (roll < 0) roll += 6; }
      bars.forEach((b, i) => {
        const target = phase === 'rise' ? .02 : Math.max(.015, P[i] / Math.max(.46, mxP));
        b.v += (target - b.v) * Math.min(1, dt * 7); b.b.scale.y = Math.max(.01, b.v * BH); b.b.position.y = b.b.scale.y / 2 + .06;
        b.pc.position.set(0, b.b.scale.y + .32, 0);
        const txt = phase === 'rise' ? '…' : (P[i] < .005 ? '<1%' : Math.round(P[i] * 100) + '%'); if (b.pc.text !== txt) b.pc.set(txt);
        const on = i === roll || i === hot; barMat[i].color.copy(on ? cO : cB); barMat[i].emissive.copy(on ? cO : cB).multiplyScalar(on ? .35 : 0);
      });
      /* the crane fetches the chosen word and carries it to the out-feed */
      let cx = Math.sin(t * .4) * .6, cz = 1.0, drop = 1.3, grip = .2;
      if (phase === 'grab') {
        const b = carried.b, ax = b.home.x, az = b.home.z, bx = 2.0, bz = 1.75, k = pt, GD = HY - 1.73, UP = 2.1, PD = HY - 1.83;
        if (k < .7) { const u = eIO(k / .7); cx = lerp(cx, ax, u); cz = lerp(cz, az, u); drop = lerp(1.3, GD, u); }
        else if (k < 1.0) { cx = ax; cz = az; drop = GD; grip = lerp(.2, 0, (k - .7) / .3); }
        else if (k < 1.6) { cx = ax; cz = az; drop = lerp(GD, UP, eIO((k - 1) / .6)); grip = 0; }
        else if (k < 2.5) { const u = eIO((k - 1.6) / .9); cx = lerp(ax, bx, u); cz = lerp(az, bz, u); drop = UP; grip = 0; }
        else if (k < 3.0) { cx = bx; cz = bz; drop = lerp(UP, PD, eIO((k - 2.5) / .5)); grip = 0; }
        else { cx = bx; cz = bz; drop = lerp(PD, 1.3, clamp((k - 3) / .5)); grip = .2; }
        if (k >= 1.0 && k < 3.0) b.position.set(bridge.position.x, HY + claw.position.y - .6, trolley.position.z);
        else if (k >= 3.0) { const u = k - 3.0; b.position.set(bx + u * 1.3, 1.23, bz); b.scale.setScalar(clamp((4.2 - k) * 3)); }
      }
      bridge.position.x += (cx - bridge.position.x) * Math.min(1, dt * 9); trolley.position.z += (cz - trolley.position.z) * Math.min(1, dt * 9);
      claw.position.y = -drop; cable.scale.y = drop; cable.position.y = -drop / 2; fingers.forEach((f, i) => { f.position.x = (i ? 1 : -1) * (.44 + grip); });
    },
  };
  return room;
}
