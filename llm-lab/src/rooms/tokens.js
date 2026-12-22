/* Room 01, the Token Factory: text rolls in, the cutter chops it into tokens, the press stamps each one with its ID. */
import { THREE, C, CSS, mat, mesh, box, rbox, cyl, sph, torus, grp, ctex, v3, clamp, lerp, ss, seg, PI, TAU, inst, FONT_M, PROMPT, SANTA, SKETCH, glow, extra } from '../kit.js';
import { M, label, screen, scr, scrText, gear, robotArm, piston, dial, tokenBlock, tokColor, consoleDesk, beacon, vent, platform, backWall, wallSign, sideScreen, ROOM, pipe } from '../parts.js';
import { stand } from '../cat.js';
import { sparkPool, lightCone } from '../detail.js';
import { panel, big, kv, chips, button, note, row, h, esc } from '../hud.js';

/* ---------- a small teaching tokenizer ----------
   Real tokenizers learn their pieces from data. This one copies the behaviour that matters:
   common words stay whole, other words split into pieces, and every piece has a number. */
const COMMON = new Set(('puppy dropped ball because tired the a an and or but of to in on at for with by from is are was were be been am it its this that these those i you he she we they me him her us them my your his our their not no yes do does did can could will would should may might must have has had what when where why how who which all any some many much more most one two three first new good great big small little long old young right high best love like want need make made help see say said go went get got know knew think thought use find give tell ask work try call feel take come look time day year way thing man woman child world life hand part place week school class room home book story word idea question answer plan math art music test game cat dog sun rain tree food water friend student teach learn read write open happy kind fast slow hard easy today now then here there very just also only too so if as up out about into over after before again every each').split(' '));
const SUFFIX = ['ations', 'ation', 'ments', 'ment', 'ness', 'tion', 'able', 'ible', 'less', 'ful', 'ing', 'ers', 'ous', 'ive', 'est', 'ies', 'ly', 'ed', 'er', 'es', 's'];
const PREFIX = ['under', 'inter', 'over', 'mis', 'pre', 'dis', 'non', 'un', 're'];
function splitWord(w) {
  const lw = w.toLowerCase();
  if (COMMON.has(lw) || w.length <= 3) return [w];
  for (const s of SUFFIX) if (lw.endsWith(s) && w.length - s.length >= 3) { const stem = w.slice(0, w.length - s.length); return splitStem(stem).concat([w.slice(w.length - s.length)]); }
  return splitStem(w);
}
function splitStem(w) {
  const lw = w.toLowerCase();
  if (COMMON.has(lw) || w.length <= 5) return [w];
  for (const p of PREFIX) if (lw.startsWith(p) && w.length - p.length >= 3) return [w.slice(0, p.length)].concat(splitStem(w.slice(p.length)));
  if (w.length <= 7) return [w];
  const cut = Math.ceil(w.length / 2);
  return [w.slice(0, cut), w.slice(cut)];
}
function hash(s) { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
export function tokenize(text) {
  const out = [], re = /([A-Za-z']+)|(\d+)|([^\sA-Za-z\d])/g; let m, wn = 0;
  while ((m = re.exec(text))) {
    const word = m[1] !== undefined, pieces = word ? splitWord(m[1]) : [m[0]]; wn++;
    pieces.forEach((p, i) => { const key = p.toLowerCase(), common = COMMON.has(key) || !word; out.push({ text: p, word: wn, part: pieces.length > 1 ? i : -1, parts: pieces.length, id: common ? 200 + hash(key) % 9000 : 10000 + hash(key + (i ? '#' : '')) % 39000 }); });
  }
  return out;
}

const XC = -2.3, XS = 2.7, V1 = .95, V2 = 1.5, BY = 1.0, LZ = -1.2;
const SAMPLES = [PROMPT, 'Unbelievable homework excuses', 'Teachers love curious students!', 'Rethinking classroom feedback'];

export function build({ api }) {
  const group = grp(), shell = grp({ to: group }), mach = grp({ to: group });
  group.add(platform(ROOM.W, ROOM.D, { code: '01', name: 'Token Factory', sub: 'text in · tokens out' }));

  /* ---------- shell: walls, sign, vocabulary wall ---------- */
  const bw = backWall(ROOM.W - .3, 3.4, { p: [0, 0, -ROOM.D / 2 + .25], to: shell });
  wallSign('01', 'Token Factory', 'text in · numbered pieces out', { p: [-3.55, 2.75, .14], w: 4.6, h: .95, to: bw });
  [-1, 1].forEach(k => sideScreen(5.2, 2.3, { p: [k * (ROOM.W / 2 - .12), 0, -2.6], to: shell }));
  [-1, 1].forEach(k => { torus(.6, .07, M.orange, { p: [k * (ROOM.W / 2 - .12), 1.25, LZ], r: [0, PI / 2, 0], to: shell }); });
  /* the vocabulary wall: every piece the model knows, each in a numbered slot */
  const voc = grp({ p: [2.55, 0, -ROOM.D / 2 + .55], to: shell });
  rbox(5.9, 2.5, .34, .05, M.dark, { p: [0, 1.75, -.06], to: voc });
  const VC = 15, VR = 6, slot = (c, r) => [-2.6 + c * .371, .78 + r * .372, .14];
  inst(new THREE.BoxGeometry(.3, .3, .2), new THREE.MeshStandardMaterial({ roughness: .45 }), VC * VR, (i, d) => { const p = slot(i % VC, Math.floor(i / VC)); d.position.set(p[0], p[1], p[2]); return [C.grey, C.grey, C.orange, C.grey, C.mid, C.navy, C.grey, C.grey, C.cyan, C.grey, C.blue, C.grey, C.mid][(i * 7 + Math.floor(i / VC) * 3) % 13]; }, { to: voc });
  for (let r = 0; r <= VR; r++) box(5.7, .03, .26, M.steel, { p: [0, .6 + r * .372, .12], to: voc, cast: false });
  const vl = label('VOCABULARY WALL · ABOUT 50,000 PIECES, EACH WITH A NUMBER', { h: .16, font: FONT_M, weight: 700, color: '#fff', px: 72 }); vl.position.set(0, 3.12, .12); voc.add(vl);
  /* the picker that slides along the wall to look up each ID */
  const pick = grp({ to: voc }); box(.08, 2.6, .08, M.steel, { p: [0, 1.75, .36], to: pick }); const pickHead = grp({ to: pick });
  rbox(.46, .46, .14, .04, M.orange, { p: [0, 0, .38], to: pickHead }); box(.36, .36, .02, M.glowOs, { p: [0, 0, .31], to: pickHead, cast: false });
  box(5.9, .1, .12, M.dark, { p: [0, 3.02, .34], to: voc }); box(5.9, .1, .12, M.dark, { p: [0, .48, .34], to: voc });
  /* gauges and vents on the left of the wall */
  const dials = [0, 1, 2].map(i => dial(.3, { p: [-5.35 + i * .78, 1.45, .2], to: bw }));
  vent(1.1, .5, { p: [-2.6, 1.45, .14], to: bw }); vent(1.1, .5, { p: [-1.35, 1.45, .14], to: bw });
  /* overhead light bar */
  const truss = grp({ p: [0, 4.3, LZ], to: shell }); box(ROOM.W - 1, .1, .1, M.dark, { to: truss });
  [-4.5, -1.5, 1.5, 4.5].forEach(x => { cyl(.015, .015, .5, M.dark, { p: [x, -.25, 0], to: truss }, 6); rbox(1.6, .08, .3, .03, M.shell, { p: [x, -.5, 0], to: truss }); box(1.4, .02, .2, M.glowW, { p: [x, -.55, 0], to: truss, cast: false }); truss.add(lightCone(.7, 1.9, 3.3, SANTA ? 0xffe2b0 : 0xbfdcff, .25, { p: [x, -.57, 0], s: [1, 1, .5] })); });
  [-1, 1].forEach(k => cyl(.06, .06, 4.3, M.dark, { p: [k * (ROOM.W / 2 - .5), -2.15, -3.9], to: truss }, 8));
  [-1, 1].forEach(k => box(.08, .08, 3.9, M.dark, { p: [k * (ROOM.W / 2 - .5), 0, -1.95], to: truss }));

  extra(truss, dials, voc.children.filter(x => x === vl), bw.children.slice(-2));

  /* ---------- the line ---------- */
  const line = grp({ p: [0, 0, LZ], to: mach });
  const beltTex = ctex(256, 64, (g, w, hh) => { g.fillStyle = '#26282d'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#3a3d44'; g.lineWidth = 5; for (let x = -32; x < w + 32; x += 32) { g.beginPath(); g.moveTo(x, hh); g.lineTo(x + 20, hh / 2); g.lineTo(x, 0); g.stroke(); } }, { repeat: [26, 1] });
  mesh(new THREE.BoxGeometry(ROOM.W + .6, .06, .82), new THREE.MeshStandardMaterial({ map: beltTex, roughness: .85 }), { p: [0, BY - .03, 0], to: line });
  [-1, 1].forEach(k => { rbox(ROOM.W + .6, .16, .1, .03, M.shell, { p: [0, BY - .02, k * .47], to: line }); box(ROOM.W + .6, .03, .012, M.orange, { p: [0, BY + .02, k * .525], to: line, cast: false }); box(ROOM.W, .1, .08, M.dark, { p: [0, BY - .2, k * .4], to: line }); });
  inst(new THREE.CylinderGeometry(.07, .07, .78, 12), M.steel, 33, (i, d) => { d.position.set(-6.4 + i * .4, BY - .13, 0); d.rotation.x = PI / 2; }, { to: line, cast: false });
  for (let x = -5.6; x <= 5.7; x += 1.6) { [-1, 1].forEach(k => box(.1, BY - .25, .1, M.dark, { p: [x, (BY - .25) / 2, k * .38], to: line })); box(.08, .08, .76, M.dark, { p: [x, .3, 0], to: line }); [-1, 1].forEach(k => rbox(.26, .06, .26, .02, M.orange, { p: [x, .03, k * .38], to: line })); }
  /* drive: a motor and a train of gears that turn with the belt */
  const drive = grp({ p: [-5.1, 0, -.95], to: line });
  rbox(1.5, .9, .7, .08, M.shell, { p: [0, .45, 0], to: drive }); rbox(.9, .5, .5, .06, M.dark, { p: [-.15, 1.1, 0], to: drive }); cyl(.2, .2, .8, M.orange, { p: [.5, 1.1, 0], r: [0, 0, PI / 2], to: drive }, 16);
  const gears = [gear(.42, 14, .1, M.dark, { p: [-.3, .62, .42], to: drive }), gear(.27, 9, .1, M.orange, { p: [.36, .78, .42], hub: M.dark, to: drive }), gear(.33, 11, .1, M.steel, { p: [.86, .44, .42], to: drive })];
  vent(.6, .3, { p: [-.2, 1.1, .26], to: drive });

  /* cutter: a gantry with a blade on two pistons */
  const cutter = grp({ p: [XC, 0, 0], to: line });
  [-1, 1].forEach(k => { rbox(.3, 2.9, .3, .05, M.shell, { p: [0, 1.45, k * .82], to: cutter }); rbox(.5, .14, .5, .04, M.dark, { p: [0, .07, k * .82], to: cutter }); box(.31, .5, .31, M.orange, { p: [0, 2.3, k * .82], to: cutter }); });
  rbox(.5, .42, 2.2, .08, M.dark, { p: [0, 3.05, 0], to: cutter });
  const cutSign = label('CUTTER', { h: .2, font: FONT_M, weight: 700, color: '#fff', px: 72 }); cutSign.position.set(0, 3.05, 1.11); cutSign.rotation.y = 0; cutter.add(cutSign);
  const blade = grp({ p: [0, 2.85, 0], to: cutter });
  const pis = [-1, 1].map(k => piston(1.2, .08, { p: [0, 0, k * .42], to: blade }));
  const bladeHead = grp({ to: blade });
  rbox(.2, .22, 1.26, .04, M.dark, { p: [0, -.1, 0], to: bladeHead });
  mesh(new THREE.ExtrudeGeometry(new THREE.Shape([[-.045, 0], [.045, 0], [.0, -.55]].map(p => new THREE.Vector2(p[0], p[1]))), { depth: 1.1, bevelEnabled: false }), M.orange, { p: [0, -.2, -.55], to: bladeHead });
  const laser = box(.012, .012, .8, M.glowO, { p: [0, BY + .02, 0], to: cutter, cast: false });
  const cutLamp = beacon({ p: [0, 3.26, 0], to: cutter });
  /* two robot arms that square up the pieces after the cut */
  const arms = [robotArm({ p: [-.75, 0, -1.25], l1: 1.25, l2: 1.2 }), robotArm({ p: [.85, 0, -1.25], l1: 1.25, l2: 1.2 })];
  arms.forEach((a, i) => { line.add(a.g); rbox(.34, .12, .2, .03, M.dark, { p: [0, .26, 0], to: a.tool }); const eye = box(.26, .02, .14, i ? M.glowB : M.glowO, { p: [0, .33, 0], to: a.tool, cast: false }); a.eye = eye; });
  /* ID press: a heavy stamp with a read-out */
  const press = grp({ p: [XS, 0, 0], to: line });
  rbox(.9, 3.3, .7, .08, M.shell, { p: [0, 1.65, -1.0], to: press }); rbox(1.0, .2, .8, .05, M.dark, { p: [0, .1, -1.0], to: press });
  rbox(1.1, .6, 1.9, .1, M.shell, { p: [0, 3.2, -.35], to: press }); box(1.12, .1, 1.92, M.orange, { p: [0, 2.94, -.35], to: press });
  const ram = grp({ p: [0, 2.9, 0], to: press }); cyl(.16, .16, 1.1, M.steel, { p: [0, -.3, 0], to: ram }, 20);
  const stampHead = grp({ to: ram }); cyl(.34, .3, .28, M.dark, { p: [0, -.86, 0], to: stampHead }, 24); cyl(.36, .36, .06, M.orange, { p: [0, -.72, 0], to: stampHead }, 24); cyl(.27, .27, .05, M.steel, { p: [0, -1.02, 0], to: stampHead }, 24);
  const idScreen = screen(1.0, .42, (g, w, hh) => { scr(g, w, hh); }, { p: [0, 3.2, .61], px: 400, to: press });
  const pressSign = label('ID PRESS', { h: .16, font: FONT_M, weight: 700, color: CSS.ink, px: 72 }); pressSign.position.set(0, 2.6, -.64); press.add(pressSign);
  const pressDial = dial(.2, { p: [0, 2.1, -.64], to: press });
  /* hazard marks on the floor along the line */
  const hz = ctex(256, 32, (g, w, hh) => { g.fillStyle = '#ffc21f'; g.fillRect(0, 0, w, hh); g.fillStyle = '#050a16'; for (let x = -32; x < w; x += 32) { g.beginPath(); g.moveTo(x, hh); g.lineTo(x + 16, hh); g.lineTo(x + 32, 0); g.lineTo(x + 16, 0); g.fill(); } }, { repeat: [14, 1] });
  mesh(new THREE.PlaneGeometry(ROOM.W - 1.2, .16), new THREE.MeshStandardMaterial({ map: hz, roughness: .7 }), { p: [0, .006, 1.05], r: [-PI / 2, 0, 0], to: line, cast: false });
  /* sparks off the blade and the stamp, and a ring of light each time an ID is pressed in */
  const sparks = sparkPool(110, { color: SANTA ? 0xffd98a : 0xffa24a, size: .11 }); line.add(sparks.pts);
  const hazard = line.children[line.children.length - 2]; extra(hazard);
  const stampRing = torus(.4, .022, glow(SANTA ? 0xffd98a : 0x8fe0ff, 2, { o: 1 }), { p: [XS, BY + .56, 0], r: [PI / 2, 0, 0], to: line, cast: false }); stampRing.userData.noAO = true; stampRing.visible = false;
  let cutWas = false, stWas = false, ringT = 9;
  /* operator console */
  const desk = consoleDesk(1.7, null, { p: [4.7, 0, 2.0], r: [0, -.55, 0], to: mach });
  extra(desk, drive, arms.map(a => a.g), pressDial, sparks.pts);
  /* spare parts: crate of raw text and a cart of finished tokens */
  const crate = grp({ p: [-4.6, 0, 2.3], r: [0, .3, 0], to: mach }); rbox(1.3, .7, .9, .05, M.panel, { p: [0, .35, 0], to: crate }); box(1.32, .08, .92, M.orange, { p: [0, .55, 0], to: crate });
  ['Aa', 'the', '?'].forEach((t, i) => crate.add(tokenBlock(t, { p: [-.36 + i * .38, .9 + (i % 2) * .02, 0], r: [0, (i - 1) * .2, 0], color: C.paper, fg: CSS.dark, h: .36, d: .36 })));
  const cl = label('RAW TEXT', { h: .14, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); cl.position.set(0, .3, .456); crate.add(cl);

  /* ---------- the tokens on the belt ---------- */
  const tokG = grp({ p: [0, 0, LZ], to: mach });
  let toks = [], blocks = [], loopLen = 10, tau = 0, sentence = SAMPLES[0], custom = false, sel = -1, stamped = -1, loops = 0;
  function setSentence(text, isCustom) {
    blocks.forEach(b => { tokG.remove(b.raw, b.col); api.unpick(b.raw); api.unpick(b.col); });
    sentence = text; custom = !!isCustom; toks = tokenize(text).slice(0, 12); blocks = []; sel = -1;
    let x = 0;
    toks.forEach((t, i) => {
      const raw = tokenBlock(t.text, { color: C.paper, fg: CSS.dark, h: .5, d: .56 }), col = tokenBlock(t.text, { color: tokColor(i), h: .5, d: .56, w: raw.userData.w });
      col.top.set('#' + t.id); col.top.scale.multiplyScalar(Math.min(1, (raw.userData.w - .08) / col.top.userData.w)); col.visible = false;
      const b = { t, raw, col, w: raw.userData.w, left: x, c: x + raw.userData.w / 2, i };
      [raw, col].forEach(g => { g.position.y = BY + .25; tokG.add(g); api.pick(g, { view: 'tokens', tip: () => `"${t.text}"  →  token #${t.id}`, on: () => { sel = i; api.toast(`"${t.text}" is token #${t.id}`); api.check('tokens', 1); paintToks(); } }); });
      blocks.push(b); x += b.w;
    });
    const Wt = x, X0 = -7.4 - Wt;
    blocks.forEach(b => {
      b.x0 = X0 + b.c; b.tc = (XC - (X0 + b.left)) / V1;               /* when its trailing edge reaches the blade, the piece is free */
      b.xc = b.x0 + V1 * b.tc; b.ts = b.tc + (XS - b.xc) / V2; if (b.xc > XS) b.ts = b.tc;
    });
    loopLen = Math.max(...blocks.map(b => b.tc + (8.4 - b.xc) / V2)) + .8;
    tau = 0; stamped = -1;
    paintToks(true);
  }
  let tokEls = [], tokBox = null;
  function paintToks(rebuild) {
    if (!tokBox) return;
    if (rebuild || tokEls.length !== blocks.length) { tokBox.innerHTML = ''; tokEls = blocks.map((b, i) => { const e = h('span', 'tk', `${esc(b.t.text)}<small>—</small>`); e.style.background = '#' + new THREE.Color(tokColor(i)).getHexString(); tokBox.append(e); return e; }); }
    blocks.forEach((b, i) => { const st = tau > b.ts ? 2 : tau > b.tc ? 1 : 0; const e = tokEls[i]; const cls = 'tk' + (st === 2 ? ' id' : st === 1 ? ' cut' : ''); if (e.className !== cls) { e.className = cls; e.lastChild.textContent = st === 2 ? '#' + b.t.id : '—'; } e.style.outline = i === sel ? '.18cqw solid #fff' : ''; });
  }

  const tgt = v3();
  const room = {
    id: 'tokens', code: '01', name: 'Token Factory', sub: 'text → numbered pieces', group, shell, mach, size: [ROOM.W, 4.6, ROOM.D], stop: -1.2,
    view: { t: [0, .3, -.2], az: -.34, el: .36, dist: 21.5, fov: 30 },
    guide: [
      'Welcome to the <b>Token Factory</b>. One prompt rides through this whole machine: <b>“' + PROMPT + '”</b> It just rolled in on the belt as one long strip of text.',
      'A language model cannot read words. First the cutter chops the text into small pieces called <b>tokens</b>. Every word in this prompt is common, so each one stays whole. Rarer words get split into pieces.',
      'Then the press stamps each piece with its <b>ID number</b> from the vocabulary wall. From here on, the machine only works with numbers.',
      'Your turn. Finish the mission on the right: chop your own sentence and find a word that splits. The puppy prompt will be waiting in the next room.',
    ],
    takeaway: 'Nice work. This is why AI tools measure limits and prices in <b>tokens</b>, not words. Next stop: turning those ID numbers into meaning.',
    mission: { title: 'Run your own words through the factory.', checks: ['Type a sentence and press <b>Chop it</b>.', 'Click a block on the belt to read its token ID.', 'Find a word that splits into 2 or more pieces.'] },
    catPose(t, s) {
      const look = Math.sin(t * .5) > .2;
      return { ...stand(t), pos: [3.0, 0, 2.55], face: -.5, head: [look ? .05 : -.02, look ? -.45 : .35, 0], look: [look ? -.5 : .3, 0], mood: -.35, jaw: .55,
        armR: { to: [-1.3, 1.62 + Math.sin(t * 2.2) * .05, .5], pole: [-.6, -1, -.3], thumb: [0, 1, .3], curl: .08 }, armL: { to: [.62, .95, .16], pole: [1, -.1, -.8] } };
    },
    callouts() {
      return [
        { local: line, p: [XC, 3.5, 0], text: 'Cutter: text → tokens', dy: -4.2, dx: -4 },
        { local: line, p: [XS, 3.6, 0], text: 'Press: token → ID number', dy: -3.6, dx: 5, kind: 'b' },
        { local: line, p: () => { const b = blocks[Math.max(0, blocks.length - 1)]; return [clamp(b ? b.raw.position.x : 0, -6, 6), BY + .55, 0]; }, text: '', live: () => { const b = blocks[blocks.length - 1]; return !b ? '' : tau > b.ts ? `"${b.t.text}" = #${b.t.id}` : tau > b.tc ? `"${b.t.text}" is now a token` : 'plain text'; }, dy: 5.2, dx: 1.5, kind: 'w', when: () => { const b = blocks[blocks.length - 1]; return b && b.raw.position.x > -6 && b.raw.position.x < 6; } },
      ];
    },
    hud({ L, R }) {
      const p1 = panel(L, 'Token count');
      const cnt = big(p1, 'TOKENS', 'pieces on the belt', 'characters');
      const k1 = kv(p1, ['chars / token', 'words', 'split words']);
      const p2 = panel(L, 'Tokens and IDs');
      tokBox = h('div', 'toks'); p2.append(tokBox); tokEls = [];
      note(p2, 'Grey = still text. Solid = cut. Number = stamped with its ID.');
      const p3 = panel(L, 'Stations');
      const stn = chips(p3, [['Intake', 'text arrives', 'RUN'], ['Cutter', 'splits into tokens', 'IDLE'], ['ID press', 'looks up the number', 'IDLE'], ['Outfeed', 'IDs to room 02', 'IDLE']]);
      const p4 = panel(R, 'Try it');
      const inp = h('input', 'txt'); inp.type = 'text'; inp.maxLength = 34; inp.value = custom ? sentence : ''; inp.placeholder = 'Type a short sentence'; inp.setAttribute('aria-label', 'Your sentence'); p4.append(inp);
      const go = () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } const tk = tokenize(v); if (!tk.length) return; setSentence(v, true); api.check('tokens', 0); if (tk.some(t => t.parts > 1)) api.check('tokens', 2); else api.toast('Every word stayed whole. Try a longer or rarer word.', 'o'); };
      inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(); });
      const rw = row(p4); button(rw, 'Chop it', go, 'o'); button(rw, 'Sample', () => { const i = (SAMPLES.indexOf(sentence) + 1) % SAMPLES.length; inp.value = ''; setSentence(SAMPLES[i], false); }, 'w');
      note(p4, 'Up to 34 characters. Try <b>unbelievable</b>, <b>homework</b> or your own name.');
      paintToks(true);
      let lastN = -1;
      return () => {
        const n = blocks.length, chars = sentence.length, words = new Set(toks.map(t => t.word)).size;
        if (lastN !== n + chars * 100) { lastN = n + chars * 100; cnt.set(n, chars + ' chars'); k1.set(0, (chars / Math.max(1, n)).toFixed(1)); k1.set(1, sentence.trim().split(/\s+/).length); k1.set(2, toks.filter(t => t.part === 0).length); }
        paintToks();
        const cutting = blocks.some(b => Math.abs(tau - b.tc) < .25 && b.i > 0), stamping = blocks.some(b => Math.abs(tau - b.ts) < .2), outN = blocks.filter(b => tau > b.ts).length;
        stn.set(0, tau < 1.5 ? 'FEEDING' : 'RUN', tau < 1.5 ? 'o' : 'g'); stn.set(1, cutting ? 'CUTTING' : 'READY', cutting ? 'o' : '', cutting ? 'now' : ''); stn.set(2, stamping ? 'STAMPING' : 'READY', stamping ? 'o' : '', stamping ? 'now' : ''); stn.set(3, `${outN} / ${n}`, outN === n ? 'g' : 'n');
        api.state('ROOM 01 · LINE STATUS', outN === n ? 'All tokens stamped' : cutting ? 'Chopping into tokens' : stamping ? 'Stamping ID numbers' : outN ? 'Stamping ID numbers' : 'Text rolling in', `${n} TOKENS · ${chars} CHARACTERS`);
        api.status(outN === n ? 'IDS READY' : 'LINE RUNNING');
      };
    },
    update(t, dt) {
      tau += dt; if (tau > loopLen) { tau = 0; loops++; }
      beltTex.offset.x = -t * V1 * 2;
      gears[0].rotation.z = t * 1.6; gears[1].rotation.z = -t * 1.6 * 14 / 9 + .2; gears[2].rotation.z = t * 1.6 * 14 / 11 + .1;
      let cutK = 0, stK = 0, next = null;
      blocks.forEach(b => {
        const x = tau < b.tc ? b.x0 + V1 * tau : b.xc + V2 * (tau - b.tc);
        const done = tau > b.ts;
        const seen = SKETCH ? Math.abs(x) < 6.7 : x < 8.3;   /* the sketch shows one room at a time, so blocks stay on the belt */
        b.raw.visible = !done && seen; b.col.visible = done && seen;
        const hop = done ? Math.max(0, 1 - (tau - b.ts) / .25) * .0 : 0;
        b.raw.position.x = b.col.position.x = x; b.col.position.y = b.raw.position.y = BY + .25 + hop;
        const sq = tau > b.ts - .07 && tau < b.ts + .12 ? .86 : 1; b.raw.scale.y = b.col.scale.y = sq;
        if (b.i > 0) cutK = Math.max(cutK, 1 - Math.abs(tau - b.tc) / .16);
        stK = Math.max(stK, 1 - Math.abs(tau - b.ts) / .15);
        if (!done && (!next || b.ts < next.ts)) next = b;
      });
      /* blade and press */
      cutK = clamp(cutK); stK = clamp(stK);
      const bd = cutK * cutK * (3 - 2 * cutK);
      bladeHead.position.y = -1.05 * bd - .05; pis.forEach(p => p.set(.15 + bd * .85));
      cutLamp.lamp.scale.setScalar(.8 + cutK * .9); laser.visible = Math.sin(t * 30) > -.6;
      const sd = stK * stK * (3 - 2 * stK); stampHead.position.y = -.37 * sd; ram.position.y = 2.9 - .0 * sd; ram.children[0].scale.y = 1; stampHead.position.y = -.34 * sd;
      if (bd > .9 && !cutWas) sparks.emit([XC, BY + .04, (Math.random() - .5) * .5], 16, 2.3); cutWas = bd > .9;
      if (sd > .9 && !stWas) { sparks.emit([XS, BY + .52, 0], 10, 1.6, .7); ringT = 0; } stWas = sd > .9;
      sparks.update(dt); ringT += dt; stampRing.visible = ringT < .45; if (stampRing.visible) { stampRing.scale.setScalar(1 + ringT * 4.5); stampRing.material.opacity = 1 - ringT / .45; }
      pressDial.set(.25 + sd * .6 + Math.sin(t * 3) * .03);
      dials[0].set(.5 + Math.sin(t * .9) * .12); dials[1].set(.35 + cutK * .5); dials[2].set(.6 + Math.sin(t * 1.7 + 1) * .1);
      /* read-out and picker follow the next token to be stamped */
      const cur = next || blocks[blocks.length - 1];
      if (cur && stamped !== cur.i + (next ? 0 : 100)) {
        stamped = cur.i + (next ? 0 : 100);
        idScreen.redraw((g, w, hh) => { scr(g, w, hh, '#0f1626'); scrText(g, next ? 'NEXT ID' : 'DONE', w * .06, hh * .26, hh * .2, { color: '#8fa4c9', weight: 500 }); scrText(g, '#' + cur.t.id, w * .06, hh * .66, hh * .46, { color: '#ff8a4a' }); });
      }
      if (cur) { const s = cur.t.id % (VC * VR), p = slot(s % VC, Math.floor(s / VC)); pick.position.x += (p[0] - pick.position.x) * Math.min(1, dt * 5); pickHead.position.y += (p[1] - pickHead.position.y) * Math.min(1, dt * 5); }
      /* arms track the pieces passing through their zones */
      arms.forEach((a, i) => {
        const ax = a.g.position.x, zone = blocks.filter(b => tau > b.tc && Math.abs(b.raw.position.x - ax) < 1.1).sort((p, q2) => Math.abs(p.raw.position.x - ax) - Math.abs(q2.raw.position.x - ax))[0];
        const want = zone ? [zone.raw.position.x - ax, BY + .62 + Math.abs(Math.sin(t * 7 + i)) * .05, 1.25] : [Math.sin(t * .8 + i * 2) * .5, 1.9, .9];
        a.tx = a.tx || want.slice(); for (let k = 0; k < 3; k++) a.tx[k] += (want[k] - a.tx[k]) * Math.min(1, dt * 6);
        a.reach(tgt.set(a.tx[0], a.tx[1], a.tx[2]));
        a.eye.visible = !!zone || Math.sin(t * 5 + i) > 0;
      });
    },
  };
  setSentence(SAMPLES[0], false); api.prompt(PROMPT);
  return room;
}
