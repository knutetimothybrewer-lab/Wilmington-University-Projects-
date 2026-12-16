/* The completion certificate: drawn on a canvas so it can be saved as a PNG. */
const INK = '#17181b', SUB = '#6d6f76', OR = '#f04e23', NAVY = '#15264a', BG = '#f6f4ef', GREEN = '#1f9d55', LINE = '#d9d5cc';
const H = '"Space Grotesk", system-ui, sans-serif', M = '"JetBrains Mono", ui-monospace, monospace';

function spaced(x, text, px) { try { x.letterSpacing = px + 'px'; } catch (e) { /* older browsers: plain spacing */ } return text; }
function fit(x, text, max, size, font, weight = 700) { let s = size; do { x.font = `${weight} ${s}px ${font}`; s -= 2; } while (x.measureText(text).width > max && s > 18); return s + 2; }
function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); }
function paw(x, cx, cy, s, col) {
  x.fillStyle = col;
  const e = (a, b, rx, ry, rot) => { x.beginPath(); x.ellipse(cx + a * s, cy + b * s, rx * s, ry * s, rot, 0, 7); x.fill(); };
  e(0, 5.5, 8.2, 6.6, 0); e(-10.8, -2.5, 3.4, 4.4, -.31); e(-4, -8.5, 3.5, 4.7, -.1); e(4, -8.5, 3.5, 4.7, .1); e(10.8, -2.5, 3.4, 4.4, .31);
}

export function drawCertificate(c, o) {
  const W = c.width, Hh = c.height, x = c.getContext('2d');
  const name = (o.name || '').trim(), total = o.total, done = o.done;
  const date = (o.date || new Date()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  x.save(); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  x.fillStyle = BG; x.fillRect(0, 0, W, Hh);

  /* drafting rings, like the floor of the lab */
  x.save(); x.beginPath(); x.rect(0, 0, W, Hh); x.clip();
  x.strokeStyle = LINE; x.lineWidth = 2;
  [300, 430, 560].forEach(r => { x.beginPath(); x.arc(W - 190, 330, r, 0, 7); x.stroke(); });
  x.strokeStyle = OR; x.globalAlpha = .55; x.setLineDash([22, 16]); x.beginPath(); x.arc(W - 190, 330, 495, 0, 7); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
  x.strokeStyle = '#c9c4ba'; x.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const px = 90 + (i * 263) % (W - 180), py = 150 + (i * 397) % (Hh - 300); if (px < 960 && py > 250 && py < 640) continue; x.beginPath(); x.moveTo(px - 7, py); x.lineTo(px + 7, py); x.moveTo(px, py - 7); x.lineTo(px, py + 7); x.stroke(); }
  x.restore();

  /* frame */
  x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(30, 30, W - 60, Hh - 60);
  x.lineWidth = 1.5; x.strokeRect(44, 44, W - 88, Hh - 88);
  x.fillStyle = OR; x.fillRect(30, 30, W - 60, 14);

  /* brand block and title */
  x.fillStyle = OR; x.fillRect(84, 92, 236, 114);
  paw(x, 136, 150, 1.55, '#fff');
  x.fillStyle = '#fff'; x.font = `700 30px ${M}`; spaced(x, '', 3); x.fillText('WU-LLM', 176, 160);
  x.fillStyle = SUB; x.font = `700 17px ${M}`; spaced(x, '', 3.2); x.fillText('AI LITERACY FOR EDUCATORS  ·  DIGITAL LEARNING MODULE  ·  3D LAB', 350, 118);
  spaced(x, '', -1.5); x.fillStyle = INK; x.font = `700 68px ${H}`; x.fillText('Inside the Machine', 348, 186);
  const tw = x.measureText('Inside the Machine').width; x.fillStyle = OR; x.font = `700 68px ${H}`; x.fillText('/', 348 + tw + 14, 186);
  spaced(x, '', 3.2); x.fillStyle = SUB; x.font = `700 17px ${M}`; x.textAlign = 'right'; x.fillText('DATE', W - 90, 118);
  spaced(x, '', 0); x.fillStyle = INK; x.font = `700 30px ${H}`; x.fillText(date, W - 90, 160); x.textAlign = 'left';

  /* who */
  spaced(x, '', 5); x.fillStyle = OR; x.font = `700 22px ${M}`; x.fillText('CERTIFICATE OF COMPLETION', 86, 296);
  spaced(x, '', 0); x.fillStyle = INK; x.font = `500 30px ${H}`; x.fillText('This certifies that', 86, 350);
  const shown = name || 'Your name here';
  spaced(x, '', -2); const ns = fit(x, shown, W - 560, 104, H); x.fillStyle = name ? INK : '#b9b6ae'; x.font = `700 ${ns}px ${H}`; x.fillText(shown, 82, 462);
  x.fillStyle = OR; x.fillRect(86, 488, Math.min(W - 560, Math.max(420, x.measureText(shown).width + 8)), 7);
  spaced(x, '', 0); x.fillStyle = INK; x.font = `500 30px ${H}`;
  x.fillText('rode one prompt through every room of a language model', 86, 548);
  x.fillText('and finished the hands-on mission in each one.', 86, 590);

  /* N of N rooms completed */
  const bx = W - 440, by = 300;
  x.fillStyle = NAVY; rr(x, bx, by, 354, 300, 10); x.fill();
  spaced(x, '', 3.2); x.fillStyle = 'rgba(255,255,255,.7)'; x.font = `700 17px ${M}`; x.fillText('ROOMS COMPLETED', bx + 32, by + 50);
  spaced(x, '', -4); x.fillStyle = '#fff'; x.font = `700 132px ${H}`; x.fillText(String(done), bx + 26, by + 178);
  const dw = x.measureText(String(done)).width; spaced(x, '', -1); x.font = `700 54px ${H}`; x.fillStyle = 'rgba(255,255,255,.75)'; x.fillText(`of ${total}`, bx + 26 + dw + 14, by + 178);
  for (let i = 0; i < total; i++) { const sw = (354 - 64 - (total - 1) * 8) / total; x.fillStyle = i < done ? OR : 'rgba(255,255,255,.22)'; x.fillRect(bx + 32 + i * (sw + 8), by + 208, sw, 14); }
  spaced(x, '', 0); x.fillStyle = '#fff'; x.font = `700 25px ${H}`; x.fillText(`${done} of ${total} rooms completed`, bx + 32, by + 266);

  /* the five rooms */
  const n = o.rooms.length, gx = 86, gw = W - 172, gap = 16, cw = (gw - gap * (n - 1)) / n, cy = 668;
  x.strokeStyle = OR; x.lineWidth = 3; x.beginPath(); x.moveTo(gx, cy - 26); x.lineTo(gx + gw, cy - 26); x.stroke();
  spaced(x, '', 3.2); x.fillStyle = SUB; x.font = `700 16px ${M}`; x.fillStyle = BG; x.fillRect(gx, cy - 40, 304, 28); x.fillStyle = SUB; x.fillText('PROMPT IN → ANSWER OUT', gx, cy - 20);
  o.rooms.forEach((r, i) => {
    const X = gx + i * (cw + gap), ok = o.doneIds ? o.doneIds.includes(r.id) : i < done;
    x.fillStyle = '#fff'; rr(x, X, cy, cw, 176, 8); x.fill(); x.strokeStyle = INK; x.lineWidth = 2; rr(x, X, cy, cw, 176, 8); x.stroke();
    x.fillStyle = OR; x.fillRect(X + 20, cy + 22, 56, 40);
    spaced(x, '', 1); x.fillStyle = '#fff'; x.font = `700 24px ${M}`; x.fillText(r.code, X + 32, cy + 51);
    spaced(x, '', 1.5); x.fillStyle = ok ? GREEN : SUB; x.font = `700 15px ${M}`; x.textAlign = 'right'; x.fillText(ok ? '✓ DONE' : 'NOT YET', X + cw - 20, cy + 48); x.textAlign = 'left';
    spaced(x, '', -.5); x.fillStyle = INK; const fs = fit(x, r.name, cw - 40, 29, H); x.font = `700 ${fs}px ${H}`; x.fillText(r.name, X + 20, cy + 106);
    spaced(x, '', 1.6); x.fillStyle = SUB; x.font = `700 13.5px ${M}`; x.fillText(r.sub.toUpperCase(), X + 20, cy + 140);
  });

  /* footer */
  spaced(x, '', 3); x.fillStyle = SUB; x.font = `700 16px ${M}`;
  x.fillText('WILMINGTON UNIVERSITY  ·  AI LITERACY FOR EDUCATORS', 86, Hh - 84);
  x.textAlign = 'right'; x.fillStyle = INK; x.fillText('SUBMIT THIS CERTIFICATE IN CANVAS FOR CREDIT', W - 86, Hh - 84);
  x.restore(); try { x.letterSpacing = '0px'; } catch (e) { /* fine */ }
}
