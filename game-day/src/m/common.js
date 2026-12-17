/* Shared bits for the training montage sets: colours, painted signs and the WU letters. */
import { THREE, ctex, fitText, rng, FONT_V } from '../kit.js';

export const GREEN = '#028752', GOLD = '#ffc425', INK = '#0b0f0c';

export function noiseTex(size, fn, o = {}) { return ctex(size, size, (g, w) => { const im = g.createImageData(w, w), d = im.data, R = rng(o.seed || 1); for (let i = 0; i < w * w; i++) { const v = fn(i % w, Math.floor(i / w), R); d[i * 4] = v[0]; d[i * 4 + 1] = v[1]; d[i * 4 + 2] = v[2]; d[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); }, o); }

/* a painted sign: gold letters on green (or as given), with an optional edge line */
export function textTex(lines, w, h, o = {}) {
  return ctex(w, h, (g) => {
    if (o.bg !== null) { g.fillStyle = o.bg || GREEN; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h);
    if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = h * .07; g.strokeRect(h * .06, h * .06, w - h * .12, h - h * .12); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => { fitText(g, l, w * .86, h * (lines.length > 1 ? .36 : .56), o.font || FONT_V); g.fillStyle = o.fg || GOLD; g.fillText(l, w / 2, h * (lines.length > 1 ? (.33 + i * .38) : .54)); });
    if (o.wear) {               /* paint worn by years of use: flecks and scuffs knocked out of the letters */
      const R = rng(o.wear); g.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 900; i++) { g.globalAlpha = R() * .5; g.beginPath(); g.arc(R() * w, R() * h, R() * h * .02, 0, Math.PI * 2); g.fill(); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
  });
}

/* the WU letters as on the Wildcat's sweater: a slanted W with the U set below and to the right of it, just touching,
   white with a black edge and shadow (the same shapes as chestTex in wildcat-3d/src/wildcat.js) */
export function drawWU(g, cx, cy, size, fg = '#ffffff', ink = '#1d1a16') {
  const s = size / 140, ox = -89 * s, oy = -73 * s;
  g.save(); g.translate(cx, cy); g.transform(1, 0, -.22, 1, 0, 0); g.lineJoin = 'round';
  const letter = (dx, dy, draw) => {
    const path = new Path2D(), P = (x, y) => [ox + (x + dx) * s, oy + (y + dy) * s];
    draw(path, P); path.closePath();
    g.save(); g.translate(size * .06, size * .055); g.strokeStyle = ink; g.lineWidth = size * .21; g.stroke(path); g.fillStyle = ink; g.fill(path);
    g.translate(-size * .06, -size * .055); g.lineWidth = size * .15; g.stroke(path); g.fillStyle = fg; g.fill(path); g.restore();
  };
  letter(0, 0, (path, P) => [[0, 0], [22, 0], [30, 58], [44, 0], [62, 0], [76, 58], [84, 0], [106, 0], [90, 100], [66, 100], [53, 46], [40, 100], [16, 100]].forEach((p, i) => { const [x, y] = P(p[0], p[1]); if (i) path.lineTo(x, y); else path.moveTo(x, y); }));
  letter(96, 46, (path, P) => {
    path.moveTo(...P(0, 0)); path.lineTo(...P(23, 0)); path.lineTo(...P(23, 64));
    path.bezierCurveTo(...P(23, 84), ...P(59, 84), ...P(59, 64)); path.lineTo(...P(59, 0)); path.lineTo(...P(82, 0)); path.lineTo(...P(82, 66));
    path.bezierCurveTo(...P(82, 112), ...P(0, 112), ...P(0, 66));
  });
  g.restore();
}

/* the WU flag: green with a gold band at the foot, the WU letters in the middle, and a sewn hem (light cloth texture) */
export function flagTex() {
  return ctex(1280, 800, (g, w, h) => {
    g.fillStyle = GREEN; g.fillRect(0, 0, w, h);
    g.fillStyle = GOLD; g.fillRect(0, h * .82, w, h * .18);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h * .815, w, h * .012);
    drawWU(g, w * .5, h * .4, h * .52);
    /* the weave and a hem along the pole side */
    const R = rng(7); for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},${(R() * .05).toFixed(3)})`; g.fillRect(R() * w, R() * h, 2, 2); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, w * .035, h); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(w * .035, 0, 3, h);
  });
}

/* the training log: a whiteboard where each finished week gets its tick, so it fills up week by week across the sets.
   done = weeks ticked; returns a texture (1024 x 768) to put on a board */
export function logTex(done, o = {}) {
  return ctex(1024, 768, (g, w, h) => {
    g.fillStyle = o.chalk ? '#1f2a24' : '#f1f0ea'; g.fillRect(0, 0, w, h);
    const R = rng(31 + done);
    for (let i = 0; i < 60; i++) { g.fillStyle = o.chalk ? `rgba(255,255,255,${(R() * .05).toFixed(3)})` : `rgba(60,70,80,${(R() * .05).toFixed(3)})`; g.beginPath(); g.ellipse(R() * w, R() * h, 30 + R() * 120, 6 + R() * 18, R() * 3, 0, Math.PI * 2); g.fill(); }
    const ink = o.chalk ? '#f4f1e6' : '#1d3f8f', acc = o.chalk ? '#ffd65a' : '#0b7a45', hand = "'Segoe Print', 'Comic Sans MS', 'Bradley Hand', cursive";
    g.save(); g.translate(0, 0); g.rotate(-.012);
    g.fillStyle = ink; g.font = `bold 78px ${FONT_V}`; g.textBaseline = 'alphabetic'; g.fillText('TRAINING LOG', 70, 112);
    g.fillRect(70, 128, 610, 6);
    for (let i = 0; i < 7; i++) {
      const y = 205 + i * 78, wob = Math.sin(i * 2.3) * 4;
      g.font = `600 52px ${hand}`; g.fillStyle = ink; g.fillText(`Week ${i + 1}`, 90 + wob, y);
      g.strokeStyle = ink; g.lineWidth = 4; g.strokeRect(330 + wob, y - 44, 50, 50);
      if (i < done) {
        g.strokeStyle = acc; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(336 + wob, y - 20); g.lineTo(354 + wob, y + 2); g.lineTo(392 + wob, y - 56); g.stroke();
        /* five-bar tally of the sessions done that week */
        g.lineWidth = 6; g.strokeStyle = ink;
        for (let k = 0; k < 5; k++) { g.beginPath(); if (k < 4) { g.moveTo(440 + k * 26, y - 40); g.lineTo(444 + k * 26, y + 2); } else { g.moveTo(428, y - 6); g.lineTo(552, y - 34); } g.stroke(); }
      }
    }
    if (done >= 7) { g.font = `bold 96px ${FONT_V}`; g.fillStyle = acc; g.fillText('READY', 610, 690); }
    else { g.font = `600 46px ${hand}`; g.fillStyle = acc; g.fillText(`Next: Week ${done + 1}!`, 610, 690); }
    g.restore();
  }, { aniso: 8 });
}
