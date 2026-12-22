/* Room 02, the Meaning Galaxy: every token gets a place in space, and words with similar meanings sit close together. */
import { THREE, C, CSS, mat, glow, mesh, box, rbox, cyl, sph, cone, torus, grp, ctex, v3, clamp, lerp, ss, seg, eOut, PI, TAU, rng, FONT_M, FONT_H, ACC, ACCU, SKETCH, extra } from '../kit.js';
import { M, label, tag, screen, scr, scrText, robotArm, dial, consoleDesk, beacon, platform, wallSign, sideScreen, ring, lines, ROOM, gear } from '../parts.js';
import { stand } from '../cat.js';
import { sparkPool } from '../detail.js';
import { panel, big, kv, meter, chips, toggles, button, note, row, h, esc } from '../hud.js';

const CL = [
  { name: 'Animals', col: 0xff8a4a, css: '#ff5a1f', c: [-3.0, 2.3, -1.8], words: ['cat', 'kitten', 'dog', 'puppy', 'tiger'] },
  { name: 'School', col: 0x7fb0ff, css: '#2f6fed', c: [1.8, 3.6, -2.0], words: ['teacher', 'student', 'lesson', 'classroom', 'homework'] },
  { name: 'Play', col: 0xffd257, css: '#d99a00', c: [3.1, 1.95, -1.3], words: ['ball', 'toy', 'game', 'fetch'] },
  { name: 'Food', col: 0x5fe0a0, css: '#1f9a5e', c: [0, 1.75, -3.3], words: ['pizza', 'apple', 'lunch', 'snack'] },
  { name: 'Feelings', col: 0xe2a6ff, css: '#8a5cf6', c: [-1.0, 3.85, -1.9], words: ['happy', 'tired', 'joyful', 'curious', 'proud'] },
];
if (SKETCH) CL.forEach(c => { c.col = 0x3b3732; c.css = '#3b3732'; });   /* one ink colour: the groups are told apart by place and name */
const NEW = [['hamster', 0], ['quiz', 1], ['frisbee', 2], ['taco', 3], ['excited', 4]];
const DC = [0, 0, -.1], DR = 5.35;
/* the three content words of the journey prompt already live on the map */
const INP = ['puppy', 'ball', 'tired'];
export const closeness = d => 1 / (1 + (d / 1.9) * (d / 1.9));

export function build({ api }) {
  const group = grp(), shell = grp({ to: group }), mach = grp({ to: group });
  group.add(platform(ROOM.W, ROOM.D, { code: '02', name: 'Meaning Galaxy', sub: 'numbers in · meaning out' }));

  /* ---------- the dome: a cut-away planetarium ---------- */
  const sky = ctex(2048, 1024, (g, w, hh) => {
    const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#0a1230'); gr.addColorStop(.6, '#12224a'); gr.addColorStop(1, '#1b3368'); g.fillStyle = gr; if (SKETCH) g.fillStyle = '#f7f4ee'; g.fillRect(0, 0, w, hh); if (SKETCH) return;
    g.strokeStyle = 'rgba(140,175,255,.2)'; g.lineWidth = 2;
    for (let i = 0; i <= 24; i++) { g.beginPath(); g.moveTo(i / 24 * w, 0); g.lineTo(i / 24 * w, hh); g.stroke(); }
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i / 6 * hh); g.lineTo(w, i / 6 * hh); g.stroke(); }
    const r = rng(7); for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * hh, s = r(); g.fillStyle = `rgba(255,255,255,${.25 + s * .6})`; g.beginPath(); g.arc(x, y, .8 + s * s * 2.2, 0, TAU); g.fill(); }
  });
  const dome = grp({ p: DC, to: shell });
  mesh(new THREE.SphereGeometry(DR, 64, 32, PI, PI, 0, PI / 2), new THREE.MeshStandardMaterial({ map: sky, side: THREE.BackSide, roughness: .95, emissive: SKETCH ? 0xffffff : 0x1a2f66, emissiveIntensity: SKETCH ? .12 : .55, emissiveMap: sky }), { to: dome, cast: false });
  mesh(new THREE.SphereGeometry(DR + .14, 64, 32, PI, PI, 0, PI / 2), M.shell, { to: dome });
  torus(DR + .07, .13, M.orange, { to: dome, cast: false }, PI, 64);                                   /* the cut edge: an arch */
  torus(DR + .07, .16, M.dark, { r: [-PI / 2, 0, 0], to: dome }, PI, 64);              /* base ring round the back */
  for (let i = 0; i <= 8; i++) { const a = PI + i / 8 * PI; rbox(.3, .5, .3, .05, M.shell, { p: [Math.cos(a) * -(DR + .1), .25, Math.sin(a) * (DR + .1)], to: dome }); }
  for (let i = 1; i < 6; i++) { const a = i / 6 * PI; const rib = torus(DR + .16, .035, M.grey, { to: dome, cast: false }, PI / 2, 32); rib.rotation.set(0, a, 0); }
  const sign = wallSign('02', 'Meaning Galaxy', 'numbers in · meaning out', { p: [0, DR + .75, .1], w: 4.6, h: .95, to: dome });
  [-1, 1].forEach(k => cyl(.05, .05, .5, M.dark, { p: [k * 1.6, DR + .2, .05], to: dome }, 8));
  [-1, 1].forEach(k => sideScreen(3.6, 2.1, { p: [k * (ROOM.W / 2 - .12), 0, 3.3], to: shell }));
  [-1, 1].forEach(k => torus(.6, .07, M.orange, { p: [k * (ROOM.W / 2 - .12), 1.25, -1.2], r: [0, PI / 2, 0], to: shell }));

  /* ---------- floor: a coordinate system ---------- */
  const fl = grp({ p: [DC[0], .012, DC[2]], to: mach });
  [1.2, 2.4, 3.6, 4.8].forEach((r, i) => fl.add(ring(r, i % 2 ? 0xff5a1f : 0x5b7cc4, { o: i % 2 ? .7 : .6 })));
  const sp = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; sp.push([[Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2], [Math.cos(a) * 4.8, 0, Math.sin(a) * 4.8]]); }
  fl.add(lines(sp, 0xb9b5ac, { o: .7 }));
  /* ---------- the star projector in the middle ---------- */
  const proj = grp({ p: [0, 0, -.1], to: mach });
  cyl(.9, 1.05, .22, M.dark, { p: [0, .11, 0], to: proj }, 40); cyl(.7, .8, .3, M.shell, { p: [0, .37, 0], to: proj }, 40); torus(.82, .04, M.orange, { p: [0, .23, 0], r: [PI / 2, 0, 0], to: proj });
  cyl(.2, .28, .7, M.dark, { p: [0, .85, 0], to: proj }, 20);
  const gim = grp({ p: [0, 1.55, 0], to: proj });
  const r1 = torus(.62, .045, M.steel, { to: gim }), r2 = grp({ to: gim }); torus(.5, .04, M.orange, { to: r2 });
  const ball = grp({ to: r2 }); sph(.36, M.dark, { to: ball }, 32, 20);
  const holes = rng(3); for (let i = 0; i < 46; i++) { const a = holes() * TAU, e = Math.acos(holes() * 2 - 1); sph(.028, M.glowW, { p: [Math.sin(e) * Math.cos(a) * .36, Math.cos(e) * .36, Math.sin(e) * Math.sin(a) * .36], to: ball, cast: false }, 6, 4); }
  cyl(.16, .2, .26, M.orange, { p: [0, .42, 0], to: ball }, 16); const lens = cyl(.12, .12, .04, M.glowW, { p: [0, .56, 0], to: ball, cast: false }, 16);
  const beam = mesh(new THREE.CylinderGeometry(.012, .05, 1, 8, 1, true), glow(0xffffff, 1.4, { o: .55, add: true }), { to: mach, cast: false, recv: false }); beam.userData.noAO = true; beam.visible = false;

  /* ---------- the embedder: tokens come in as IDs and leave as points in space ---------- */
  const emb = grp({ p: [-4.4, 0, -1.2], to: mach });
  rbox(1.9, 1.5, 1.3, .1, M.shell, { p: [0, .75, 0], to: emb }); rbox(1.6, .5, 1.1, .08, M.dark, { p: [0, 1.75, 0], to: emb }); box(1.92, .08, 1.32, M.orange, { p: [0, 1.46, 0], to: emb });
  const embScr = screen(1.4, .62, (g, w, hh) => scr(g, w, hh), { p: [0, .86, .665], px: 560, to: emb });
  const el = label('EMBEDDER', { h: .15, font: FONT_M, weight: 700, color: '#fff', px: 64 }); el.position.set(0, 1.76, .56); emb.add(el);
  const funnel = cyl(.42, .2, .4, M.steel, { p: [0, 2.2, 0], to: emb }, 20); const fr = torus(.42, .035, M.orange, { p: [0, 2.4, 0], r: [PI / 2, 0, 0], to: emb });
  const eg = [gear(.3, 10, .08, M.dark, { p: [-.55, 1.75, .58], to: emb }), gear(.2, 7, .08, M.orange, { p: [-.08, 1.86, .58], hub: M.dark, to: emb })];
  const launcher = robotArm({ p: [-2.9, 0, .5], l1: 1.5, l2: 1.3 }); mach.add(launcher.g);
  cyl(.1, .14, .5, M.orange, { p: [0, .42, 0], to: launcher.tool }, 14); const muzzle = sph(.1, M.glowO, { p: [0, .7, 0], to: launcher.tool, cast: false }, 12, 8);
  /* out-feed on the right */
  const outb = grp({ p: [5.2, 0, -1.2], to: mach }); rbox(1.3, 1.0, 1.1, .08, M.shell, { p: [0, .5, 0], to: outb }); rbox(1.0, .46, .9, .06, M.dark, { p: [0, 1.22, 0], to: outb }); const ol = label('TO ATTENTION', { h: .12, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); ol.position.set(0, .5, .556); outb.add(ol);
  const desk = consoleDesk(1.7, null, { p: [4.6, 0, 2.6], r: [0, -.6, 0], to: mach });

  extra(desk, eg);

  /* ---------- the stars ---------- */
  const spin = grp({ p: DC, to: mach });
  const stars = [], rnd = rng(11);
  const halos = [];
  const linkMat = new THREE.LineBasicMaterial({ color: SKETCH ? C.orange : 0xffffff, transparent: true, opacity: .55 });
  CL.forEach((c, ci) => {
    c.mat = glow(c.col, 1.5);
    const halo = sph(1.5, new THREE.MeshBasicMaterial({ color: c.col, transparent: true, opacity: SKETCH ? .05 : .09, depthWrite: false, blending: THREE.NormalBlending }), { p: c.c, to: spin, cast: false, recv: false }, 24, 16); halo.userData.noAO = true; halos.push(halo);
    const ht = tag(c.name.toUpperCase(), { h: .2, font: FONT_M, weight: 700, color: '#fff', bg: c.css, radius: .25, px: 72 }); ht.position.set(c.c[0], c.c[1] + 1.22, c.c[2]); spin.add(ht); c.tag = ht;
    c.words.forEach((w, wi) => addStar(w, ci, null));
  });
  function addStar(word, ci, from) {
    const c = CL[ci], n = c.words.length, k = c.words.indexOf(word);
    /* the cluster's own words sit on a ring; a launched word lands in the middle */
    const a = k / n * TAU + PI / 2 + ci * .4;
    const p = k < 0 ? [c.c[0], c.c[1] - .05, c.c[2] + .25] : [c.c[0] + Math.cos(a) * 1.22, c.c[1] + Math.sin(a) * .78, c.c[2] + (k % 2 ? .3 : -.3)];
    const g = grp({ p, to: spin });
    const core = sph(.13, c.mat, { to: g, cast: false }, 16, 12); core.userData.noAO = true;
    const gl = sph(.3, new THREE.MeshBasicMaterial({ color: c.col, transparent: true, opacity: .22, depthWrite: false }), { to: g, cast: false, recv: false }, 14, 10); gl.userData.noAO = true;
    const t = tag(word, { h: .27, color: '#fff', weight: 700, px: 96 }); t.position.set(0, .34, 0); g.add(t);
    mesh(new THREE.SphereGeometry(.42, 8, 6), new THREE.MeshBasicMaterial({ visible: false }), { to: g, cast: false, recv: false });
    const inp = INP.includes(word);
    if (inp) { const hr = torus(.25, .022, glow(C.orange, 2.4), { to: g, cast: false, recv: false }, TAU, 40); hr.userData.noAO = true; g.userData.halo = hr; }
    const s = { word, ci, g, core, gl, t, inp, base: p.slice(), ph: rnd() * TAU, born: from ? api.time : -99, from };
    api.pick(g, { view: 'galaxy', tip: () => `${word} · ${c.name.toLowerCase()}${inp ? ' · in the prompt' : ''}`, on: () => select(s) });
    stars.push(s); return s;
  }
  const dist = (a, b) => Math.hypot(a.base[0] - b.base[0], a.base[1] - b.base[1], a.base[2] - b.base[2]);
  const nearest = s => stars.filter(x => x !== s).map(x => ({ s: x, d: dist(s, x) })).sort((a, b) => a.d - b.d);

  /* neighbour lines and the measuring beam */
  const nl = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3)), linkMat); nl.userData.noAO = true; nl.frustumCulled = false; spin.add(nl);
  const mb = mesh(new THREE.CylinderGeometry(.03, .03, 1, 8), M.glowO, { to: spin, cast: false, recv: false }); mb.visible = false; mb.userData.noAO = true;
  const mbTag = tag('', { h: .3, font: FONT_M, weight: 700, color: '#fff', bg: CSS.orange, radius: .3, px: 96 }); mbTag.visible = false; spin.add(mbTag); mbTag.renderOrder = 5;
  let A = null, B = null, showHalo = true, showLines = true, turn = true, launched = 0, measure = null, flight = null, hudDirty = true;
  function select(s) {
    if (!A || (A && B) || s === A) { A = s; B = null; measure = null; api.check('galaxy', 0); }
    else { B = s; const d = dist(A, B), c = closeness(d); measure = { d, c }; if (c >= .68) api.check('galaxy', 1); if (c <= .3) api.check('galaxy', 2); api.toast(`${A.word} and ${B.word}: ${Math.round(c * 100)}% close in meaning`, c >= .68 ? '' : 'o'); }
    hudDirty = true;
  }
  function launch(i) {
    const [w, ci] = NEW[i]; if (stars.some(s => s.word === w) || flight) return false;
    const s = addStar(w, ci, true); flight = { s, t0: api.time }; s.g.visible = false; launched++; hudDirty = true;
    A = s; B = null; measure = null;
    return true;
  }

  const tmp = v3(), tmp2 = v3(), up = v3(0, 1, 0);
  /* a burst of star dust where a launched word lands */
  const dust = sparkPool(80, { color: 0xfff0b8, size: .13, gravity: 1.1 }); spin.add(dust.pts); extra(dust.pts);
  const room = {
    id: 'galaxy', code: '02', name: 'Meaning Galaxy', sub: 'numbers → meaning', group, shell, mach, size: [ROOM.W, 6.4, ROOM.D], stop: -1.5, lift: 6.5,
    view: { t: [0, 1.75, -.4], az: -.14, el: .27, dist: 24, fov: 30 },
    guide: [
      'This is the <b>Meaning Galaxy</b>. The prompt’s tokens arrive here as ID numbers. An ID is only a label, like a locker number. It says nothing about what the word means.',
      'So the model gives every token a <b>position</b>: a long list of numbers called an embedding. Here you see 3 of them. Real models use thousands. Each token also gets a tag for its <b>place in line</b>, so the model knows the word order.',
      'Words used in similar ways end up <b>close together</b>. Nobody sorted them. The model learned the map from reading. Look for the ' + ACC + ' rings: <b>puppy</b>, <b>ball</b> and <b>tired</b> from the prompt are already here.',
      'Your turn. Click the stars to explore the map, then finish the mission on the right.',
    ],
    takeaway: 'That map is how a model "knows" that kitten is near cat. It is closeness in number space, <b>not understanding</b>. Next: how words look at each other.',
    mission: { title: 'Explore the map of meaning.', checks: ['Click a word star to see its nearest neighbors.', 'Measure two words that are <b>close</b> (click one star, then another).', 'Measure two words that are <b>far apart</b>.', 'Launch a new word and watch where it lands.'] },
    catPose(t) {
      const lk = Math.sin(t * .45) > 0;
      return { ...stand(t), pos: [3.15, 0, 2.9], face: -.55, head: [lk ? -.3 : 0, lk ? -.35 : .3, 0], look: [lk ? -.3 : .3, lk ? .5 : 0], mood: -.5, jaw: .6,
        armR: { to: [-1.05, 2.3 + Math.sin(t * 1.8) * .05, .35], pole: [-1, -.4, -.3], thumb: [.4, .3, 1], curl: .08 }, armL: { to: [.62, .95, .16], pole: [1, -.1, -.8] } };
    },
    callouts() {
      return [
        { local: spin, p: [CL[2].c[0] + .9, CL[2].c[1] - .9, CL[2].c[2]], text: 'Near in space = near in meaning', dy: 5, dx: SKETCH ? -10 : 3.5, when: () => !A },
        { local: mach, p: [-4.4, 2.45, -1.2], text: 'Token IDs go in', dy: -3.4, dx: -1.5, kind: 'w' },
        { local: spin, p: () => (A ? [A.g.position.x, A.g.position.y, A.g.position.z] : [0, 0, 0]), text: '', live: () => (A ? (B && measure ? `${A.word} ↔ ${B.word}: ${Math.round(measure.c * 100)}% close` : `${A.word}: pick another star to measure`) : ''), dy: 5, dx: 7, kind: 'k', when: () => !!A && !flight },
      ];
    },
    hud({ L, R }) {
      const p1 = panel(L, 'Selected word');
      const bw = h('div', 'big', '<b style="font-size:2cqw">—</b><span class="rt" style="font-size:.8cqw;font-family:var(--M)"></span>'); p1.append(bw);
      const co = kv(p1, ['x', 'y', 'z']);
      note(p1, 'Three of its numbers. A real model stores <b>thousands</b> for every token.');
      const p2 = panel(L, 'Nearest neighbors');
      const ms = [0, 1, 2, 3].map(() => meter(p2, '—'));
      const p3 = panel(L, 'Clusters');
      const lg = h('div', 'tgs'); p3.append(lg); CL.forEach(c => { const e = h('span', 'chip', c.name); e.style.cssText = `background:${c.css};color:#fff;font-size:.66cqw;padding:.3cqw .55cqw`; lg.append(e); });
      note(p3, 'The model was never given these groups. They formed on their own. <b>' + ACCU + ' rings</b> mark words from the prompt: puppy, ball, tired.');
      const p4 = panel(R, 'Measure meaning');
      const mv = big(p4, '% CLOSE', 'click one star, then another', ''); mv.el.children[2].style.cssText = 'font-size:1cqw;white-space:nowrap';
      const mm = meter(p4, 'closeness');
      const p5 = panel(R, 'Launch a new word');
      const lw = h('div', 'tgs'); p5.append(lw);
      const lbs = NEW.map(([w], i) => { const b = h('button', 'tg', esc(w)); b.type = 'button'; b.onclick = () => { if (launch(i)) { b.disabled = true; b.style.opacity = .35; } }; if (stars.some(s => s.word === w)) { b.disabled = true; b.style.opacity = .35; } lw.append(b); return b; });
      const p6 = panel(R, 'Display');
      toggles(p6, ['Cluster glow', 'Neighbor lines', 'Slow turn'], (i, on) => { if (i === 0) showHalo = on; if (i === 1) showLines = on; if (i === 2) turn = on; }, { multi: true, on: [showHalo ? 0 : -1, showLines ? 1 : -1, turn ? 2 : -1], dark: true });
      hudDirty = true;
      return () => {
        if (!hudDirty) return; hudDirty = false;
        bw.children[0].textContent = A ? A.word : '—'; bw.children[1].textContent = A ? CL[A.ci].name.toUpperCase() : 'CLICK A STAR';
        if (A) { co.set(0, (A.base[0] / 5).toFixed(2)); co.set(1, (A.base[1] / 5).toFixed(2)); co.set(2, (A.base[2] / 5).toFixed(2)); const nn = nearest(A); ms.forEach((m, i) => { const n = nn[i]; m.name(n.s.word); m.set(closeness(n.d), Math.round(closeness(n.d) * 100) + '%', i === 0); }); }
        else ms.forEach(m => { m.name('—'); m.set(0, ''); });
        if (measure) { mv.set(Math.round(measure.c * 100), `${A.word} ↔ ${B.word}`); mm.set(measure.c, measure.c >= .68 ? 'NEAR' : measure.c <= .3 ? 'FAR' : 'MID', measure.c >= .68); }
        else { mv.set('—', A ? `${A.word} ↔ ?` : ''); mm.set(0, ''); }
        api.state('ROOM 02 · MEANING MAP', A ? (B ? 'Measuring meaning' : `Neighbors of "${A.word}"`) : 'Words as points in space', `${stars.length} WORDS · ${CL.length} CLUSTERS · 3 OF THOUSANDS OF DIMENSIONS`);
        api.status(A ? 'STAR SELECTED' : 'MAP READY');
      };
    },
    update(t, dt, s) {
      spin.rotation.y = turn ? Math.sin(t * .16) * .16 : spin.rotation.y;
      r1.rotation.x = t * .6; r1.rotation.z = t * .25; r2.rotation.y = t * .5; ball.rotation.x = Math.sin(t * .4) * .6; ball.rotation.z = Math.cos(t * .33) * .5;
      eg[0].rotation.z = t * 1.2; eg[1].rotation.z = -t * 1.2 * 10 / 7;
      fr.rotation.z = t; funnel.rotation.y = t * 2;
      halos.forEach((hh, i) => { hh.visible = showHalo; hh.scale.setScalar(1 + Math.sin(t * .8 + i) * .05); CL[i].tag.visible = showHalo; });
      stars.forEach(st => {
        st.g.position.set(st.base[0], st.base[1] + Math.sin(t * .9 + st.ph) * .06, st.base[2]);
        const on = st === A || st === B, tw = 1 + Math.sin(t * 3 + st.ph) * .12;
        st.core.scale.setScalar((on ? 1.7 : 1) * tw); st.gl.scale.setScalar(on ? 1.9 : 1);
      });
      dust.update(dt);
      /* a word being launched flies from the launcher's muzzle to its place */
      if (flight) {
        const k = clamp((s.time - flight.t0 - .5) / 1.3), st = flight.s;
        st.g.visible = k > 0;
        muzzle.getWorldPosition(tmp); spin.worldToLocal(tmp);
        tmp2.set(st.base[0], st.base[1], st.base[2]);
        const e = eOut(k); st.g.position.lerpVectors(tmp, tmp2, e); st.g.position.y += Math.sin(k * PI) * 1.2;
        if (k >= 1) { dust.emit(st.base, 30, 1.5, .5); flight = null; api.check('galaxy', 3); api.toast(`"${st.word}" landed with the ${CL[st.ci].name.toLowerCase()}`); hudDirty = true; }
      }
      /* launcher aims at the selected star (or sweeps the sky) */
      const aim = flight ? flight.s : A;
      if (aim) { tmp.set(aim.base[0], aim.base[1], aim.base[2]); spin.localToWorld(tmp); launcher.g.worldToLocal(tmp); tmp.normalize().multiplyScalar(2.2).setY(Math.max(1.4, tmp.y + .4)); }
      else tmp.set(Math.sin(t * .5) * 1.2, 2.2 + Math.sin(t * .7) * .25, 1.3);
      launcher.tx = launcher.tx || tmp.clone(); launcher.tx.lerp(tmp, Math.min(1, dt * 4)); launcher.reach(launcher.tx, false);
      /* neighbour lines */
      const pa = nl.geometry.attributes.position; let n = 0;
      if (A && showLines && !flight) { nearest(A).slice(0, 3).forEach(x => { pa.setXYZ(n++, A.g.position.x, A.g.position.y, A.g.position.z); pa.setXYZ(n++, x.s.g.position.x, x.s.g.position.y, x.s.g.position.z); }); }
      nl.geometry.setDrawRange(0, n); pa.needsUpdate = true;
      /* measuring beam */
      mb.visible = mbTag.visible = !!(A && B && measure);
      if (mb.visible) { tmp.copy(A.g.position); tmp2.copy(B.g.position); const d = tmp.distanceTo(tmp2); mb.position.copy(tmp).add(tmp2).multiplyScalar(.5); mb.scale.set(1, d, 1); mb.quaternion.setFromUnitVectors(up, tmp2.sub(tmp).normalize()); mbTag.position.copy(mb.position).setY(mb.position.y + .34); mbTag.set(`${Math.round(measure.c * 100)}% close`); }
      /* projector beam points at the selected star */
      beam.visible = !!A && !flight;
      if (A) { lens.getWorldPosition(tmp); mach.worldToLocal(tmp); tmp2.copy(A.g.position); spin.localToWorld(tmp2); mach.worldToLocal(tmp2); const d = tmp.distanceTo(tmp2); beam.position.copy(tmp).add(tmp2).multiplyScalar(.5); beam.scale.set(1, d, 1); beam.quaternion.setFromUnitVectors(up, tmp2.sub(tmp).normalize()); }
      if (Math.floor(t * 2) !== room._k) {
        room._k = Math.floor(t * 2); const w = A || stars[Math.abs(room._k) % stars.length] || stars[0];
        embScr.redraw((g, W, H) => { scr(g, W, H, '#0f1626'); scrText(g, 'TOKEN → POSITION', W * .05, H * .16, H * .13, { color: '#8fa4c9', weight: 500 }); scrText(g, w.word, W * .05, H * .46, H * .26, { color: '#fff', font: FONT_H }); scrText(g, `[${(w.base[0] / 5).toFixed(2)}, ${(w.base[1] / 5).toFixed(2)}, ${(w.base[2] / 5).toFixed(2)}, …]`, W * .05, H * .8, H * .16, { color: '#ff8a4a' }); });
      }
    },
  };
  return room;
}
