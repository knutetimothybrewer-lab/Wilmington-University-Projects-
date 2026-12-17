/* Room 03, the Attention Web: every word looks at the other words to work out what it means here. */
import { THREE, C, CSS, mat, glow, mesh, box, rbox, cyl, sph, cone, torus, grp, ctex, v3, clamp, lerp, ss, PI, TAU, FONT_M, FONT_H, ACC } from '../kit.js';
import { M, label, tag, screen, scr, scrText, dial, consoleDesk, beacon, platform, backWall, wallSign, sideScreen, ring, lines, ROOM, gear, vent, pipe } from '../parts.js';
import { stand } from '../cat.js';
import { panel, big, meter, toggles, note, h, esc } from '../hud.js';

/* attention weights, written by hand for this one sentence: row = the word doing the looking */
const BASE = ['The', 'puppy', 'dropped', 'the', 'ball', 'because', 'it', 'was'];
const ROWS = {
  tired: [
    [.04, .74, .12, .01, .03, .01, .02, .01, .02],
    [.30, .05, .28, .01, .06, .02, .11, .02, .15],
    [.03, .40, .04, .03, .36, .08, .02, .01, .03],
    [.01, .03, .10, .03, .78, .01, .02, .01, .01],
    [.01, .10, .38, .34, .04, .03, .06, .01, .03],
    [.01, .06, .34, .01, .05, .04, .10, .11, .28],
    [.01, .58, .05, .01, .10, .03, .02, .05, .15],
    [.01, .12, .03, .01, .03, .03, .38, .03, .36],
    [.01, .46, .06, .01, .04, .03, .26, .11, .02],
  ],
  slippery: [
    [.04, .74, .12, .01, .03, .01, .02, .01, .02],
    [.32, .05, .34, .01, .10, .02, .08, .02, .06],
    [.03, .36, .04, .03, .38, .08, .02, .01, .05],
    [.01, .03, .10, .03, .78, .01, .02, .01, .01],
    [.01, .07, .30, .28, .04, .03, .09, .01, .17],
    [.01, .04, .36, .01, .07, .04, .10, .09, .28],
    [.01, .09, .07, .01, .59, .03, .02, .04, .14],
    [.01, .04, .03, .01, .12, .03, .38, .03, .35],
    [.01, .05, .07, .01, .49, .03, .23, .09, .02],
  ],
};

export function build({ api }) {
  const group = grp(), shell = grp({ to: group }), mach = grp({ to: group });
  group.add(platform(ROOM.W, ROOM.D, { code: '03', name: 'Attention Web', sub: 'every word looks at every word' }));

  /* ---------- shell ---------- */
  const WH = 4.9;
  const bw = backWall(ROOM.W - .3, WH, { p: [0, 0, -ROOM.D / 2 + .25], to: shell });
  wallSign('03', 'Attention Web', 'which words matter to which', { p: [-3.55, 4.2, .14], w: 4.6, h: .95, to: bw });
  [-1, 1].forEach(k => sideScreen(5.2, 2.3, { p: [k * (ROOM.W / 2 - .12), 0, -2.6], to: shell }));
  [-1, 1].forEach(k => torus(.6, .07, M.orange, { p: [k * (ROOM.W / 2 - .12), 1.25, -1.2], r: [0, PI / 2, 0], to: shell }));
  /* the attention map on the wall: one row for each word doing the looking */
  const heat = screen(3.5, 2.2, (g, w, hh) => scr(g, w, hh), { p: [4.25, 3.55, .2], px: 1000, to: bw });
  const hl = label('ATTENTION MAP · ROW = WORD LOOKING · COLUMN = WHAT IT LOOKS AT', { h: .11, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); hl.position.set(3.4, 2.24, .13); bw.add(hl);
  const wd = [0, 1, 2].map(i => dial(.27, { p: [-5.35 + i * .7, 3.15, .2], to: bw }));
  vent(1.2, .46, { p: [-2.9, 3.15, .14], to: bw }); vent(1.2, .46, { p: [-1.55, 3.15, .14], to: bw });

  /* ---------- the ring of attention heads overhead ---------- */
  const rig = grp({ p: [0, 5.75, -1.8], to: shell });
  [-1, 1].forEach(k => { box(.1, .1, 2.6, M.dark, { p: [k * 2.2, .2, -2.2], to: rig }); cyl(.03, .03, .5, M.steel, { p: [k * 2.2, -.05, -.95], to: rig }, 6); cyl(.05, .05, 1.0, M.dark, { p: [k * 2.2, -.3, -3.4], to: rig }, 8); });
  box(4.5, .1, .1, M.dark, { p: [0, .2, -.95], to: rig });
  const halo = grp({ to: rig });
  torus(3.0, .07, M.shell, { r: [PI / 2, 0, 0], to: halo }, TAU, 72); torus(3.0, .03, M.orange, { p: [0, -.08, 0], r: [PI / 2, 0, 0], to: halo, cast: false }, TAU, 72);
  const heads = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, g = grp({ p: [Math.cos(a) * 3, -.12, Math.sin(a) * 3], to: halo }); const y = grp({ to: g }); rbox(.3, .26, .42, .06, M.dark, { p: [0, -.16, 0], to: y }); cyl(.1, .13, .1, M.orange, { p: [0, -.16, .25], r: [PI / 2, 0, 0], to: y }, 14); const l = cyl(.085, .085, .02, M.glowW, { p: [0, -.16, .31], r: [PI / 2, 0, 0], to: y, cast: false }, 14); heads.push({ g, y, l, a }); }
  const rl = tag('ATTENTION HEADS', { h: .16, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); rl.position.set(0, .45, 0); rig.add(rl);

  /* ---------- floor: rings and the trunk that feeds each word ---------- */
  const CZ = -1.8, R = 4.0, ctr = grp({ p: [0, 0, CZ], to: mach });
  [1.3, 2.6, 3.4, 4.3].forEach((r, i) => ctr.add(ring(r, i === 2 ? 0xff5a1f : 0x5b7cc4, { p: [0, .012, 0], o: i === 2 ? .8 : .55 })));
  const trunk = grp({ p: [0, 0, -1.2], to: mach });
  [-1, 1].forEach(k => { rbox(.9, 1.7, .9, .08, M.shell, { p: [k * 5.75, .85, 0], to: trunk }); box(.92, .08, .92, M.orange, { p: [k * 5.75, 1.6, 0], to: trunk }); });
  const mixL = label('VECTORS IN', { h: .11, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); mixL.position.set(-5.75, .5, .456); trunk.add(mixL);
  const mixR = label('WITH CONTEXT', { h: .11, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); mixR.position.set(5.75, .5, .456); trunk.add(mixR);
  const mg = [gear(.26, 9, .07, M.dark, { p: [5.75, 1.05, .47], to: trunk }), gear(.17, 6, .07, M.orange, { p: [5.4, 1.28, .47], hub: M.dark, to: trunk })];

  /* ---------- the words ---------- */
  const tiles = []; let ending = 'tired', focus = 6, W = ROWS.tired, born = -9, showPct = true, showPulse = true, seenOther = new Set(), switched = false;
  const words = () => BASE.concat([ending]);
  const tileMat = mat(C.paper, { r: .4, phys: { clearcoat: .6, clearcoatRoughness: .3 } }), tileOn = mat(C.orange, { r: .4, phys: { clearcoat: .6, clearcoatRoughness: .3 } }), tileTo = mat(C.navy, { r: .4, phys: { clearcoat: .6, clearcoatRoughness: .3 } });
  function layout() {
    tiles.forEach(t => { mach.remove(t.g); api.unpick(t.g); }); tiles.length = 0;
    const ws = words(), TH = .42, gap = .3;
    const widths = ws.map(w => { const l = label(w, { h: TH, px: 96 }); const wd = l.userData.w + .42; l.material.map.dispose(); return wd; });
    /* the sentence is set on two lines, like text: the back row stands taller so both rows read clearly */
    [[0, 5, -3.15, 2.85], [5, 9, -.45, 1.62]].forEach(([i0, i1, z, y]) => {
      const total = widths.slice(i0, i1).reduce((a, b) => a + b, 0) + gap * (i1 - i0 - 1); let s = -total / 2;
      for (let i = i0; i < i1; i++) {
        const w = ws[i], x = s + widths[i] / 2; s += widths[i] + gap;
        const g = grp({ p: [x, 0, z], r: [0, -x * .035, 0], to: mach }), ph = y - .52;
        cyl(.34, .4, .1, M.dark, { p: [0, .05, 0], to: g }, 20); cyl(.11, .16, ph - .1, M.shell, { p: [0, ph / 2 + .05, 0], to: g }, 14); cyl(.22, .15, .1, M.dark, { p: [0, ph + .02, 0], to: g }, 16); torus(.23, .022, M.orange, { p: [0, ph + .07, 0], r: [PI / 2, 0, 0], to: g, cast: false });
        const fl = grp({ p: [0, y, 0], to: g });
        rbox(widths[i] + .1, .88, .16, .08, M.dark, { p: [0, 0, -.04], to: fl });
        const body = rbox(widths[i], .78, .2, .07, tileMat, { to: fl });
        const tx = label(w, { h: TH, color: CSS.dark, px: 112 }), txW = label(w, { h: TH, color: '#fff', px: 112 }); tx.position.z = txW.position.z = .104; fl.add(tx, txW); txW.visible = false;
        const pct = tag('', { h: .24, font: FONT_M, weight: 700, color: '#fff', bg: CSS.navy, radius: .3, px: 72 }); pct.position.set(0, .64, .05); fl.add(pct); pct.visible = false;
        const t = { g, fl, body, tx, txW, pct, i, w, top: v3(x, y + .42, z), y };
        api.pick(g, { view: 'attention', tip: () => `Click to see what "${w}" looks at`, on: () => setFocus(i) });
        tiles.push(t);
      }
    });
  }
  /* threads from the focus word to every other word */
  const web = grp({ to: mach }), threads = [], pulses = [];
  for (let i = 0; i < 18; i++) { const s = sph(.07, M.glowO, { to: web, cast: false }, 10, 8); s.userData.noAO = true; pulses.push(s); }
  function weave() {
    threads.forEach(t => { web.remove(t.m); t.m.geometry.dispose(); t.m.material.dispose(); }); threads.length = 0;
    const row = W[focus], mx = Math.max(...row.filter((v, j) => j !== focus)), from = tiles[focus];
    tiles.forEach((t, j) => {
      const on = j === focus, w = row[j], rel = w / mx;
      t.body.material = on ? tileOn : (rel > .55 ? tileTo : tileMat); t.tx.visible = !(on || rel > .55); t.txW.visible = on || rel > .55;
      t.pct.visible = false;
      if (on) return;
      const a = from.top, b = t.top, mid = a.clone().add(b).multiplyScalar(.5); mid.y = Math.max(a.y, b.y) + .7 + a.distanceTo(b) * .3; mid.z += .5;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b), rad = .014 + rel * .085;
      const col = new THREE.Color(C.grey).lerp(new THREE.Color(C.orange), clamp(rel * 1.25)); if (rel > .5) col.multiplyScalar(1.25);
      const m = mesh(new THREE.TubeGeometry(curve, 40, rad, 8, false), new THREE.MeshBasicMaterial({ color: col, transparent: rel < .3, opacity: rel < .3 ? .55 : 1 }), { to: web, cast: rel > .3, recv: false }); m.userData.noAO = true;
      threads.push({ m, curve, w, rel, j, n: m.geometry.index.count });
      if (w >= .045) { t.pct.set(Math.round(w * 100) + '%'); t.pct.visible = true; t.pct.material.opacity = 1; }
    });
    born = api.time; paintHeat(); dirty = true;
  }
  function setFocus(i) { focus = i; weave(); if (i === 6) api.check('attention', 0); else { seenOther.add(i); if (seenOther.size >= 2) api.check('attention', 2); } }
  function setEnding(e) { if (e === ending) return; ending = e; W = ROWS[e]; layout(); weave(); if (e === 'slippery') { switched = true; if (focus !== 6) setFocus(6); api.check('attention', 1); api.toast('One word changed, and "it" now points at the ball'); } }
  function paintHeat() {
    const ws = words();
    heat.redraw((g, Wd, Hd) => {
      scr(g, Wd, Hd, '#0c1a3a');
      const n = 9, x0 = Wd * .19, y0 = Hd * .15, cw = (Wd * .79) / n, ch = (Hd * .82) / n;
      g.font = `700 ${ch * .34}px ${FONT_M}`; g.textBaseline = 'middle';
      for (let i = 0; i < n; i++) {
        g.textAlign = 'right'; g.fillStyle = i === focus ? CSS.orange : '#eaf1ff'; g.fillText(ws[i], x0 - 10, y0 + ch * (i + .5));
        g.save(); g.translate(x0 + cw * (i + .5), y0 - 8); g.rotate(-.5); g.textAlign = 'left'; g.fillStyle = '#9fb2d9'; g.fillText(ws[i], 0, 0); g.restore();
        for (let j = 0; j < n; j++) { const v = W[i][j], k = Math.pow(v, .6); g.fillStyle = `rgb(${Math.round(lerp(30, 255, k))},${Math.round(lerp(52, 90, k))},${Math.round(lerp(104, 31, k))})`; g.fillRect(x0 + cw * j + 2, y0 + ch * i + 2, cw - 4, ch - 4); }
        if (i === focus) { g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.strokeRect(x0, y0 + ch * i, cw * n, ch); }
      }
    });
  }
  let dirty = true;
  layout(); weave();

  const tmp = v3();
  const room = {
    id: 'attention', code: '03', name: 'Attention Web', sub: 'words look at words', group, shell, mach, size: [ROOM.W, 6, ROOM.D], stop: -1.5, lift: 5,
    view: { t: [0, 1.55, -.9], az: -.26, el: .3, dist: 21.5, fov: 30 },
    guide: [
      'Welcome to the <b>Attention Web</b>. The prompt’s words now stand on the pedestals: "The puppy dropped the ball because <b>it</b> was tired."',
      'What does "it" mean here? You know right away. The model has to work it out, so every word <b>looks at every other word</b> and decides how much each one matters.',
      'Thick ' + ACC + ' threads mean strong attention. This is how a model keeps track of who did what, even across a long prompt. The tower next door repeats this step on <b>every one of its floors</b>. This room is one floor, up close.',
      'Your turn. Click the words, then change the ending and watch the web re-wire.',
    ],
    takeaway: 'Attention is why <b>context changes everything</b>: one different word and the whole web re-wires. It is also why clear, specific prompts get better answers. Next: the tower runs attention on every floor, then predicts.',
    mission: { title: 'Find out what "it" is looking at.', checks: ['Click the word <b>it</b> and read its strongest thread.', 'Change the ending to <b>slippery</b>. What does "it" point to now?', 'Click two other words to see their webs.'] },
    catPose(t) {
      const lk = Math.sin(t * .5) > .1;
      return { ...stand(t), pos: [3.6, 0, 2.9], face: -.6, head: [lk ? -.12 : 0, lk ? -.4 : .35, 0], look: [lk ? -.4 : .3, lk ? .3 : 0], mood: -.4, jaw: .55,
        armR: { to: [-1.2, 1.95 + Math.sin(t * 2) * .05, .4], pole: [-.8, -.8, -.3], thumb: [.2, .8, .6], curl: .08 }, armL: { to: [.62, .95, .16], pole: [1, -.1, -.8] } };
    },
    callouts() {
      return [
        { local: mach, p: () => { const row = W[focus]; let b = 0, bj = 0; row.forEach((v, j) => { if (j !== focus && v > b) { b = v; bj = j; } }); const t = tiles[bj]; return [t.top.x, t.top.y + .1, t.top.z]; }, text: '', live: () => { const row = W[focus]; let b = 0, bj = 0; row.forEach((v, j) => { if (j !== focus && v > b) { b = v; bj = j; } }); return `"${tiles[focus].w}" looks mostly at "${tiles[bj].w}" (${Math.round(b * 100)}%)`; }, dy: -6, dx: -3, kind: 'b' },
      ];
    },
    hud({ L, R }) {
      const p1 = panel(L, 'Focus word');
      const fw = h('div', 'big', '<b style="font-size:2.3cqw"></b><span class="rt" style="font-size:.74cqw;font-family:var(--M);font-weight:700;color:var(--sub)">IS LOOKING AT…</span>'); p1.append(fw);
      const ms = [0, 1, 2, 3, 4].map(() => meter(p1, ''));
      const p2 = panel(L, 'Attention map');
      const gr = h('div', 'grid9'); gr.style.gridTemplateColumns = 'repeat(9, 1fr)'; p2.append(gr);
      const cells = []; for (let i = 0; i < 81; i++) { const c = h('i'); gr.append(c); cells.push(c); }
      note(p2, 'Each row is one word looking. The darker the square, the harder it looks.');
      const p3 = panel(R, 'Change the ending');
      note(p3, '"…because it was ____"').style.marginTop = '0';
      const tg = toggles(p3, ['tired', 'slippery'], i => setEnding(i ? 'slippery' : 'tired'), { value: ending === 'tired' ? 0 : 1 }); tg.bs.forEach(b => { b.style.fontSize = '.86cqw'; b.style.textTransform = 'none'; b.style.letterSpacing = '0'; b.style.fontFamily = 'var(--H)'; b.style.padding = '.5cqw .9cqw'; });
      note(p3, 'Only one word changes. Watch what <b>it</b> points to.');
      const p4 = panel(R, 'Display');
      toggles(p4, ['Percents', 'Pulses'], (i, on) => { if (i === 0) showPct = on; else showPulse = on; dirty = true; }, { multi: true, on: [showPct ? 0 : -1, showPulse ? 1 : -1], dark: true });
      dirty = true;
      return () => {
        if (!dirty) return; dirty = false;
        const ws = words(), row = W[focus]; fw.children[0].textContent = ws[focus];
        const top = row.map((v, j) => ({ v, j })).filter(x => x.j !== focus).sort((a, b) => b.v - a.v).slice(0, 5);
        ms.forEach((m, i) => { m.name(ws[top[i].j]); m.set(top[i].v / top[0].v, Math.round(top[i].v * 100) + '%', i === 0); });
        cells.forEach((c, k) => { const i = Math.floor(k / 9), j = k % 9, v = Math.pow(W[i][j], .6); c.style.background = `rgb(${Math.round(lerp(30, 255, v))},${Math.round(lerp(52, 90, v))},${Math.round(lerp(104, 31, v))})`; c.style.outline = i === focus ? '.08cqw solid #fff' : ''; });
        tiles.forEach(t => { if (t.pct.text) t.pct.visible = showPct && t.i !== focus && W[focus][t.i] >= .045; });
        api.state('ROOM 03 · ATTENTION', `"${ws[focus]}" looks at "${ws[top[0].j]}"`, `${ws.length} WORDS · ${ws.length * ws.length} CONNECTIONS · ENDING: ${ending.toUpperCase()}`);
        api.status('WEB LIVE');
      };
    },
    update(t, dt, s) {
      halo.rotation.y = t * .12;
      const ft = tiles[focus];
      heads.forEach((hd, i) => { hd.g.getWorldPosition(tmp); const tx = ft.top.clone(); mach.localToWorld(tx); hd.y.lookAt(tx); hd.l.scale.setScalar(.8 + .4 * Math.abs(Math.sin(t * 2 + i))); });
      tiles.forEach((tl, i) => { tl.fl.position.y = tl.y + Math.sin(t * 1.3 + i * .7) * .035 + (i === focus ? .1 : 0); });
      mg[0].rotation.z = t; mg[1].rotation.z = -t * 1.5;
      wd[0].set(.5 + Math.sin(t * .7) * .15); wd[1].set(W[focus][W[focus].indexOf(Math.max(...W[focus]))]); wd[2].set(.4 + Math.sin(t * 1.9) * .08);
      /* threads draw themselves out from the focus word */
      const k = clamp((s.time - born) / .55);
      threads.forEach(th => { th.m.geometry.setDrawRange(0, Math.floor(th.n * k / 48) * 48); });
      /* pulses run along the strongest threads */
      let pi = 0;
      threads.forEach(th => { const n = th.rel > .7 ? 4 : th.rel > .25 ? 2 : th.rel > .1 ? 1 : 0; for (let q = 0; q < n && pi < pulses.length; q++) { const u = (t * (.35 + th.rel * .25) + q / n + th.j * .13) % 1, p = pulses[pi++]; p.visible = showPulse && k >= 1; th.curve.getPoint(u, p.position); p.scale.setScalar(.6 + th.rel * .9); } });
      for (; pi < pulses.length; pi++) pulses[pi].visible = false;
    },
  };
  return room;
}
