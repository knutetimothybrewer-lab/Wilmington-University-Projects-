/* The AI training buddy: a small hovering drone that follows him through the weeks and shows his progress on a floating
   panel ("PROMPT POWER +20%"): a nod to AI helping teachers. One drone serves the whole montage; each week places it with
   show(). The panel faces the camera, opens with a little overshoot and counts its number up. */
import { THREE, PI, TAU, clamp, lerp, ss, v3, mat, glow, mesh, box, cyl, rbox, torus, grp, bar, ctex, FONT_V, FONT_D } from '../kit.js';

const GOLD = '#ffc425', GREEN = '#19c27a';

export function makeBuddy(C) {
  const g = C.prop(new THREE.Group()), body = grp({ to: g });
  const shell = mat(0x2a2f35, { r: .3, m: .55 }), dark = mat(0x111417, { r: .4, m: .5 }), trim = mat(0x0b8a4f, { r: .38, m: .25 }), gold = mat(0xd9a51c, { r: .28, m: .85 });
  /* the pod: a flattened rounded body with a green stripe, a lens eye at the front and a status light underneath */
  rbox(.13, .046, .17, .022, shell, { to: body, cast: true });
  rbox(.1, .02, .12, .009, dark, { p: [0, .028, -.01], to: body });
  box(.134, .009, .05, trim, { p: [0, .006, .03], to: body });
  cyl(.028, .028, .022, dark, { p: [0, -.002, .084], r: [PI / 2, 0, 0], to: body }, 28);
  torus(.025, .004, gold, { p: [0, -.002, .095], to: body }, TAU, 28);
  const eyeM = glow(0x5dffc0, 5);
  mesh(new THREE.CircleGeometry(.018, 28), eyeM, { p: [0, -.002, .0957], to: body });
  mesh(new THREE.CircleGeometry(.009, 16), glow(0x5dffc0, 3), { p: [0, -.026, 0], r: [PI / 2, 0, 0], to: body });
  /* four arms, motors and spinning rotors (blurred discs, as a camera sees them) inside guard rings */
  const rotorTex = ctex(256, 256, (c, w) => {
    c.clearRect(0, 0, w, w); const r = w / 2;
    const grd = c.createRadialGradient(r, r, 6, r, r, r); grd.addColorStop(0, 'rgba(40,44,48,.9)'); grd.addColorStop(.18, 'rgba(60,64,70,.35)'); grd.addColorStop(.92, 'rgba(70,74,80,.22)'); grd.addColorStop(1, 'rgba(70,74,80,0)');
    c.fillStyle = grd; c.beginPath(); c.arc(r, r, r, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(200,206,214,.12)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(r, r, r * (.4 + i * .12), 0, TAU); c.stroke(); }
  });
  const rotorM = new THREE.MeshBasicMaterial({ map: rotorTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const rotors = [];
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
    const a = [sx * .105, .012, sz * .1];
    bar([0, .012, 0], a, .0075, shell, { to: body });
    cyl(.013, .015, .022, gold, { p: [a[0], a[1] + .006, a[2]], to: body }, 14);
    const d = mesh(new THREE.CircleGeometry(.06, 40), rotorM, { p: [a[0], a[1] + .02, a[2]], r: [-PI / 2, 0, 0], to: body }); d.userData.noAO = true; rotors.push(d);
    torus(.064, .0036, shell, { p: [a[0], a[1] + .02, a[2]], r: [PI / 2, 0, 0], to: body }, TAU, 40);
  });

  /* the floating panel: dark glass with a gold edge, the week's stat and a bar that fills */
  const pc = document.createElement('canvas'); pc.width = 1024; pc.height = 560; const pg = pc.getContext('2d');
  const tex = new THREE.CanvasTexture(pc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const panelM = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .02, depthWrite: true, toneMapped: false, color: new THREE.Color(1.12, 1.12, 1.12) });
  const panel = mesh(new THREE.PlaneGeometry(.36, .197), panelM, { to: g }); panel.userData.noAO = true; panel.renderOrder = 6;
  const beam = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(.25, 1.1, .7), transparent: true, opacity: .14, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), { to: g });
  beam.userData.noAO = true;
  let key = '';
  function draw(o, k) {
    const m = /^([^0-9]*)([0-9]+)(.*)$/.exec(o.value || ''), shown = m ? `${m[1]}${Math.round(+m[2] * k)}${m[3]}` : o.value;
    const kk = `${o.week}|${o.label}|${shown}|${Math.round(k * 60)}`; if (kk === key) return; key = kk;
    const W = pc.width, H = pc.height; pg.clearRect(0, 0, W, H);
    const rr = (x, y, w, h, r) => { pg.beginPath(); pg.moveTo(x + r, y); pg.arcTo(x + w, y, x + w, y + h, r); pg.arcTo(x + w, y + h, x, y + h, r); pg.arcTo(x, y + h, x, y, r); pg.arcTo(x, y, x + w, y, r); pg.closePath(); };
    rr(10, 10, W - 20, H - 20, 34); pg.fillStyle = 'rgba(4,16,11,.78)'; pg.fill();
    pg.lineWidth = 7; pg.strokeStyle = GOLD; pg.stroke();
    pg.fillStyle = 'rgba(25,194,122,.09)'; for (let y = 24; y < H - 20; y += 8) pg.fillRect(18, y, W - 36, 3);        /* scan lines */
    pg.textBaseline = 'alphabetic'; pg.textAlign = 'left';
    pg.font = `600 44px ${FONT_D}`; pg.fillStyle = GREEN; pg.fillText(`AI COACH  ·  ${o.week || ''}`, 56, 92);
    pg.beginPath(); pg.arc(W - 70, 76, 14, 0, TAU); pg.fillStyle = GREEN; pg.fill();
    pg.font = `92px ${FONT_D}`; pg.fillStyle = '#ffffff'; pg.fillText(o.label, 56, 222);
    pg.font = `170px ${FONT_V}`; pg.fillStyle = GOLD; pg.shadowColor = 'rgba(255,196,37,.55)'; pg.shadowBlur = 24; pg.fillText(shown, 52, 404); pg.shadowBlur = 0;
    const bx = 60, by = 452, bw = W - 120, bh = 34;
    rr(bx, by, bw, bh, 17); pg.fillStyle = 'rgba(255,255,255,.12)'; pg.fill();
    const f = clamp((o.bar ?? 1) * k); if (f > .01) { rr(bx, by, Math.max(34, bw * f), bh, 17); const gr = pg.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#0b8a4f'); gr.addColorStop(1, GOLD); pg.fillStyle = gr; pg.fill(); }
    tex.needsUpdate = true;
  }
  const cq = new THREE.Quaternion(), right = v3(), upv = v3(), tmp = v3();
  /* o: at [x, y, z] world (the drone), face [x, y, z] world (what the drone looks at), cam (the camera), stat { week, label, value, bar },
     k 0..1 (panel open), count 0..1 (the number counting up), t seconds, side (+1 the panel to the right of the drone on screen, -1 left) */
  function show(o) {
    g.visible = true;
    const t = o.t, bob = Math.sin(t * 2.3) * .012 + Math.sin(t * 5.1) * .003;
    g.position.set(o.at[0], o.at[1] + bob, o.at[2]);
    const yaw = Math.atan2(o.face[0] - o.at[0], o.face[2] - o.at[2]);
    body.rotation.set(.07 * Math.sin(t * 1.7) + (o.tilt || 0), yaw, .05 * Math.sin(t * 1.3));
    rotors.forEach((d, i) => { d.rotation.z = t * 90 + i; });
    const k = clamp(o.k ?? 1), pop = k <= 0 ? 0 : k >= 1 ? 1 : 1 + Math.sin(k * PI) * .12 * (1 - k) + (k - 1);
    panel.visible = beam.visible = k > .01;
    if (!panel.visible) return;
    draw(o.stat, clamp(o.count ?? k));
    o.cam.getWorldQuaternion(cq); right.set(1, 0, 0).applyQuaternion(cq); upv.set(0, 1, 0).applyQuaternion(cq);
    const sd = o.side ?? 1, sc = (o.size || 1) * Math.max(.001, pop);
    panel.quaternion.copy(cq); panel.scale.setScalar(sc);
    if (o.off) panel.position.copy(right).multiplyScalar(o.off[0]).addScaledVector(upv, o.off[1]);
    else panel.position.copy(right).multiplyScalar(sd * (.12 + .2 * (o.size || 1))).addScaledVector(upv, .09 * (o.size || 1));
    panel.position.y += bob;
    /* a faint light beam from the drone's eye to the panel */
    tmp.copy(panel.position); const L = tmp.length();
    beam.position.copy(tmp).multiplyScalar(.5); beam.quaternion.copy(cq); beam.scale.set(L, .012 + .05 * k, 1);
    beam.rotation.z += Math.atan2(tmp.dot(upv), tmp.dot(right));
  }
  return { g, show, panel };
}

/* the week's stat on the AI coach's panel */
export const STATS = {
  1: { week: 'WEEK 1', label: 'LLM KNOW-HOW', value: '+15%', bar: .3 },
  2: { week: 'WEEK 2', label: 'PROMPT POWER', value: '+20%', bar: .42 },
  3: { week: 'WEEK 3', label: 'MATERIALS BUILT', value: '+3', bar: .55 },
  0: { week: 'TONIGHT', label: 'STUDY STREAK', value: '21 DAYS', bar: .75 },
  4: { week: 'WEEK 4', label: 'LEARNERS REACHED', value: '100%', bar: .7 },
  5: { week: 'WEEK 5', label: 'FEEDBACK SPEED', value: '+40%', bar: .8 },
  6: { week: 'WEEK 6', label: 'AI-SMART DESIGN', value: '+25%', bar: .9 },
  7: { week: 'WEEK 7', label: 'READY', value: '100%', bar: 1 },
};
