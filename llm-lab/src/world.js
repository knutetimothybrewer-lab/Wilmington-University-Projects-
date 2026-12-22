/* The whole machine: four rooms in a row along the prompt's path, the training vault raised behind them,
   the visitor rail with the Wildcat's pod, the data line between rooms, and the drafting-table ground. */
import { THREE, C, CSS, mat, glow, mesh, box, rbox, cyl, sph, torus, grp, tube, v3, clamp, lerp, ss, seg, eIO, PI, TAU, instDyn, FONT_M, FONT_H, PROMPT, SANTA, SKETCH, SET } from './kit.js';
import { dress } from './santa.js';
import { labScape } from './detail.js';
import { paperGround } from './sketch.js';
import { M, label, screen, scr, scrText, glassTube, ring, lines, pipe, beacon, ROOM, tickers } from './parts.js';
import { stand, ARM, jump } from './cat.js';
import * as tokens from './rooms/tokens.js';
import * as galaxy from './rooms/galaxy.js';
import * as attention from './rooms/attention.js';
import * as tower from './rooms/tower.js';
import * as training from './rooms/training.js';

export const RX = [-21.75, -7.25, 7.25, 21.75];          /* room centres along X */
export const LINE = { y: 1.25, z: -1.2 };                /* the data line that runs through every room */
export const RAIL_Z = 4.15;
export const VAULT = { x: 0, y: 3.2, z: -16, w: 17, d: 9.5 };

export function buildWorld({ scene, cat, api }) {
  const group = grp();
  const ctx = { api, cat };
  const rooms = [tokens, galaxy, attention, tower, training].map(m => m.build(ctx));
  rooms.forEach((r, i) => {
    r.index = i;
    if (i < 4) r.group.position.set(RX[i], 0, 0); else r.group.position.set(VAULT.x, VAULT.y, VAULT.z);
    r.origin = r.group.position;
    const v = r.view; v.t = [r.origin.x + v.t[0], r.origin.y + v.t[1], r.origin.z + v.t[2]];
    group.add(r.group);
    /* a see-through box so the whole room can be clicked from the overview */
    const hb = mesh(new THREE.BoxGeometry(r.size[0], r.size[1], r.size[2]), new THREE.MeshBasicMaterial({ visible: false }), { p: [0, r.size[1] / 2, 0], to: r.group, cast: false, recv: false });
    api.pick(hb, { view: 'overview', tip: `Room ${r.code}: ${r.name}`, on: () => api.goto(r.id) });
  });

  /* ---------- ground: a drafting table ---------- */
  const G = ROOM.FLOOR;
  const ground = mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: .5 }), { p: [0, G, 0], r: [-PI / 2, 0, 0], to: group, cast: false }); ground.userData.noAO = false;
  if (SKETCH) { ground.material.opacity = .16; ground.material.depthWrite = false; }
  const draft = grp({ p: [0, G + .02, -5], to: group });
  const DF = SET.draft;
  draft.add(ring(41, DF[0]), ring(44.5, C.orange, { dash: .9, gap: .9, o: .95 }), ring(47, DF[1], { dash: .25, gap: 1.1 }), ring(30, DF[2], { a0: -.5, a1: .9 }), ring(30, DF[2], { a0: PI - .5, a1: PI + .9 }));
  const ticks = []; for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, r0 = i % 6 ? 41 : 40.2, r1 = i % 6 ? 41.6 : 42.4; ticks.push([[Math.cos(a) * r0, 0, Math.sin(a) * r0], [Math.cos(a) * r1, 0, Math.sin(a) * r1]]); }
  draft.add(lines(ticks, DF[3]));
  const plus = []; for (let x = -56; x <= 56; x += 8) for (let z = -40; z <= 40; z += 8) { plus.push([[x - .35, 0, z], [x + .35, 0, z]], [[x, 0, z - .35], [x, 0, z + .35]]); }
  draft.add(lines(plus, DF[4]));
  draft.add(lines([[[-52, 0, 5], [52, 0, 5]], [[0, 0, -44], [0, 0, 44]]], DF[2]));
  const gl = (t, x, z, hgt = 1.3, col = SET.draftInk) => { const l = label(t, { h: hgt, font: FONT_M, weight: 700, color: col, px: 96 }); l.rotation.x = -PI / 2; l.position.set(x, .02, z); draft.add(l); return l; };
  gl('PROMPT IN', -36.5, 11.4, 1.1, CSS.orange); gl('ANSWER OUT', 36.5, 11.4, 1.1, CSS.orange);
  gl('W', -44.5, 5, 1.2); gl('E', 44.5, 5, 1.2); gl('TRAINING HAPPENED HERE, LONG BEFORE YOUR PROMPT', 0, -19.4, .7, SET.draftDim);
  /* the dot that circles the table: one lap for every answer */
  const orbit = sph(.55, M.glowO, { to: draft, cast: false }); orbit.userData.noAO = true;

  if (SKETCH) draft.visible = false;

  /* ---------- the data line between rooms ---------- */
  const dataLine = grp({ to: group });
  const tubeXs = [-29.5, -14.5, 0, 14.5, 29.5];
  tubeXs.forEach((x, i) => {
    const len = i === 0 || i === 4 ? 3 : 2.3;
    glassTube(len, .52, { p: [x + (i === 0 ? .4 : i === 4 ? -.4 : 0), LINE.y, LINE.z], to: dataLine, ribs: 2 });
    [-1, 1].forEach(k => cyl(.1, .14, LINE.y - G - .5, M.dark, { p: [x + k * .55 + (i === 0 ? .4 : i === 4 ? -.4 : 0), (LINE.y - .5 + G) / 2, LINE.z], to: dataLine }, 10));
  });
  const NP = 20, pk = instDyn(new THREE.BoxGeometry(.34, .26, .3), M.glowOs, NP, { to: dataLine });
  pk.userData.noAO = true;

  /* entry and exit kiosks */
  const kiosk = (x, title, draw) => {
    const g = grp({ p: [x, 0, 0], to: group });
    rbox(4.6, .5, 6.4, .1, M.white, { p: [0, -.25, -.4], to: g }); box(4, .42, 5.8, M.dark, { p: [0, -.7, -.4], to: g });
    box(4.2, .04, .04, M.glowOs, { p: [0, -.3, 2.82], to: g, cast: false });
    rbox(1.5, 1.1, 1.3, .1, M.shell, { p: [0, .55, LINE.z], to: g });
    rbox(1.2, .5, 1.1, .08, M.dark, { p: [0, 1.25, LINE.z], to: g });
    torus(.56, .06, M.orange, { p: [x < 0 ? .76 : -.76, LINE.y, LINE.z], r: [0, PI / 2, 0], to: g });
    cyl(.05, .05, 3.4, M.dark, { p: [-1.5, 1.7, -2.6], to: g }, 8); cyl(.05, .05, 3.4, M.dark, { p: [1.5, 1.7, -2.6], to: g }, 8);
    const s = screen(3.3, 1.9, draw, { p: [0, 2.9, -2.55], px: 900, to: g });
    const sg = label(title, { h: .34, font: FONT_M, weight: 700, color: '#fff', bg: CSS.orange, radius: .16, px: 96 }); sg.position.set(0, 4.15, -2.55); g.add(sg);
    /* keyboard desk */
    rbox(1.9, .9, .8, .06, M.shell, { p: [0, .45, 1.3], to: g }); rbox(1.6, .06, .55, .02, M.dark, { p: [0, .94, 1.3], r: [-.12, 0, 0], to: g });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) box(.11, .03, .11, r === 1 && c === 8 ? M.orange : M.white, { p: [-.66 + c * .147, .985 - r * .018, 1.14 + r * .15], to: g, cast: false });
    beacon({ p: [-1.9, 0, 2.4], to: g }); beacon({ p: [1.9, 0, 2.4], to: g });
    return { g, s };
  };
  const st = { prompt: PROMPT, answer: 'So it took a nap.', typed: 0 };
  const kin = kiosk(-31.6, 'PROMPT IN', () => {});
  const kout = kiosk(31.6, 'ANSWER OUT', () => {});
  const drawIn = (t) => kin.s.redraw((g, W, H) => {
    scr(g, W, H, SET.scrHi); g.fillStyle = '#050a16'; g.fillRect(0, 0, W, H * .15); scrText(g, 'NEW CHAT', W * .04, H * .078, H * .06, { color: '#fff' });
    g.fillStyle = SET.scrUp; g.beginPath(); g.roundRect(W * .05, H * .3, W * .9, H * .34, H * .05); g.fill();
    const n = Math.floor(t * 9) % (st.prompt.length + 26), txt = st.prompt.slice(0, Math.min(n, st.prompt.length));
    g.font = `700 ${H * .095}px ${FONT_H}`; g.fillStyle = '#eaf1ff'; g.textAlign = 'left'; g.textBaseline = 'middle';
    let s = H * .095; while (g.measureText(st.prompt).width > W * .8 && s > 10) { s -= 2; g.font = `700 ${s}px ${FONT_H}`; }
    g.fillText(txt, W * .09, H * .47); if (Math.floor(t * 2.5) % 2) g.fillRect(W * .09 + g.measureText(txt).width + 4, H * .41, 4, H * .12);
    g.fillStyle = CSS.orange; g.beginPath(); g.roundRect(W * .7, H * .74, W * .25, H * .15, H * .04); g.fill(); scrText(g, 'SEND ▸', W * .825, H * .82, H * .065, { color: '#fff', align: 'center' });
    scrText(g, 'YOU TYPE WORDS. THE MACHINE NEVER SEES WORDS.', W * .05, H * .22, H * .04, { color: '#6d6f76', weight: 500 });
  });
  const drawOut = (t) => kout.s.redraw((g, W, H) => {
    scr(g, W, H, SET.scrHi); g.fillStyle = '#050a16'; g.fillRect(0, 0, W, H * .15); scrText(g, 'ANSWER', W * .04, H * .078, H * .06, { color: '#fff' });
    const words = st.answer.split(' '), n = Math.floor(t * 1.6) % (words.length + 6);
    g.font = `700 ${H * .085}px ${FONT_H}`; g.textBaseline = 'middle'; g.textAlign = 'left';
    let x = W * .06, y = H * .36;
    words.slice(0, Math.min(n, words.length)).forEach((w, i, a) => { const ww = g.measureText(w + ' ').width; if (x + ww > W * .94) { x = W * .06; y += H * .15; } const last = i === a.length - 1; if (last) { g.fillStyle = '#ffd9c2'; g.beginPath(); g.roundRect(x - 6, y - H * .06, ww, H * .12, 8); g.fill(); } g.fillStyle = last ? '#050a16' : '#eaf1ff'; g.fillText(w, x, y); x += ww; });
    scrText(g, 'ONE WORD AT A TIME. EVERY WORD IS A FRESH PREDICTION.', W * .05, H * .88, H * .04, { color: '#6d6f76', weight: 500 });
  });

  /* ---------- training links: conduits from the vault down into every room ---------- */
  const links = grp({ to: group }); const pulses = [];
  RX.forEach((x, i) => {
    const pts = [[x * .36, VAULT.y - .5, VAULT.z + VAULT.d / 2 - .4], [x * .5, VAULT.y + .5, -10.4], [x * .88, 4.6, -7.6], [x, 3.7, -5.75], [x, 3.1, -5.72]];
    links.add(pipe(pts, .13, M.orange, { n: 60 }));
    const c = new THREE.CatmullRomCurve3(pts.map(p => v3(...p)), false, 'catmullrom', .2);
    for (let k = 0; k < 4; k++) { const s = sph(.2, M.glowO, { to: links, cast: false }, 12, 8); s.userData.noAO = true; pulses.push({ s, c, o: k / 4 + i * .13 }); }
    cyl(.3, .3, .3, M.dark, { p: [x, 3.25, -5.72], to: links }, 16);
  });

  /* ---------- the visitor rail and the Wildcat's pod ---------- */
  const railG = grp({ to: group });
  const VY = VAULT.y, VZ = VAULT.z + VAULT.d / 2 - 1.15;
  const rp = [[-33.5, 0, RAIL_Z]]; for (let x = -30; x <= 28; x += 4) rp.push([x, 0, RAIL_Z]);
  rp.push([31.5, 0, 3.2], [33.6, 0, .6], [34.2, 0, -3], [34.2, .9, -6.5], [33.6, 2.5, -9.6], [31.5, VY, -11.2], [28, VY, VZ], [22, VY, VZ], [14, VY, VZ], [6, VY, VZ], [0, VY, VZ], [-5, VY, VZ]);
  const curve = new THREE.CatmullRomCurve3(rp.map(p => v3(p[0], p[1] + .08, p[2])), false, 'centripetal');
  railG.add(mesh(new THREE.TubeGeometry(curve, 600, .075, 8, false), M.dark, {}));
  const strip = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp.map(p => v3(p[0], p[1] + .16, p[2])), false, 'centripetal'), 600, .022, 6, false), M.glowOs, { to: railG, cast: false }); strip.userData.noAO = true; strip.visible = !SKETCH;
  const onDeck = p => (Math.abs(p.z) < ROOM.D / 2 && RX.some(x => Math.abs(p.x - x) < ROOM.W / 2)) || (Math.abs(p.x - VAULT.x) < VAULT.w / 2 && Math.abs(p.z - VAULT.z) < VAULT.d / 2) || (Math.abs(Math.abs(p.x) - 31.6) < 2.3 && p.z < 2.8);
  for (let i = 0; i <= 60; i++) { const p = curve.getPointAt(i / 60); if (!onDeck(p)) { const hgt = p.y - G; cyl(.07, .1, hgt, M.dark, { p: [p.x, G + hgt / 2, p.z], to: railG }, 8); cyl(.16, .16, .05, M.orange, { p: [p.x, p.y - .1, p.z], to: railG }, 10); } }
  const uOf = (x, y, z) => { let best = 0, bd = 1e9; for (let i = 0; i <= 2000; i++) { const p = curve.getPointAt(i / 2000), d = (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = i / 2000; } } return best; };
  rooms.forEach((r, i) => { r.stopU = i < 4 ? uOf(RX[i] + r.stop, .08, RAIL_Z) : uOf(VAULT.x + r.stop, VY + .08, VZ); });
  const startU = uOf(-24.2, .08, RAIL_Z);

  const pod = grp({ to: group });
  { const b = grp({ to: pod });
    rbox(1.7, .3, 1.15, .13, M.shell, { p: [0, .3, 0], to: b });
    rbox(1.74, .08, 1.19, .03, M.orange, { p: [0, .2, 0], to: b });
    rbox(1.3, .1, .8, .04, M.dark, { p: [0, .11, 0], to: b });
    box(1.2, .03, .6, M.glowO, { p: [0, .05, 0], to: b, cast: false });
    rbox(1.5, .05, .95, .02, M.navy, { p: [0, .47, 0], to: b });
    /* rails round the deck, open at the front so the Wildcat is easy to see */
    [[-.8, 0, .5, .02, 1.1], [.8, 0, .5, .02, 1.1], [0, -.54, 1.62, .02, .02]].forEach(a => { box(a[3] === .02 && a[2] > 1 ? a[2] : .04, .04, a[2] > 1 ? .04 : a[4], M.steel, { p: [a[0], 1.0, a[1]], to: b }); });
    [[-.8, -.54], [.8, -.54], [-.8, .54], [.8, .54]].forEach(([x, z]) => cyl(.025, .025, .55, M.steel, { p: [x, .74, z], to: b }, 8));
    [-1, 1].forEach(k => { sph(.07, M.glowW, { p: [.86, .32, k * .36], to: b, cast: false }, 10, 8); sph(.06, M.glowO, { p: [-.86, .32, k * .36], to: b, cast: false }, 10, 8); });
    const fl = label('WU-01', { h: .13, font: FONT_M, weight: 700, color: CSS.ink, px: 64 }); fl.position.set(0, .32, .581); b.add(fl);
  }
  const podS = { u: startU, from: startU, to: startU, t0: -9, dur: 0, room: -1, hop: 1, hopFrom: 1, hopTo: 1, hopT0: -9, spot: null, last: null };
  const P = v3(), T = v3();
  function podAt(u) { curve.getPointAt(clamp(u, 0, 1), P); curve.getTangentAt(clamp(u, 0, 1), T); pod.position.copy(P).setY(P.y - .08); pod.rotation.y = Math.atan2(-T.z, T.x); pod.rotation.z = Math.asin(clamp(T.y, -1, 1)); }
  podAt(startU);

  /* status posts at each room: grey locked, orange ready, green done */
  const posts = rooms.map((r, i) => { const g = grp({ p: [-r.size[0] / 2 + .7, 0, r.size[2] / 2 - .7], to: r.group }); cyl(.09, .11, 1.5, M.dark, { p: [0, .75, 0], to: g }, 10); const l = cyl(.16, .16, .34, new THREE.MeshBasicMaterial({ color: SET.post }), { p: [0, 1.62, 0], to: g, cast: false }, 14); cyl(.19, .19, .04, M.dark, { p: [0, 1.82, 0], to: g }, 14); return l; });

  /* each look adds its own surroundings and props on top of the machine */
  const look = SANTA ? dress({ group, rooms, cat, pod, G }) : SKETCH ? paperGround({ group, G }) : labScape({ group, G });

  const world = {
    group, rooms, layers: [true, true, true, true], explode: 0, explodeTo: 0,
    view: { t: [.9, 0, -3.4], az: .6, el: .6, dist: 126, fov: 22 },
    layer(i, on) { world.layers[i] = on; if (i === 0) rooms.forEach(r => { if (r.shell) r.shell.visible = on; }); if (i === 1) dataLine.visible = on; if (i === 2) links.visible = on; },
    setProgress(done, unlocked) { rooms.forEach((r, i) => { posts[i].material.color.set(done.has(r.id) ? 0x2fd487 : unlocked(r.id) ? (SANTA ? 0xffc93c : 0xff7a45) : SET.post).multiplyScalar(done.has(r.id) || unlocked(r.id) ? 1.6 : 1); }); },
    callouts() {
      return rooms.map(r => ({ p: [r.origin.x, r.origin.y + r.size[1] + .4, r.origin.z - 2], text: r.name, small: `ROOM ${r.code} · ${r.sub}`, go: r.id, dy: r.index === 4 ? -.6 : -3.9, dx: r.index === 4 ? 12.5 : r.index === 0 ? 3.2 : 1.2, kind: r.index === 4 ? 'b' : '' }))
        .concat([{ p: [-31.6, 4.4, -2.5], text: 'Prompt in', kind: 'k', dy: -5.6, dx: 2.6 }, { p: [31.6, 4.4, -2.5], text: 'Answer out', kind: 'k', dy: 5.2, dx: -3.5 }, { p: () => [pod.position.x, pod.position.y + 2.6, pod.position.z], text: 'Wildcat', kind: 'w', dy: 4.2, dx: 1.5 }]);
    },
    /* move the pod (and the Wildcat) to the room being opened */
    travel(prev, id, t, dur) {
      const r = rooms.find(x => x.id === id); if (!r) return;
      podS.spot = r;
      if (podS.room === r.index && dur > 0) return;
      if (dur <= 0) { podS.u = podS.from = podS.to = r.stopU; podS.room = r.index; podS.hop = podS.hopTo = podS.hopFrom = 0; podS.t0 = -9; podS.dur = 0; podS.last = r; return; }
      podS.from = podS.u; podS.to = r.stopU; podS.t0 = t + .5; podS.dur = Math.max(.6, dur - .2); podS.room = r.index;
      podS.hopFrom = podS.hop; podS.hopTo = 1; podS.hopT0 = t; podS.arrive = podS.t0 + podS.dur;
    },
    pod, podS,
    update(t, dt, s) {
      const now = s.time;
      /* pod */
      if (podS.dur > 0) { const k = eIO(clamp((now - podS.t0) / podS.dur)); podS.u = lerp(podS.from, podS.to, k); if (now >= podS.arrive && podS.hopTo === 1) { podS.hopFrom = 1; podS.hopTo = 0; podS.hopT0 = now; podS.last = podS.spot; podS.dur = 0; } }
      podAt(podS.u);
      const hk = clamp((now - podS.hopT0) / .6); podS.hop = lerp(podS.hopFrom, podS.hopTo, eIO(hk));
      /* the Wildcat: at its spot in the room, or riding the pod */
      const r = podS.hopTo === 1 ? podS.last : podS.spot;
      let pose;
      const podPos = [pod.position.x, pod.position.y + .5, pod.position.z];
      if (r && podS.hop < 1) {
        const sp = r.catPose(t, s), wp = [r.origin.x + sp.pos[0], r.origin.y + sp.pos[1], r.origin.z + sp.pos[2]];
        const k = podS.hop, arc = Math.sin(k * PI) * .7;
        pose = { ...sp, pos: [lerp(wp[0], podPos[0], k), lerp(wp[1], podPos[1], k) + arc, lerp(wp[2], podPos[2], k)], face: lerp(sp.face, 0, k) };
        if (k > .02) { pose.legL = [.5 * Math.sin(k * PI), .9 * Math.sin(k * PI), 0, .05]; pose.legR = pose.legL; pose.armL = ARM.up(1, .4); pose.armR = ARM.up(-1, .4); pose.jaw = .7; }
        if (s.cheer < 2.6 && k < .02) { const j = jump(now, now - s.cheer, { period: .62, h: .32 }); pose = { ...pose, pos: [pose.pos[0], pose.pos[1] + j.y, pose.pos[2]], bob: j.bob, legL: j.legL, legR: j.legR, armL: ARM.cheer(1, now), armR: ARM.cheer(-1, now), jaw: .95, mood: -.6, face: sp.face * .4 }; }
      } else {
        const moving = podS.dur > 0 && now > podS.t0, sway = moving ? Math.sin(now * 5) * .03 : 0;
        pose = { ...stand(now), pos: podPos, face: moving ? pod.rotation.y + PI / 2 : .35, lean: [moving ? .1 : 0, 0, sway], armL: moving ? { to: [.85, 1.35, .55], curl: 1 } : ARM.wave(1, now), armR: moving ? { to: [-.85, 1.35, .55], curl: 1 } : ARM.hip(-1), jaw: moving ? .8 : .5, mood: moving ? -.2 : -.5, head: [0, moving ? 0 : .25, 0] };
      }
      cat.pose({ ...pose, t: now });
      /* rooms */
      rooms.forEach(rm => {
        const live = s.view === rm.id, ov = s.view === 'overview' || s.moving;
        if (live || ov) rm.update(t, dt, { ...s, live });
        if (rm.shell) rm.shell.position.y = world.explode * (rm.lift ?? 4.2) * 1.7;
        if (rm.mach) rm.mach.position.y = world.explode * 1.4;
        if (rm.explode) rm.explode(world.explode);
      });
      /* Simple Sketch: one island at a time. The other rooms fold away once the Wildcat has arrived, and unfold for the next ride. */
      if (SKETCH) {
        const all = s.view === 'overview' || s.moving, step = (v, to) => clamp(v + Math.sign(to - v) * s.dt * 3.2);
        rooms.forEach(rm => { rm.fold = step(rm.fold ?? 1, all || s.view === rm.id ? 1 : 0); rm.group.scale.setScalar(Math.max(.001, eIO(rm.fold))); rm.group.visible = rm.fold > 0; });
        world.fold = step(world.fold ?? 1, all ? 1 : 0); const on = world.fold > .5;
        posts.forEach(l => { l.parent.visible = on; }); railG.visible = kin.g.visible = kout.g.visible = on; pod.visible = on || podS.hop > .02; dataLine.visible = on && world.layers[1]; links.visible = on && world.layers[2];
      }
      if (look) look.update(t, dt, s);
      if (Math.floor(t * 8) !== world._tk) { world._tk = Math.floor(t * 8); for (const f of tickers) f(t); }
      links.position.y = world.explode * 9.5; dataLine.position.y = world.explode * 1.4;
      /* data packets hop through the tubes between rooms */
      pk.upd((i, d) => { const k = i % 5, ph = (t * .5 + i * .37) % 1, len = k === 0 || k === 4 ? 3 : 2.3, cx = tubeXs[k] + (k === 0 ? .4 : k === 4 ? -.4 : 0); d.position.set(cx - len / 2 + ph * len, LINE.y - .1, LINE.z); const sc = Math.min(1, ph * 6, (1 - ph) * 6); d.scale.setScalar(Math.max(.001, sc)); });
      pulses.forEach(p => { const u = (t * .16 + p.o) % 1; p.c.getPoint(u, p.s.position); p.s.scale.setScalar(.6 + .4 * Math.sin(u * PI)); });
      const oa = t * .12; orbit.position.set(Math.cos(oa) * 44.5, .3, Math.sin(oa) * 44.5);
      if (Math.floor(t * 9) !== world._k) { world._k = Math.floor(t * 9); drawIn(t); drawOut(t); }
    },
    setPrompt(p) { st.prompt = p; }, setAnswer(a) { st.answer = a; },
  };
  ctx.world = world;
  rooms.forEach(r => { r.world = world; });
  return world;
}
