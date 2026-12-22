/* HUD building blocks: panels, big numbers, sparklines, meters, chips, toggles, sliders. All plain DOM. */
export const $ = id => document.getElementById(id);
export function h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* the Simple Sketch look opens with only the panels a first-time visitor needs; the rest wait behind "More details" */
const EXTRA = new Set(['Layers', 'Display', 'Go to room', 'Stations', 'Token count', 'Selected word', 'Clusters', 'Nearest neighbors', 'Attention map', 'Next-word odds', 'Inside every layer', 'Training run']);

let pn = 0;
export function resetPanels() { pn = 0; }
export function panel(col, title, cls = '') {
  pn++;
  const el = h('section', 'pn ' + cls + (EXTRA.has(title) ? ' xtra' : '')), hd = h('h4', '', `${esc(title)}<em>${String(pn).padStart(2, '0')}</em>`);
  el.append(hd); col.append(el);
  return el;
}
/* a big number with a unit, plus an optional right-hand value */
export function big(p, unit = '', capL = '', capR = '') {
  const w = h('div', 'big', `<b>0</b><span>${esc(unit)}</span><span class="rt"></span>`); p.append(w);
  if (capL || capR) p.append(h('div', 'cap', `<small>${esc(capL)}</small><small>${esc(capR)}</small>`));
  const b = w.children[0], r = w.children[2];
  return { set(v, rt) { const s = String(v); if (b.textContent !== s) b.textContent = s; if (rt !== undefined && r.textContent !== rt) r.textContent = rt; }, el: w };
}
/* a running line chart */
export function spark(p, o = {}) {
  const c = h('canvas', 'spark'); p.append(c);
  const n = o.n || 90, data = new Array(n).fill(o.v0 ?? 0), col = o.color || '#f04e23';
  let lo = o.min ?? 0, hi = o.max ?? 1;
  function draw() {
    const r = c.getBoundingClientRect(), W = Math.max(40, Math.round(r.width * 2)), H = Math.max(20, Math.round(r.height * 2));
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const g = c.getContext('2d'); g.clearRect(0, 0, W, H);
    g.strokeStyle = '#d9d5cc'; g.lineWidth = 1; g.setLineDash([3, 5]);
    g.beginPath(); g.moveTo(W - 14, 0); g.lineTo(W - 14, H); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.moveTo(0, H - 2); g.lineTo(W, H - 2); g.stroke();
    g.strokeStyle = col; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath();
    data.forEach((v, i) => { const x = i / (n - 1) * (W - 14), y = H - 6 - (v - lo) / (hi - lo || 1) * (H - 14); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    g.stroke();
    const y = H - 6 - (data[n - 1] - lo) / (hi - lo || 1) * (H - 14);
    g.fillStyle = col; g.beginPath(); g.arc(W - 14, y, 4.5, 0, 7); g.fill();
  }
  return { push(v) { data.push(v); data.shift(); }, fill(v) { data.fill(v); }, range(a, b) { lo = a; hi = b; }, draw, el: c };
}
export function kv(p, names) {
  const w = h('div', 'kv'); p.append(w);
  const bs = names.map(n => { const d = h('div', '', `<small>${esc(n)}</small><b>0</b>`); w.append(d); return d.children[1]; });
  return { set(i, v) { const s = String(v); if (bs[i].textContent !== s) bs[i].textContent = s; } };
}
/* a labelled bar */
export function meter(p, name) {
  const r = h('div', 'mt', `<span>${esc(name)}</span><i><u></u></i><span></span>`); p.append(r);
  const u = r.querySelector('u'), a = r.children[0], b = r.children[2];
  return { el: r, set(k, txt, hot) { u.style.width = (Math.max(0, Math.min(1, k)) * 100).toFixed(1) + '%'; if (txt !== undefined && b.textContent !== txt) b.textContent = txt; r.classList.toggle('hot', !!hot); }, name(t) { if (a.textContent !== t) a.textContent = t; } };
}
/* status rows: number, name, chip */
export function chips(p, rows, onClick) {
  const w = h('div', 'chips'); p.append(w);
  const els = rows.map((r, i) => {
    const e = h(onClick ? 'button' : 'div', 'cr', `<span>${String(i + 1).padStart(2, '0')}</span><span><b>${esc(r[0])}</b><small>${esc(r[1] || '')}</small></span><span class="chip">${esc(r[2] || '')}</span>`);
    if (onClick) { e.type = 'button'; e.onclick = () => onClick(i); }
    w.append(e); return e;
  });
  return { els, set(i, txt, kind = '', rowCls = '') { const c = els[i].querySelector('.chip'); if (c.textContent !== txt) c.textContent = txt; c.className = 'chip ' + kind; els[i].className = 'cr ' + rowCls; if (els[i].tagName === 'BUTTON') els[i].setAttribute('aria-disabled', rowCls.includes('lock')); } };
}
/* buttons that switch on and off. multi = false makes them a one-of-many choice */
export function toggles(p, names, on, o = {}) {
  const w = h('div', 'tgs'); p.append(w);
  const st = names.map((n, i) => (o.multi ? (o.on || []).includes(i) : i === (o.value ?? 0)));
  const bs = names.map((n, i) => { const b = h('button', 'tg' + (o.dark ? ' dk' : ''), esc(n)); b.type = 'button'; b.setAttribute('aria-pressed', st[i]); w.append(b); b.onclick = () => { if (o.multi) st[i] = !st[i]; else st.fill(false), st[i] = true; paint(); on(i, st[i], st); }; return b; });
  function paint() { bs.forEach((b, i) => { b.classList.toggle('on', st[i]); b.setAttribute('aria-pressed', st[i]); }); }
  paint();
  return { set(i, v = true) { if (o.multi) st[i] = v; else st.fill(false), st[i] = true; paint(); }, st, bs };
}
export function slider(p, name, o, on) {
  const w = h('div', 'sl', `<div class="cap"><small>${esc(name)}</small><b></b></div><input type="range" aria-label="${esc(name)}" min="${o.min}" max="${o.max}" step="${o.step || 1}" value="${o.value}"${o.heat ? ' class="heat"' : ''}>`); p.append(w);
  const inp = w.querySelector('input'), out = w.querySelector('b'), fmt = o.fmt || (v => v);
  const upd = () => { out.textContent = fmt(Number(inp.value)); };
  inp.addEventListener('input', () => { upd(); on(Number(inp.value)); });
  ['pointerdown', 'touchstart', 'wheel'].forEach(ev => inp.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  upd();
  return { get value() { return Number(inp.value); }, set(v) { inp.value = v; upd(); }, el: inp };
}
export function button(p, text, on, cls = '') { const b = h('button', 'btn ' + cls, esc(text)); b.type = 'button'; b.onclick = on; p.append(b); return b; }
export function note(p, html) { const n = h('p', 'note', html); p.append(n); return n; }
export function row(p, cls = 'btns') { const r = h('div', cls); p.append(r); return r; }
